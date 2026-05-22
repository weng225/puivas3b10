// Zoom & Pan Manager - 縮放和平移管理
export class ZoomPanManager {
  constructor(svg, projection) {
    this.svg = svg;
    this.projection = projection;
    this.zoomBehavior = null;
    this.currentTransform = d3.zoomIdentity;
    this.minScale = 0.5;
    this.maxScale = 8;
    
    // 回調函數
    this.onZoom = null;
    this.onPan = null;
  }

  init() {
    // 創建縮放行為
    this.zoomBehavior = d3.zoom()
      .scaleExtent([this.minScale, this.maxScale])
      .on('zoom', (event) => this.handleZoom(event));
    
    // 綁定到 SVG
    d3.select(this.svg).call(this.zoomBehavior);
    
    // 禁用雙擊縮放（使用自定義實現）
    d3.select(this.svg).on('dblclick.zoom', null);
    
    // 雙擊放大
    d3.select(this.svg).on('dblclick', () => {
      this.zoomIn();
    });
    
    return this;
  }

  handleZoom(event) {
    this.currentTransform = event.transform;
    
    // 應用變換到地理組
    const geoGroup = this.svg.querySelector('.geo-group');
    if (geoGroup) {
      geoGroup.setAttribute('transform', event.transform);
    }
    
    // 觸發回調
    if (this.onZoom) {
      this.onZoom(event.transform);
    }
  }

  zoomIn() {
    d3.select(this.svg)
      .transition()
      .duration(300)
      .call(this.zoomBehavior.scaleBy, 1.5);
  }

  zoomOut() {
    d3.select(this.svg)
      .transition()
      .duration(300)
      .call(this.zoomBehavior.scaleBy, 0.67);
  }

  zoomToFeature(feature, padding = 50) {
    const bounds = this.getFeatureBounds(feature);
    const svgRect = this.svg.getBoundingClientRect();
    
    const width = bounds.maxX - bounds.minX;
    const height = bounds.maxY - bounds.minY;
    
    const scale = Math.min(
      (svgRect.width - padding * 2) / width,
      (svgRect.height - padding * 2) / height,
      this.maxScale
    );
    
    const centerX = (bounds.minX + bounds.maxX) / 2;
    const centerY = (bounds.minY + bounds.maxY) / 2;
    
    const translateX = svgRect.width / 2 - centerX * scale;
    const translateY = svgRect.height / 2 - centerY * scale;
    
    d3.select(this.svg)
      .transition()
      .duration(750)
      .call(
        this.zoomBehavior.transform,
        d3.zoomIdentity.translate(translateX, translateY).scale(scale)
      );
  }

  getFeatureBounds(feature) {
    const path = d3.geoPath().projection(this.projection);
    const bounds = path.bounds(feature);
    
    return {
      minX: bounds[0][0],
      minY: bounds[0][1],
      maxX: bounds[1][0],
      maxY: bounds[1][1]
    };
  }

  reset() {
    d3.select(this.svg)
      .transition()
      .duration(500)
      .call(this.zoomBehavior.transform, d3.zoomIdentity);
  }

  setMinScale(scale) {
    this.minScale = scale;
    this.zoomBehavior.scaleExtent([this.minScale, this.maxScale]);
  }

  setMaxScale(scale) {
    this.maxScale = scale;
    this.zoomBehavior.scaleExtent([this.minScale, this.maxScale]);
  }

  getScale() {
    return this.currentTransform.k;
  }

  getTranslate() {
    return [this.currentTransform.x, this.currentTransform.y];
  }

  setZoomHandler(handler) {
    this.onZoom = handler;
  }

  enable(enabled) {
    d3.select(this.svg).attr('pointer-events', enabled ? 'all' : 'none');
  }

  // 動畫到指定國家
  animateToCountry(geoPath) {
    const bounds = this.getFeatureBounds(geoPath);
    const svgRect = this.svg.getBoundingClientRect();
    
    const padding = 100;
    const width = bounds.maxX - bounds.minX;
    const height = bounds.maxY - bounds.minY;
    
    // 確保有最小尺寸
    const effectiveWidth = Math.max(width, 50);
    const effectiveHeight = Math.max(height, 50);
    
    const scale = Math.min(
      (svgRect.width - padding * 2) / effectiveWidth,
      (svgRect.height - padding * 2) / effectiveHeight,
      4
    );
    
    const centerX = (bounds.minX + bounds.maxX) / 2;
    const centerY = (bounds.minY + bounds.maxY) / 2;
    
    const translateX = svgRect.width / 2 - centerX * scale;
    const translateY = svgRect.height / 2 - centerY * scale;
    
    d3.select(this.svg)
      .transition()
      .duration(600)
      .ease(d3.easeCubicInOut)
      .call(
        this.zoomBehavior.transform,
        d3.zoomIdentity.translate(translateX, translateY).scale(scale)
      );
  }
}
