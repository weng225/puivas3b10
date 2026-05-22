// Feedback System - 回饋系統（綠閃/抖動/震動）
export class FeedbackSystem {
  constructor(interactionLayer) {
    this.interaction = interactionLayer;
    this.feedbackOverlay = null;
    this.scorePopups = [];
  }

  init() {
    this.createFeedbackOverlay();
    return this;
  }

  createFeedbackOverlay() {
    this.feedbackOverlay = document.createElement('div');
    this.feedbackOverlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      pointer-events: none;
      z-index: 2000;
    `;
    document.body.appendChild(this.feedbackOverlay);
  }

  // 顯示正確答案回饋
  showCorrect(countryId, points = 0, mapContainer) {
    // 高亮正確國家
    this.interaction.showCorrect(countryId);
    
    // 顯示大拇指表情
    this.showEmoji('correct', '✅');
    
    // 播放聲音（如果需要）
    this.playSound('correct');
    
    // 顯示得分彈出
    if (points > 0 && mapContainer) {
      this.showScorePopup(points, mapContainer);
    }
    
    // 震動回饋（移動設備）
    if ('vibrate' in navigator) {
      navigator.vibrate(50);
    }
  }

  // 顯示錯誤答案回饋
  showWrong(countryId, correctCountryId, mapContainer) {
    // 高亮錯誤國家
    this.interaction.showWrong(countryId);
    
    // 高亮正確答案
    setTimeout(() => {
      this.interaction.showCorrect(correctCountryId);
    }, 400);
    
    // 顯示哭臉表情
    this.showEmoji('wrong', '❌');
    
    // 播放聲音
    this.playSound('wrong');
    
    // 設備震動
    if ('vibrate' in navigator) {
      navigator.vibrate([100, 50, 100]);
    }
    
    // 地圖容器搖晃
    if (mapContainer) {
      mapContainer.classList.add('shake');
      setTimeout(() => {
        mapContainer.classList.remove('shake');
      }, 500);
    }
  }

  // 顯示表情
  showEmoji(type, emoji) {
    const overlay = this.feedbackOverlay;
    overlay.innerHTML = '';
    
    const emojiEl = document.createElement('div');
    emojiEl.textContent = emoji;
    emojiEl.style.cssText = `
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%) scale(0);
      font-size: 8rem;
      text-shadow: 0 4px 20px rgba(0,0,0,0.5);
      animation: ${type === 'correct' ? 'emojiPop' : 'emojiShake'} 0.8s ease forwards;
    `;
    
    // 添加動畫關鍵幀
    if (!document.getElementById('feedback-animations')) {
      const style = document.createElement('style');
      style.id = 'feedback-animations';
      style.textContent = `
        @keyframes emojiPop {
          0% { transform: translate(-50%, -50%) scale(0); opacity: 0; }
          20% { transform: translate(-50%, -50%) scale(1.3); opacity: 1; }
          100% { transform: translate(-50%, -50%) scale(1); opacity: 0; }
        }
        @keyframes emojiShake {
          0%, 10%, 20%, 30%, 40% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
          5%, 15%, 25%, 35% { transform: translate(-60%, -50%) scale(1); }
          45% { transform: translate(-40%, -50%) scale(1); }
          100% { transform: translate(-50%, -50%) scale(1); opacity: 0; }
        }
      `;
      document.head.appendChild(style);
    }
    
    overlay.appendChild(emojiEl);
    
    setTimeout(() => {
      overlay.innerHTML = '';
    }, 800);
  }

  // 顯示得分彈出
  showScorePopup(points, mapContainer) {
    const popup = document.createElement('div');
    popup.className = 'score-popup';
    popup.textContent = `+${points}`;
    popup.style.cssText = `
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      font-size: 3rem;
      font-weight: 700;
      color: #fbbf24;
      text-shadow: 0 2px 10px rgba(0,0,0,0.5);
      animation: scoreFloat 1s ease forwards;
    `;
    
    if (!document.getElementById('score-animation')) {
      const style = document.createElement('style');
      style.id = 'score-animation';
      style.textContent = `
        @keyframes scoreFloat {
          0% { opacity: 1; transform: translate(-50%, -50%) scale(0.5); }
          20% { transform: translate(-50%, -60%) scale(1.2); }
          100% { opacity: 0; transform: translate(-50%, -150%) scale(1); }
        }
      `;
      document.head.appendChild(style);
    }
    
    mapContainer.appendChild(popup);
    
    setTimeout(() => {
      popup.remove();
    }, 1000);
  }

  // 播放音效
  playSound(type) {
    // 創建音頻上下文
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      if (type === 'correct') {
        oscillator.frequency.setValueAtTime(523.25, audioContext.currentTime); // C5
        oscillator.frequency.setValueAtTime(659.25, audioContext.currentTime + 0.1); // E5
        oscillator.frequency.setValueAtTime(783.99, audioContext.currentTime + 0.2); // G5
      } else {
        oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
        oscillator.frequency.setValueAtTime(150, audioContext.currentTime + 0.1);
      }
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.3);
    } catch (e) {
      // 音頻不可用，靜默失敗
    }
  }

  // Combo 提示動畫
  showCombo(combo) {
    if (combo < 2) return;
    
    const comboEl = document.createElement('div');
    comboEl.className = 'combo-indicator';
    comboEl.textContent = `${combo}x COMBO!`;
    comboEl.style.cssText = `
      position: fixed;
      top: 20%;
      left: 50%;
      transform: translateX(-50%);
      font-size: 2rem;
      font-weight: 700;
      color: ${combo >= 5 ? '#f59e0b' : '#22c55e'};
      text-shadow: 0 2px 10px rgba(0,0,0,0.5);
      animation: comboFlash 1s ease forwards;
      z-index: 3000;
    `;
    
    if (!document.getElementById('combo-animation')) {
      const style = document.createElement('style');
      style.id = 'combo-animation';
      style.textContent = `
        @keyframes comboFlash {
          0% { opacity: 0; transform: translateX(-50%) scale(0.5); }
          20% { opacity: 1; transform: translateX(-50%) scale(1.2); }
          80% { opacity: 1; }
          100% { opacity: 0; transform: translateX(-50%) translateY(-30px) scale(1); }
        }
      `;
      document.head.appendChild(style);
    }
    
    document.body.appendChild(comboEl);
    
    setTimeout(() => {
      comboEl.remove();
    }, 1000);
  }

  // 清理
  destroy() {
    if (this.feedbackOverlay) {
      this.feedbackOverlay.remove();
    }
  }
}
