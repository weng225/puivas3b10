// Interaction Layer - 處理地圖交互（hover、click、選取）
export class InteractionLayer {
  constructor(svg, countries) {
    this.svg = svg;
    this.countries = countries || [];
    this.selectedCountry = null;
    this.hoveredCountry = null;
    
    // 回調函數
    this.onCountryClick = null;
    this.onCountryHover = null;
    this.onCountryLeave = null;
    
    // 工具提示元素
    this.tooltip = null;
    this.tooltipTimeout = null;
  }

  init() {
    this.bindEvents();
    this.createTooltip();
    return this;
  }

  createTooltip() {
    this.tooltip = document.createElement('div');
    this.tooltip.className = 'tooltip';
    this.svg.parentElement.appendChild(this.tooltip);
  }

  bindEvents() {
    const countryElements = this.svg.querySelectorAll('.country');
    
    countryElements.forEach(element => {
      // 點擊事件
      element.addEventListener('click', (e) => {
        e.stopPropagation();
        this.handleClick(element);
      });
      
      // 懸停事件
      element.addEventListener('mouseenter', (e) => {
        this.handleHover(element, e);
      });
      
      element.addEventListener('mousemove', (e) => {
        this.updateTooltipPosition(e);
      });
      
      element.addEventListener('mouseleave', () => {
        this.handleLeave(element);
      });
      
      // 鍵盤事件（無障礙）
      element.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.handleClick(element);
        }
      });
    });
    
    // 點擊地圖空白處取消選中
    this.svg.addEventListener('click', (e) => {
      if (e.target === this.svg || e.target.classList.contains('geo-group')) {
        this.clearSelection();
      }
    });
  }

  handleClick(element) {
    const countryId = element.getAttribute('data-id');
    const countryData = this.getCountryData(countryId);
    
    // 清除之前的選中狀態
    this.svg.querySelectorAll('.country.selected').forEach(el => {
      el.classList.remove('selected');
    });
    
    // 設置新選中
    element.classList.add('selected');
    this.selectedCountry = countryId;
    
    // 觸發回調
    if (this.onCountryClick && countryData) {
      this.onCountryClick(countryData, element);
    }
  }

  handleHover(element, event) {
    const countryId = element.getAttribute('data-id');
    const countryData = this.getCountryData(countryId);
    
    // 防止重複觸發
    if (this.hoveredCountry === countryId) return;
    
    this.hoveredCountry = countryId;
    element.classList.add('hover');
    
    // 顯示工具提示
    if (countryData && countryData.name) {
      this.showTooltip(countryData.name, event);
    }
    
    // 觸發回調
    if (this.onCountryHover) {
      this.onCountryHover(countryData, element);
    }
  }

  handleLeave(element) {
    const countryId = element.getAttribute('data-id');
    
    element.classList.remove('hover');
    this.hoveredCountry = null;
    this.hideTooltip();
    
    // 觸發回調
    if (this.onCountryLeave) {
      const countryData = this.getCountryData(countryId);
      this.onCountryLeave(countryData, element);
    }
  }

  showTooltip(text, event) {
    clearTimeout(this.tooltipTimeout);
    this.tooltip.textContent = text;
    this.tooltip.classList.add('visible');
    this.updateTooltipPosition(event);
  }

  hideTooltip() {
    this.tooltipTimeout = setTimeout(() => {
      this.tooltip.classList.remove('visible');
    }, 100);
  }

  updateTooltipPosition(event) {
    const container = this.svg.parentElement;
    const containerRect = container.getBoundingClientRect();
    
    let x = event.clientX - containerRect.left + 10;
    let y = event.clientY - containerRect.top - 30;
    
    // 防止工具提示超出容器
    const tooltipRect = this.tooltip.getBoundingClientRect();
    
    if (x + tooltipRect.width > containerRect.width) {
      x = event.clientX - containerRect.left - tooltipRect.width - 10;
    }
    
    if (y < 0) {
      y = event.clientY - containerRect.top + 20;
    }
    
    this.tooltip.style.left = `${x}px`;
    this.tooltip.style.top = `${y}px`;
  }

  getCountryData(id) {
    return this.countries.find(c => c.id === id);
  }

  clearSelection() {
    this.svg.querySelectorAll('.country.selected').forEach(el => {
      el.classList.remove('selected');
    });
    this.selectedCountry = null;
  }

  getSelectedCountry() {
    return this.selectedCountry;
  }

  setCountryClickHandler(handler) {
    this.onCountryClick = handler;
  }

  setCountryHoverHandler(handler) {
    this.onCountryHover = handler;
  }

  setCountryLeaveHandler(handler) {
    this.onCountryLeave = handler;
  }

  // 高亮答案
  showCorrect(id) {
    const el = this.getCountryElement(id);
    if (el) {
      el.classList.add('correct');
      setTimeout(() => el.classList.remove('correct'), 600);
    }
  }

  showWrong(id) {
    const el = this.getCountryElement(id);
    if (el) {
      el.classList.add('wrong');
      setTimeout(() => el.classList.remove('wrong'), 500);
    }
  }

  getCountryElement(id) {
    return this.svg.querySelector(`path[data-id="${id}"]`);
  }

  highlightCountry(id, addClass = 'highlight') {
    const el = this.getCountryElement(id);
    if (el) {
      el.classList.add(addClass);
    }
  }

  unhighlightCountry(id, removeClass = 'highlight') {
    const el = this.getCountryElement(id);
    if (el) {
      el.classList.remove(removeClass);
    }
  }

  // 更新國家數據
  updateCountries(countries) {
    this.countries = countries;
    this.bindEvents();
  }
}
