export const NAV_ITEMS = [
  { id: 'overview', label: 'Global Overview' },
  { id: 'map', label: 'Live Hazard Map' },
  { id: 'diagnostics', label: 'Climate Diagnostics' },
  { id: 'predictions', label: 'Predictive Models' },
  { id: 'flood', label: 'Flood Outlook' },
  { id: 'rural', label: 'Drought & Rural' },
  { id: 'analyst', label: 'AI Analyst' },
  { id: 'graph', label: 'Knowledge Graph' },
  { id: 'insights', label: 'Impact Insights' },
  { id: 'account', label: 'Account & Plans' },
  { id: 'tipping', label: 'Tipping Points' },
  { id: 'health', label: 'Data & Method' }
];

export const RISK_META = {
  red: { label: 'Red', description: 'Extreme / immediate attention' },
  orange: { label: 'Orange', description: 'Severe / escalating' },
  yellow: { label: 'Yellow', description: 'Elevated / monitor' },
  green: { label: 'Green', description: 'No threshold exceeded' },
  observed: { label: 'Observed', description: 'Active event, no harmonized severity' },
  unknown: { label: 'Unknown', description: 'Insufficient live data' }
};

export const EVIDENCE_SNAPSHOT = [
  {
    label: '2025 global mean temperature',
    value: '+1.43°C',
    detail: 'above the 1850–1900 average; WMO ranks 2025 second or third warmest.',
    url: 'https://wmo.int/publication-series/state-of-global-climate/state-of-global-climate-2025'
  },
  {
    label: 'Near-term 1.5°C probability',
    value: '70%',
    detail: 'chance the 2025–2029 five-year mean exceeds 1.5°C, according to WMO.',
    url: 'https://wmo.int/resources/publication-series/wmo-global-annual-decadal-climate-update/wmo-global-annual-decadal-climate-update-2025-2029'
  },
  {
    label: 'Coastal extremes',
    value: '100-year → annual',
    detail: 'Some historical once-per-century extreme sea levels could occur yearly by 2100.',
    url: 'https://www.ipcc.ch/2021/08/09/ar6-wg1-20210809-pr/'
  },
  {
    label: 'Coral thermal tipping',
    value: '~1.2°C',
    detail: 'The 2025 Global Tipping Points report says the central estimate has been exceeded.',
    url: 'https://global-tipping-points.org/case-studies/'
  }
];

export const TIPPING_ELEMENTS = [
  {
    name: 'Warm-water coral reefs',
    min: 1.0,
    central: 1.2,
    max: 1.5,
    status: 'crossing',
    timescale: 'Years to decades',
    consequence: 'Widespread reef functional decline, biodiversity and coastal-protection loss.',
    confidence: 'High concern; local resilience varies.'
  },
  {
    name: 'Greenland Ice Sheet',
    min: 0.8,
    central: 1.5,
    max: 3.0,
    status: 'at-risk',
    timescale: 'Centuries to millennia after commitment',
    consequence: 'Long-term multi-metre sea-level commitment if sustained threshold is crossed.',
    confidence: 'Threshold uncertain; impacts unfold slowly but can become irreversible.'
  },
  {
    name: 'West Antarctic Ice Sheet',
    min: 1.0,
    central: 1.5,
    max: 3.0,
    status: 'at-risk',
    timescale: 'Centuries to millennia',
    consequence: 'Potential long-term sea-level commitment and accelerating glacier loss.',
    confidence: 'Deep uncertainty remains around onset and pace.'
  },
  {
    name: 'Abrupt permafrost thaw',
    min: 1.0,
    central: 1.5,
    max: 2.3,
    status: 'at-risk',
    timescale: 'Decades to centuries',
    consequence: 'Additional greenhouse-gas release and landscape disruption.',
    confidence: 'Regional and nonlinear; not a single global switch.'
  },
  {
    name: 'North Atlantic subpolar gyre convection',
    min: 1.1,
    central: 1.8,
    max: 3.8,
    status: 'watch',
    timescale: 'Years to decades once triggered',
    consequence: 'Strong regional cooling and rainfall-pattern shifts around the North Atlantic.',
    confidence: 'Possible at current warming; probability remains uncertain.'
  },
  {
    name: 'Amazon rainforest dieback',
    min: 2.0,
    central: 3.5,
    max: 6.0,
    status: 'watch',
    timescale: 'Decades to centuries',
    consequence: 'Carbon-source transition, rainfall recycling loss and ecosystem transformation.',
    confidence: 'Strongly affected by deforestation and fire, not warming alone.'
  },
  {
    name: 'AMOC collapse',
    min: 1.4,
    central: 4.0,
    max: 8.0,
    status: 'watch',
    timescale: 'Decades to centuries',
    consequence: 'Large regional climate shifts, sea-level changes and monsoon disruption.',
    confidence: 'Low-probability/high-impact; exact timing cannot be credibly predicted.'
  }
];

export const FLOOD_HOTSPOTS = [
  {
    region: 'Ganges–Brahmaputra–Meghna delta',
    places: 'Bangladesh and eastern India',
    drivers: 'Monsoon extremes, river discharge, cyclone surge, sea-level rise, dense exposure',
    horizon: 'Already high; intensifies with warming and urban growth'
  },
  {
    region: 'Indus basin and Pakistan floodplains',
    places: 'Pakistan and northwest India',
    drivers: 'Extreme monsoon rainfall, snow/glacier melt, floodplain exposure',
    horizon: 'High present risk; compound extremes likely to grow'
  },
  {
    region: 'Mekong and Chao Phraya deltas',
    places: 'Vietnam, Cambodia and Thailand',
    drivers: 'River flood, sea-level rise, subsidence, tropical storms',
    horizon: 'Escalating through mid-century without adaptation'
  },
  {
    region: 'East and Southeast Asian coastal megacities',
    places: 'Shanghai, Guangzhou, Manila, Jakarta, Tokyo region',
    drivers: 'Storm surge, extreme rain, subsidence, sea-level rise',
    horizon: 'Frequent disruption risk before 2050'
  },
  {
    region: 'West African coastal corridor',
    places: 'Lagos, Abidjan, Accra and surrounding coasts',
    drivers: 'Coastal erosion, drainage constraints, sea-level rise, intense rainfall',
    horizon: 'Rapidly rising exposure this decade to mid-century'
  },
  {
    region: 'European river and coastal systems',
    places: 'Rhine, Danube, Mediterranean flash-flood zones, North Sea coast',
    drivers: 'Heavy precipitation, saturated soils, storm surge and compound flooding',
    horizon: 'Severe events possible now; adaptation changes local outcomes'
  },
  {
    region: 'United States Gulf and Atlantic coasts',
    places: 'Florida, Louisiana, Texas and the Eastern Seaboard',
    drivers: 'Hurricanes, rainfall, surge, sea-level rise and urban exposure',
    horizon: 'Rising annual losses and nuisance-flood frequency'
  },
  {
    region: 'Small island states and low-lying atolls',
    places: 'Pacific, Indian Ocean and Caribbean',
    drivers: 'Sea-level rise, wave setup, tropical cyclones and freshwater salinization',
    horizon: 'Existential long-term risk; damaging extremes already increasing'
  }
];

export const SOURCE_CATALOG = [
  { name: 'GDACS', role: 'Multi-hazard humanitarian alerts', cadence: 'Event-driven', caveat: 'Automated impact proxy; follow national authorities.' },
  { name: 'NASA EONET', role: 'Open natural-event catalogue', cadence: 'Source dependent', caveat: 'Event presence does not equal impact severity.' },
  { name: 'USGS', role: 'Global earthquake feed', cadence: 'About every minute', caveat: 'Initial magnitudes and alerts can be revised.' },
  { name: 'Open-Meteo', role: 'Weather model aggregation', cadence: 'Model dependent', caveat: 'Forecasts are not official local warnings.' },
  { name: 'Natural Earth 110m Countries', role: 'Country polygon layer and geospatial sampling frame', cadence: 'Static app asset', caveat: 'Coarse administrative geometry; not suitable for local boundary or exposure decisions.' },
  { name: 'NASA GIBS', role: 'VIIRS true-color and MODIS cloud-fraction satellite raster overlays', cadence: 'Near-real-time / daily imagery', caveat: 'Raster imagery supports visual GIS context; quantitative impact inference still needs calibrated validation.' },
  { name: 'Open-Meteo Pressure Levels', role: '250/300 hPa upper-air wind and geopotential-height jet-stream proxies', cadence: 'Model dependent', caveat: 'Upper-air diagnostics are proxies, not a trained neural-operator/PINN/DeepONet or full regional climate simulation.' },
  { name: 'GloFAS via Open-Meteo', role: 'Modeled river discharge', cadence: 'Daily', caveat: '5 km grid can select the wrong nearby river.' },
  { name: 'Country Climate News RSS', role: 'Country-specific climate, heat, flood, drought and storm reporting context', cadence: 'Latest reports', caveat: 'Public news search is incomplete and must be source-checked before publication claims.' },
  { name: 'Open-Meteo Rural Climate', role: 'Daily rainfall, temperature, wind and evapotranspiration drought diagnostics', cadence: 'Daily / forecast cycle', caveat: 'Experimental crop stress signal; validate with local gauges and soil moisture.' },
  { name: 'Drought News RSS', role: 'Public drought, farmer and rainfall-deficit news proxy', cadence: 'Latest reports', caveat: 'Not a complete social media firehose; X/Twitter ingestion needs an authenticated connector.' },
  { name: 'WMO / IPCC / Global Tipping Points', role: 'Climate context and projections', cadence: 'Periodic assessment', caveat: 'Not a real-time forecast feed.' }
];
