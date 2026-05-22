// Data Loader - 資料載入器 + localStorage 快取
export class DataLoader {
  constructor() {
    this.countries = [];
    this.countriesGeo = [];
    this.loading = false;
    this.cacheKey = 'geoexpert_data_cache';
    this.cacheExpiry = 24 * 60 * 60 * 1000; // 24小時
  }

  // 載入所有資料
  async loadAll() {
    this.loading = true;
    
    try {
      // 直接使用 fallback 數數據（屬性資料）
      // GeoJSON 地圖數據將由 app.js 的 renderMap() 單獨載入
      this.countries = this.loadFallbackData().countries;
      this.loading = false;
      return { countries: this.countries, countriesGeo: this.countriesGeo };
      
    } catch (error) {
      console.error('Failed to load data:', error);
      this.loading = false;
      return this.loadFallbackData();
    }
  }

  // 獲取國家屬性（國旗、首都等）
  getCountryAttributes(id) {
    const attributes = {
      // 主要國家示例
      'USA': { flag: '🇺🇸', capital: 'Washington D.C.', currency: 'US Dollar ($)', population: 331000000, facts: ['Has 50 states', 'Third largest country by area'] },
      'GBR': { flag: '🇬🇧', capital: 'London', currency: 'Pound Sterling (£)', population: 67886011, facts: ['Island nation', 'Invented many sports'] },
      'FRA': { flag: '🇫🇷', capital: 'Paris', currency: 'Euro (€)', population: 67390000, facts: ['Most visited country', 'Home to Eiffel Tower'] },
      'DEU': { flag: '🇩🇪', capital: 'Berlin', currency: 'Euro (€)', population: 83783942, facts: ['Largest economy in Europe', 'Known for beer and sausages'] },
      'JPN': { flag: '🇯🇵', capital: 'Tokyo', currency: 'Yen (¥)', population: 126476461, facts: ['Land of the Rising Sun', 'Made of 6,852 islands'] },
      'CHN': { flag: '🇨🇳', capital: 'Beijing', currency: 'Yuan (¥)', population: 1439323776, facts: ['Most populous country', 'Great Wall spans 21,196 km'] },
      'IND': { flag: '🇮🇳', capital: 'New Delhi', currency: 'Indian Rupee (₹)', population: 1380004385, facts: ['7th largest by area', 'Taj Mahal is one of the 7 Wonders'] },
      'BRA': { flag: '🇧🇷', capital: 'Brasília', currency: 'Real (R$)', population: 212559417, facts: ['Largest country in South America', 'Amazon rainforest'] },
      'AUS': { flag: '🇦🇺', capital: 'Canberra', currency: 'Australian Dollar ($)', population: 25499884, facts: ['Driest inhabited continent', 'Home to unique wildlife'] },
      'CAN': { flag: '🇨🇦', capital: 'Ottawa', currency: 'Canadian Dollar ($)', population: 37742154, facts: ['2nd largest country by area', 'Has the longest coastline'] },
      'RUS': { flag: '🇷🇺', capital: 'Moscow', currency: 'Ruble (₽)', population: 145934462, facts: ['Largest country by area', 'Spans 11 time zones'] },
      'ZAF': { flag: '🇿🇦', capital: 'Pretoria', currency: 'Rand (R)', population: 59308690, facts: ['Has 3 capitals', 'Known as Rainbow Nation'] },
      'MEX': { flag: '🇲🇽', capital: 'Mexico City', currency: 'Mexican Peso ($)', population: 128932753, facts: ['Home of tacos and burritos', 'Ancient Mayan civilization'] },
      'KOR': { flag: '🇰🇷', capital: 'Seoul', currency: 'Won (₩)', population: 51269185, facts: ['High tech nation', 'K-pop world famous'] },
      'ITA': { flag: '🇮🇹', capital: 'Rome', currency: 'Euro (€)', population: 60461826, facts: ['Home of Pizza', 'Has more UNESCO sites than any country'] },
      'ESP': { flag: '🇪🇸', capital: 'Madrid', currency: 'Euro (€)', population: 46754778, facts: ['Famous for siesta', 'Paella originates here'] },
      'ARG': { flag: '🇦🇷', capital: 'Buenos Aires', currency: 'Peso ($)', population: 45195774, facts: ['Home of tango', 'Has igloos in the south'] },
      'EGY': { flag: '🇪🇬', capital: 'Cairo', currency: 'Egyptian Pound (£)', population: 102334404, facts: ['Pyramids of Giza', 'Nile River flows north'] },
      'NZL': { flag: '🇳🇿', capital: 'Wellington', currency: 'NZ Dollar ($)', population: 4822233, facts: ['First country to give women the vote', 'Home of Lord of the Rings filming'] },
      'NLD': { flag: '🇳🇱', capital: 'Amsterdam', currency: 'Euro (€)', population: 17134872, facts: ['Known for tulips', 'Has more bicycles than people'] }
    };
    
    return attributes[id] || {
      flag: '🏳️',
      capital: 'Unknown',
      currency: 'Unknown',
      population: 0,
      facts: []
    };
  }

  // 處理地理資料
  processGeoData(worldData) {
    const countries = [];
    
    if (worldData && worldData.features) {
      worldData.features.forEach(feature => {
        const id = feature.properties?.iso_a3 || 
                   feature.properties?.ISO_A3 || 
                   feature.id;
        
        if (id && id !== '-99') {
          countries.push({
            id,
            name: feature.properties?.name || 
                  feature.properties?.NAME || 
                  feature.properties?.ADMIN || 
                  'Unknown',
            region: this.getRegionFromId(id),
            subregion: feature.properties?.subregion || feature.properties?.region_un || '',
            path: null, // 將由 renderer 生成
            properties: feature.properties
          });
        }
      });
    }
    
    return countries;
  }

  // 根據 ID 判斷地區
  getRegionFromId(id) {
    const regionMap = {
      // Africa
      'DZA': 'Africa', 'AGO': 'Africa', 'BEN': 'Africa', 'BWA': 'Africa', 'BFA': 'Africa',
      'BDI': 'Africa', 'CMR': 'Africa', 'CPV': 'Africa', 'CAF': 'Africa', 'TCD': 'Africa',
      'COM': 'Africa', 'COG': 'Africa', 'COD': 'Africa', 'CIV': 'Africa', 'DJI': 'Africa',
      'EGY': 'Africa', 'GNQ': 'Africa', 'ERI': 'Africa', 'ETH': 'Africa', 'GAB': 'Africa',
      'GMB': 'Africa', 'GHA': 'Africa', 'GIN': 'Africa', 'GNB': 'Africa', 'KEN': 'Africa',
      'LSO': 'Africa', 'LBR': 'Africa', 'LBY': 'Africa', 'MDG': 'Africa', 'MWI': 'Africa',
      'MLI': 'Africa', 'MRT': 'Africa', 'MUS': 'Africa', 'MAR': 'Africa', 'MOZ': 'Africa',
      'NAM': 'Africa', 'NER': 'Africa', 'NGA': 'Africa', 'RWA': 'Africa', 'STP': 'Africa',
      'SEN': 'Africa', 'SYC': 'Africa', 'SLE': 'Africa', 'SOM': 'Africa', 'ZAF': 'Africa',
      'SSD': 'Africa', 'SDN': 'Africa', 'SWZ': 'Africa', 'TZA': 'Africa', 'TGO': 'Africa',
      'TUN': 'Africa', 'UGA': 'Africa', 'ZMB': 'Africa', 'ZWE': 'Africa',
      
      // Americas
      'USA': 'Americas', 'CAN': 'Americas', 'MEX': 'Americas', 'GTM': 'Americas', 'BLZ': 'Americas',
      'SLV': 'Americas', 'HND': 'Americas', 'NIC': 'Americas', 'CRI': 'Americas', 'PAN': 'Americas',
      'COL': 'Americas', 'VEN': 'Americas', 'GUY': 'Americas', 'SUR': 'Americas', 'BRA': 'Americas',
      'ECU': 'Americas', 'PER': 'Americas', 'BOL': 'Americas', 'PRY': 'Americas', 'URY': 'Americas',
      'ARG': 'Americas', 'CHL': 'Americas',
      
      // Asia
      'CHN': 'Asia', 'JPN': 'Asia', 'KOR': 'Asia', 'PRK': 'Asia', 'MNG': 'Asia',
      'TWN': 'Asia', 'HKG': 'Asia', 'MAC': 'Asia', 'IND': 'Asia', 'PAK': 'Asia',
      'BGD': 'Asia', 'LKA': 'Asia', 'NPL': 'Asia', 'BTN': 'Asia', 'AFG': 'Asia',
      'IRN': 'Asia', 'IRQ': 'Asia', 'SAU': 'Asia', 'YEM': 'Asia', 'OMN': 'Asia',
      'ARE': 'Asia', 'QAT': 'Asia', 'BHR': 'Asia', 'KWT': 'Asia', 'JOR': 'Asia',
      'ISR': 'Asia', 'LBN': 'Asia', 'SYR': 'Asia', 'TUR': 'Asia', 'CYP': 'Asia',
      'RUS': 'Europe', 'KAZ': 'Asia', 'KGZ': 'Asia', 'TJK': 'Asia', 'TKM': 'Asia',
      'UZB': 'Asia', 'THA': 'Asia', 'MYS': 'Asia', 'SGP': 'Asia', 'IDN': 'Asia',
      'PHL': 'Asia', 'BRN': 'Asia', 'VNM': 'Asia', 'LAO': 'Asia', 'MMR': 'Asia',
      'KHM': 'Asia', 'TLS': 'Asia', 'PNG': 'Oceania',
      
      // Europe
      'GBR': 'Europe', 'FRA': 'Europe', 'DEU': 'Europe', 'ITA': 'Europe', 'ESP': 'Europe',
      'PRT': 'Europe', 'NLD': 'Europe', 'BEL': 'Europe', 'CHE': 'Europe', 'AUT': 'Europe',
      'SWE': 'Europe', 'NOR': 'Europe', 'DNK': 'Europe', 'FIN': 'Europe', 'ISL': 'Europe',
      'IRL': 'Europe', 'POL': 'Europe', 'CZE': 'Europe', 'SVK': 'Europe', 'HUN': 'Europe',
      'ROU': 'Europe', 'BGR': 'Europe', 'GRC': 'Europe', 'HRV': 'Europe', 'SVN': 'Europe',
      'SRB': 'Europe', 'BIH': 'Europe', 'MNE': 'Europe', 'ALB': 'Europe', 'MKD': 'Europe',
      'EST': 'Europe', 'LVA': 'Europe', 'LTU': 'Europe', 'UKR': 'Europe', 'BLR': 'Europe',
      'MDA': 'Europe', 'GEO': 'Europe', 'ARM': 'Europe', 'AZE': 'Europe',
      
      // Oceania
      'AUS': 'Oceania', 'NZL': 'Oceania', 'FJI': 'Oceania', 'PNG': 'Oceania',
      'SLB': 'Oceania', 'VUT': 'Oceania', 'WSM': 'Oceania', 'TON': 'Oceania',
      'FSM': 'Oceania', 'KIR': 'Oceania', 'MHL': 'Oceania', 'NRU': 'Oceania',
      'PLW': 'Oceania', 'TUV': 'Oceania'
    };
    
    return regionMap[id] || 'Unknown';
  }

  // 從網路獲取世界地圖
  async fetchWorldData() {
    try {
      // 使用 Natural Earth 數據 (GeoJSON)
      const response = await fetch('https://raw.githubusercontent.com/datasets/geo-countries/master/data/countries.geojson');
      if (!response.ok) throw new Error('Network response was not ok');
      return await response.json();
    } catch (error) {
      // 如果網路失敗，返回內嵌的最小資料
      return this.getMinimalGeoData();
    }
  }

  // 最小地理資料（備用）
  getMinimalGeoData() {
    return {
      type: 'FeatureCollection',
      features: []
    };
  }

  // 從緩存載入
  loadFromCache() {
    try {
      const cached = localStorage.getItem(this.cacheKey);
      if (cached) {
        const data = JSON.parse(cached);
        if (data.timestamp && Date.now() - data.timestamp < this.cacheExpiry) {
          return data;
        }
      }
    } catch (e) {
      // 讀取失敗
    }
    return null;
  }

  // 保存到緩存
  saveToCache() {
    try {
      localStorage.setItem(this.cacheKey, JSON.stringify({
        timestamp: Date.now(),
        countries: this.countries,
        countriesGeo: this.countriesGeo
      }));
    } catch (e) {
      // 保存失敗
    }
  }

  // 載入備用資料
  loadFallbackData() {
    // 返回示範國家列表
    this.countries = [
      { id: 'USA', name: 'United States', region: 'Americas', flag: '🇺🇸', capital: 'Washington D.C.', population: 331000000 },
      { id: 'GBR', name: 'United Kingdom', region: 'Europe', flag: '🇬🇧', capital: 'London', population: 67886011 },
      { id: 'FRA', name: 'France', region: 'Europe', flag: '🇫🇷', capital: 'Paris', population: 67390000 },
      { id: 'DEU', name: 'Germany', region: 'Europe', flag: '🇩🇪', capital: 'Berlin', population: 83783942 },
      { id: 'JPN', name: 'Japan', region: 'Asia', flag: '🇯🇵', capital: 'Tokyo', population: 126476461 },
      { id: 'CHN', name: 'China', region: 'Asia', flag: '🇨🇳', capital: 'Beijing', population: 1439323776 },
      { id: 'IND', name: 'India', region: 'Asia', flag: '🇮🇳', capital: 'New Delhi', population: 1380004385 },
      { id: 'BRA', name: 'Brazil', region: 'Americas', flag: '🇧🇷', capital: 'Brasília', population: 212559417 },
      { id: 'AUS', name: 'Australia', region: 'Oceania', flag: '🇦🇺', capital: 'Canberra', population: 25499884 },
      { id: 'CAN', name: 'Canada', region: 'Americas', flag: '🇨🇦', capital: 'Ottawa', population: 37742154 },
      { id: 'RUS', name: 'Russia', region: 'Europe', flag: '🇷🇺', capital: 'Moscow', population: 145934462 },
      { id: 'ZAF', name: 'South Africa', region: 'Africa', flag: '🇿🇦', capital: 'Pretoria', population: 59308690 },
      { id: 'MEX', name: 'Mexico', region: 'Americas', flag: '🇲🇽', capital: 'Mexico City', population: 128932753 },
      { id: 'KOR', name: 'South Korea', region: 'Asia', flag: '🇰🇷', capital: 'Seoul', population: 51269185 },
      { id: 'ITA', name: 'Italy', region: 'Europe', flag: '🇮🇹', capital: 'Rome', population: 60461826 },
      { id: 'ESP', name: 'Spain', region: 'Europe', flag: '🇪🇸', capital: 'Madrid', population: 46754778 },
      { id: 'ARG', name: 'Argentina', region: 'Americas', flag: '🇦🇷', capital: 'Buenos Aires', population: 45195774 },
      { id: 'EGY', name: 'Egypt', region: 'Africa', flag: '🇪🇬', capital: 'Cairo', population: 102334404 },
      { id: 'NZL', name: 'New Zealand', region: 'Oceania', flag: '🇳🇿', capital: 'Wellington', population: 4822233 },
      { id: 'NLD', name: 'Netherlands', region: 'Europe', flag: '🇳🇱', capital: 'Amsterdam', population: 17134872 }
    ];
    
    this.countriesGeo = this.countries;
    
    return { countries: this.countries, countriesGeo: this.countriesGeo };
  }

  getCountries() {
    return this.countries;
  }

  getCountriesGeo() {
    return this.countriesGeo;
  }

  isLoading() {
    return this.loading;
  }

  // 清除緩存
  clearCache() {
    try {
      localStorage.removeItem(this.cacheKey);
    } catch (e) {
      // 清除失敗
    }
  }
}
