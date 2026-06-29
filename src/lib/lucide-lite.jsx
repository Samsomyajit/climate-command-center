import React from 'react';

function makeIcon(label, shape = 'circle') {
  const Icon = ({ size = 20, color = 'currentColor', strokeWidth = 2, className = '', ...props }) => {
    const text = label.slice(0, 2).toUpperCase();
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true" {...props}>
        {shape === 'square' ? <rect x="4" y="4" width="16" height="16" rx="3" /> : shape === 'triangle' ? <path d="M12 4 21 20H3L12 4Z" /> : <circle cx="12" cy="12" r="8" />}
        <path d="M8 12h8" opacity=".72" />
        <path d="M12 8v8" opacity=".72" />
        {size >= 18 && <text x="12" y="15" textAnchor="middle" fontSize="5.5" fill={color} stroke="none" opacity=".75">{text}</text>}
      </svg>
    );
  };
  Icon.displayName = label;
  return Icon;
}

export const Activity = makeIcon('Activity');
export const AlertTriangle = makeIcon('AlertTriangle', 'triangle');
export const ArrowUpRight = makeIcon('ArrowUpRight');
export const BarChart3 = makeIcon('BarChart3', 'square');
export const BellRing = makeIcon('BellRing');
export const Bot = makeIcon('Bot', 'square');
export const CloudLightning = makeIcon('CloudLightning');
export const Cpu = makeIcon('Cpu', 'square');
export const Crosshair = makeIcon('Crosshair');
export const Database = makeIcon('Database', 'square');
export const Download = makeIcon('Download');
export const Droplets = makeIcon('Droplets');
export const Flame = makeIcon('Flame', 'triangle');
export const Gauge = makeIcon('Gauge');
export const Globe2 = makeIcon('Globe2');
export const HeartPulse = makeIcon('HeartPulse');
export const Info = makeIcon('Info');
export const Languages = makeIcon('Languages', 'square');
export const Layers3 = makeIcon('Layers3', 'square');
export const Menu = makeIcon('Menu', 'square');
export const Moon = makeIcon('Moon');
export const Network = makeIcon('Network');
export const Newspaper = makeIcon('Newspaper', 'square');
export const Radar = makeIcon('Radar');
export const Radio = makeIcon('Radio');
export const RefreshCw = makeIcon('RefreshCw');
export const Search = makeIcon('Search');
export const Send = makeIcon('Send');
export const ShieldAlert = makeIcon('ShieldAlert', 'triangle');
export const Snowflake = makeIcon('Snowflake');
export const Sprout = makeIcon('Sprout');
export const Sun = makeIcon('Sun');
export const ThermometerSun = makeIcon('ThermometerSun');
export const Trash2 = makeIcon('Trash2', 'square');
export const UsersRound = makeIcon('UsersRound');
export const Waves = makeIcon('Waves');
export const Wind = makeIcon('Wind');
export const X = makeIcon('X', 'square');
