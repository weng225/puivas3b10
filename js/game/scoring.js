// Scoring Engine - 計分系統（速度 + Combo）
export class ScoringEngine {
  constructor() {
    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.correctStreak = 0;
    this.wrongStreak = 0;
    
    // 計分配置
    this.config = {
      basePoints: 10,           // 基礎分
      maxSpeedBonus: 30,       // 最大速度加成
      speedThreshold: 15,      // 速度加成閾值（秒）
      comboMultiplier: 5,      // Combo 乘數
      perfectBonus: 50,        // 全對獎勵
      accuracyThreshold: 80   // 準確率閾值
    };
    
    // 歷史記錄
    this.history = [];
    
    // 回調函數
    this.onScoreChange = null;
    this.onComboChange = null;
  }

  // 計算得分
  calculate(answerTimeSeconds, isCorrect) {
    if (!isCorrect) {
      this.combo = 0;
      this.wrongStreak++;
      this.correctStreak = 0;
      
      return {
        points: 0,
        speedBonus: 0,
        comboBonus: 0,
        totalScore: this.score,
        combo: this.combo,
        isCorrect: false
      };
    }
    
    // 更新 combo
    this.combo++;
    this.correctStreak++;
    this.wrongStreak = 0;
    
    if (this.combo > this.maxCombo) {
      this.maxCombo = this.combo;
    }
    
    // 計算基礎分
    const basePoints = this.config.basePoints;
    
    // 計算速度加成 (0-30分，根據回答時間遞減)
    const speedBonus = Math.max(0, 
      Math.round((this.config.speedThreshold - answerTimeSeconds) * 2)
    );
    
    // 計算 Combo 加成
    const comboBonus = (this.combo - 1) * this.config.comboMultiplier;
    
    // 總分
    const points = basePoints + Math.min(speedBonus, this.config.maxSpeedBonus) + comboBonus;
    
    // 更新總分
    this.score += points;
    
    // 記錄歷史
    this.history.push({
      points,
      basePoints,
      speedBonus,
      comboBonus,
      combo: this.combo,
      answerTime: answerTimeSeconds,
      timestamp: Date.now()
    });
    
    // 觸發回調
    if (this.onScoreChange) {
      this.onScoreChange({
        points,
        totalScore: this.score,
        speedBonus,
        comboBonus
      });
    }
    
    if (this.onComboChange) {
      this.onComboChange(this.combo);
    }
    
    return {
      points,
      basePoints,
      speedBonus,
      comboBonus,
      totalScore: this.score,
      combo: this.combo,
      isCorrect: true
    };
  }

  // 獲取當前統計
  getStats() {
    return {
      score: this.score,
      combo: this.combo,
      maxCombo: this.maxCombo,
      correctStreak: this.correctStreak,
      wrongStreak: this.wrongStreak,
      totalAnswers: this.history.length
    };
  }

  // 獲取分數描述
  getScoreGrade() {
    if (this.score >= 500) return { grade: 'S', label: '傳說', color: '#fbbf24' };
    if (this.score >= 300) return { grade: 'A', label: '大師', color: '#22c55e' };
    if (this.score >= 150) return { grade: 'B', label: '高手', color: '#3b82f6' };
    if (this.score >= 50) return { grade: 'C', label: '入門', color: '#8b5cf6' };
    return { grade: 'D', label: '新手', color: '#94a3b8' };
  }

  // 計算最終獎勵
  calculatePerfectBonus(correctCount, totalCount) {
    if (correctCount === totalCount) {
      const bonus = this.config.perfectBonus;
      this.score += bonus;
      return { bonus, message: '完美通關!' };
    }
    return { bonus: 0, message: '' };
  }

  // 計算準確率獎勵
  calculateAccuracyBonus(accuracy) {
    if (accuracy >= this.config.accuracyThreshold) {
      const bonus = Math.round((accuracy - 50) / 10) * 10;
      this.score += bonus;
      return { bonus, message: `準確率獎勵 +${bonus}` };
    }
    return { bonus: 0, message: '' };
  }

  // 獲取總分
  getScore() {
    return this.score;
  }

  // 獲取最大 Combo
  getMaxCombo() {
    return this.maxCombo;
  }

  // 獲取歷史
  getHistory() {
    return [...this.history];
  }

  // 設置回調
  setScoreChangeHandler(handler) {
    this.onScoreChange = handler;
  }

  setComboChangeHandler(handler) {
    this.onComboChange = handler;
  }

  // 重置
  reset() {
    this.score = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.correctStreak = 0;
    this.wrongStreak = 0;
    this.history = [];
  }

  // 保存到 localStorage
  save() {
    try {
      localStorage.setItem('geoexpert_scores', JSON.stringify({
        score: this.score,
        maxCombo: this.maxCombo,
        history: this.history.slice(-100) // 只保存最近100條
      }));
    } catch (e) {
      // 存儲不可用
    }
  }

  // 從 localStorage 恢復
  load() {
    try {
      const saved = localStorage.getItem('geoexpert_scores');
      if (saved) {
        const data = JSON.parse(saved);
        return data;
      }
    } catch (e) {
      // 讀取失敗
    }
    return null;
  }

  // 獲取高分榜
  getLeaderboard() {
    try {
      const leaderboard = localStorage.getItem('geoexpert_leaderboard');
      return leaderboard ? JSON.parse(leaderboard) : [];
    } catch (e) {
      return [];
    }
  }

  // 添加到高分榜
  addToLeaderboard(playerName, score, accuracy) {
    try {
      const leaderboard = this.getLeaderboard();
      leaderboard.push({
        name: playerName,
        score,
        accuracy,
        date: new Date().toISOString()
      });
      leaderboard.sort((a, b) => b.score - a.score);
      localStorage.setItem('geoexpert_leaderboard', JSON.stringify(leaderboard.slice(0, 10)));
      return leaderboard.slice(0, 10);
    } catch (e) {
      return [];
    }
  }
}
