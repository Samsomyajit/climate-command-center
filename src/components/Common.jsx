import React from 'react';
import { Activity, AlertTriangle, ArrowUpRight, Database, Gauge, Radio, RefreshCw } from 'lucide-react';
import { RISK_META } from '../constants';
import { formatNumber, riskColor } from '../utils';

export function Panel({ title, eyebrow, action, className = '', children }) {
  return (
    <section className={`panel ${className}`}>
      {(title || eyebrow || action) && (
        <div className="panel-head">
          <div>
            {eyebrow && <div className="eyebrow">{eyebrow}</div>}
            {title && <h2>{title}</h2>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function MetricCard({ label, value, detail, icon: Icon = Activity, level = 'blue', progress, suffix }) {
  return (
    <div className={`metric-card tone-${level}`}>
      <div className="metric-icon"><Icon size={19} /></div>
      <div className="metric-main">
        <span>{label}</span>
        <strong>{value}{suffix}</strong>
        {detail && <small>{detail}</small>}
      </div>
      {progress != null && (
        <div className="metric-progress" aria-label={`${progress} percent`}>
          <i style={{ width: `${Math.min(100, Math.max(0, progress))}%` }} />
        </div>
      )}
    </div>
  );
}

export function RiskBadge({ level = 'unknown', children }) {
  const key = String(level).toLowerCase();
  const normalized = key.includes('red') ? 'red' : key.includes('orange') ? 'orange' : key.includes('yellow') ? 'yellow' : key.includes('green') ? 'green' : key.includes('observed') ? 'observed' : 'unknown';
  return (
    <span className={`risk-badge risk-${normalized}`}>
      <i />{children || RISK_META[normalized]?.label || normalized}
    </span>
  );
}

export function LivePill({ live, label }) {
  return (
    <span className={`live-pill ${live ? 'is-live' : 'is-degraded'}`}>
      <Radio size={13} /> {label || (live ? 'LIVE DATA' : 'DEGRADED')}
    </span>
  );
}

export function SourceStatus({ source }) {
  return (
    <div className="source-status">
      <span className={`status-dot ${source.ok ? 'ok' : 'bad'}`} />
      <div><strong>{source.name}</strong><small>{source.ok ? `${formatNumber(source.count)} records` : source.error || 'Unavailable'}</small></div>
    </div>
  );
}

export function EmptyState({ title = 'Data unavailable', detail = 'The upstream feed did not return data.' }) {
  return (
    <div className="empty-state">
      <Database size={28} />
      <strong>{title}</strong>
      <span>{detail}</span>
    </div>
  );
}

export function GaugeRing({ value, label, sublabel }) {
  const degrees = Math.min(360, Math.max(0, value * 3.6));
  const color = value >= 75 ? '#ff4d6d' : value >= 55 ? '#ff9f43' : value >= 30 ? '#ffd166' : '#3ddc97';
  return (
    <div className="gauge-wrap">
      <div className="gauge-ring" style={{ '--gauge': `${degrees}deg`, '--gauge-color': color }}>
        <div><strong>{value}</strong><span>/100</span></div>
      </div>
      <div className="gauge-copy"><strong>{label}</strong><span>{sublabel}</span></div>
    </div>
  );
}

export function RefreshButton({ onClick, loading }) {
  return (
    <button className="icon-button" onClick={onClick} disabled={loading} title="Refresh all feeds">
      <RefreshCw size={17} className={loading ? 'spin' : ''} />
    </button>
  );
}

export function ExternalLink({ href, children }) {
  return (
    <a className="external-link" href={href} target="_blank" rel="noreferrer">
      {children}<ArrowUpRight size={13} />
    </a>
  );
}

export function DisclaimerBanner() {
  return (
    <div className="disclaimer-banner">
      <AlertTriangle size={18} />
      <div>
        <strong>Situational awareness only</strong>
        <span>Experimental thresholds and the catastrophe index are not official public warnings. Follow national meteorological and emergency authorities for action.</span>
      </div>
    </div>
  );
}

export function MiniBar({ value, max = 100, level = 'unknown', label }) {
  const width = max ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div className="mini-bar-wrap">
      {label && <span>{label}</span>}
      <div className="mini-bar"><i style={{ width: `${width}%`, background: riskColor(level) }} /></div>
    </div>
  );
}
