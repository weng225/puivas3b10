// SVG Renderer - 使用 D3.js 進行地理投影和路徑渲染
export class SVGRenderer {
  constructor(container, width = 960, height = 500) {
    this.container = container;
    this.width = width;
    this.height = height;
    this.svg = null;
    this.projection = null;
    this.pathGenerator = null;
    this.geoGroup = null;
    this.zoomBehavior = null;
  }

  init() {
    // 清除現有內容
    this.container.innerHTML = '';
    
    // 創建 SVG 元素
    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this.svg.setAttribute('id', 'world-map');
    this.svg.setAttribute('width', '100%');
    this.svg.setAttribute('height', '100%');
    this.svg.setAttribute('viewBox', `0 0 ${this.width} ${this.height}`);
    this.container.appendChild(this.svg);
    
    // 設置地理投影 - Natural Earth 投影
    this.projection = d3.geoNaturalEarth1()
      .scale(this.width / 5.5)
      .translate([this.width / 2, this.height / 2]);
    
    // 創建路徑生成器
    this.pathGenerator = d3.geoPath().projection(this.projection);
    
    // 創建地理組
    this.geoGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    this.geoGroup.setAttribute('class', 'geo-group');
    this.svg.appendChild(this.geoGroup);
    
    return this;
  }

  setZoomBehavior(zoomBehavior) {
    this.zoomBehavior = zoomBehavior;
    d3.select(this.svg).call(zoomBehavior);
  }

  renderCountries(countries) {
    if (!this.geoGroup) return;
    
    const group = this.geoGroup;
    
    // 清除現有國家
    const existingCountries = group.querySelectorAll('.country');
    existingCountries.forEach(c => c.remove());
    
    // 渲染每個國家
    countries.forEach(country => {
      if (country.path) {
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('class', 'country');
        path.setAttribute('d', country.path);
        path.setAttribute('data-id', country.id);
        path.setAttribute('data-name', country.name || '');
        path.setAttribute('fill', this.getRegionColor(country));
        
        // 設置 ARIA 標籤
        path.setAttribute('role', 'button');
        path.setAttribute('aria-label', country.name || 'Unknown');
        path.setAttribute('tabindex', '0');
        
        group.appendChild(path);
      }
    });
    
    return this;
  }

  getRegionColor(country) {
    // 根據地區設置不同顏色
    const regions = {
      'Africa': '#c4a484',
      'Americas': '#8fbc8f',
      'Asia': '#deb887',
      'Europe': '#87ceeb',
      'Oceania': '#f0e68c'
    };
    return regions[country.region] || '#e2e8f0';
  }

  // 獲取國家路徑的邊界框
  getBounds(feature) {
    return this.pathGenerator.bounds(feature);
  }

  // 獲取國家中心點
  getCentroid(feature) {
    return this.projection(d3.geoCentroid(feature));
  }

  // 將經緯度轉換為像素坐標
  project(lon, lat) {
    return this.projection([lon, lat]);
  }

  // 獲取特定國家的 DOM 元素
  getCountryElement(id) {
    return this.svg.querySelector(`path[data-id="${id}"]`);
  }

  // 高亮國家
  highlightCountry(id, highlight = true) {
    const el = this.getCountryElement(id);
    if (el) {
      el.classList.toggle('highlight', highlight);
    }
  }

  // 選中國家
  selectCountry(id) {
    // 清除所有選中狀態
    this.svg.querySelectorAll('.country.selected').forEach(el => {
      el.classList.remove('selected');
    });
    
    // 選中新國家
    const el = this.getCountryElement(id);
    if (el) {
      el.classList.add('selected');
      // 滾動視圖到該國家
      this.scrollToFeature(el);
    }
  }

  // 滾動視圖到特徵
  scrollToFeature(element) {
    const bbox = element.getBBox();
    const svgBBox = this.svg.getBBox();
    
    const scale = 0.8;
    const dx = this.width / 2 - (bbox.x + bbox.width / 2) * scale;
    const dy = this.height / 2 - (bbox.y + bbox.height / 2) * scale;
    
    if (this.zoomBehavior) {
      d3.select(this.svg)
        .transition()
        .duration(750)
        .call(this.zoomBehavior.transform, d3.zoomIdentity.translate(dx, dy).scale(scale));
    }
  }

  // 重置縮放
  resetZoom() {
    if (this.zoomBehavior) {
      d3.select(this.svg)
        .transition()
        .duration(500)
        .call(this.zoomBehavior.transform, d3.zoomIdentity);
    }
  }

  // 設置縮放級別
  setZoom(scale, translate = [0, 0]) {
    if (this.zoomBehavior) {
      d3.select(this.svg)
        .transition()
        .duration(300)
        .call(this.zoomBehavior.transform, d3.zoomIdentity.translate(translate[0], translate[1]).scale(scale));
    }
  }

  // 獲取 SVG 元素
  getSVG() {
    return this.svg;
  }

  // 獲取尺寸
  getSize() {
    return { width: this.width, height: this.height };
  }

  // 設置尺寸
  setSize(width, height) {
    this.width = width;
    this.height = height;
    if (this.svg) {
      this.svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    }
    // 重新初始化投影
    this.projection = d3.geoNaturalEarth1()
      .scale(width / 5.5)
      .translate([width / 2, height / 2]);
    this.pathGenerator = d3.geoPath().projection(this.projection);
  }
}
