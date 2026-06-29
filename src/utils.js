export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function formatNumber(value, digits = 0) {
  if (value == null || !Number.isFinite(Number(value))) return '—';
  return Number(value).toLocaleString(undefined, { maximumFractionDigits: digits, minimumFractionDigits: digits });
}

export function formatDate(value, options = {}) {
  if (!value) return 'Unknown time';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString(undefined, {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', ...options
  });
}

export function timeAgo(value) {
  if (!value) return 'unknown';
  const ms = Date.now() - new Date(value).getTime();
  if (!Number.isFinite(ms)) return 'unknown';
  const minutes = Math.floor(ms / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function temp(value, unit = 'C') {
  if (value == null || !Number.isFinite(Number(value))) return '—';
  const converted = unit === 'F' ? (Number(value) * 9) / 5 + 32 : Number(value);
  return `${converted.toFixed(1)}°${unit}`;
}

export function riskColor(level = 'unknown') {
  const key = String(level).toLowerCase();
  if (key.includes('red')) return '#ff4d6d';
  if (key.includes('orange')) return '#ff9f43';
  if (key.includes('yellow')) return '#ffd166';
  if (key.includes('green')) return '#3ddc97';
  return '#7cc8ff';
}

export function levelRank(level = '') {
  const key = String(level).toLowerCase();
  if (key.includes('red')) return 3;
  if (key.includes('orange')) return 2;
  if (key.includes('yellow')) return 1;
  return 0;
}

export function eventTypeLabel(type = '') {
  const map = {
    EQ: 'Earthquake', TC: 'Tropical cyclone', FL: 'Flood', VO: 'Volcano', WF: 'Wildfire',
    DR: 'Drought', TS: 'Tsunami', ICE: 'Sea / lake ice', LS: 'Landslide', SN: 'Snow', DH: 'Dust / haze'
  };
  return map[type] || type || 'Natural event';
}

export function catastropheIndex(hazards = [], cities = [], quakes = [], anomalies = []) {
  const hazardPressure = hazards.reduce((sum, e) => sum + ([1, 2, 7, 14][e.rank ?? levelRank(e.alertLevel)] || 0), 0);
  const cityPressure = cities.reduce((sum, c) => sum + [0, 1, 3, 6][c.diagnostics?.overallRank ?? 0], 0);
  const quakePressure = quakes.reduce((sum, q) => {
    const m = q.magnitude || 0;
    return sum + (m >= 7 ? 14 : m >= 6 ? 6 : m >= 5 ? 2 : 0);
  }, 0);
  const anomalyPressure = anomalies.reduce((sum, a) => {
    const rank = a.rank ?? levelRank(a.level);
    const score = Number(a.score);
    return sum + (Number.isFinite(score) ? Math.min(10, Math.max(1, score)) : [0, 2, 5, 9][rank] || 0);
  }, 0);
  const raw = hazardPressure + cityPressure + quakePressure + anomalyPressure;
  const value = Math.round(100 * (1 - Math.exp(-raw / 70)));
  return {
    value: clamp(value, 0, 100),
    raw: Math.round(raw),
    label: value >= 75 ? 'Extreme pressure' : value >= 55 ? 'High pressure' : value >= 30 ? 'Elevated pressure' : 'Moderate pressure',
    components: {
      hazardPressure: Math.round(hazardPressure),
      cityPressure: Math.round(cityPressure),
      quakePressure: Math.round(quakePressure),
      anomalyPressure: Math.round(anomalyPressure)
    }
  };
}

export function downloadJson(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function safeMax(values = []) {
  const valid = values.filter((x) => Number.isFinite(Number(x))).map(Number);
  return valid.length ? Math.max(...valid) : null;
}
