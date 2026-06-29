import React, { useMemo } from 'react';
import { CircleMarker, GeoJSON, MapContainer, Polyline, Popup, TileLayer } from 'react-leaflet';
import { Crosshair, Layers3 } from 'lucide-react';
import { eventTypeLabel, formatDate, formatNumber, riskColor, temp } from '../utils';
import { RiskBadge } from './Common';

const REGION_METRICS = [
  { id: 'compound', label: 'Compound' },
  { id: 'heat', label: 'Heat' },
  { id: 'storm', label: 'Storm' },
  { id: 'cloud', label: 'Cloud' },
  { id: 'water', label: 'Water' },
  { id: 'wind', label: 'Wind' },
  { id: 'jet', label: 'Jet stream' }
];

const SATELLITE_OPTIONS = [
  { id: 'none', label: 'No satellite' },
  { id: 'viirs-true-color', label: 'VIIRS true color' },
  { id: 'modis-cloud-fraction', label: 'MODIS cloud fraction' },
  { id: 'all', label: 'True color + cloud' }
];

const COVERAGE_OPTIONS = [
  { id: 'none', label: 'No coverage' },
  { id: 'heat', label: 'Heat cover' },
  { id: 'cloud', label: 'Cloud cover' },
  { id: 'storm', label: 'Storm cover' },
  { id: 'surfaceWind', label: 'Surface wind' },
  { id: 'jetStream', label: 'Jet stream' },
  { id: 'waterStream', label: 'Water streams' },
  { id: 'allVectors', label: 'All vectors' }
];

function scoreLevel(score) {
  if (score >= 80) return 'red';
  if (score >= 60) return 'orange';
  if (score >= 35) return 'yellow';
  return 'green';
}

function metricScore(regionAnalytics, metric) {
  if (!regionAnalytics) return null;
  if (metric === 'compound') return regionAnalytics.compound?.score ?? null;
  return regionAnalytics.diagnosticIndex?.[metric]?.score ?? regionAnalytics.diagnostics?.find((item) => item.id === metric)?.score ?? null;
}

function gibsDate() {
  const date = new Date(Date.now() - 24 * 60 * 60 * 1000);
  return date.toISOString().slice(0, 10);
}

function fallbackSatelliteLayers() {
  const date = gibsDate();
  return [
    {
      id: 'viirs-true-color',
      label: 'VIIRS SNPP true-color satellite',
      opacity: 0.72,
      maxNativeZoom: 9,
      url: `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_SNPP_CorrectedReflectance_TrueColor/default/${date}/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg`
    },
    {
      id: 'modis-cloud-fraction',
      label: 'MODIS Terra cloud-fraction satellite',
      opacity: 0.58,
      maxNativeZoom: 6,
      url: `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/MODIS_Terra_Cloud_Fraction_Day/default/${date}/GoogleMapsCompatible_Level6/{z}/{y}/{x}.png`
    }
  ];
}

function coverageColor(point, layer) {
  if (layer === 'cloud') return point.cloudCoverPct >= 80 ? '#eef6ff' : point.cloudCoverPct >= 55 ? '#a6d6ff' : '#5fb8ff';
  if (layer === 'storm') return riskColor(point.stormLevel);
  return riskColor(point.heatLevel);
}

function coverageRadius(point, layer) {
  if (layer === 'cloud') return 4 + Math.min(9, (point.cloudCoverPct || 0) / 12);
  if (layer === 'storm') return 4 + Math.min(9, (point.stormScore || 0) / 12);
  return 4 + Math.min(9, (point.heatScore || 0) / 12);
}

function vectorLine(point, directionDeg, speedKmh, scale = 1) {
  if (!Number.isFinite(point?.lat) || !Number.isFinite(point?.lon) || !Number.isFinite(directionDeg)) return null;
  const toward = ((directionDeg + 180) * Math.PI) / 180;
  const length = Math.max(0.35, Math.min(5.5, (Number(speedKmh) || 20) / 70)) * scale;
  const lat = point.lat + Math.cos(toward) * length;
  const lon = point.lon + (Math.sin(toward) * length) / Math.max(0.25, Math.cos((point.lat * Math.PI) / 180));
  return [[point.lat, point.lon], [lat, lon]];
}

export default function MapPanel({
  hazards = [],
  quakes = [],
  cities = [],
  countries = null,
  selectedCountryIso = null,
  onCountrySelect,
  regionAnalytics = null,
  regionMetric = 'compound',
  setRegionMetric,
  satelliteLayer = 'none',
  setSatelliteLayer,
  coverageLayer = 'none',
  setCoverageLayer,
  unit = 'C',
  filters,
  setFilters
}) {
  const visibleHazards = useMemo(() => hazards.filter((e) => filters.hazards && (filters.level === 'all' || String(e.alertLevel).toLowerCase().includes(filters.level))), [hazards, filters]);
  const visibleQuakes = filters.quakes ? quakes : [];
  const visibleCities = filters.cities ? cities.filter((c) => c.dataAvailable) : [];
  const metricValue = metricScore(regionAnalytics, regionMetric);
  const selectedLevel = metricValue == null ? 'unknown' : scoreLevel(metricValue);
  const selectedColor = metricValue == null ? '#7cc8ff' : riskColor(selectedLevel);
  const countryLayerKey = `${countries?.features?.length || 0}-${selectedCountryIso || 'none'}-${regionMetric}-${regionAnalytics?.updatedAt || 'pending'}-${filters.countries ? 'on' : 'off'}`;
  const satelliteLayers = regionAnalytics?.coverage?.satellite?.layers?.length ? regionAnalytics.coverage.satellite.layers : fallbackSatelliteLayers();
  const activeSatelliteLayers = satelliteLayer === 'none'
    ? []
    : satelliteLayer === 'all'
      ? satelliteLayers
      : satelliteLayers.filter((layer) => layer.id === satelliteLayer);
  const coveragePoints = regionAnalytics?.coverage?.points || [];
  const surfaceWindVectors = regionAnalytics?.coverage?.vectors?.surfaceWind || [];
  const jetVectors = regionAnalytics?.coverage?.vectors?.jetStream || [];
  const waterVectors = regionAnalytics?.coverage?.vectors?.waterStream || [];

  const countryStyle = (feature) => {
    const selected = feature.properties?.iso3 === selectedCountryIso;
    return {
      color: selected ? selectedColor : 'rgba(166, 194, 217, .58)',
      fillColor: selected ? selectedColor : '#7cc8ff',
      fillOpacity: selected ? 0.28 : 0.035,
      weight: selected ? 2 : 0.75,
      dashArray: selected ? '' : '2 4'
    };
  };

  const onEachCountry = (feature, layer) => {
    const iso3 = feature.properties?.iso3;
    const name = feature.properties?.name || iso3;
    layer.on({
      click: () => onCountrySelect?.(iso3),
      mouseover: () => layer.setStyle({ weight: 1.8, fillOpacity: feature.properties?.iso3 === selectedCountryIso ? 0.3 : 0.12 }),
      mouseout: () => layer.setStyle(countryStyle(feature))
    });
    layer.bindPopup(`<strong>${name}</strong><br/>${iso3}<br/>Click for climate analytics`);
  };

  return (
    <div className="map-shell">
      <div className="map-toolbar">
        <div className="map-filter-group">
          <button className={filters.hazards ? 'active' : ''} onClick={() => setFilters((f) => ({ ...f, hazards: !f.hazards }))}><Layers3 size={14} /> Hazards</button>
          <button className={filters.quakes ? 'active' : ''} onClick={() => setFilters((f) => ({ ...f, quakes: !f.quakes }))}>Earthquakes</button>
          <button className={filters.cities ? 'active' : ''} onClick={() => setFilters((f) => ({ ...f, cities: !f.cities }))}>City diagnostics</button>
          <button className={filters.countries ? 'active' : ''} onClick={() => setFilters((f) => ({ ...f, countries: !f.countries }))}>Countries</button>
        </div>
        <div className="map-selectors">
          <select value={filters.level} onChange={(e) => setFilters((f) => ({ ...f, level: e.target.value }))} aria-label="Filter by alert level">
            <option value="all">All alert levels</option>
            <option value="red">Red only</option>
            <option value="orange">Orange only</option>
            <option value="green">Green only</option>
          </select>
          <select value={regionMetric} onChange={(e) => setRegionMetric?.(e.target.value)} aria-label="Region analytics metric">
            {REGION_METRICS.map((metric) => <option key={metric.id} value={metric.id}>{metric.label}</option>)}
          </select>
          <select value={satelliteLayer} onChange={(e) => setSatelliteLayer?.(e.target.value)} aria-label="Satellite GIS layer">
            {SATELLITE_OPTIONS.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
          </select>
          <select value={coverageLayer} onChange={(e) => setCoverageLayer?.(e.target.value)} aria-label="Coverage and vector layer">
            {COVERAGE_OPTIONS.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
          </select>
        </div>
      </div>
      <MapContainer center={[18, 12]} zoom={2} minZoom={2} worldCopyJump className="hazard-map">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {activeSatelliteLayers.map((layer, index) => (
          <TileLayer
            key={`${layer.id}-${layer.url}`}
            attribution='NASA GIBS'
            url={layer.url}
            opacity={layer.opacity ?? 0.65}
            maxNativeZoom={layer.maxNativeZoom || 8}
            zIndex={120 + index}
          />
        ))}
        {filters.countries && countries?.features?.length ? (
          <GeoJSON key={countryLayerKey} data={countries} style={countryStyle} onEachFeature={onEachCountry} />
        ) : null}
        {['heat', 'cloud', 'storm'].includes(coverageLayer) && coveragePoints.map((point) => (
          <CircleMarker
            key={`${coverageLayer}-${point.id}`}
            center={[point.lat, point.lon]}
            radius={coverageRadius(point, coverageLayer)}
            pathOptions={{ color: coverageColor(point, coverageLayer), fillColor: coverageColor(point, coverageLayer), fillOpacity: coverageLayer === 'cloud' ? 0.46 : 0.62, weight: 1.1 }}
          >
            <Popup>
              <div className="map-popup">
                <strong>{regionAnalytics?.country?.name} {coverageLayer} coverage</strong>
                <small>Apparent heat {formatNumber(point.apparentTemperatureC, 1)}°C · cloud {formatNumber(point.cloudCoverPct, 1)}%</small>
                <small>Storm proxy {formatNumber(point.stormScore)} /100 · CAPE {formatNumber(point.capeJKg, 0)} J/kg</small>
              </div>
            </Popup>
          </CircleMarker>
        ))}
        {['surfaceWind', 'allVectors'].includes(coverageLayer) && surfaceWindVectors.map((point) => {
          const line = vectorLine(point, point.directionDeg, point.speedKmh, 0.9);
          return line ? <Polyline key={`wind-line-${point.id}`} positions={line} pathOptions={{ color: '#72e5d1', weight: 2.2, opacity: 0.82 }} /> : null;
        })}
        {['surfaceWind', 'allVectors'].includes(coverageLayer) && surfaceWindVectors.map((point) => (
          <CircleMarker key={`wind-dot-${point.id}`} center={[point.lat, point.lon]} radius={3.5} pathOptions={{ color: '#72e5d1', fillColor: '#72e5d1', fillOpacity: 0.86, weight: 1 }}>
            <Popup><div className="map-popup"><strong>Surface wind vector</strong><small>{formatNumber(point.speedKmh, 1)} km/h from {point.directionCompass} · gust {formatNumber(point.gustKmh, 1)} km/h</small></div></Popup>
          </CircleMarker>
        ))}
        {['jetStream', 'allVectors'].includes(coverageLayer) && jetVectors.map((point) => {
          const line = vectorLine(point, point.directionDeg, point.speedKmh, 1.25);
          return line ? <Polyline key={`jet-line-${point.id}`} positions={line} pathOptions={{ color: '#b995ff', weight: 2.8, opacity: 0.8, dashArray: '6 5' }} /> : null;
        })}
        {['jetStream', 'allVectors'].includes(coverageLayer) && jetVectors.map((point) => (
          <CircleMarker key={`jet-dot-${point.id}`} center={[point.lat, point.lon]} radius={4} pathOptions={{ color: '#b995ff', fillColor: '#b995ff', fillOpacity: 0.88, weight: 1 }}>
            <Popup><div className="map-popup"><strong>250/300 hPa jet proxy</strong><small>{formatNumber(point.speedKmh, 1)} km/h from {point.directionCompass} · z {formatNumber(point.geopotentialHeightM, 0)} m</small></div></Popup>
          </CircleMarker>
        ))}
        {['waterStream', 'allVectors'].includes(coverageLayer) && waterVectors.map((point) => (
          <CircleMarker
            key={`water-${point.id}`}
            center={[point.lat, point.lon]}
            radius={5 + Math.min(11, (point.score || 0) / 10)}
            pathOptions={{ color: '#2f9bff', fillColor: '#2f9bff', fillOpacity: 0.48, weight: 2 }}
          >
            <Popup>
              <div className="map-popup">
                <strong>Modeled water-stream pressure</strong>
                <small>Surge {formatNumber(point.surgeRatio, 2)}x · peak {formatNumber(point.forecastPeakDischarge, 1)} m3/s</small>
                <small>GloFAS/Open-Meteo discharge near sample point</small>
              </div>
            </Popup>
          </CircleMarker>
        ))}
        {visibleHazards.map((event) => (
          <CircleMarker
            key={event.id}
            center={[event.lat, event.lon]}
            radius={event.rank >= 3 ? 11 : event.rank === 2 ? 9 : 6}
            pathOptions={{ color: riskColor(event.alertLevel), fillColor: riskColor(event.alertLevel), fillOpacity: 0.68, weight: 1.5 }}
          >
            <Popup>
              <div className="map-popup">
                <RiskBadge level={event.alertLevel} />
                <h3>{event.title}</h3>
                <p>{eventTypeLabel(event.type)} · {event.source}</p>
                <small>{formatDate(event.date)}</small>
                {event.severity && <small>{event.severity}</small>}
                {event.url && <a href={event.url} target="_blank" rel="noreferrer">Open source</a>}
              </div>
            </Popup>
          </CircleMarker>
        ))}
        {visibleQuakes.map((quake) => (
          <CircleMarker
            key={quake.id}
            center={[quake.lat, quake.lon]}
            radius={Math.max(5, (quake.magnitude || 4) * 1.4)}
            pathOptions={{ color: '#b995ff', fillColor: '#b995ff', fillOpacity: 0.45, weight: 2 }}
          >
            <Popup>
              <div className="map-popup">
                <RiskBadge level={quake.alertLevel} />
                <h3>M{formatNumber(quake.magnitude, 1)} · {quake.title}</h3>
                <p>Depth {formatNumber(quake.depth, 0)} km {quake.tsunami ? '· Tsunami flag' : ''}</p>
                <small>{formatDate(quake.date)}</small>
                <a href={quake.url} target="_blank" rel="noreferrer">Open USGS event</a>
              </div>
            </Popup>
          </CircleMarker>
        ))}
        {visibleCities.map((city) => (
          <CircleMarker
            key={city.id}
            center={[city.lat, city.lon]}
            radius={7}
            pathOptions={{ color: '#7cc8ff', fillColor: riskColor(city.diagnostics?.overallLevel), fillOpacity: 0.78, weight: 2 }}
          >
            <Popup>
              <div className="map-popup">
                <RiskBadge level={city.diagnostics?.overallLevel} />
                <h3>{city.name}</h3>
                <p>{city.exposure}</p>
                <small>Now {temp(city.current?.temperature, unit)} · Feels {temp(city.current?.apparentTemperature, unit)}</small>
                <small>Flood surge ratio {formatNumber(city.flood?.surgeRatio, 2)}×</small>
              </div>
            </Popup>
          </CircleMarker>
        ))}
        {(regionAnalytics?.samplePoints || []).map((point, index) => (
          <CircleMarker
            key={`${regionAnalytics.country?.iso3}-sample-${index}`}
            center={[point.lat, point.lon]}
            radius={4}
            pathOptions={{ color: selectedColor, fillColor: selectedColor, fillOpacity: 0.88, weight: 1.4 }}
          >
            <Popup>
              <div className="map-popup">
                <strong>{regionAnalytics.country?.name} sample point</strong>
                <small>{point.lat.toFixed(3)}, {point.lon.toFixed(3)}</small>
              </div>
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
      <div className="map-legend">
        <span><i style={{ background: '#ff4d6d' }} />Red</span>
        <span><i style={{ background: '#ff9f43' }} />Orange</span>
        <span><i style={{ background: '#ffd166' }} />Yellow</span>
        <span><i style={{ background: '#3ddc97' }} />Green</span>
        <span><i style={{ background: '#b995ff' }} />Earthquake</span>
        <span><i style={{ background: selectedColor }} />Selected country</span>
        <span><i style={{ background: '#72e5d1' }} />Surface wind</span>
        <span><i style={{ background: '#2f9bff' }} />Water stream</span>
        <span className="map-note"><Crosshair size={13} /> Click countries or markers</span>
      </div>
    </div>
  );
}
