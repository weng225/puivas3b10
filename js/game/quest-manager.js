// Quest Manager - 題目池管理 + Fisher-Yates 洗牌算法
export class QuestManager {
  constructor() {
    this.pool = [];
    this.currentIndex = 0;
    this.totalQuestions = 0;
    this.answeredQuestions = 0;
    this.correctAnswers = 0;
    this.wrongAnswers = 0;
    this.currentQuestion = null;
    this.difficulty = 'normal';
    
    // 難度設置
    this.difficultySettings = {
      easy: { timeLimit: 20, points: 5, speedBonus: true },
      normal: { timeLimit: 15, points: 10, speedBonus: true },
      hard: { timeLimit: 10, points: 15, speedBonus: true }
    };
    
    // 回調函數
    this.onQuestionChange = null;
    this.onAnswerResult = null;
    this.onQuizComplete = null;
  }

  // Fisher-Yates 洗牌算法
  shuffle(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  // 初始化題目池
  initPool(countries, count = 10) {
    const questionCount = Math.min(count, countries.length);
    const shuffledCountries = this.shuffle(countries);
    this.pool = shuffledCountries.slice(0, questionCount);
    this.totalQuestions = questionCount;
    this.currentIndex = 0;
    this.answeredQuestions = 0;
    this.correctAnswers = 0;
    this.wrongAnswers = 0;
    
    if (this.pool.length > 0) {
      this.currentQuestion = this.pool[this.currentIndex];
    }
    
    return this;
  }

  getCurrentQuestion() {
    return {
      ...this.currentQuestion,
      questionNumber: this.currentIndex + 1,
      totalQuestions: this.totalQuestions,
      progress: `${this.currentIndex + 1}/${this.totalQuestions}`
    };
  }

  checkAnswer(clickedId) {
    if (!this.currentQuestion) {
      return { correct: false, message: 'No active question' };
    }
    
    const isCorrect = clickedId === this.currentQuestion.id;
    this.answeredQuestions++;
    
    if (isCorrect) {
      this.correctAnswers++;
    } else {
      this.wrongAnswers++;
    }
    
    const result = {
      correct: isCorrect,
      clickedId,
      correctId: this.currentQuestion.id,
      correctCountry: this.currentQuestion,
      stats: this.getStats()
    };
    
    if (this.currentIndex < this.pool.length - 1) {
      this.currentIndex++;
      this.currentQuestion = this.pool[this.currentIndex];
      
      if (this.onQuestionChange) {
        this.onQuestionChange(this.getCurrentQuestion());
      }
    } else {
      this.currentQuestion = null;
      
      if (this.onQuizComplete) {
        this.onQuizComplete(this.getFinalStats());
      }
    }
    
    if (this.onAnswerResult) {
      this.onAnswerResult(result);
    }
    
    return result;
  }

  findCountryById(id) {
    return this.pool.find(c => c.id === id);
  }

  getStats() {
    return {
      totalQuestions: this.totalQuestions,
      answeredQuestions: this.answeredQuestions,
      correctAnswers: this.correctAnswers,
      wrongAnswers: this.wrongAnswers,
      accuracy: this.answeredQuestions > 0 
        ? Math.round((this.correctAnswers / this.answeredQuestions) * 100) : 0,
      remaining: this.totalQuestions - this.currentIndex
    };
  }

  getFinalStats() {
    return {
      totalQuestions: this.totalQuestions,
      correctAnswers: this.correctAnswers,
      wrongAnswers: this.wrongAnswers,
      accuracy: this.totalQuestions > 0 
        ? Math.round((this.correctAnswers / this.totalQuestions) * 100) : 0,
      perfect: this.correctAnswers === this.totalQuestions
    };
  }

  getDifficultySettings() {
    return this.difficultySettings[this.difficulty];
  }

  setDifficulty(difficulty) {
    if (this.difficultySettings[difficulty]) {
      this.difficulty = difficulty;
    }
  }

  setQuestionChangeHandler(handler) {
    this.onQuestionChange = handler;
  }

  setAnswerResultHandler(handler) {
    this.onAnswerResult = handler;
  }

  setQuizCompleteHandler(handler) {
    this.onQuizComplete = handler;
  }

  reset() {
    this.currentIndex = 0;
    this.answeredQuestions = 0;
    this.correctAnswers = 0;
    this.wrongAnswers = 0;
    this.currentQuestion = this.pool[0] || null;
  }

  restart() {
    this.pool = this.shuffle(this.pool);
    this.reset();
    return this.getCurrentQuestion();
  }

  isComplete() {
    return this.currentQuestion === null && this.answeredQuestions >= this.totalQuestions;
  }
}
