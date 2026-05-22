// Learning Modal - 學習詳情彈窗
export class LearningModal {
  constructor() {
    this.overlay = null;
    this.modal = null;
    this.isOpen = false;
  }

  init() {
    this.createModal();
    return this;
  }

  createModal() {
    // 創建 overlay
    this.overlay = document.createElement('div');
    this.overlay.className = 'modal-overlay';
    
    // 創建 modal
    this.modal = document.createElement('div');
    this.modal.className = 'learning-modal';
    
    this.overlay.appendChild(this.modal);
    document.body.appendChild(this.overlay);
    
    // 點擊外部關閉
    this.overlay.addEventListener('click', (e) => {
      if (e.target === this.overlay) {
        this.close();
      }
    });
    
    // ESC 鍵關閉
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen) {
        this.close();
      }
    });
  }

  open(countryData) {
    if (!countryData) return;
    
    this.renderContent(countryData);
    this.overlay.classList.add('active');
    this.isOpen = true;
    
    // 禁用背景滾動
    document.body.style.overflow = 'hidden';
  }

  close() {
    this.overlay.classList.remove('active');
    this.isOpen = false;
    
    // 恢復背景滾動
    document.body.style.overflow = '';
  }

  renderContent(country) {
    this.modal.innerHTML = `
      <div class="modal-header">
        <div class="country-info">
          <div class="country-flag">${country.flag || '🏳️'}</div>
          <h2 class="country-name">${country.name}</h2>
          <p class="country-native">${country.nativeName || country.name}</p>
        </div>
        <button class="modal-close" aria-label="Close">×</button>
      </div>
      
      <div class="modal-body">
        <div class="info-grid">
          <div class="info-item">
            <div class="info-label">Capital</div>
            <div class="info-value capital">${country.capital || 'Unknown'}</div>
          </div>
          <div class="info-item">
            <div class="info-label">Population</div>
            <div class="info-value population">${this.formatPopulation(country.population)}</div>
          </div>
          <div class="info-item">
            <div class="info-label">Region</div>
            <div class="info-value">${country.region || 'Unknown'}</div>
          </div>
          <div class="info-item">
            <div class="info-label">Subregion</div>
            <div class="info-value">${country.subregion || 'Unknown'}</div>
          </div>
        </div>
        
        <div class="info-grid">
          <div class="info-item">
            <div class="info-label">Area</div>
            <div class="info-value">${this.formatArea(country.area)}</div>
          </div>
          <div class="info-item">
            <div class="info-label">Currency</div>
            <div class="info-value">${country.currency || 'Unknown'}</div>
          </div>
        </div>
        
        <div class="location-section">
          <h3 class="section-title">
            <span>📍</span> Coordinates
          </h3>
          <div class="coordinates">
            <span>Lat: ${country.latitude?.toFixed(2) || 'N/A'}°</span>
            <span>Lng: ${country.longitude?.toFixed(2) || 'N/A'}°</span>
          </div>
        </div>
        
        ${country.facts && country.facts.length > 0 ? `
          <div class="facts-section">
            <h3 class="section-title">
              <span>💡</span> Fun Facts
            </h3>
            <div class="facts-list">
              ${country.facts.map(fact => `
                <div class="fact-item">
                  <span class="fact-icon">•</span>
                  <span class="fact-text">${fact}</span>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
    
    // 綁定關閉按鈕
    const closeBtn = this.modal.querySelector('.modal-close');
    closeBtn.addEventListener('click', () => this.close());
  }

  formatPopulation(pop) {
    if (!pop) return 'Unknown';
    if (pop >= 1e9) return `${(pop / 1e9).toFixed(2)}B`;
    if (pop >= 1e6) return `${(pop / 1e6).toFixed(2)}M`;
    if (pop >= 1e3) return `${(pop / 1e3).toFixed(1)}K`;
    return pop.toString();
  }

  formatArea(area) {
    if (!area) return 'Unknown';
    if (area >= 1e6) return `${(area / 1e6).toFixed(2)}M km²`;
    if (area >= 1e3) return `${(area / 1e3).toFixed(1)}K km²`;
    return `${area} km²`;
  }

  isVisible() {
    return this.isOpen;
  }
}
