// Progress Hub - 進度視覺化
export class ProgressHub {
  constructor() {
    this.container = null;
    this.stats = {
      totalPlayed: 0,
      totalCorrect: 0,
      totalWrong: 0,
      bestScore: 0,
      bestCombo: 0,
      averageAccuracy: 0
    };
  }

  init(container) {
    this.container = container;
    this.loadStats();
    return this;
  }

  loadStats() {
    try {
      const saved = localStorage.getItem('geoexpert_progress');
      if (saved) {
        this.stats = JSON.parse(saved);
      }
    } catch (e) {
      // 讀取失敗
    }
  }

  saveStats() {
    try {
      localStorage.setItem('geoexpert_progress', JSON.stringify(this.stats));
    } catch (e) {
      // 保存失敗
    }
  }

  updateStats(newStats) {
    this.stats.totalPlayed += newStats.totalQuestions || 0;
    this.stats.totalCorrect += newStats.correctAnswers || 0;
    this.stats.totalWrong += newStats.wrongAnswers || 0;
    
    if (newStats.bestScore > this.stats.bestScore) {
      this.stats.bestScore = newStats.bestScore;
    }
    
    if (newStats.maxCombo > this.stats.bestCombo) {
      this.stats.bestCombo = newStats.maxCombo;
    }
    
    // 計算平均準確率
    if (this.stats.totalPlayed > 0) {
      this.stats.averageAccuracy = Math.round(
        (this.stats.totalCorrect / this.stats.totalPlayed) * 100
      );
    }
    
    this.saveStats();
    this.render();
  }

  reset() {
    this.stats = {
      totalPlayed: 0,
      totalCorrect: 0,
      totalWrong: 0,
      bestScore: 0,
      bestCombo: 0,
      averageAccuracy: 0
    };
    this.saveStats();
  }

  getStats() {
    return { ...this.stats };
  }

  render() {
    if (!this.container) return;
    
    const accuracyClass = this.stats.averageAccuracy >= 80 ? 'high' : 
                          this.stats.averageAccuracy >= 50 ? 'medium' : 'low';
    
    this.container.innerHTML = `
      <div class="progress-hub">
        <h3 class="hub-title">📊 Your Progress</h3>
        
        <div class="hub-grid">
          <div class="hub-stat">
            <span class="hub-icon">🎮</span>
            <span class="hub-value">${this.stats.totalPlayed}</span>
            <span class="hub-label">Questions</span>
          </div>
          
          <div class="hub-stat">
            <span class="hub-icon">✓</span>
            <span class="hub-value correct">${this.stats.totalCorrect}</span>
            <span class="hub-label">Correct</span>
          </div>
          
          <div class="hub-stat">
            <span class="hub-icon">✗</span>
            <span class="hub-value wrong">${this.stats.totalWrong}</span>
            <span class="hub-label">Wrong</span>
          </div>
          
          <div class="hub-stat">
            <span class="hub-icon">⭐</span>
            <span class="hub-value">${this.stats.bestScore}</span>
            <span class="hub-label">Best Score</span>
          </div>
          
          <div class="hub-stat">
            <span class="hub-icon">🔥</span>
            <span class="hub-value">${this.stats.bestCombo}</span>
            <span class="hub-label">Best Combo</span>
          </div>
          
          <div class="hub-stat accuracy ${accuracyClass}">
            <span class="hub-icon">🎯</span>
            <span class="hub-value">${this.stats.averageAccuracy}%</span>
            <span class="hub-label">Accuracy</span>
          </div>
        </div>
        
        <div class="hub-actions">
          <button class="btn btn-secondary" id="reset-progress">Reset Progress</button>
        </div>
      </div>
    `;
    
    // 綁定重置按鈕
    const resetBtn = this.container.querySelector('#reset-progress');
    resetBtn.addEventListener('click', () => {
      if (confirm('Are you sure you want to reset all progress?')) {
        this.reset();
        this.render();
      }
    });
  }

  show() {
    this.render();
    if (this.container) {
      this.container.style.display = 'block';
    }
  }

  hide() {
    if (this.container) {
      this.container.style.display = 'none';
    }
  }
}
