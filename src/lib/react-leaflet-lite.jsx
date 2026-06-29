import React from 'react';

const W = 1000;
const H = 520;

function project(position) {
  const [lat, lon] = position || [0, 0];
  return [((Number(lon) + 180) / 360) * W, ((90 - Number(lat)) / 180) * H];
}

function ringPath(ring) {
  return ring.map(([lon, lat], index) => {
    const [x, y] = project([lat, lon]);
    return `${index === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`;
  }).join(' ') + ' Z';
}

function geometryPath(geometry) {
  if (!geometry) return '';
  if (geometry.type === 'Polygon') return geometry.coordinates.map(ringPath).join(' ');
  if (geometry.type === 'MultiPolygon') return geometry.coordinates.flatMap((polygon) => polygon.map(ringPath)).join(' ');
  return '';
}

function extractText(children) {
  const values = [];
  function visit(node) {
    React.Children.forEach(node, (child) => {
      if (typeof child === 'string' || typeof child === 'number') values.push(String(child));
      else if (React.isValidElement(child)) visit(child.props.children);
    });
  }
  visit(children);
  return values.join(' ').replace(/\s+/g, ' ').trim();
}

function popupText(children) {
  const popup = React.Children.toArray(children).find((child) => child.type?.displayName === 'Popup');
  return popup ? extractText(popup.props.children) : '';
}

export function MapContainer({ className = '', children }) {
  return (
    <div className={`${className} leaflet-lite-map`}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label="Global hazard map">
        <defs>
          <linearGradient id="leafletLiteOcean" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#b8e0ea" />
            <stop offset="100%" stopColor="#91c8d7" />
          </linearGradient>
          <pattern id="leafletLiteGrid" width="80" height="52" patternUnits="userSpaceOnUse">
            <path d="M80 0H0V52" fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width={W} height={H} fill="url(#leafletLiteOcean)" />
        <rect width={W} height={H} fill="url(#leafletLiteGrid)" />
        {children}
      </svg>
    </div>
  );
}

export function TileLayer() {
  return null;
}

export function GeoJSON({ data, style, onEachFeature }) {
  return (
    <g className="leaflet-lite-countries">
      {(data?.features || []).map((feature, index) => {
        const handlers = {};
        const layer = {
          on: (next) => Object.assign(handlers, next || {}),
          setStyle: () => {},
          bindPopup: (html) => { layer.popup = html; }
        };
        onEachFeature?.(feature, layer);
        const s = typeof style === 'function' ? style(feature) : style || {};
        return (
          <path
            key={feature.properties?.iso3 || index}
            d={geometryPath(feature.geometry)}
            fill={s.fillColor || '#7cc8ff'}
            fillOpacity={s.fillOpacity ?? 0.05}
            stroke={s.color || 'rgba(166,194,217,.58)'}
            strokeWidth={s.weight || 0.8}
            strokeDasharray={s.dashArray || undefined}
            onClick={(event) => handlers.click?.(event)}
            onMouseEnter={(event) => handlers.mouseover?.(event)}
            onMouseLeave={(event) => handlers.mouseout?.(event)}
          >
            <title>{String(layer.popup || feature.properties?.name || feature.properties?.iso3 || '').replace(/<[^>]*>/g, ' ')}</title>
          </path>
        );
      })}
    </g>
  );
}

export function CircleMarker({ center, radius = 5, pathOptions = {}, children }) {
  const [x, y] = project(center);
  const text = popupText(children);
  return (
    <circle
      cx={x}
      cy={y}
      r={radius}
      fill={pathOptions.fillColor || pathOptions.color || '#7cc8ff'}
      fillOpacity={pathOptions.fillOpacity ?? 0.65}
      stroke={pathOptions.color || '#7cc8ff'}
      strokeWidth={pathOptions.weight || 1.5}
      className="leaflet-lite-marker"
    >
      {text && <title>{text}</title>}
    </circle>
  );
}

export function Polyline({ positions = [], pathOptions = {} }) {
  const points = positions.map((position) => project(position).map((n) => n.toFixed(2)).join(',')).join(' ');
  return (
    <polyline
      points={points}
      fill="none"
      stroke={pathOptions.color || '#72e5d1'}
      strokeWidth={pathOptions.weight || 2}
      strokeOpacity={pathOptions.opacity ?? 0.8}
      strokeDasharray={pathOptions.dashArray || undefined}
      strokeLinecap="round"
    />
  );
}

export function Popup({ children }) {
  return <>{children}</>;
}

MapContainer.displayName = 'MapContainer';
TileLayer.displayName = 'TileLayer';
GeoJSON.displayName = 'GeoJSON';
CircleMarker.displayName = 'CircleMarker';
Polyline.displayName = 'Polyline';
Popup.displayName = 'Popup';
