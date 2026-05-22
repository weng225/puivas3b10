// Dashboard - 儀表板 UI
export class Dashboard {
  constructor() {
    this.container = null;
    this.elements = {};
  }

  init(container) {
    this.container = container;
    this.createElements();
    return this;
  }

  createElements() {
    // 創建儀表板容器
    this.container.innerHTML = `
      <div class="stat-card score-card">
        <div class="stat-icon">⭐</div>
        <div class="stat-label">Score</div>
        <div class="stat-value score" id="score-value">0</div>
      </div>
      
      <div class="stat-card combo-card">
        <div class="stat-icon">🔥</div>
        <div class="stat-label">Combo</div>
        <div class="stat-value combo" id="combo-value">0</div>
      </div>
      
      <div class="stat-card timer-card" id="timer-card">
        <div class="stat-icon">⏱️</div>
        <div class="stat-label">Time</div>
        <div class="stat-value" id="timer-value">15</div>
      </div>
      
      <div class="stat-card accuracy-card">
        <div class="stat-icon">🎯</div>
        <div class="stat-label">Accuracy</div>
        <div class="stat-value" id="accuracy-value">100%</div>
      </div>
      
      <div class="progress-card">
        <div class="progress-label">
          <span>Progress</span>
          <span id="progress-text">0/10</span>
        </div>
        <div class="progress-bar">
          <div class="progress-fill" id="progress-fill" style="width: 0%"></div>
        </div>
      </div>
      
      <div class="answer-stats">
        <div class="answer-count correct">
          <span class="answer-count-icon">✓</span>
          <span id="correct-count">0</span>
        </div>
        <div class="answer-count wrong">
          <span class="answer-count-icon">✗</span>
          <span id="wrong-count">0</span>
        </div>
      </div>
    `;
    
    // 緩存元素引用
    this.elements = {
      score: this.container.querySelector('#score-value'),
      combo: this.container.querySelector('#combo-value'),
      timer: this.container.querySelector('#timer-value'),
      timerCard: this.container.querySelector('#timer-card'),
      accuracy: this.container.querySelector('#accuracy-value'),
      progressText: this.container.querySelector('#progress-text'),
      progressFill: this.container.querySelector('#progress-fill'),
      correctCount: this.container.querySelector('#correct-count'),
      wrongCount: this.container.querySelector('#wrong-count')
    };
  }

  updateScore(score) {
    this.elements.score.textContent = score;
    this.animateElement(this.elements.score);
  }

  updateCombo(combo) {
    this.elements.combo.textContent = combo;
    
    if (combo >= 3) {
      this.elements.combo.parentElement.classList.add('big');
      setTimeout(() => {
        this.elements.combo.parentElement.classList.remove('big');
      }, 500);
    }
  }

  updateTimer(seconds, warning = false, danger = false) {
    this.elements.timer.textContent = seconds;
    
    this.elements.timerCard.classList.remove('warning', 'danger');
    
    if (danger) {
      this.elements.timerCard.classList.add('danger');
    } else if (warning) {
      this.elements.timerCard.classList.add('warning');
    }
  }

  updateProgress(current, total) {
    const percent = (current / total) * 100;
    this.elements.progressFill.style.width = `${percent}%`;
    this.elements.progressText.textContent = `${current}/${total}`;
  }

  updateAccuracy(percent) {
    this.elements.accuracy.textContent = `${percent}%`;
  }

  updateCorrectCount(count) {
    this.elements.correctCount.textContent = count;
  }

  updateWrongCount(count) {
    this.elements.wrongCount.textContent = count;
  }

  updateStats(stats) {
    this.updateScore(stats.score);
    this.updateCombo(stats.combo);
    this.updateProgress(stats.answeredQuestions || 0, stats.totalQuestions || 10);
    this.updateAccuracy(stats.accuracy || 100);
    this.updateCorrectCount(stats.correctAnswers || 0);
    this.updateWrongCount(stats.wrongAnswers || 0);
  }

  animateElement(element) {
    element.classList.add('highlight');
    setTimeout(() => {
      element.classList.remove('highlight');
    }, 300);
  }

  show() {
    this.container.style.display = 'flex';
  }

  hide() {
    this.container.style.display = 'none';
  }

  reset() {
    this.updateScore(0);
    this.updateCombo(0);
    this.updateTimer(15);
    this.updateProgress(0, 10);
    this.updateAccuracy(100);
    this.updateCorrectCount(0);
    this.updateWrongCount(0);
  }
}
