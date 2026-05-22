// Coordinate Translator - 經緯度與像素坐標互轉
export class CoordinateTranslator {
  constructor(projection) {
    this.projection = projection;
  }

  setProjection(projection) {
    this.projection = projection;
  }

  // 經緯度轉像素坐標
  toPixel(lon, lat) {
    return this.projection([lon, lat]);
  }

  // 像素坐標轉經緯度
  toLngLat(x, y) {
    return this.projection.invert([x, y]);
  }

  // 格式化坐標顯示
  formatCoordinate(lon, lat, precision = 2) {
    const latDir = lat >= 0 ? 'N' : 'S';
    const lonDir = lon >= 0 ? 'E' : 'W';
    
    return {
      latitude: `${Math.abs(lat).toFixed(precision)}° ${latDir}`,
      longitude: `${Math.abs(lon).toFixed(precision)}° ${lonDir}`,
      raw: { lat, lon }
    };
  }

  // 計算兩點間的距離（公里）
  distance(point1, point2) {
    const R = 6371; // 地球半徑（公里）
    const dLat = this.toRad(point2.lat - point1.lat);
    const dLon = this.toRad(point2.lon - point1.lon);
    
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(this.toRad(point1.lat)) * Math.cos(this.toRad(point2.lat)) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    
    return R * c;
  }

  toRad(deg) {
    return deg * (Math.PI / 180);
  }

  // 獲取邊界框
  getBounds(geoJsonFeature) {
    const bounds = d3.geoBounds(geoJsonFeature);
    return {
      sw: { lat: bounds[0][1], lon: bounds[0][0] },
      ne: { lat: bounds[1][1], lon: bounds[1][0] }
    };
  }

  // 計算中心點
  getCenter(geoJsonFeature) {
    const centroid = d3.geoCentroid(geoJsonFeature);
    return {
      lat: centroid[1],
      lon: centroid[0]
    };
  }

  // 檢查點是否在特徵內
  containsPoint(geoJsonFeature, lon, lat) {
    return d3.geoContains(geoJsonFeature, [lon, lat]);
  }

  // 獲取區域名稱（根據坐標）
  getRegionName(lat, lon) {
    // 簡化的區域判斷
    if (lat >= -60 && lat <= 85) {
      if (lon >= -170 && lon <= -30) {
        if (lat > 15 && lon > -130) {
          return 'North America';
        }
        return 'South America';
      } else if (lon >= -30 && lon <= 60) {
        return 'Africa';
      } else if (lon >= 60 && lon <= 180) {
        if (lat >= 35) {
          return 'Asia';
        } else if (lat >= -10 && lat < 35) {
          return 'Asia';
        }
        return 'Oceania';
      } else if (lon >= -180 && lon < -100) {
        return 'Oceania';
      }
    }
    return 'Unknown';
  }
}
