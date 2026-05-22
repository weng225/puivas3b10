// GeoExpert - 主應用入口
import { SVGRenderer } from './map-engine/renderer.js';
import { InteractionLayer } from './map-engine/interaction.js';
import { CoordinateTranslator } from './map-engine/projection.js';
import { ZoomPanManager } from './map-engine/zoom-pan.js';
import { QuestManager } from './game/quest-manager.js';
import { FeedbackSystem } from './game/feedback.js';
import { ScoringEngine } from './game/scoring.js';
import { Dashboard } from './ui/dashboard.js';
import { LearningModal } from './ui/learning-modal.js';
import { ProgressHub } from './ui/progress-hub.js';
import { DataLoader } from './data/loader.js';

class GeoExpertApp {
  constructor() {
    this.mode = 'learning'; // 'learning' | 'quiz'
    this.renderer = null;
    this.interaction = null;
    this.projection = null;
    this.zoomPan = null;
    this.questManager = null;
    this.feedback = null;
    this.scoring = null;
    this.dashboard = null;
    this.learningModal = null;
    this.progressHub = null;
    this.dataLoader = null;
    
    this.countries = [];
    this.timer = null;
    this.questionStartTime = null;
    this.difficulty = 'normal';
    this.questionCount = 10;
  }

  async init() {
    // 初始化 UI 組件
    this.initUI();
    
    // 初始化數據加載器
    this.dataLoader = new DataLoader();
    
    // 顯示載入狀態
    this.showLoading(true);
    
    // 載入數據
    const data = await this.dataLoader.loadAll();
    this.countries = data.countries;
    
    // 初始化地圖引擎
    await this.initMap();
    
    // 初始化遊戲系統
    this.initGame();
    
    // 綁定事件
    this.bindEvents();
    
    // 隱藏載入狀態
    this.showLoading(false);
    
    // 渲染地圖
    this.renderMap();
  }

  initUI() {
    // 初始化 Dashboard
    this.dashboard = new Dashboard();
    const dashboardContainer = document.getElementById('dashboard');
    this.dashboard.init(dashboardContainer);
    
    // 初始化 Learning Modal
    this.learningModal = new LearningModal();
    this.learningModal.init();
    
    // 初始化 Progress Hub
    this.progressHub = new ProgressHub();
    const progressHubContainer = document.getElementById('progress-hub');
    this.progressHub.init(progressHubContainer);
  }

  async initMap() {
    const mapContainer = document.getElementById('map-container');
    const rect = mapContainer.getBoundingClientRect();
    
    // 初始化渲染器
    this.renderer = new SVGRenderer(mapContainer, rect.width || 960, rect.height || 500);
    this.renderer.init();
    
    // 初始化交互層
    this.interaction = new InteractionLayer(this.renderer.getSVG(), this.countries);
    this.interaction.init();
    
    // 初始化坐標轉換器
    this.projection = new CoordinateTranslator(this.renderer.projection);
    
    // 初始化縮放管理器
    this.zoomPan = new ZoomPanManager(this.renderer.getSVG(), this.renderer.projection);
    this.zoomPan.init();
    this.renderer.setZoomBehavior(this.zoomPan.zoomBehavior);
    
    // 設置縮放控制按鈕
    this.setupZoomControls();
  }

  initGame() {
    // 初始化問答管理器
    this.questManager = new QuestManager();
    
    // 初始化反饋系統
    this.feedback = new FeedbackSystem(this.interaction);
    this.feedback.init();
    
    // 初始化計分引擎
    this.scoring = new ScoringEngine();
    
    // 設置回調
    this.setupGameCallbacks();
  }

  setupGameCallbacks() {
    // 問答結果回調
    this.questManager.setAnswerResultHandler((result) => {
      this.handleAnswerResult(result);
    });
    
    // 測驗完成回調
    this.questManager.setQuizCompleteHandler((stats) => {
      this.handleQuizComplete(stats);
    });
    
    // 計分回調
    this.scoring.setScoreChangeHandler((data) => {
      this.dashboard.updateScore(data.totalScore);
    });
    
    this.scoring.setComboChangeHandler((combo) => {
      this.dashboard.updateCombo(combo);
      if (combo >= 3) {
        this.feedback.showCombo(combo);
      }
    });
  }

  setupZoomControls() {
    const zoomInBtn = document.getElementById('zoom-in');
    const zoomOutBtn = document.getElementById('zoom-out');
    const resetZoomBtn = document.getElementById('reset-zoom');
    
    if (zoomInBtn) {
      zoomInBtn.addEventListener('click', () => this.zoomPan.zoomIn());
    }
    
    if (zoomOutBtn) {
      zoomOutBtn.addEventListener('click', () => this.zoomPan.zoomOut());
    }
    
    if (resetZoomBtn) {
      resetZoomBtn.addEventListener('click', () => this.zoomPan.reset());
    }
  }

  bindEvents() {
    // 模式切換
    document.querySelectorAll('.mode-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.mode;
        this.switchMode(mode);
      });
    });
    
    // 國家點擊（統一處理學習和測驗模式）
    this.interaction.setCountryClickHandler((country) => {
      if (this.mode === 'learning') {
        this.showCountryInfo(country);
      } else if (this.mode === 'quiz' && this.questManager.currentQuestion) {
        this.handleQuizAnswer(country.id);
      }
    });
    
    // 難度選擇
    document.querySelectorAll('.difficulty-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.difficulty-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this.difficulty = btn.dataset.difficulty;
        this.questManager.setDifficulty(this.difficulty);
      });
    });
    
    // 開始遊戲
    document.getElementById('start-quiz')?.addEventListener('click', () => {
      this.startQuiz();
    });
    
    // 重新開始
    document.getElementById('restart-quiz')?.addEventListener('click', () => {
      this.hideGameOver();
      this.startQuiz();
    });
    
    // 返回主菜單
    document.getElementById('back-to-menu')?.addEventListener('click', () => {
      this.hideGameOver();
      this.switchMode('learning');
    });
    
    // 窗口大小變化
    window.addEventListener('resize', () => {
      this.handleResize();
    });
  }

  switchMode(mode) {
    // 更新按鈕狀態
    document.querySelectorAll('.mode-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mode === mode);
    });
    
    // 更新模式指示器
    const indicator = document.getElementById('mode-indicator');
    if (indicator) {
      const modeText = mode === 'learning' ? '學習模式' : '挑戰模式';
      indicator.querySelector('span:last-child').textContent = modeText;
      indicator.className = 'mode-indicator ' + (mode === 'learning' ? 'learning' : 'quiz');
    }
    
    if (mode === 'learning') {
      this.stopQuiz();
      document.getElementById('start-panel')?.classList.add('hidden');
      document.getElementById('quiz-panel')?.style.display = 'none';
      this.dashboard.hide();
    } else {
      // 挑戰模式：顯示開始面板
      document.getElementById('start-panel')?.classList.remove('hidden');
      document.getElementById('quiz-panel')?.style.display = 'none';
    }
    
    this.mode = mode;
  }

  async renderMap() {
    try {
      // 嘗試從網路載入 GeoJSON
      const response = await fetch('https://raw.githubusercontent.com/datasets/geo-countries/master/data/countries.geojson');
      
      if (!response.ok) throw new Error('Network error');
      
      const geoData = await response.json();
      
      // 使用 D3 投影和路徑生成器直接渲染
      const pathGenerator = d3.geoPath().projection(this.renderer.projection);
      
      // 合併屬性數據並生成路徑
      const enrichedCountries = [];
      
      geoData.features.forEach(feature => {
        const id = feature.properties?.iso_a3 || feature.properties?.ISO_A3 || feature.id;
        if (id && id !== '-99') {
          const path = pathGenerator(feature);
          if (path) {
            const attrs = this.dataLoader.getCountryAttributes(id);
            const region = this.dataLoader.getRegionFromId(id);
            
            enrichedCountries.push({
              id,
              name: feature.properties?.name || feature.properties?.NAME || feature.properties?.ADMIN || id,
              path,
              region,
              subregion: feature.properties?.region_un || '',
              geoFeature: feature,
              ...attrs
            });
          }
        }
      });
      
      this.countries = enrichedCountries;
      
      // 更新交互層的國家數據
      this.interaction.countries = this.countries;
      
      // 渲染到地圖
      this.renderer.renderCountries(this.countries);
      this.interaction.bindEvents();
      
      console.log(`✅ 成功渲染 ${this.countries.length} 個國家`);
      
    } catch (error) {
      console.warn('⚠️ GeoJSON 載入失敗，使用示範模式:', error.message);
      this.useDemoMode();
    }
  }

  useDemoMode() {
    // 示範模式：使用國家卡片代替地圖
    const mapContainer = document.getElementById('map-container');
    const zoomControls = mapContainer.querySelector('.zoom-controls');
    const modeIndicator = mapContainer.querySelector('.mode-indicator');
    const mapLegend = mapContainer.querySelector('.map-legend');
    
    mapContainer.innerHTML = `
      <div style="display: flex; flex-wrap: wrap; justify-content: center; align-items: flex-start; height: 100%; gap: 12px; padding: 40px 20px; overflow-y: auto;">
        ${this.countries.slice(0, 30).map(country => `
          <div class="country-demo" data-id="${country.id}" style="
            background: var(--bg-secondary);
            padding: 16px 20px;
            border-radius: 10px;
            cursor: pointer;
            transition: all 0.2s;
            border: 1px solid rgba(255,255,255,0.1);
            min-width: 100px;
            text-align: center;
          " onmouseover="this.style.transform='translateY(-3px)';this.style.boxShadow='0 4px 12px rgba(0,0,0,0.3)'" onmouseout="this.style.transform='';this.style.boxShadow=''">
            <div style="font-size: 2.5rem; margin-bottom: 6px;">${country.flag || '🏳️'}</div>
            <div style="font-size: 0.8rem; color: var(--text-secondary); font-weight: 500;">${country.name}</div>
            <div style="font-size: 0.65rem; color: var(--text-muted); margin-top: 2px;">${country.capital || ''}</div>
          </div>
        `).join('')}
      </div>
    `;
    
    // 綁定點擊事件
    mapContainer.querySelectorAll('.country-demo').forEach(el => {
      el.addEventListener('click', () => {
        const id = el.dataset.id;
        const country = this.countries.find(c => c.id === id);
        
        if (this.mode === 'learning') {
          if (country) this.showCountryInfo(country);
        } else if (this.mode === 'quiz' && this.questManager.currentQuestion) {
          this.handleQuizAnswer(id);
        }
      });
    });
  }

  showCountryInfo(country) {
    this.learningModal.open(country);
  }

  startQuiz() {
    // 重置遊戲狀態
    this.scoring.reset();
    this.questManager.setDifficulty(this.difficulty);
    this.questManager.initPool(this.countries, this.questionCount);
    
    // 隱藏開始面板，顯示測驗面板
    document.getElementById('start-panel')?.classList.add('hidden');
    const quizPanel = document.getElementById('quiz-panel');
    if (quizPanel) quizPanel.style.display = 'block';
    
    this.dashboard.show();
    this.dashboard.reset();
    
    // 顯示第一題
    this.showCurrentQuestion();
    
    // 開始計時
    this.startTimer();
    
    this.mode = 'quiz';
  }

  showCurrentQuestion() {
    const question = this.questManager.getCurrentQuestion();
    
    if (!question) return;
    
    // 更新題目面板
    const promptEl = document.getElementById('question-prompt');
    const targetEl = document.getElementById('question-target');
    const numberEl = document.getElementById('question-number');
    const progressFill = document.getElementById('quiz-progress-fill');
    
    if (promptEl) promptEl.textContent = 'Find this country:';
    if (targetEl) targetEl.textContent = question.name;
    if (numberEl) numberEl.textContent = `Question ${question.questionNumber} of ${question.totalQuestions}`;
    if (progressFill) {
      progressFill.style.width = `${(question.questionNumber / question.totalQuestions) * 100}%`;
    }
    
    // 更新儀表板
    this.dashboard.updateProgress(question.questionNumber - 1, question.totalQuestions);
    
    // 記錄答題開始時間
    this.questionStartTime = Date.now();
    
    // 設置題目變更回調
    this.questManager.setQuestionChangeHandler((q) => {
      this.updateQuestionDisplay(q);
    });
  }

  updateQuestionDisplay(question) {
    const targetEl = document.getElementById('question-target');
    const numberEl = document.getElementById('question-number');
    const progressFill = document.getElementById('quiz-progress-fill');
    
    if (targetEl) {
      targetEl.style.animation = 'none';
      targetEl.offsetHeight; // 觸發重排
      targetEl.style.animation = 'slideUp 0.3s ease';
      targetEl.textContent = question.name;
    }
    
    if (numberEl) numberEl.textContent = `Question ${question.questionNumber} of ${question.totalQuestions}`;
    if (progressFill) {
      progressFill.style.width = `${(question.questionNumber / question.totalQuestions) * 100}%`;
    }
    
    this.dashboard.updateProgress(question.questionNumber - 1, question.totalQuestions);
    this.questionStartTime = Date.now();
  }

  handleQuizAnswer(clickedId) {
    const answerTime = (Date.now() - this.questionStartTime) / 1000;
    
    // 檢查答案
    const result = this.questManager.checkAnswer(clickedId);
    
    // 計算得分
    const scoreResult = this.scoring.calculate(answerTime, result.correct);
    
    // 更新儀表板
    const stats = this.questManager.getStats();
    this.dashboard.updateStats({
      ...stats,
      score: scoreResult.totalScore,
      combo: scoreResult.combo
    });
    
    // 顯示反饋
    const mapContainer = document.getElementById('map-container');
    
    if (result.correct) {
      this.feedback.showCorrect(clickedId, scoreResult.points, mapContainer);
    } else {
      this.feedback.showWrong(clickedId, result.correctId, mapContainer);
    }
  }

  handleAnswerResult(result) {
    // 可以添加額外的答題後處理邏輯
  }

  handleQuizComplete(stats) {
    this.stopTimer();
    
    // 計算最終獎勵
    const perfectBonus = this.scoring.calculatePerfectBonus(
      stats.correctAnswers,
      stats.totalQuestions
    );
    
    // 顯示遊戲結束面板
    this.showGameOver(stats);
    
    // 保存高分
    this.scoring.addToLeaderboard('Player', this.scoring.getScore(), stats.accuracy);
    
    // 更新進度
    this.progressHub.updateStats({
      ...stats,
      bestScore: this.scoring.getScore(),
      maxCombo: this.scoring.getMaxCombo()
    });
  }

  showGameOver(stats) {
    const panel = document.getElementById('game-over-panel');
    if (!panel) return;
    
    const grade = this.scoring.getScoreGrade();
    
    panel.innerHTML = `
      <div class="game-over-content">
        <h2 class="game-over-title">${grade.label}!</h2>
        <div class="final-score" style="color: ${grade.color}">${this.scoring.getScore()}</div>
        <div class="final-score-label">Points</div>
        
        <div class="stats-row">
          <div class="stat-item">
            <div class="stat-item-value" style="color: var(--success)">${stats.correctAnswers}</div>
            <div class="stat-item-label">Correct</div>
          </div>
          <div class="stat-item">
            <div class="stat-item-value">${stats.accuracy}%</div>
            <div class="stat-item-label">Accuracy</div>
          </div>
          <div class="stat-item">
            <div class="stat-item-value" style="color: var(--accent)">${this.scoring.getMaxCombo()}x</div>
            <div class="stat-item-label">Best Combo</div>
          </div>
        </div>
        
        <div class="game-over-actions">
          <button class="btn btn-primary" id="restart-quiz">Play Again</button>
          <button class="btn btn-secondary" id="back-to-menu">Menu</button>
        </div>
      </div>
    `;
    
    panel.classList.add('active');
    
    // 重新綁定事件
    panel.querySelector('#restart-quiz')?.addEventListener('click', () => {
      this.hideGameOver();
      this.startQuiz();
    });
    
    panel.querySelector('#back-to-menu')?.addEventListener('click', () => {
      this.hideGameOver();
      this.switchMode('learning');
    });
  }

  hideGameOver() {
    document.getElementById('game-over-panel')?.classList.remove('active');
  }

  stopQuiz() {
    this.stopTimer();
    this.dashboard.hide();
    const quizPanel = document.getElementById('quiz-panel');
    if (quizPanel) quizPanel.style.display = 'none';
  }

  startTimer() {
    const settings = this.questManager.getDifficultySettings();
    let timeLeft = settings.timeLimit;
    
    this.dashboard.updateTimer(timeLeft);
    
    this.timer = setInterval(() => {
      timeLeft--;
      this.dashboard.updateTimer(
        timeLeft,
        timeLeft <= 5 && timeLeft > 2,
        timeLeft <= 2
      );
      
      if (timeLeft <= 0) {
        // 時間到，強制作答
        this.handleQuizAnswer(null);
      }
    }, 1000);
  }

  stopTimer() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  showLoading(show) {
    const loadingEl = document.getElementById('loading');
    if (loadingEl) {
      loadingEl.style.display = show ? 'flex' : 'none';
    }
  }

  handleResize() {
    // 重新計算地圖尺寸
    const mapContainer = document.getElementById('map-container');
    if (mapContainer && this.renderer) {
      const rect = mapContainer.getBoundingClientRect();
      this.renderer.setSize(rect.width, rect.height);
      this.renderer.resetZoom();
    }
  }
}

// 啟動應用
document.addEventListener('DOMContentLoaded', () => {
  window.geoExpert = new GeoExpertApp();
  window.geoExpert.init();
});
