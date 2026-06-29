import React from 'react';

const WIDTH = 720;
const HEIGHT = 320;
const PAD = { top: 22, right: 24, bottom: 38, left: 52 };
const COLORS = ['#7cc8ff', '#ff9f43', '#ff4d6d', '#3ddc97', '#b995ff', '#ffd166', '#72e5d1'];

function childArray(children) {
  return React.Children.toArray(children).filter(Boolean);
}

function numberValue(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function collectSeries(children, names) {
  return childArray(children).filter((child) => names.includes(child.type?.displayName));
}

function cellFills(series, fallback) {
  const cells = childArray(series.props.children).filter((child) => child.type?.displayName === 'Cell');
  return cells.map((cell) => cell.props.fill || fallback);
}

function extent(data, keys, domain) {
  if (Array.isArray(domain) && domain.length === 2 && Number.isFinite(Number(domain[0])) && Number.isFinite(Number(domain[1]))) {
    return [Number(domain[0]), Number(domain[1])];
  }
  const values = data.flatMap((row) => keys.map((key) => numberValue(row[key])));
  const max = Math.max(1, ...values);
  return [0, max];
}

function axisProps(children, axisName) {
  return childArray(children).find((child) => child.type?.displayName === axisName)?.props || {};
}

function plotFrame(margin = {}) {
  const pad = { ...PAD, ...margin };
  return { pad, x0: pad.left, y0: pad.top, x1: WIDTH - pad.right, y1: HEIGHT - pad.bottom };
}

function ChartSvg({ children, height, className = 'recharts-lite' }) {
  return (
    <svg className={className} viewBox={`0 0 ${WIDTH} ${height || HEIGHT}`} preserveAspectRatio="none" role="img">
      {children}
    </svg>
  );
}

export function ResponsiveContainer({ children, height = 300 }) {
  const child = React.Children.only(children);
  const resolvedHeight = typeof height === 'number' ? `${height}px` : height;
  return (
    <div className="recharts-responsive-container" style={{ width: '100%', height: resolvedHeight || '100%', minHeight: resolvedHeight === '100%' ? 220 : undefined }}>
      {React.cloneElement(child, { _height: typeof height === 'number' ? height : HEIGHT })}
    </div>
  );
}

function AxisLabels({ data, xKey, yKey, frame, vertical = false, unit = '' }) {
  const { x0, x1, y0, y1 } = frame;
  const labels = data.slice(0, 7);
  return (
    <>
      <line x1={x0} y1={y1} x2={x1} y2={y1} stroke="currentColor" opacity=".22" />
      <line x1={x0} y1={y0} x2={x0} y2={y1} stroke="currentColor" opacity=".22" />
      {labels.map((row, index) => {
        const t = labels.length <= 1 ? 0.5 : index / (labels.length - 1);
        const x = x0 + t * (x1 - x0);
        const y = y0 + t * (y1 - y0);
        return vertical ? (
          <text key={index} x={x0 - 8} y={y + 4} textAnchor="end" fontSize="11" fill="currentColor" opacity=".72">{String(row[yKey] ?? '').slice(0, 16)}</text>
        ) : (
          <text key={index} x={x} y={y1 + 20} textAnchor="middle" fontSize="11" fill="currentColor" opacity=".72">{String(row[xKey] ?? '').slice(0, 12)}</text>
        );
      })}
      {unit && <text x={x1} y={y0 - 8} textAnchor="end" fontSize="11" fill="currentColor" opacity=".62">{unit}</text>}
    </>
  );
}

function Grid({ frame }) {
  const { x0, x1, y0, y1 } = frame;
  return [0.25, 0.5, 0.75].map((t) => <line key={t} x1={x0} x2={x1} y1={y0 + t * (y1 - y0)} y2={y0 + t * (y1 - y0)} stroke="currentColor" opacity=".09" />);
}

export function BarChart({ data = [], children, layout, margin, _height }) {
  const bars = collectSeries(children, ['Bar']);
  const bar = bars[0];
  const xAxis = axisProps(children, 'XAxis');
  const yAxis = axisProps(children, 'YAxis');
  const dataKey = bar?.props?.dataKey || 'value';
  const vertical = layout === 'vertical';
  const frame = plotFrame(margin);
  const [min, max] = extent(data, [dataKey], xAxis.domain || yAxis.domain);
  const fills = bar ? cellFills(bar, bar.props.fill || COLORS[0]) : [];
  const count = Math.max(1, data.length);
  const band = (vertical ? frame.y1 - frame.y0 : frame.x1 - frame.x0) / count;
  return (
    <ChartSvg height={_height}>
      <Grid frame={frame} />
      <AxisLabels data={data} xKey={xAxis.dataKey || 'name'} yKey={yAxis.dataKey || 'name'} frame={frame} vertical={vertical} unit={xAxis.unit || yAxis.unit || ''} />
      {data.map((row, index) => {
        const value = numberValue(row[dataKey]);
        const ratio = (value - min) / Math.max(1e-9, max - min);
        if (vertical) {
          const y = frame.y0 + index * band + band * 0.18;
          const w = ratio * (frame.x1 - frame.x0);
          return <rect key={index} x={frame.x0} y={y} width={w} height={Math.max(4, band * 0.64)} rx="6" fill={fills[index] || COLORS[index % COLORS.length]} opacity=".9" />;
        }
        const x = frame.x0 + index * band + band * 0.18;
        const h = ratio * (frame.y1 - frame.y0);
        return <rect key={index} x={x} y={frame.y1 - h} width={Math.max(4, band * 0.64)} height={h} rx="6" fill={fills[index] || COLORS[index % COLORS.length]} opacity=".9" />;
      })}
    </ChartSvg>
  );
}

function LineAreaChart({ data = [], children, margin, _height }) {
  const xAxis = axisProps(children, 'XAxis');
  const yAxis = axisProps(children, 'YAxis');
  const series = collectSeries(children, ['Line', 'Area']);
  const keys = series.map((item) => item.props.dataKey);
  const frame = plotFrame(margin);
  const [, max] = extent(data, keys, yAxis.domain);
  const x = (index) => frame.x0 + (data.length <= 1 ? 0.5 : index / (data.length - 1)) * (frame.x1 - frame.x0);
  const y = (value) => frame.y1 - (numberValue(value) / Math.max(1, max)) * (frame.y1 - frame.y0);
  return (
    <ChartSvg height={_height}>
      <Grid frame={frame} />
      <AxisLabels data={data} xKey={xAxis.dataKey || 'date'} frame={frame} unit={yAxis.unit || ''} />
      {series.map((item, seriesIndex) => {
        const key = item.props.dataKey;
        const stroke = item.props.stroke || COLORS[seriesIndex % COLORS.length];
        const points = data.map((row, index) => `${x(index)},${y(row[key])}`).join(' ');
        if (item.type?.displayName === 'Area') {
          const area = `${frame.x0},${frame.y1} ${points} ${frame.x1},${frame.y1}`;
          return <polygon key={key} points={area} fill={item.props.fill?.startsWith?.('url(') ? stroke : item.props.fill || stroke} opacity=".22" stroke={stroke} strokeWidth="2" />;
        }
        return <polyline key={key} points={points} fill="none" stroke={stroke} strokeWidth={item.props.strokeWidth || 2} strokeLinecap="round" strokeLinejoin="round" />;
      })}
    </ChartSvg>
  );
}

export function LineChart(props) { return <LineAreaChart {...props} />; }
export function AreaChart(props) { return <LineAreaChart {...props} />; }

export function PieChart({ children, _height }) {
  const pie = collectSeries(children, ['Pie'])[0];
  const data = pie?.props?.data || [];
  const dataKey = pie?.props?.dataKey || 'value';
  const fills = pie ? cellFills(pie, COLORS[0]) : [];
  const total = Math.max(1, data.reduce((sum, row) => sum + numberValue(row[dataKey]), 0));
  let angle = -90;
  const cx = WIDTH / 2;
  const cy = (_height || HEIGHT) / 2;
  const r = Math.min(pie?.props?.outerRadius || 105, cy - 14);
  const inner = pie?.props?.innerRadius || 0;
  function arc(row, index) {
    const span = (numberValue(row[dataKey]) / total) * 359.99;
    const start = angle;
    const end = angle + span;
    angle = end;
    const large = span > 180 ? 1 : 0;
    const a = (deg) => (Math.PI / 180) * deg;
    const p = (radius, deg) => [cx + radius * Math.cos(a(deg)), cy + radius * Math.sin(a(deg))];
    const [x1, y1] = p(r, start);
    const [x2, y2] = p(r, end);
    const [x3, y3] = p(inner, end);
    const [x4, y4] = p(inner, start);
    const d = `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} L ${x3} ${y3} A ${inner} ${inner} 0 ${large} 0 ${x4} ${y4} Z`;
    return <path key={index} d={d} fill={fills[index] || COLORS[index % COLORS.length]} opacity=".9" />;
  }
  return <ChartSvg height={_height}>{data.map(arc)}</ChartSvg>;
}

export function CartesianGrid() { return null; }
export function XAxis() { return null; }
export function YAxis() { return null; }
export function Tooltip() { return null; }
export function Cell() { return null; }
export function Area() { return null; }
export function Bar() { return null; }
export function Line() { return null; }
export function Pie() { return null; }

CartesianGrid.displayName = 'CartesianGrid';
XAxis.displayName = 'XAxis';
YAxis.displayName = 'YAxis';
Tooltip.displayName = 'Tooltip';
Cell.displayName = 'Cell';
Area.displayName = 'Area';
Bar.displayName = 'Bar';
Line.displayName = 'Line';
Pie.displayName = 'Pie';
BarChart.displayName = 'BarChart';
LineChart.displayName = 'LineChart';
AreaChart.displayName = 'AreaChart';
PieChart.displayName = 'PieChart';
ResponsiveContainer.displayName = 'ResponsiveContainer';
