import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity, AlertTriangle, BarChart3, BellRing, Bot, CloudLightning, Cpu, Crosshair, Database, Download,
  Droplets, Flame, Gauge, Globe2, HeartPulse, Info, Languages, Layers3, Menu, Moon, Network,
  Newspaper, Radar, Radio, Search, Send, ShieldAlert, Snowflake, Sprout, Sun, ThermometerSun,
  Trash2, UsersRound, Waves, Wind, X
} from 'lucide-react';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts';
import MapPanel from './components/MapPanel';
import {
  DisclaimerBanner, EmptyState, ExternalLink, GaugeRing, LivePill, MetricCard, MiniBar,
  Panel, RefreshButton, RiskBadge, SourceStatus
} from './components/Common';
import {
  EVIDENCE_SNAPSHOT, FLOOD_HOTSPOTS, NAV_ITEMS, SOURCE_CATALOG, TIPPING_ELEMENTS
} from './constants';
import {
  catastropheIndex, downloadJson, eventTypeLabel, formatDate, formatNumber, levelRank,
  riskColor, safeMax, temp, timeAgo
} from './utils';

const API_ENDPOINTS = ['/api/hazards', '/api/quakes', '/api/cities', '/api/rural', '/api/countries', '/api/polar', '/api/intelligence', '/api/anomalies', '/api/predictions', '/api/graph', '/api/event-store', '/api/insights'];
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const apiUrl = (path) => `${API_BASE_URL}${path}`;

const ANALYST_MODELS = [
  'openrouter/owl-alpha',
  'nvidia/nemotron-3-ultra-550b-a55b:free',
  'qwen/qwen3-coder:free',
  'nex-agi/nex-n2-pro:free',
  'openrouter/free',
  'nvidia/nemotron-3-super-120b-a12b:free',
  'openai/gpt-oss-120b:free',
  'openai/gpt-oss-20b:free',
  'qwen/qwen3-next-80b-a3b-instruct:free',
  'meta-llama/llama-3.3-70b-instruct:free',
  'google/gemma-4-31b-it:free',
  'google/gemma-4-26b-a4b-it:free',
  'poolside/laguna-m.1:free',
  'poolside/laguna-xs.2:free',
  'cohere/north-mini-code:free',
  'nvidia/nemotron-3-nano-30b-a3b:free',
  'nvidia/nemotron-nano-9b-v2:free',
  'liquid/lfm-2.5-1.2b-instruct:free'
];

const API_KEYS = ['hazards', 'quakes', 'cities', 'rural', 'countries', 'polar', 'intelligence', 'anomalies', 'predictions', 'graph', 'eventStore', 'insights'];

const UI_TEXT = {
  en: {
    status: 'System status',
    refreshed: 'Refreshed',
    connecting: 'Connecting to feeds...',
    export: 'Export snapshot',
    cpi: 'Experimental CPI',
    eyebrow: 'Planetary situational awareness',
    search: 'Search hazards or countries',
    error: 'Some feeds are unavailable:',
    nav: {
      overview: 'Global Overview',
      map: 'Live Hazard Map',
      diagnostics: 'Climate Diagnostics',
      predictions: 'Predictive Models',
      flood: 'Flood Outlook',
      rural: 'Drought & Rural',
      analyst: 'AI Analyst',
      graph: 'Knowledge Graph',
      insights: 'Impact Insights',
      account: 'Account & Plans',
      tipping: 'Tipping Points',
      health: 'Data & Method'
    }
  },
  zh: {
    status: '系统状态',
    refreshed: '已刷新',
    connecting: '正在连接数据源...',
    export: '导出快照',
    cpi: '实验性 CPI',
    eyebrow: '全球气候与灾害态势',
    search: '搜索灾害或国家',
    error: '部分数据源不可用：',
    nav: {
      overview: '全球概览',
      map: '实时灾害地图',
      diagnostics: '气候诊断',
      predictions: '预测模型',
      flood: '洪水展望',
      rural: '干旱与农村',
      analyst: 'AI 分析员',
      graph: '知识图谱',
      insights: '影响洞察',
      account: '账户与套餐',
      tipping: '临界点',
      health: '数据与方法'
    }
  }
};

function useDashboardData() {
  const [data, setData] = useState({ hazards: null, quakes: null, cities: null, rural: null, countries: null, polar: null, intelligence: null, anomalies: null, predictions: null, graph: null, eventStore: null, insights: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastRefresh, setLastRefresh] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const failures = [];
      await Promise.all(API_ENDPOINTS.map((url, i) => fetch(apiUrl(url)).then(async (r) => {
        const json = await r.json();
        if (!r.ok) throw new Error(json.error || `${r.status}`);
        setData((prev) => ({ ...prev, [API_KEYS[i]]: json }));
      }).catch((err) => {
        failures.push(`${API_KEYS[i]}: ${err.message || 'unavailable'}`);
      })));
      if (failures.length) setError(failures.join(' · '));
      setLastRefresh(new Date().toISOString());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const id = setInterval(load, 5 * 60_000);
    return () => clearInterval(id);
  }, [load]);

  return { data, loading, error, lastRefresh, load };
}

function typeIcon(type) {
  const map = {
    TC: CloudLightning, FL: Waves, WF: Flame, VO: AlertTriangle, EQ: Activity,
    DR: Sun, ICE: Snowflake
  };
  return map[type] || ShieldAlert;
}

function initialViewFromUrl() {
  if (typeof window === 'undefined') return 'overview';
  const requested = new URLSearchParams(window.location.search).get('view');
  return NAV_ITEMS.some((item) => item.id === requested) ? requested : 'overview';
}

function setViewInUrl(view) {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  url.searchParams.set('view', view);
  window.history.replaceState(null, '', url);
}

function urlParam(name, fallback = null) {
  if (typeof window === 'undefined') return fallback;
  return new URLSearchParams(window.location.search).get(name) || fallback;
}

function initialCountryFromUrl() {
  const value = urlParam('country', '');
  return /^[A-Za-z]{3}$/.test(value) ? value.toUpperCase() : null;
}

function initialSatelliteFromUrl() {
  const value = urlParam('satellite', 'none');
  return ['none', 'viirs-true-color', 'modis-cloud-fraction', 'all'].includes(value) ? value : 'none';
}

function initialCoverageFromUrl() {
  const value = urlParam('coverage', 'none');
  return ['none', 'heat', 'cloud', 'storm', 'surfaceWind', 'jetStream', 'waterStream', 'allVectors'].includes(value) ? value : 'none';
}

const PLAN_LEVELS = { free: 0, pro: 1, plus: 2 };
const PLAN_COPY = {
  free: { name: 'Free', price: '$0', period: 'Limited access', tone: 'blue' },
  pro: { name: 'Pro', price: '$5.50', period: '/ month', tone: 'green' },
  plus: { name: 'Plus', price: '$9.99', period: '/ month', tone: 'purple' }
};

const PLAN_FEATURES = {
  free: [
    'Global overview and public situational dashboard',
    'Basic live hazard map and feed health',
    'Limited predictive summaries',
    'Limited AI and graph access'
  ],
  pro: [
    'Full predictive models and region analytics',
    'Full AI analyst and source-grounded briefings',
    'Knowledge graph and impact insights',
    'Full map layers, satellite/GIS overlays and export'
  ],
  plus: [
    'Everything in Pro',
    'Future beta tools and advanced models',
    'Priority access to new climate modelling modules',
    'Research/paper workflow and premium diagnostics'
  ]
};

function initialAccount() {
  if (typeof window === 'undefined') return { signedIn: false, plan: 'free', name: '', email: '' };
  try {
    const parsed = JSON.parse(window.localStorage.getItem('climateOpsAccount') || 'null');
    if (parsed && ['free', 'pro', 'plus'].includes(parsed.plan)) return { signedIn: Boolean(parsed.signedIn), plan: parsed.plan, name: parsed.name || '', email: parsed.email || '' };
  } catch {}
  return { signedIn: false, plan: 'free', name: '', email: '' };
}

function planAllows(plan, required = 'free') {
  return (PLAN_LEVELS[plan] || 0) >= (PLAN_LEVELS[required] || 0);
}

function gatedViewRequirement(view) {
  if (['analyst', 'graph', 'insights', 'predictions'].includes(view)) return 'pro';
  return 'free';
}

function App() {
  const { data, loading, error, lastRefresh, load } = useDashboardData();
  const [view, setView] = useState(initialViewFromUrl);
  const [unit, setUnit] = useState('C');
  const [theme, setTheme] = useState('dark');
  const [language, setLanguage] = useState('en');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [mapFilters, setMapFilters] = useState({ hazards: true, quakes: true, cities: true, countries: true, level: 'all' });
  const [account, setAccount] = useState(initialAccount);
  const text = UI_TEXT[language];

  const hazards = data.hazards?.events || [];
  const quakes = data.quakes?.quakes || [];
  const cities = data.cities?.cities || [];
  const rural = data.rural || {};
  const countries = data.countries || null;
  const polar = data.polar || {};
  const intelligence = data.intelligence || {};
  const anomalies = data.anomalies || {};
  const predictions = data.predictions || {};
  const graph = data.graph || {};
  const eventStore = data.eventStore || {};
  const insights = data.insights || {};
  const allFeeds = [...(data.hazards?.feeds || []), ...(data.quakes?.feeds || []), ...(data.cities?.feeds || []), ...(rural.feeds || []), ...(countries?.feeds || []), ...(data.polar?.feeds || []), ...(intelligence.feeds || []), ...(anomalies.feeds || []), ...(predictions.feeds || []), ...(graph.feeds || []), ...(eventStore.feeds || []), ...(insights.feeds || [])];
  const live = allFeeds.length > 0 && allFeeds.some((x) => x.ok);
  const index = useMemo(() => catastropheIndex(hazards, cities, quakes, anomalies.signals || []), [hazards, cities, quakes, anomalies]);
  const redHazards = hazards.filter((e) => levelRank(e.alertLevel) >= 3).length;
  const severeCities = cities.filter((c) => c.diagnostics?.overallRank >= 2).length;

  const filteredEvents = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return hazards;
    return hazards.filter((e) => [e.title, e.country, e.type, e.source].some((x) => String(x || '').toLowerCase().includes(q)));
  }, [hazards, query]);

  const snapshot = { generatedAt: new Date().toISOString(), catastropheIndex: index, hazards, quakes, cities, rural, countriesMeta: countries ? { features: countries.features?.length, updatedAt: countries.updatedAt } : null, polar, intelligence, anomalies, predictions, graph, eventStore, insights };

  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => { document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en'; }, [language]);
  useEffect(() => {
    if (typeof window !== 'undefined') window.localStorage.setItem('climateOpsAccount', JSON.stringify(account));
  }, [account]);

  const requiredPlan = gatedViewRequirement(view);
  const hasAccess = planAllows(account.plan, requiredPlan);

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="brand-row">
          <div className="brand-mark"><Globe2 size={22} /></div>
          <div><strong>CLIMATE//OPS</strong><span>Command Center</span></div>
          <button className="mobile-close" onClick={() => setMobileOpen(false)}><X size={20} /></button>
        </div>
        <div className="system-card">
          <div><span>{text.status}</span><LivePill live={live} /></div>
          <small>{lastRefresh ? `${text.refreshed} ${timeAgo(lastRefresh)}` : text.connecting}</small>
        </div>
        <button className="account-chip" onClick={() => { setView('account'); setViewInUrl('account'); setMobileOpen(false); }}>
          <UsersRound size={16} />
          <div><strong>{account.signedIn ? account.name || 'Climate user' : 'Guest access'}</strong><span>{PLAN_COPY[account.plan]?.name || 'Free'} plan</span></div>
        </button>
        <nav>
          {NAV_ITEMS.map((item) => {
            const icons = { overview: Gauge, map: Layers3, diagnostics: HeartPulse, predictions: Radar, flood: Droplets, rural: Sprout, analyst: Bot, graph: Network, insights: BarChart3, account: UsersRound, tipping: Network, health: Database };
            const Icon = icons[item.id];
            return (
              <button key={item.id} className={view === item.id ? 'active' : ''} onClick={() => { setView(item.id); setViewInUrl(item.id); setMobileOpen(false); }}>
                <Icon size={18} /><span>{text.nav[item.id] || item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="mini-risk-card">
            <span>{text.cpi}</span>
            <strong>{index.value}<small>/100</small></strong>
            <MiniBar value={index.value} level={index.value >= 75 ? 'red' : index.value >= 55 ? 'orange' : index.value >= 30 ? 'yellow' : 'green'} />
          </div>
          <button className="download-button" onClick={() => downloadJson(`climate-command-snapshot-${new Date().toISOString().slice(0, 10)}.json`, snapshot)}>
            <Download size={16} /> {text.export}
          </button>
        </div>
      </aside>

      {mobileOpen && <button className="sidebar-backdrop" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="menu-button" onClick={() => setMobileOpen(true)}><Menu size={20} /></button>
            <div><div className="eyebrow">{text.eyebrow}</div><h1>{text.nav[view] || NAV_ITEMS.find((x) => x.id === view)?.label}</h1></div>
          </div>
          <div className="topbar-actions">
            <div className="search-box"><Search size={16} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={text.search} /></div>
            <div className="segmented"><button className={unit === 'C' ? 'active' : ''} onClick={() => setUnit('C')}>°C</button><button className={unit === 'F' ? 'active' : ''} onClick={() => setUnit('F')}>°F</button></div>
            <div className="segmented language-switch"><button className={language === 'en' ? 'active' : ''} onClick={() => setLanguage('en')}>EN</button><button className={language === 'zh' ? 'active' : ''} onClick={() => setLanguage('zh')}>中文</button></div>
            <button className="icon-button" onClick={() => setTheme((x) => x === 'dark' ? 'light' : 'dark')} title="Toggle theme">{theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}</button>
            <RefreshButton onClick={load} loading={loading} />
          </div>
        </header>

        <div className="content-area">
          {error && <div className="error-banner"><AlertTriangle size={17} /><span>{text.error} {error}</span></div>}
          {view !== 'account' && !hasAccess && <AccessGate requiredPlan={requiredPlan} account={account} setAccount={setAccount} language={language} />}
          {view === 'overview' && <OverviewView {...{ hazards: filteredEvents, quakes, cities, index, redHazards, severeCities, unit, live, polar, anomalies, language }} />}
          {view === 'map' && <MapView {...{ hazards: filteredEvents, quakes, cities, countries, unit, mapFilters, setMapFilters, language, account, setAccount }} />}
          {view === 'diagnostics' && <DiagnosticsView {...{ hazards, cities, polar, unit, index }} />}
          {view === 'predictions' && hasAccess && <PredictiveModelView predictions={predictions} language={language} />}
          {view === 'flood' && <FloodView cities={cities} />}
          {view === 'rural' && <RuralDroughtView rural={rural} language={language} />}
          {view === 'analyst' && hasAccess && <AnalystView {...{ hazards, quakes, cities, rural, polar, intelligence, anomalies, unit, language }} />}
          {view === 'graph' && hasAccess && <KnowledgeGraphView graph={graph} eventStore={eventStore} language={language} />}
          {view === 'insights' && hasAccess && <ImpactInsightsView insights={insights} language={language} />}
          {view === 'account' && <AccountView account={account} setAccount={setAccount} language={language} />}
          {view === 'tipping' && <TippingView />}
          {view === 'health' && <HealthView feeds={allFeeds} updatedAt={lastRefresh} />}
        </div>
      </main>
    </div>
  );
}

function AccessGate({ requiredPlan = 'pro', account, setAccount, language = 'en' }) {
  const copy = language === 'zh' ? {
    eyebrow: '高级访问',
    title: `${PLAN_COPY[requiredPlan]?.name || 'Pro'} 功能`,
    body: '该模块属于高级功能。免费版保留基础态势和地图访问；Pro/Plus 可解锁 AI、知识图谱、预测模型和完整地图分析。',
    button: '查看套餐'
  } : {
    eyebrow: 'Premium access',
    title: `${PLAN_COPY[requiredPlan]?.name || 'Pro'} feature`,
    body: 'This module is gated for paid plans. Free keeps basic situational awareness and map access; Pro/Plus unlock AI tools, knowledge graph, predictive models and full map analytics.',
    button: 'View plans'
  };
  return (
    <Panel className="access-gate" eyebrow={copy.eyebrow} title={copy.title}>
      <p>{copy.body}</p>
      <div className="access-actions">
        <button onClick={() => setAccount((prev) => ({ ...prev, signedIn: true, plan: requiredPlan, name: prev.name || 'Demo user', email: prev.email || 'demo@climateops.local' }))}>{copy.button}</button>
        <small>Prototype gating only. Production monetization requires server-side auth and payment verification.</small>
      </div>
    </Panel>
  );
}

function AccountView({ account, setAccount, language = 'en' }) {
  const [name, setName] = useState(account.name || '');
  const [email, setEmail] = useState(account.email || '');
  const copy = language === 'zh' ? {
    eyebrow: '账户与商业化',
    title: '登录并选择访问级别',
    body: '这是本地原型账户系统，用于展示商业化访问控制。正式上线需要后端认证、支付回调、订阅数据库和服务端权限校验。',
    name: '姓名',
    email: '邮箱',
    login: '本地登录',
    logout: '退出',
    current: '当前套餐',
    select: '选择套餐',
    selected: '当前',
    caveat: '客户端套餐选择不能保护付费功能；正式版本需接入 Stripe/Paddle/Lemon Squeezy 等支付系统和后端权限。'
  } : {
    eyebrow: 'Account and monetization',
    title: 'Sign in and choose an access tier',
    body: 'This is a local prototype account system for monetization UX. Production launch needs backend authentication, payment webhooks, a subscription database and server-side authorization.',
    name: 'Name',
    email: 'Email',
    login: 'Local sign in',
    logout: 'Sign out',
    current: 'Current plan',
    select: 'Select plan',
    selected: 'Current',
    caveat: 'Client-side plan selection does not secure paid features. Use Stripe, Paddle or Lemon Squeezy plus backend entitlement checks before charging users.'
  };
  const choosePlan = (plan) => setAccount((prev) => ({ ...prev, plan, signedIn: true, name: prev.name || name || 'Climate user', email: prev.email || email || 'user@climateops.local' }));
  return (
    <>
      <DisclaimerBanner />
      <Panel className="account-hero" eyebrow={copy.eyebrow} title={copy.title}>
        <p>{copy.body}</p>
        <div className="account-form">
          <label>{copy.name}<input value={name} onChange={(e) => setName(e.target.value)} placeholder="Somyajit Chakraborty" /></label>
          <label>{copy.email}<input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></label>
          <button onClick={() => setAccount((prev) => ({ ...prev, signedIn: true, name: name || 'Climate user', email: email || 'user@climateops.local' }))}>{copy.login}</button>
          <button className="ghost-button" onClick={() => setAccount({ signedIn: false, plan: 'free', name: '', email: '' })}>{copy.logout}</button>
        </div>
        <div className="method-note"><Info size={16} /><p>{copy.caveat}</p></div>
      </Panel>
      <section className="plan-grid">
        {Object.entries(PLAN_COPY).map(([plan, meta]) => (
          <Panel key={plan} className={`plan-card plan-${plan}`} eyebrow={plan === 'plus' ? 'Future development' : plan === 'pro' ? 'Full platform' : 'Public access'} title={meta.name}>
            <div className="plan-price"><strong>{meta.price}</strong><span>{meta.period}</span></div>
            <ul>{PLAN_FEATURES[plan].map((feature) => <li key={feature}>{feature}</li>)}</ul>
            <button className={account.plan === plan ? 'selected-plan' : ''} onClick={() => choosePlan(plan)}>{account.plan === plan ? copy.selected : copy.select}</button>
          </Panel>
        ))}
      </section>
      <Panel title="Commercialization backend checklist" eyebrow="Required before real monetization">
        <div className="methodology-grid">
          <div><span>1</span><strong>Authentication</strong><p>Add a server-backed auth provider such as Auth0, Clerk, Supabase Auth or Firebase Auth.</p></div>
          <div><span>2</span><strong>Payments</strong><p>Connect Stripe Checkout or Lemon Squeezy and verify webhooks on the backend.</p></div>
          <div><span>3</span><strong>Entitlements</strong><p>Store plan, renewal date, cancellation and usage limits in a database. Never trust frontend-only plan state.</p></div>
          <div><span>4</span><strong>Usage metering</strong><p>Track AI calls, map layers, exports and premium diagnostics per user for Free/Pro/Plus limits.</p></div>
        </div>
      </Panel>
    </>
  );
}

function pressureLabel(value, language = 'en') {
  if (language === 'zh') {
    if (value >= 75) return '极端压力';
    if (value >= 55) return '高压力';
    if (value >= 30) return '升高压力';
    return '中等压力';
  }
  if (value >= 75) return 'Extreme pressure';
  if (value >= 55) return 'High pressure';
  if (value >= 30) return 'Elevated pressure';
  return 'Moderate pressure';
}

function OverviewView({ hazards, quakes, cities, index, redHazards, severeCities, unit, live, polar, anomalies = {}, language = 'en' }) {
  const copy = language === 'zh' ? {
    kicker: '多源实时态势图',
    title: '全球灾害压力概览',
    body: '实时事件与天气、河流流量、地震和异常信号合并分析。该分数衡量当前信号压力，不代表全球崩溃概率。',
    raw: '原始信号',
    experimental: '实验性',
    feeds: '灾害数据源',
    city: '城市天气',
    seismic: '地震',
    anomalies: '异常信号',
    polarEyebrow: '南极说法核查',
    polarTitle: '高于常年 20°C ≠ 比去年升温 20°C',
    reported: '2026 年 6 月 6 日，Esperanza 基地报告值',
    polarFallback: '该异常是相对季节气候常年的偏差，不是相对去年的 20°C 上升，也不是南极点观测值。',
    model2025: '2025 模型格点',
    model2026: '2026 模型格点',
    anomalyEffects: '异常对全球尺度的影响',
    anomalyEffectsEyebrow: '模式识别 + 实时阈值扫描',
    noAnomalies: '暂无异常信号',
    noAnomalyDetail: '当前报告和实时阈值没有触发异常模式。',
    globalNote: '单个区域异常不能直接代表全球趋势；持续性、空间范围和多源一致性决定全球意义。',
    pressureWord: '压力',
    signalsWord: '个信号',
    effectLabels: {
      heat: '高温与健康压力',
      hydrology: '水文与洪水链',
      storm: '风暴与热带活动',
      cryosphere: '冰冻圈与极地遥相关',
      fire: '火险天气与生态系统',
      'air-quality': '空气质量与烟尘',
      geophysical: '地球物理灾害',
      'multi-hazard': '复合异常背景'
    },
    effectDescriptions: {
      heat: '若异常持续，可能加重人体热应激、制冷负荷、作物压力和火险前置条件。',
      hydrology: '可能加重径流、河流响应、城市排水以及海岸和河流复合洪水风险。',
      storm: '可能增强风、风暴潮、强降雨和热带/强对流风暴链式影响。',
      cryosphere: '极地区域异常若持续，会通过海冰、海洋吸热和环流背景影响全球气候风险判断。',
      fire: '可能加重火势蔓延、烟雾输送、生态系统损害和下游空气质量负担。',
      'air-quality': '可能加重呼吸暴露，并与高温、火灾或扬尘形成复合风险。',
      geophysical: '地球物理异常可触发局地级联影响，但本身不是气候趋势证据。',
      'multi-hazard': '多个弱信号跨领域同时出现时，也会提高监测负荷。'
    }
  } : {
    kicker: 'Multi-feed operational picture',
    title: 'Global hazard pressure at a glance',
    body: 'Live events are combined with weather, river-discharge, seismic and anomaly diagnostics. The score measures current signal pressure—not probability of global collapse.',
    raw: 'Raw signal',
    experimental: 'experimental',
    feeds: 'Disaster feeds',
    city: 'City weather',
    seismic: 'Seismic',
    anomalies: 'Anomaly signals',
    polarEyebrow: 'Antarctic claim check',
    polarTitle: '20°C above normal ≠ 20°C warmer than last year',
    reported: 'reported at Esperanza Base on June 6, 2026',
    polarFallback: 'The reported anomaly was relative to the seasonal normal at an Antarctic Peninsula station, not the geographic South Pole and not a year-over-year increase.',
    model2025: 'Model grid 2025',
    model2026: 'Model grid 2026',
    anomalyEffects: 'Anomaly effects on global scale',
    anomalyEffectsEyebrow: 'Pattern recognition + live threshold scan',
    noAnomalies: 'No anomaly signals yet',
    noAnomalyDetail: 'Current reports and live thresholds have not triggered anomaly patterns.',
    globalNote: 'A single regional anomaly cannot be read as a global trend; persistence, footprint and multi-source agreement determine global significance.',
    pressureWord: 'pressure',
    signalsWord: 'signals',
    effectLabels: {},
    effectDescriptions: {}
  };
  const hazardCounts = hazards.reduce((acc, e) => ({ ...acc, [e.type]: (acc[e.type] || 0) + 1 }), {});
  const typeData = Object.entries(hazardCounts).map(([name, value]) => ({ name: eventTypeLabel(name), value, type: name })).sort((a, b) => b.value - a.value).slice(0, 7);
  const topEvents = hazards.slice(0, 8);
  const rankedCities = [...cities].sort((a, b) => (b.diagnostics?.overallRank || 0) - (a.diagnostics?.overallRank || 0) || (b.current?.apparentTemperature || -99) - (a.current?.apparentTemperature || -99)).slice(0, 8);
  const globalEffects = anomalies.globalEffects || [];

  return (
    <>
      <DisclaimerBanner />
      <section className="hero-grid">
        <Panel className="hero-panel">
          <div className="hero-copy">
            <div><span className="hero-kicker"><Radio size={14} /> {copy.kicker}</span><h2>{copy.title}</h2><p>{copy.body}</p></div>
            <GaugeRing value={index.value} label={pressureLabel(index.value, language)} sublabel={`${copy.raw} ${index.raw} · ${copy.experimental}`} />
          </div>
          <div className="component-strip">
            <div><span>{copy.feeds}</span><strong>{index.components.hazardPressure}</strong></div>
            <div><span>{copy.city}</span><strong>{index.components.cityPressure}</strong></div>
            <div><span>{copy.seismic}</span><strong>{index.components.quakePressure}</strong></div>
            <div><span>{copy.anomalies}</span><strong>{index.components.anomalyPressure}</strong></div>
          </div>
        </Panel>
        <Panel className="polar-hero" eyebrow={copy.polarEyebrow} title={copy.polarTitle}>
          <div className="polar-callout"><Snowflake size={28} /><div><strong>{polar.reportedEvent?.observedMaximumC != null ? `${polar.reportedEvent.observedMaximumC}°C` : '15.4°C'}</strong><span>{copy.reported}</span></div></div>
          <p>{language === 'zh' ? copy.polarFallback : (polar.reportedEvent?.clarification || copy.polarFallback)}</p>
          <div className="comparison-row"><span>{copy.model2025}</span><strong>{temp(polar.comparison?.model2025, unit)}</strong><span>{copy.model2026}</span><strong>{temp(polar.comparison?.model2026, unit)}</strong></div>
          <div className="method-note"><Info size={16} /><p>{copy.globalNote}</p></div>
        </Panel>
      </section>

      <Panel title={copy.anomalyEffects} eyebrow={copy.anomalyEffectsEyebrow}>
        {globalEffects.length ? <div className="anomaly-effect-grid">{globalEffects.map((effect) => <article key={effect.domain}><RiskBadge level={effect.level} /><strong>{copy.effectLabels[effect.domain] || effect.label}</strong><span>{formatNumber(effect.pressure, 1)} {copy.pressureWord} · {formatNumber(effect.count)} {copy.signalsWord}</span><p>{copy.effectDescriptions[effect.domain] || effect.description}</p>{effect.examples?.length ? <small>{effect.examples.join(' · ')}</small> : null}</article>)}</div> : <EmptyState title={copy.noAnomalies} detail={copy.noAnomalyDetail} />}
      </Panel>

      <section className="metrics-grid">
        <MetricCard label="Active hazard records" value={formatNumber(hazards.length)} detail="GDACS + NASA EONET" icon={BellRing} level="blue" />
        <MetricCard label="Red humanitarian alerts" value={formatNumber(redHazards)} detail="GDACS red-level records" icon={ShieldAlert} level="red" />
        <MetricCard label="Severe city diagnostics" value={formatNumber(severeCities)} detail="Orange or red experimental thresholds" icon={ThermometerSun} level="orange" />
        <MetricCard label="M4.5+ earthquakes / 24h" value={formatNumber(quakes.length)} detail="USGS global feed" icon={Activity} level="purple" />
      </section>

      <section className="two-col-layout">
        <Panel title="Priority event stream" eyebrow="Latest / highest severity" action={<LivePill live={live} />}>
          <div className="event-list">
            {topEvents.length ? topEvents.map((event) => {
              const Icon = typeIcon(event.type);
              return <article className="event-row" key={event.id}><div className="event-symbol" style={{ color: riskColor(event.alertLevel) }}><Icon size={18} /></div><div className="event-content"><div><RiskBadge level={event.alertLevel} /><span className="event-source">{event.source}</span></div><strong>{event.title}</strong><small>{eventTypeLabel(event.type)}{event.country ? ` · ${event.country}` : ''} · {formatDate(event.date)}</small></div>{event.url && <a href={event.url} target="_blank" rel="noreferrer">Open</a>}</article>;
            }) : <EmptyState />}
          </div>
        </Panel>
        <Panel title="Hazards by type" eyebrow="Current catalogue mix">
          {typeData.length ? <div className="chart-box"><ResponsiveContainer width="100%" height={290}><PieChart><Pie data={typeData} dataKey="value" nameKey="name" innerRadius={70} outerRadius={105} paddingAngle={3}>{typeData.map((entry, i) => <Cell key={entry.name} fill={['#7cc8ff','#ff9f43','#ff4d6d','#3ddc97','#b995ff','#ffd166','#72e5d1'][i % 7]} />)}</Pie><Tooltip contentStyle={{ background: '#0c1828', border: '1px solid rgba(255,255,255,.12)', borderRadius: 12 }} /></PieChart></ResponsiveContainer><div className="chart-center"><strong>{hazards.length}</strong><span>records</span></div></div> : <EmptyState />}
          <div className="legend-grid">{typeData.map((x, i) => <div key={x.name}><i style={{ background: ['#7cc8ff','#ff9f43','#ff4d6d','#3ddc97','#b995ff','#ffd166','#72e5d1'][i % 7] }} /><span>{x.name}</span><strong>{x.value}</strong></div>)}</div>
        </Panel>
      </section>

      <section className="two-col-layout wide-left">
        <Panel title="City warning matrix" eyebrow="7-day operational scan">
          <div className="table-wrap"><table><thead><tr><th>Location</th><th>Overall</th><th>Now</th><th>Heat</th><th>Rain</th><th>Wind</th><th>River surge</th></tr></thead><tbody>{rankedCities.map((city) => <tr key={city.id}><td><strong>{city.name}</strong><small>{city.country}</small></td><td><RiskBadge level={city.diagnostics?.overallLevel} /></td><td>{temp(city.current?.temperature, unit)}</td><td><RiskBadge level={city.diagnostics?.heat?.level} /></td><td><RiskBadge level={city.diagnostics?.rain?.level} /></td><td><RiskBadge level={city.diagnostics?.wind?.level} /></td><td>{formatNumber(city.flood?.surgeRatio, 2)}×</td></tr>)}</tbody></table></div>
        </Panel>
        <Panel title="Evidence snapshot" eyebrow="Assessment context, not live sensors">
          <div className="evidence-list">{EVIDENCE_SNAPSHOT.map((item) => <a key={item.label} href={item.url} target="_blank" rel="noreferrer"><span>{item.label}</span><strong>{item.value}</strong><small>{item.detail}</small></a>)}</div>
        </Panel>
      </section>
    </>
  );
}

function MapView({ hazards, quakes, cities, countries, unit, mapFilters, setMapFilters, language, account, setAccount }) {
  const [selectedCountryIso, setSelectedCountryIso] = useState(initialCountryFromUrl);
  const [regionMetric, setRegionMetric] = useState('compound');
  const [satelliteLayer, setSatelliteLayer] = useState(initialSatelliteFromUrl);
  const [coverageLayer, setCoverageLayer] = useState(initialCoverageFromUrl);
  const [regionAnalytics, setRegionAnalytics] = useState(null);
  const [regionLoading, setRegionLoading] = useState(false);
  const [regionError, setRegionError] = useState(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('view', 'map');
    if (selectedCountryIso) url.searchParams.set('country', selectedCountryIso);
    else url.searchParams.delete('country');
    if (satelliteLayer && satelliteLayer !== 'none') url.searchParams.set('satellite', satelliteLayer);
    else url.searchParams.delete('satellite');
    if (coverageLayer && coverageLayer !== 'none') url.searchParams.set('coverage', coverageLayer);
    else url.searchParams.delete('coverage');
    window.history.replaceState(null, '', url);
  }, [selectedCountryIso, satelliteLayer, coverageLayer]);

  useEffect(() => {
    if (!selectedCountryIso) return;
    let cancelled = false;
    setRegionLoading(true);
    setRegionError(null);
    fetch(apiUrl(`/api/region-analytics/${selectedCountryIso}`))
      .then(async (response) => {
        const json = await response.json();
        if (!response.ok) throw new Error(json.error || 'Region analytics unavailable');
        return json;
      })
      .then((json) => {
        if (!cancelled) setRegionAnalytics(json);
      })
      .catch((error) => {
        if (!cancelled) {
          setRegionError(error.message);
          setRegionAnalytics(null);
        }
      })
      .finally(() => {
        if (!cancelled) setRegionLoading(false);
      });
    return () => { cancelled = true; };
  }, [selectedCountryIso]);

  return (
    <>
      <DisclaimerBanner />
      {!planAllows(account?.plan, 'pro') && <AccessGate requiredPlan="pro" account={account} setAccount={setAccount} language={language} />}
      <Panel title="Country-level geospatial climate analytics" eyebrow="Natural Earth · Open-Meteo · GloFAS · public news" className="map-panel-full">
        <MapPanel
          hazards={hazards}
          quakes={quakes}
          cities={cities}
          countries={countries}
          selectedCountryIso={selectedCountryIso}
          onCountrySelect={setSelectedCountryIso}
          regionAnalytics={regionAnalytics}
          regionMetric={regionMetric}
          setRegionMetric={setRegionMetric}
          satelliteLayer={satelliteLayer}
          setSatelliteLayer={setSatelliteLayer}
          coverageLayer={coverageLayer}
          setCoverageLayer={setCoverageLayer}
          unit={unit}
          filters={mapFilters}
          setFilters={setMapFilters}
        />
      </Panel>
      <section className="metrics-grid compact">
        <MetricCard label="Map hazards" value={hazards.length} detail="After search and severity filters" icon={Layers3} level="blue" />
        <MetricCard label="Earthquakes" value={quakes.length} detail="M4.5+ over the past day" icon={Activity} level="purple" />
        <MetricCard label="Country polygons" value={countries?.features?.length || 0} detail="Natural Earth 110m admin-0 layer" icon={Globe2} level="green" />
        <MetricCard label="Selected country" value={selectedCountryIso || '--'} detail={regionAnalytics?.country?.name || 'Click any country polygon'} icon={Crosshair} level={regionAnalytics?.compound?.level || 'blue'} />
      </section>
      {planAllows(account?.plan, 'pro') && <RegionAnalyticsDrawer
        selectedCountryIso={selectedCountryIso}
        regionAnalytics={regionAnalytics}
        regionMetric={regionMetric}
        satelliteLayer={satelliteLayer}
        coverageLayer={coverageLayer}
        regionLoading={regionLoading}
        regionError={regionError}
        language={language}
      />}
    </>
  );
}

function RegionAnalyticsDrawer({ selectedCountryIso, regionAnalytics, regionMetric, satelliteLayer, coverageLayer, regionLoading, regionError, language }) {
  const [agentRun, setAgentRun] = useState(null);
  const [agentLoading, setAgentLoading] = useState(false);
  const copy = language === 'zh' ? {
    title: '国家级气候分析抽屉',
    empty: '点击地图上的国家多边形以加载国家级地理空间分析。',
    loading: '正在加载国家气候、水文、风场和新闻数据...',
    score: '复合分数',
    diagnostics: '诊断指标',
    horizons: '预测窗口',
    flow: '降阶流动诊断',
    coverage: 'GIS 覆盖与矢量层',
    satellite: '卫星图层',
    news: '区域新闻',
    agents: '运行区域智能体',
    caveats: '不确定性与限制',
    sources: '数据源状态',
    samplePoints: '采样点',
    noNews: '暂无区域新闻。',
    agentBrief: '区域智能体输出'
  } : {
    title: 'Country analytics drawer',
    empty: 'Click a country polygon on the map to load country-level geospatial analytics.',
    loading: 'Loading country climate, hydrology, flow and news data...',
    score: 'Compound score',
    diagnostics: 'Diagnostics',
    horizons: 'Prediction windows',
    flow: 'Reduced-order flow diagnostics',
    coverage: 'GIS coverage and vector layers',
    satellite: 'Satellite layers',
    news: 'Regional news',
    agents: 'Run region agents',
    caveats: 'Uncertainty and limitations',
    sources: 'Source status',
    samplePoints: 'Sample points',
    noNews: 'No regional news items yet.',
    agentBrief: 'Region agent output'
  };

  const diagnostics = regionAnalytics?.diagnostics || [];
  const diagnosticData = diagnostics.map((item) => ({ name: item.label.replace(' stream', ''), score: item.score, level: item.level }));
  const flow = regionAnalytics?.diagnosticIndex?.flow || diagnostics.find((item) => item.id === 'flow');
  const coverageSummary = regionAnalytics?.coverage?.summary || {};
  const satellite = regionAnalytics?.coverage?.satellite || {};

  const runRegionAgents = async () => {
    if (!selectedCountryIso || agentLoading) return;
    setAgentLoading(true);
    try {
      const response = await fetch(apiUrl('/api/agents/run'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          regionIso3: selectedCountryIso,
          language,
          objective: `Assess country-level climate analytics, source grounding, reduced-order flow diagnostics and public impact for ${selectedCountryIso}.`
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Region agents failed');
      setAgentRun(data.run);
    } catch (error) {
      setAgentRun({ error: error.message, results: [] });
    } finally {
      setAgentLoading(false);
    }
  };

  if (!selectedCountryIso) {
    return <Panel title={copy.title} eyebrow="Heat · storm · cloud · water · wind · jet stream"><EmptyState title={copy.empty} detail="" /></Panel>;
  }

  if (regionLoading) {
    return <Panel title={copy.title} eyebrow={selectedCountryIso}><EmptyState title={copy.loading} detail="" /></Panel>;
  }

  if (regionError) {
    return <Panel title={copy.title} eyebrow={selectedCountryIso}><div className="error-banner"><AlertTriangle size={17} /><span>{regionError}</span></div></Panel>;
  }

  if (!regionAnalytics) {
    return <Panel title={copy.title} eyebrow={selectedCountryIso}><EmptyState title={copy.empty} detail="" /></Panel>;
  }

  return (
    <section className="region-analytics-layout">
      <Panel className="region-summary-card">
        <div className="region-summary-head">
          <div>
            <div className="hero-kicker"><Globe2 size={14} /> {regionAnalytics.country?.iso3}</div>
            <h2>{regionAnalytics.country?.name}</h2>
            <p>{regionAnalytics.country?.region || regionAnalytics.country?.continent || 'Country-level analytics'} · {copy.samplePoints}: {formatNumber(regionAnalytics.samplePoints?.length || 0)} · GIS coverage: {formatNumber(regionAnalytics.coveragePoints?.length || regionAnalytics.coverage?.points?.length || 0)}</p>
          </div>
          <GaugeRing value={regionAnalytics.compound?.score || 0} label={copy.score} sublabel={`${regionAnalytics.compound?.level || 'unknown'} · ${formatDate(regionAnalytics.updatedAt)}`} />
        </div>
        <div className="region-horizon-grid">
          {(regionAnalytics.horizons || []).map((item) => (
            <article key={item.id}>
              <RiskBadge level={item.level} />
              <span>{item.label}</span>
              <strong>{formatNumber(item.score)}<small>/100</small></strong>
            </article>
          ))}
        </div>
      </Panel>

      <section className="two-col-layout wide-left">
        <Panel title={copy.diagnostics} eyebrow={`Selected metric: ${regionMetric}`}>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={diagnosticData} margin={{ left: 6, right: 12, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(130,160,190,.12)" />
                <XAxis dataKey="name" angle={-20} textAnchor="end" height={60} tick={{ fill: 'currentColor', fontSize: 10 }} />
                <YAxis domain={[0, 100]} tick={{ fill: 'currentColor' }} />
                <Tooltip contentStyle={{ background: '#0c1828', border: '1px solid rgba(255,255,255,.12)', borderRadius: 12 }} />
                <Bar dataKey="score" radius={[8, 8, 0, 0]}>
                  {diagnosticData.map((item) => <Cell key={item.name} fill={riskColor(item.level)} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="region-diagnostic-grid">
            {diagnostics.map((item) => (
              <article key={item.id}>
                <div><RiskBadge level={item.level} /><strong>{item.score}<small>/100</small></strong></div>
                <span>{item.label}</span>
                <p>{item.summary}</p>
              </article>
            ))}
          </div>
        </Panel>

        <Panel title={copy.coverage} eyebrow={`Satellite: ${satelliteLayer} · vector: ${coverageLayer}`}>
          <div className="coverage-summary-grid">
            <article><span>Coverage points</span><strong>{formatNumber(coverageSummary.coveragePoints || regionAnalytics.coveragePoints?.length || 0)}</strong></article>
            <article><span>Max heat</span><strong>{formatNumber(coverageSummary.maxHeatC, 1)}°C</strong></article>
            <article><span>Mean cloud</span><strong>{formatNumber(coverageSummary.meanCloudPct, 1)}%</strong></article>
            <article><span>Max jet</span><strong>{formatNumber(coverageSummary.maxJetKmh, 1)} km/h</strong></article>
            <article><span>Max gust</span><strong>{formatNumber(coverageSummary.maxWindGustKmh, 1)} km/h</strong></article>
            <article><span>Water surge</span><strong>{formatNumber(coverageSummary.maxWaterSurgeRatio, 2)}x</strong></article>
          </div>
          <div className="satellite-layer-list">
            <div className="section-label">{copy.satellite}</div>
            {(satellite.layers || []).map((layer) => (
              <article key={layer.id}>
                <strong>{layer.label}</strong>
                <span>{layer.source || 'NASA GIBS'} · {satellite.date}</span>
              </article>
            ))}
          </div>
          <div className="method-note"><Info size={16} /><p>{satellite.note || 'Satellite imagery is shown as a GIS raster overlay; heat/cloud/wind/jet analytics are sampled gridded weather diagnostics aligned to the selected country.'}</p></div>
        </Panel>

        <Panel title={copy.flow} eyebrow="Physics-ML-ready proxy, not a trained surrogate">
          <div className="flow-proxy-grid">
            {Object.entries(flow?.metrics || {}).map(([key, value]) => (
              <article key={key}>
                <span>{key}</span>
                <strong>{typeof value === 'number' ? formatNumber(value, 2) : value ?? '--'}</strong>
              </article>
            ))}
          </div>
          <div className="method-note"><Info size={16} /><p>{flow?.summary || 'Reduced-order flow diagnostics compute advection, shear, vorticity and upper-lower coupling proxies from sampled forecast gradients. These features can feed neural-operator, DeepONet or PINN surrogates, but the current build is not a trained surrogate or full CFD model.'}</p></div>
        </Panel>
      </section>

      <section className="two-col-layout wide-left">
        <Panel title={copy.news} eyebrow="Source-grounded situational context">
          <div className="news-list region-news-list">
            {(regionAnalytics.news || []).length ? regionAnalytics.news.map((item) => (
              <a key={item.id} href={item.url} target="_blank" rel="noreferrer">
                <Newspaper size={16} />
                <div><strong>{item.title}</strong><small>{item.source} · {formatDate(item.date)}</small></div>
              </a>
            )) : <EmptyState title={copy.noNews} detail="" />}
          </div>
        </Panel>

        <Panel title={copy.sources} eyebrow={regionAnalytics.uncertainty?.level || 'bounded'}>
          <div className="source-list compact-source-list">
            {(regionAnalytics.feeds || []).map((source, index) => <SourceStatus key={`${source.name}-${index}`} source={source} />)}
          </div>
          <div className="method-note"><Info size={16} /><p>{regionAnalytics.uncertainty?.statement}</p></div>
        </Panel>
      </section>

      <section className="two-col-layout wide-left">
        <Panel title={copy.agentBrief} eyebrow="Region Climate Modeler · Flow Physics Checker · News Grounding Analyst · Public Risk Translator">
          <button className="utility-button" onClick={runRegionAgents} disabled={agentLoading}>{agentLoading ? 'Running...' : copy.agents}</button>
          <div className="agent-output-grid region-agent-output">
            {agentRun?.error && <article><strong>Agent error</strong><p>{agentRun.error}</p></article>}
            {(agentRun?.results || []).map((result) => (
              <article key={result.agentId}>
                <div><strong>{result.name}</strong><span>{result.model}{result.offline ? ' · offline fallback' : ''}</span></div>
                <p>{result.content}</p>
              </article>
            ))}
          </div>
        </Panel>

        <Panel title={copy.caveats} eyebrow="Operational V1">
          <div className="limitation-list">
            {(regionAnalytics.limitations || []).map((item) => <p key={item}>{item}</p>)}
          </div>
        </Panel>
      </section>
    </section>
  );
}

function DiagnosticsView({ hazards, cities, polar, unit, index }) {
  const heatSeries = useMemo(() => {
    const dates = cities[0]?.forecast?.time || [];
    return dates.map((date, i) => {
      const values = cities.map((c) => c.forecast?.apparentMax?.[i]).filter(Number.isFinite);
      return { date: date.slice(5), max: safeMax(values), mean: values.length ? values.reduce((a, b) => a + b, 0) / values.length : null };
    });
  }, [cities]);
  const severityData = ['green','yellow','orange','red'].map((level) => ({ level, count: hazards.filter((e) => String(e.alertLevel).toLowerCase().includes(level)).length }));
  const esperanza = polar.stations?.find((x) => x.id === 'esperanza');
  const southPole = polar.stations?.find((x) => x.id === 'south-pole');

  return (
    <>
      <DisclaimerBanner />
      <section className="metrics-grid">
        <MetricCard label="2025 global warming" value="1.43" suffix="°C" detail="WMO annual mean above 1850–1900" icon={ThermometerSun} level="red" progress={95} />
        <MetricCard label="Near-term 1.5°C odds" value="70" suffix="%" detail="2025–2029 five-year mean, WMO" icon={Gauge} level="orange" progress={70} />
        <MetricCard label="Catastrophe pressure" value={index.value} suffix="/100" detail="Current experimental composite" icon={Activity} level={index.value >= 55 ? 'orange' : 'yellow'} progress={index.value} />
        <MetricCard label="Tracked climate cities" value={cities.filter((x) => x.dataAvailable).length} detail="Global exposure sentinel network" icon={Globe2} level="blue" />
      </section>

      <section className="two-col-layout">
        <Panel title="Antarctic diagnostics" eyebrow="Claim verification">
          <div className="polar-station-grid">
            <div><span>Esperanza Base grid</span><strong>{temp(esperanza?.current?.temperature_2m, unit)}</strong><small>Current model value</small></div>
            <div><span>Geographic South Pole grid</span><strong>{temp(southPole?.current?.temperature_2m, unit)}</strong><small>Current model value</small></div>
            <div><span>June 6 year-over-year grid</span><strong>{polar.comparison?.yearOverYearDifference == null ? '—' : `${polar.comparison.yearOverYearDifference > 0 ? '+' : ''}${formatNumber(polar.comparison.yearOverYearDifference, 1)}°C`}</strong><small>2026 minus 2025, reanalysis grid</small></div>
            <div className="highlight"><span>Reported event</span><strong>+~20°C</strong><small>Versus seasonal normal, not last year</small></div>
          </div>
          <div className="method-note"><Info size={16} /><p>Station observations, model grids and climate anomalies are different quantities. A single extreme event cannot be used alone to calculate the long-term warming trend.</p></div>
        </Panel>
        <Panel title="Live alert severity" eyebrow="GDACS harmonized colors">
          <div className="chart-box simple"><ResponsiveContainer width="100%" height={280}><BarChart data={severityData}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(130,160,190,.12)" /><XAxis dataKey="level" tick={{ fill: 'currentColor' }} /><YAxis allowDecimals={false} tick={{ fill: 'currentColor' }} /><Tooltip contentStyle={{ background: '#0c1828', border: '1px solid rgba(255,255,255,.12)', borderRadius: 12 }} /><Bar dataKey="count" radius={[8,8,0,0]}>{severityData.map((x) => <Cell key={x.level} fill={riskColor(x.level)} />)}</Bar></BarChart></ResponsiveContainer></div>
        </Panel>
      </section>

      <Panel title="Seven-day heat-stress envelope" eyebrow="Maximum and mean apparent temperature across monitored cities">
        {heatSeries.length ? <div className="chart-box large"><ResponsiveContainer width="100%" height={330}><AreaChart data={heatSeries}><defs><linearGradient id="heatFill" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ff4d6d" stopOpacity={0.45}/><stop offset="95%" stopColor="#ff4d6d" stopOpacity={0.02}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(130,160,190,.12)"/><XAxis dataKey="date" tick={{ fill: 'currentColor' }}/><YAxis unit="°C" tick={{ fill: 'currentColor' }}/><Tooltip contentStyle={{ background: '#0c1828', border: '1px solid rgba(255,255,255,.12)', borderRadius: 12 }}/><Area type="monotone" dataKey="max" stroke="#ff4d6d" fill="url(#heatFill)" strokeWidth={2}/><Line type="monotone" dataKey="mean" stroke="#ffd166" strokeWidth={2} dot={false}/></AreaChart></ResponsiveContainer></div> : <EmptyState />}
        <div className="threshold-strip"><span><i className="green" />Below 35°C apparent</span><span><i className="yellow" />35–39.9°C</span><span><i className="orange" />40–44.9°C</span><span><i className="red" />45°C+</span></div>
      </Panel>
    </>
  );
}

function PredictiveModelView({ predictions = {}, language = 'en' }) {
  const copy = language === 'zh' ? {
    title: '实时混合预测模型',
    body: '该模块把天气预报、河流流量、干旱胁迫、活跃灾害、异常信号和来源可用性转化为 24 小时、72 小时和 7 天实验性预测分数。',
    model: '模型',
    topRegion: '最高关注区域',
    topDomain: '最高领域',
    elevated: '升高区域',
    severe: '严重区域',
    uncertainty: '不确定性',
    horizon: '预测窗口',
    domainForecasts: '领域预测',
    topWatches: '区域优先监测',
    drivers: '主要驱动因子',
    calibration: '校准状态',
    caveat: '该模型尚未在历史基准上训练和校准；概率应视为实验性排序分数。',
    noData: '暂无预测数据'
  } : {
    title: 'Live hybrid predictive model',
    body: 'This module converts forecast weather, river discharge, drought stress, active hazards, anomaly signals and source availability into experimental 24h, 72h and 7d prediction scores.',
    model: 'Model',
    topRegion: 'Highest watch area',
    topDomain: 'Top domain',
    elevated: 'Elevated regions',
    severe: 'Severe regions',
    uncertainty: 'Uncertainty',
    horizon: 'Forecast horizon',
    domainForecasts: 'Domain forecasts',
    topWatches: 'Regional priority watches',
    drivers: 'Key drivers',
    calibration: 'Calibration status',
    caveat: 'This model is not yet trained and calibrated on the historical benchmark; probabilities should be read as experimental ranking scores.',
    noData: 'No prediction data yet'
  };
  const summary = predictions.summary || {};
  const domains = predictions.domainForecasts || [];
  const regions = predictions.regionForecasts || [];
  const topDomains = domains.slice(0, 4);
  const colors = ['#7cc8ff', '#ff9f43', '#ff4d6d', '#3ddc97'];
  const horizonChart = ['24h', '72h', '7d'].map((horizon) => {
    const row = { horizon };
    topDomains.forEach((domain) => {
      row[domain.label] = domain.horizons?.find((item) => item.id === horizon)?.probability || 0;
    });
    return row;
  });

  return (
    <>
      <DisclaimerBanner />
      <Panel className="prediction-hero">
        <div className="prediction-hero-grid">
          <div>
            <span className="hero-kicker"><Radar size={14} /> {copy.model}</span>
            <h2>{copy.title}</h2>
            <p>{copy.body}</p>
            <div className="method-note"><Info size={16} /><p>{predictions.model?.caveat || copy.caveat}</p></div>
          </div>
          <GaugeRing value={summary.highestProbability || 0} label={forecastLabel(summary.highestProbability || 0, language)} sublabel={`${copy.uncertainty}: ${summary.uncertainty || 'unknown'}`} />
        </div>
      </Panel>

      <section className="metrics-grid">
        <MetricCard label={copy.topRegion} value={summary.highestProbability || 0} suffix="%" detail={summary.highestRegion || copy.noData} icon={Crosshair} level={forecastLevelForUi(summary.highestProbability)} progress={summary.highestProbability || 0} />
        <MetricCard label={copy.topDomain} value={summary.topDomainProbability || 0} suffix="%" detail={summary.topDomain || copy.noData} icon={Activity} level={forecastLevelForUi(summary.topDomainProbability)} progress={summary.topDomainProbability || 0} />
        <MetricCard label={copy.elevated} value={formatNumber(summary.elevatedRegions || 0)} detail=">=30% experimental score" icon={Gauge} level="yellow" />
        <MetricCard label={copy.severe} value={formatNumber(summary.severeRegions || 0)} detail=">=55% experimental score" icon={ShieldAlert} level={(summary.severeRegions || 0) ? 'orange' : 'green'} />
      </section>

      <section className="two-col-layout wide-left">
        <Panel title={copy.domainForecasts} eyebrow={copy.horizon}>
          {topDomains.length ? (
            <div className="chart-box large">
              <ResponsiveContainer width="100%" height={330}>
                <LineChart data={horizonChart}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(130,160,190,.12)" />
                  <XAxis dataKey="horizon" tick={{ fill: 'currentColor' }} />
                  <YAxis unit="%" domain={[0, 100]} tick={{ fill: 'currentColor' }} />
                  <Tooltip contentStyle={{ background: '#0c1828', border: '1px solid rgba(255,255,255,.12)', borderRadius: 12 }} />
                  {topDomains.map((domain, index) => <Line key={domain.domain} type="monotone" dataKey={domain.label} stroke={colors[index % colors.length]} strokeWidth={2.5} dot={{ r: 4 }} />)}
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : <EmptyState title={copy.noData} detail="" />}
        </Panel>
        <Panel title={copy.calibration} eyebrow={predictions.calibration?.status || 'not calibrated'}>
          <div className="model-method-card">
            <strong>{predictions.model?.name || 'climate-ops-live-hybrid-forecast-v1'}</strong>
            <span>{predictions.model?.type || 'experimental baseline'}</span>
            <p>{predictions.calibration?.requiredNextStep || copy.caveat}</p>
          </div>
          <div className="feature-chip-grid">
            {(predictions.model?.features || []).slice(0, 8).map((feature) => <span key={feature}>{feature}</span>)}
          </div>
        </Panel>
      </section>

      <section className="two-col-layout wide-left">
        <Panel title={copy.topWatches} eyebrow="Sorted by peak horizon score">
          <div className="prediction-watch-list">
            {regions.slice(0, 10).map((region) => {
              const horizon = region.horizons?.[region.peakHorizon] || {};
              return (
                <article key={region.id}>
                  <div>
                    <RiskBadge level={region.level} />
                    <span>{region.type} · {region.peakHorizon}</span>
                  </div>
                  <strong>{region.name}</strong>
                  <small>{region.country} · {region.topDomain} · {formatNumber(region.peakProbability)}%</small>
                  {horizon.drivers?.length ? <p>{copy.drivers}: {horizon.drivers.map((item) => `${item.label} ${item.value ?? '--'}${item.unit || ''}`).join(' · ')}</p> : null}
                  {region.caveat ? <p>{region.caveat}</p> : null}
                </article>
              );
            })}
            {!regions.length && <EmptyState title={copy.noData} detail="" />}
          </div>
        </Panel>
        <Panel title={copy.domainForecasts} eyebrow="Peak domain scores">
          <div className="table-wrap">
            <table>
              <thead><tr><th>Domain</th><th>Peak</th><th>Horizon</th><th>Level</th><th>Top regions</th></tr></thead>
              <tbody>
                {domains.slice(0, 10).map((domain) => (
                  <tr key={domain.domain}>
                    <td><strong>{domain.label}</strong></td>
                    <td>{formatNumber(domain.peakProbability)}%</td>
                    <td>{domain.peakHorizon}</td>
                    <td><RiskBadge level={domain.level} /></td>
                    <td className="wide-cell">{domain.horizons?.find((item) => item.id === domain.peakHorizon)?.topRegions?.map((item) => `${item.name} ${item.probability}%`).join(' · ') || '--'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </section>
    </>
  );
}

function forecastLevelForUi(value) {
  const n = Number(value) || 0;
  if (n >= 75) return 'red';
  if (n >= 55) return 'orange';
  if (n >= 30) return 'yellow';
  return 'green';
}

function forecastLabel(value, language = 'en') {
  const level = forecastLevelForUi(value);
  if (language === 'zh') {
    return { red: '极高监测', orange: '高监测', yellow: '升高监测', green: '低监测' }[level];
  }
  return { red: 'Extreme watch', orange: 'High watch', yellow: 'Elevated watch', green: 'Low watch' }[level];
}

function FloodView({ cities }) {
  const ranked = [...cities].sort((a, b) => (b.flood?.surgeRatio || 0) - (a.flood?.surgeRatio || 0));
  const chartData = ranked.slice(0, 10).map((c) => ({ name: c.name, ratio: c.flood?.surgeRatio || 0, level: c.diagnostics?.flood?.level }));
  return (
    <>
      <DisclaimerBanner />
      <section className="metrics-grid">
        <MetricCard label="Flood red diagnostics" value={cities.filter((c) => c.diagnostics?.flood?.rank === 3).length} detail="7-day river surge ratio ≥3×" icon={Waves} level="red" />
        <MetricCard label="Flood orange diagnostics" value={cities.filter((c) => c.diagnostics?.flood?.rank === 2).length} detail="7-day river surge ratio ≥2×" icon={Droplets} level="orange" />
        <MetricCard label="Highest surge ratio" value={formatNumber(ranked[0]?.flood?.surgeRatio, 2)} suffix="×" detail={ranked[0]?.name || 'No data'} icon={BarChart3} level="blue" />
        <MetricCard label="Model horizon" value="14" suffix=" days" detail="GloFAS ensemble discharge scan" icon={Gauge} level="green" />
      </section>
      <section className="two-col-layout wide-left">
        <Panel title="Modeled river-discharge surge" eyebrow="Forecast maximum divided by previous 7-day median">
          {chartData.length ? <div className="chart-box"><ResponsiveContainer width="100%" height={350}><BarChart data={chartData} layout="vertical" margin={{ left: 20 }}><CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(130,160,190,.12)"/><XAxis type="number" tick={{ fill: 'currentColor' }} unit="×"/><YAxis type="category" dataKey="name" width={100} tick={{ fill: 'currentColor', fontSize: 12 }}/><Tooltip contentStyle={{ background: '#0c1828', border: '1px solid rgba(255,255,255,.12)', borderRadius: 12 }}/><Bar dataKey="ratio" radius={[0,8,8,0]}>{chartData.map((x) => <Cell key={x.name} fill={riskColor(x.level)} />)}</Bar></BarChart></ResponsiveContainer></div> : <EmptyState />}
          <div className="method-note"><Info size={16}/><p>This ratio detects rapid modeled discharge increases. It is not a return-period flood probability, inundation map or official warning.</p></div>
        </Panel>
        <Panel title="Approximate global outlook" eyebrow="Where intense flooding risk concentrates">
          <div className="outlook-copy"><strong>No scientifically credible single countdown exists for “the next global flood catastrophe.”</strong><p>Flooding is already intensifying in many regions. Risk depends on rainfall, river basins, sea level, land subsidence, drainage, development and adaptation. IPCC assessments indicate heavier precipitation and more frequent coastal extremes as warming rises.</p></div>
          <div className="scenario-bars"><div><span>Present–2030s</span><i style={{ width: '58%' }}/><small>Increasing compound events and urban flash floods</small></div><div><span>2040s–2060s</span><i style={{ width: '76%' }}/><small>Stronger exposure growth and sea-level amplification</small></div><div><span>Late century</span><i style={{ width: '92%' }}/><small>Large scenario spread; adaptation and emissions dominate outcomes</small></div></div>
        </Panel>
      </section>
      <Panel title="Global flood hotspot watchlist" eyebrow="Structural exposure — not a prediction that every listed place will flood">
        <div className="hotspot-grid">{FLOOD_HOTSPOTS.map((item) => <article key={item.region}><div className="hotspot-icon"><Waves size={18}/></div><div><strong>{item.region}</strong><span>{item.places}</span><p>{item.drivers}</p><small>{item.horizon}</small></div></article>)}</div>
      </Panel>
      <Panel title="City flood diagnostic table" eyebrow="Live model scan">
        <div className="table-wrap"><table><thead><tr><th>City</th><th>Flood level</th><th>7-day baseline</th><th>Forecast max</th><th>Surge ratio</th><th>Exposure context</th></tr></thead><tbody>{ranked.map((city) => <tr key={city.id}><td><strong>{city.name}</strong><small>{city.country}</small></td><td><RiskBadge level={city.diagnostics?.flood?.level}/></td><td>{formatNumber(city.flood?.baseline7d, 1)} m³/s</td><td>{formatNumber(city.flood?.forecastMax7d, 1)} m³/s</td><td>{formatNumber(city.flood?.surgeRatio, 2)}×</td><td className="wide-cell">{city.exposure}</td></tr>)}</tbody></table></div>
      </Panel>
    </>
  );
}

function RuralDroughtView({ rural = {}, language = 'en' }) {
  const copy = language === 'zh' ? {
    hero: '干旱、农村覆盖与农户预警',
    body: '该模块把每日降雨、温度、风向风速、蒸散需求和公开干旱报告合并为农村干旱胁迫信号，用于农户、户外工人和科研人员的分层行动建议。',
    model: '干旱信号模型',
    highRisk: '高风险农村区域',
    avgScore: '平均干旱分数',
    reports: '干旱报告',
    languages: '语言覆盖',
    scoreChart: '农村干旱分数',
    rainfall: '30 天降雨亏缺',
    areas: '农村监测区域',
    alerts: '多语言行动提醒',
    social: '新闻与社交监测',
    watchlist: '每日关键词监测',
    farmers: '农户',
    workers: '工人',
    scientists: '科研人员',
    rainfall30: '30 天降雨',
    expected: '常年参考',
    drySpell: '连续少雨',
    wind: '主导风向',
    forecast: '未来 7 天降雨',
    caveat: '实验性态势感知分数；正式行动请以当地气象、水文、农业和应急部门为准。',
    noReports: '暂无干旱报告',
    connector: 'X/Twitter 直接采集需要平台 API token；当前版本使用公开 ReliefWeb 报告和可接入的关键词监测清单。'
  } : {
    hero: 'Drought, rural coverage and farmer alerts',
    body: 'This module combines daily rainfall, temperature, windstream movement, evapotranspiration demand and public drought reports into rural drought-stress signals for farmers, outdoor workers and scientists.',
    model: 'Drought signal model',
    highRisk: 'High-risk rural areas',
    avgScore: 'Average drought score',
    reports: 'Drought reports',
    languages: 'Language coverage',
    scoreChart: 'Rural drought score',
    rainfall: '30-day rainfall deficit',
    areas: 'Rural sentinel areas',
    alerts: 'Multilingual action alerts',
    social: 'News and social monitoring',
    watchlist: 'Daily keyword watch',
    farmers: 'Farmers',
    workers: 'Workers',
    scientists: 'Scientists',
    rainfall30: '30-day rain',
    expected: 'Expected reference',
    drySpell: 'Dry spell',
    wind: 'Dominant wind',
    forecast: 'Next 7-day rain',
    caveat: 'Experimental situational-awareness score; follow local meteorological, hydrological, agricultural and emergency authorities for action.',
    noReports: 'No drought reports yet',
    connector: 'Direct X/Twitter ingestion requires a platform API token. This build uses public ReliefWeb reports and a connector-ready keyword watchlist.'
  };
  const areas = rural.areas || [];
  const reports = rural.socialSignals?.reports || [];
  const watchlist = rural.socialSignals?.watchlist || [];
  const alerts = rural.multilingualAlerts || [];
  const summary = rural.summary || {};
  const model = rural.model || {};
  const scoreData = areas.slice(0, 8).map((area) => ({
    name: area.name.replace(' agriculture', '').replace(' grain belt', ''),
    score: area.droughtScore || 0,
    level: area.level
  }));
  const rainfallData = areas.slice(0, 8).map((area) => ({
    name: area.name.replace(' agriculture', '').replace(' grain belt', ''),
    rain: area.rain30Mm || 0,
    expected: area.expectedMonthlyRainMm || 0,
    deficit: Math.max(0, (area.expectedMonthlyRainMm || 0) - (area.rain30Mm || 0))
  }));

  return (
    <>
      <DisclaimerBanner />
      <Panel className="rural-hero">
        <div className="analyst-hero-grid">
          <div>
            <div className="hero-kicker"><Sprout size={14} /> {copy.hero}</div>
            <h2>{copy.hero}</h2>
            <p>{copy.body}</p>
          </div>
          <div className="graph-memory-card">
            <span>{copy.model}</span>
            <strong>{formatNumber(summary.averageDroughtScore || 0)}</strong>
            <small>{model.name || 'rural-drought-weighted-signal-v1'} · {formatDate(rural.updatedAt)}</small>
          </div>
        </div>
      </Panel>

      <section className="metrics-grid">
        <MetricCard label={copy.highRisk} value={formatNumber(summary.highRiskAreas || 0)} detail={`${formatNumber(summary.ruralAreas || areas.length)} monitored rural regions`} icon={ShieldAlert} level={(summary.highRiskAreas || 0) ? 'orange' : 'green'} />
        <MetricCard label={copy.avgScore} value={formatNumber(summary.averageDroughtScore || 0)} suffix="/100" detail="Weighted rainfall, heat, wind and ET0 signal" icon={Gauge} level={(summary.averageDroughtScore || 0) >= 55 ? 'orange' : 'blue'} />
        <MetricCard label={copy.reports} value={formatNumber(summary.reports || reports.length)} detail="Public drought and water-scarcity news feed" icon={Newspaper} level="purple" />
        <MetricCard label={copy.languages} value={formatNumber(summary.languages || 0)} detail="English, Chinese and local language routing" icon={Languages} level="green" />
      </section>

      <section className="two-col-layout">
        <Panel title={copy.scoreChart} eyebrow={copy.model}>
          {scoreData.length ? (
            <div className="chart-box">
              <ResponsiveContainer width="100%" height={340}>
                <BarChart data={scoreData} layout="vertical" margin={{ left: 16, right: 12 }}>
                  <CartesianGrid stroke="rgba(130,160,190,.12)" horizontal={false} />
                  <XAxis type="number" domain={[0, 100]} tick={{ fill: 'currentColor' }} />
                  <YAxis type="category" dataKey="name" width={132} tick={{ fill: 'currentColor', fontSize: 12 }} />
                  <Tooltip contentStyle={{ background: '#0c1828', border: '1px solid rgba(255,255,255,.12)', borderRadius: 12 }} />
                  <Bar dataKey="score" radius={[0, 8, 8, 0]}>
                    {scoreData.map((row) => <Cell key={row.name} fill={riskColor(row.level)} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : <EmptyState />}
        </Panel>

        <Panel title={copy.rainfall} eyebrow="Observed window versus local reference">
          {rainfallData.length ? (
            <div className="rainfall-deficit-list">
              {rainfallData.map((row) => (
                <article key={row.name}>
                  <div><strong>{row.name}</strong><span>{formatNumber(row.deficit, 1)} mm deficit</span></div>
                  <div className="rain-track">
                    <i style={{ width: `${Math.min(100, (row.rain / Math.max(1, row.expected)) * 100)}%` }} />
                  </div>
                  <small>{copy.rainfall30}: {formatNumber(row.rain, 1)} mm · {copy.expected}: {formatNumber(row.expected, 1)} mm</small>
                </article>
              ))}
            </div>
          ) : <EmptyState />}
          <div className="method-note"><Info size={16} /><p>{copy.caveat}</p></div>
        </Panel>
      </section>

      <Panel title={copy.areas} eyebrow="Farmer / worker / scientist alert routing">
        <div className="rural-area-grid">
          {areas.length ? areas.map((area) => (
            <article key={area.id} className="rural-area-card">
              <div className="rural-card-top">
                <div>
                  <RiskBadge level={area.level} />
                  <h3>{area.name}</h3>
                  <span>{area.country} · {area.crop}</span>
                </div>
                <strong>{formatNumber(area.droughtScore)}<small>/100</small></strong>
              </div>
              <div className="rural-metrics">
                <div><span>{copy.rainfall30}</span><strong>{formatNumber(area.rain30Mm, 1)} mm</strong></div>
                <div><span>{copy.drySpell}</span><strong>{formatNumber(area.drySpellDays)} d</strong></div>
                <div><span>{copy.wind}</span><strong>{area.dominantWind || '—'}</strong></div>
                <div><span>{copy.forecast}</span><strong>{formatNumber(area.forecastRain7Mm, 1)} mm</strong></div>
              </div>
              <p>{language === 'zh' ? area.warningZh : area.warning}</p>
              <div className="stakeholder-actions">
                <div><UsersRound size={15} /><span>{copy.farmers}</span><p>{language === 'zh' ? area.actionsZh?.farmer : area.actions?.farmer}</p></div>
                <div><Wind size={15} /><span>{copy.workers}</span><p>{language === 'zh' ? area.actionsZh?.worker : area.actions?.worker}</p></div>
                <div><BarChart3 size={15} /><span>{copy.scientists}</span><p>{language === 'zh' ? area.actionsZh?.scientist : area.actions?.scientist}</p></div>
              </div>
            </article>
          )) : <EmptyState />}
        </div>
      </Panel>

      <section className="two-col-layout wide-left">
        <Panel title={copy.alerts} eyebrow="English / 中文 / local routing metadata">
          <div className="multilingual-alert-list">
            {alerts.length ? alerts.map((alert) => {
              const text = language === 'zh' ? alert.zh : alert.en;
              return (
                <article key={alert.id}>
                  <div><RiskBadge level={alert.level} /><strong>{alert.area}</strong><span>{formatNumber(alert.score)}/100</span></div>
                  <p>{text.warning}</p>
                  <dl>
                    <div><dt>{copy.farmers}</dt><dd>{text.farmers}</dd></div>
                    <div><dt>{copy.workers}</dt><dd>{text.workers}</dd></div>
                    <div><dt>{copy.scientists}</dt><dd>{text.scientists}</dd></div>
                  </dl>
                  <small>{alert.languages?.join(' · ')}</small>
                </article>
              );
            }) : <EmptyState />}
          </div>
        </Panel>

        <Panel title={copy.social} eyebrow="News RSS + connector-ready social accounts">
          <div className="social-note"><Info size={16} /><span>{copy.connector}</span></div>
          <div className="watchlist">
            <div className="section-label">{copy.watchlist}</div>
            {watchlist.map((item) => (
              <article key={`${item.platform}-${item.source}`}>
                <strong>{item.source}</strong>
                <span>{item.platform}</span>
                <p>{item.focus}</p>
              </article>
            ))}
          </div>
          <div className="news-list drought-news-list">
            {reports.length ? reports.slice(0, 6).map((report) => (
              <a key={report.id} href={report.url} target="_blank" rel="noreferrer">
                <Newspaper size={16} />
                <div><strong>{report.title}</strong><small>{(report.countries || []).slice(0, 3).join(', ') || report.source} · {formatDate(report.date)}</small></div>
              </a>
            )) : <EmptyState title={copy.noReports} detail="" />}
          </div>
        </Panel>
      </section>

      <Panel title={copy.model} eyebrow="Weighted climatic parameters">
        <div className="drought-model-grid">
          {Object.entries(model.weights || {}).map(([key, value]) => (
            <article key={key}>
              <span>{key}</span>
              <strong>{formatNumber(value, 2)}</strong>
            </article>
          ))}
        </div>
        <div className="method-note"><Info size={16} /><p>{model.method || copy.caveat}</p></div>
      </Panel>
    </>
  );
}

function AnalystView({ hazards, quakes, cities, rural = {}, intelligence = {}, anomalies = {}, unit, language }) {
  const copy = language === 'zh' ? {
    hero: 'AI 实时风险分析',
    heroText: '对话会自动整合当前灾害、地震、城市气象、水文、空气质量、热带气旋、NWS 警报和 ReliefWeb 报告。回答会写入本地记忆，用于后续连续分析。',
    ask: '询问实时威胁、区域风险、下一步核查或中文/英文简报...',
    send: '发送',
    model: '模型',
    memory: '记忆',
    clear: '清除',
    catalogue: '实时威胁目录',
    catalogueEyebrow: '按严重度和时间排序',
    reports: '灾害新闻与态势报告',
    tracking: '额外实时追踪',
    empty: '还没有对话。可以直接询问：当前最需要关注哪里？',
    offline: '模型不可用，已返回本地规则摘要。',
    prompts: ['当前全球最严重的三个风险是什么？', '给我一份中文应急简报。', '哪些城市未来 7 天洪水或高温风险上升？']
  } : {
    hero: 'AI real-time risk analyst',
    heroText: 'The conversation automatically consolidates live hazards, earthquakes, city weather, river signals, air quality, tropical cyclones, NWS alerts and ReliefWeb reports. Replies are stored in local memory for continuity.',
    ask: 'Ask about live threats, regional risk, next checks, or an English/Chinese briefing...',
    send: 'Send',
    model: 'Model',
    memory: 'Memory',
    clear: 'Clear',
    catalogue: 'Live threat catalogue',
    catalogueEyebrow: 'Ranked by severity and recency',
    reports: 'Disaster news and situation reports',
    tracking: 'Additional real-time tracking',
    empty: 'No conversation yet. Ask: what needs attention right now?',
    offline: 'Model unavailable; returned a local rules-based summary.',
    prompts: ['What are the top three global risks right now?', 'Give me an executive threat brief.', 'Which cities show rising flood or heat risk this week?']
  };
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [model, setModel] = useState(ANALYST_MODELS[0]);
  const [sending, setSending] = useState(false);
  const [memoryCount, setMemoryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetch(apiUrl('/api/chat/memory'))
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        const recent = (data.messages || []).slice(-10).map((item) => ({
          role: item.role,
          content: item.content,
          model: item.model,
          createdAt: item.createdAt,
          offline: item.offline
        }));
        setMessages(recent);
        setMemoryCount(data.messages?.length || 0);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  const threatSignals = useMemo(() => {
    const signals = [];
    hazards.filter((event) => (event.rank ?? levelRank(event.alertLevel)) >= 1).slice(0, 18).forEach((event) => signals.push({
      id: event.id,
      title: event.title,
      type: eventTypeLabel(event.type),
      area: event.country,
      level: event.alertLevel,
      rank: event.rank ?? levelRank(event.alertLevel),
      source: event.source,
      date: event.date,
      url: event.url
    }));
    quakes.filter((quake) => (quake.magnitude || 0) >= 5).slice(0, 10).forEach((quake) => signals.push({
      id: quake.id,
      title: `M${formatNumber(quake.magnitude, 1)} ${quake.title}`,
      type: quake.tsunami ? 'Earthquake / tsunami flag' : 'Earthquake',
      area: quake.title,
      level: quake.alertLevel,
      rank: quake.magnitude >= 7 ? 3 : quake.magnitude >= 6 ? 2 : 1,
      source: quake.source,
      date: quake.date,
      url: quake.url
    }));
    cities.filter((city) => city.diagnostics?.overallRank >= 1).forEach((city) => signals.push({
      id: `city-${city.id}`,
      title: `${city.name} operational diagnostic`,
      type: `${temp(city.current?.apparentTemperature, unit)} apparent · river ${formatNumber(city.flood?.surgeRatio, 2)}×`,
      area: `${city.name}, ${city.country}`,
      level: city.diagnostics?.overallLevel,
      rank: city.diagnostics?.overallRank || 0,
      source: 'Open-Meteo / GloFAS',
      date: city.current?.observedAt
    }));
    (rural.areas || []).filter((area) => area.rank >= 1).forEach((area) => signals.push({
      id: `rural-${area.id}`,
      title: `${area.name} drought diagnostic`,
      type: `Drought score ${formatNumber(area.droughtScore)}/100 · ${area.crop}`,
      area: `${area.name}, ${area.country}`,
      level: area.level,
      rank: area.rank,
      source: area.sourceMode === 'synthetic-fallback' ? 'Rural drought fallback baseline' : 'Open-Meteo rural drought model',
      date: area.updatedAt
    }));
    (intelligence.signals || []).forEach((signal) => signals.push(signal));
    (anomalies.signals || []).forEach((signal) => signals.push({
      id: signal.id,
      title: signal.title,
      type: `${signal.domain} anomaly`,
      area: signal.scope,
      level: signal.level,
      rank: signal.rank,
      source: signal.source,
      date: signal.date,
      url: signal.url
    }));
    return signals.sort((a, b) => (b.rank - a.rank) || (new Date(b.date || 0) - new Date(a.date || 0))).slice(0, 32);
  }, [hazards, quakes, cities, rural, intelligence, anomalies, unit]);

  const severeAlerts = (intelligence.alerts || []).filter((alert) => alert.rank >= 2).length;
  const activeStorms = (intelligence.storms || []).length;
  const poorAirCities = (intelligence.airQuality || []).filter((city) => city.rank >= 1).length;

  const sendMessage = async (overrideText) => {
    const text = String(overrideText || input).trim();
    if (!text || sending) return;
    const userMessage = { role: 'user', content: text, createdAt: new Date().toISOString() };
    setMessages((items) => [...items, userMessage]);
    setInput('');
    setSending(true);
    try {
      const response = await fetch(apiUrl('/api/chat'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, model, language })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Chat request failed');
      setMessages((items) => [...items, {
        role: 'assistant',
        content: data.reply,
        model: data.model,
        createdAt: data.updatedAt,
        offline: data.offline
      }]);
      setMemoryCount(data.memory?.messages || 0);
    } catch (error) {
      setMessages((items) => [...items, { role: 'assistant', content: error.message, createdAt: new Date().toISOString(), offline: true }]);
    } finally {
      setSending(false);
    }
  };

  const clearMemory = async () => {
    await fetch(apiUrl('/api/chat/memory'), { method: 'DELETE' }).catch(() => {});
    setMessages([]);
    setMemoryCount(0);
  };

  return (
    <>
      <DisclaimerBanner />
      <Panel className="analyst-hero">
        <div className="analyst-hero-grid">
          <div>
            <div className="hero-kicker"><Bot size={14} /> {copy.hero}</div>
            <h2>{copy.hero}</h2>
            <p>{copy.heroText}</p>
          </div>
          <div className="analyst-model-card">
            <span>{copy.model}</span>
            <select value={model} onChange={(e) => setModel(e.target.value)}>
              {ANALYST_MODELS.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
            <small>{copy.memory}: {formatNumber(memoryCount)} messages</small>
          </div>
        </div>
      </Panel>

      <section className="metrics-grid">
        <MetricCard label="Live threat signals" value={formatNumber(threatSignals.length)} detail="Merged hazard, weather, quake, news and tracking catalogue" icon={Radar} level="blue" />
        <MetricCard label="Severe NWS alerts" value={formatNumber(severeAlerts)} detail="US actual alerts ranked severe or extreme" icon={ShieldAlert} level={severeAlerts ? 'orange' : 'green'} />
        <MetricCard label="Active tropical systems" value={formatNumber(activeStorms)} detail="NOAA NHC current-storm feed" icon={CloudLightning} level={activeStorms ? 'red' : 'green'} />
        <MetricCard label="Air-quality signals" value={formatNumber(poorAirCities)} detail="US AQI above 100 in monitored cities" icon={Wind} level={poorAirCities ? 'yellow' : 'green'} />
      </section>

      <section className="two-col-layout wide-left">
        <Panel title={copy.hero} eyebrow="OpenRouter · persistent local memory" className="chat-panel">
          <div className="chat-controls">
            <button className="utility-button" onClick={clearMemory}><Trash2 size={14} /> {copy.clear}</button>
          </div>
          <div className="chat-messages">
            {messages.length ? messages.map((message, i) => (
              <article key={`${message.createdAt}-${i}`} className={`chat-message ${message.role}`}>
                <div><strong>{message.role === 'assistant' ? 'Analyst' : 'You'}</strong>{message.model && <span>{message.model}</span>}{message.offline && <span>{copy.offline}</span>}</div>
                <p>{message.content}</p>
              </article>
            )) : <EmptyState title={copy.empty} detail="" />}
          </div>
          <div className="quick-prompts">
            {copy.prompts.map((prompt) => <button key={prompt} onClick={() => sendMessage(prompt)} disabled={sending}>{prompt}</button>)}
          </div>
          <form className="chat-form" onSubmit={(e) => { e.preventDefault(); sendMessage(); }}>
            <textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder={copy.ask} rows={3} />
            <button type="submit" disabled={sending || !input.trim()}><Send size={16} /> {sending ? '...' : copy.send}</button>
          </form>
        </Panel>

        <Panel title={copy.catalogue} eyebrow={copy.catalogueEyebrow}>
          <div className="threat-list">
            {threatSignals.length ? threatSignals.slice(0, 14).map((signal) => (
              <article key={signal.id}>
                <div><RiskBadge level={signal.level} /><span>{signal.source}</span></div>
                <strong>{signal.title}</strong>
                <small>{signal.type}{signal.area ? ` · ${signal.area}` : ''} · {formatDate(signal.date)}</small>
                {signal.url && <a href={signal.url} target="_blank" rel="noreferrer">Open source</a>}
              </article>
            )) : <EmptyState />}
          </div>
        </Panel>
      </section>

      <section className="two-col-layout">
        <Panel title={copy.reports} eyebrow="GDACS / NHC advisory RSS">
          <div className="news-list">
            {(intelligence.reports || []).length ? intelligence.reports.slice(0, 10).map((report) => (
              <a key={report.id} href={report.url} target="_blank" rel="noreferrer">
                <Newspaper size={16} />
                <div><strong>{report.title}</strong><small>{report.country || report.source} · {formatDate(report.date)}</small></div>
              </a>
            )) : <EmptyState />}
          </div>
        </Panel>
        <Panel title={copy.tracking} eyebrow="NHC storms · NWS alerts · Open-Meteo AQ">
          <div className="tracking-grid">
            <div><Cpu size={17} /><span>NHC storms</span><strong>{formatNumber(activeStorms)}</strong></div>
            <div><ShieldAlert size={17} /><span>NWS alerts</span><strong>{formatNumber(intelligence.alerts?.length || 0)}</strong></div>
            <div><Wind size={17} /><span>AQI city signals</span><strong>{formatNumber(poorAirCities)}</strong></div>
            <div><Database size={17} /><span>Feed status</span><strong>{(intelligence.feeds || []).filter((feed) => feed.ok).length}/{(intelligence.feeds || []).length || 4}</strong></div>
          </div>
          <div className="source-list compact-source-list">
            {(intelligence.feeds || []).map((source, i) => <SourceStatus key={`${source.name}-${i}`} source={source} />)}
          </div>
        </Panel>
      </section>
    </>
  );
}

function graphNodeColor(type = '', level = '') {
  if (level) return riskColor(level);
  const colors = {
    source: '#72e5d1',
    threat: '#ff9f43',
    anomaly: '#ff4d6d',
    city: '#7cc8ff',
    region: '#b995ff',
    domain: '#ffd166',
    global_effect: '#3ddc97',
    claim: '#ffffff'
  };
  return colors[type] || '#8fa8c2';
}

function graphNodeScore(node = {}) {
  const props = node.properties || {};
  return (props.rank || 0) * 20 + (props.pressure || 0) + Math.min(18, props.score || 0) + Math.min(12, node.observations || 0);
}

function buildVisualNetwork(graph = {}, typeFilter = 'all') {
  const rawNodes = graph.nodes || [];
  const rawEdges = graph.edges || [];
  const filtered = typeFilter === 'all' ? rawNodes : rawNodes.filter((node) => node.type === typeFilter);
  const nodeIds = new Set(filtered
    .sort((a, b) => graphNodeScore(b) - graphNodeScore(a))
    .slice(0, 240)
    .map((node) => node.id));
  rawEdges.forEach((edge) => {
    if (nodeIds.has(edge.source) || nodeIds.has(edge.target)) {
      nodeIds.add(edge.source);
      nodeIds.add(edge.target);
    }
  });
  const visibleNodes = rawNodes.filter((node) => nodeIds.has(node.id)).slice(0, 260);
  const visibleIds = new Set(visibleNodes.map((node) => node.id));
  const visibleEdges = rawEdges.filter((edge) => visibleIds.has(edge.source) && visibleIds.has(edge.target)).slice(0, 650);
  const centers = {
    source: [145, 250],
    threat: [380, 255],
    anomaly: [595, 235],
    domain: [820, 245],
    global_effect: [1020, 260],
    city: [375, 540],
    region: [670, 545],
    claim: [280, 105]
  };
  const fallback = [620, 390];
  const groups = visibleNodes.reduce((acc, node) => {
    acc[node.type] = acc[node.type] || [];
    acc[node.type].push(node);
    return acc;
  }, {});
  const positioned = [];
  Object.entries(groups).forEach(([type, nodes]) => {
    const [cx, cy] = centers[type] || fallback;
    const sorted = [...nodes].sort((a, b) => graphNodeScore(b) - graphNodeScore(a));
    sorted.forEach((node, i) => {
      const ring = Math.floor(i / 14);
      const perRing = Math.min(18, Math.max(8, sorted.length));
      const angle = ((i % perRing) / perRing) * Math.PI * 2 + ring * 0.45;
      const radius = sorted.length <= 1 ? 0 : 34 + ring * 34 + Math.min(58, sorted.length * 1.6);
      positioned.push({
        ...node,
        x: cx + Math.cos(angle) * radius,
        y: cy + Math.sin(angle) * radius * 0.72,
        radius: Math.max(6, Math.min(18, 7 + graphNodeScore(node) / 18)),
        color: graphNodeColor(node.type, node.properties?.level)
      });
    });
  });
  const byId = new Map(positioned.map((node) => [node.id, node]));
  const edges = visibleEdges
    .map((edge) => ({ ...edge, sourceNode: byId.get(edge.source), targetNode: byId.get(edge.target) }))
    .filter((edge) => edge.sourceNode && edge.targetNode);
  return { nodes: positioned, edges };
}

function KnowledgeGraphNetwork({ graph = {}, language = 'en' }) {
  const copy = language === 'zh' ? {
    title: '复杂网络视图',
    eyebrow: '可视化检查节点、关系和证据链',
    filter: '类型筛选',
    all: '全部',
    visible: '可见',
    nodes: '节点',
    edges: '关系',
    inspect: '节点详情',
    none: '选择一个节点查看详情',
    source: '来源',
    type: '类型',
    level: '等级',
    observations: '观测次数',
    connected: '连接关系',
    export: '导出网络'
  } : {
    title: 'Complex network view',
    eyebrow: 'Inspect nodes, relations and evidence paths',
    filter: 'Type filter',
    all: 'All',
    visible: 'Visible',
    nodes: 'nodes',
    edges: 'edges',
    inspect: 'Node details',
    none: 'Select a node to inspect details',
    source: 'Source',
    type: 'Type',
    level: 'Level',
    observations: 'Observations',
    connected: 'Connected edges',
    export: 'Export network'
  };
  const typeOptions = useMemo(() => Object.keys(graph.summary?.byType || {}).sort(), [graph]);
  const [typeFilter, setTypeFilter] = useState('all');
  const network = useMemo(() => buildVisualNetwork(graph, typeFilter), [graph, typeFilter]);
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    if (!network.nodes.length) {
      setSelectedId(null);
      return;
    }
    if (!selectedId || !network.nodes.some((node) => node.id === selectedId)) {
      setSelectedId(network.nodes[0].id);
    }
  }, [network, selectedId]);

  const selected = network.nodes.find((node) => node.id === selectedId);
  const connected = selected
    ? network.edges.filter((edge) => edge.source === selected.id || edge.target === selected.id).slice(0, 10)
    : [];

  return (
    <Panel title={copy.title} eyebrow={copy.eyebrow}>
      <div className="network-toolbar">
        <label>
          <span>{copy.filter}</span>
          <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
            <option value="all">{copy.all}</option>
            {typeOptions.map((type) => <option key={type} value={type}>{type}</option>)}
          </select>
        </label>
        <div>{copy.visible}: <strong>{formatNumber(network.nodes.length)}</strong> {copy.nodes} · <strong>{formatNumber(network.edges.length)}</strong> {copy.edges}</div>
        <button className="utility-button" onClick={() => downloadJson(`climate-ops-graph-${typeFilter}.json`, { nodes: network.nodes, edges: network.edges })}><Download size={14} /> {copy.export}</button>
      </div>
      <div className="network-layout">
        <div className="network-canvas" role="img" aria-label="Knowledge graph network visualization">
          <svg viewBox="0 0 1160 690">
            <defs>
              <filter id="nodeGlow" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
            </defs>
            {network.edges.map((edge) => (
              <line
                key={edge.id}
                x1={edge.sourceNode.x}
                y1={edge.sourceNode.y}
                x2={edge.targetNode.x}
                y2={edge.targetNode.y}
                className={selected && (edge.source === selected.id || edge.target === selected.id) ? 'active' : ''}
              />
            ))}
            {network.nodes.map((node) => (
              <g key={node.id} className={`network-node ${selectedId === node.id ? 'selected' : ''}`} onClick={() => setSelectedId(node.id)} tabIndex={0} role="button">
                <circle cx={node.x} cy={node.y} r={node.radius} fill={node.color} filter={selectedId === node.id ? 'url(#nodeGlow)' : undefined} />
                {(node.properties?.rank || node.properties?.pressure || 0) >= 2 && <circle cx={node.x} cy={node.y} r={node.radius + 5} fill="none" stroke={node.color} strokeOpacity=".35" />}
                <title>{node.label} · {node.type}</title>
              </g>
            ))}
          </svg>
          <div className="network-legend">
            {typeOptions.map((type) => <span key={type}><i style={{ background: graphNodeColor(type) }} />{type}</span>)}
          </div>
        </div>
        <aside className="network-inspector">
          <div className="section-label">{copy.inspect}</div>
          {selected ? (
            <>
              <strong>{selected.label}</strong>
              <dl>
                <div><dt>{copy.type}</dt><dd>{selected.type}</dd></div>
                <div><dt>{copy.level}</dt><dd>{selected.properties?.level || '—'}</dd></div>
                <div><dt>{copy.source}</dt><dd>{selected.properties?.source || selected.properties?.url || '—'}</dd></div>
                <div><dt>{copy.observations}</dt><dd>{formatNumber(selected.observations || 1)}</dd></div>
              </dl>
              <div className="connected-list">
                <div className="section-label">{copy.connected}</div>
                {connected.length ? connected.map((edge) => (
                  <article key={edge.id}>
                    <span>{edge.type}</span>
                    <strong>{edge.source === selected.id ? edge.targetNode.label : edge.sourceNode.label}</strong>
                  </article>
                )) : <small>{copy.none}</small>}
              </div>
            </>
          ) : <EmptyState title={copy.none} detail="" />}
        </aside>
      </div>
    </Panel>
  );
}

function KnowledgeGraphView({ graph = {}, eventStore = {}, language = 'en' }) {
  const copy = language === 'zh' ? {
    title: '威胁知识图谱与多智能体推理',
    body: '图谱会把灾害、城市诊断、异常、来源、区域和全球影响关系写入本地持久记忆。智能体运行结果会被压缩进后续聊天上下文。',
    objective: '评估当前复合气候威胁，找出异常集群、薄弱证据和未来 1/3/7 天需要核查的区域。',
    run: '运行智能体',
    running: '运行中...',
    agents: '智能体',
    graph: '图谱记忆',
    domains: '全球影响领域',
    priority: '高优先级节点',
    outputs: '智能体输出',
    recent: '最近运行',
    noRun: '尚未运行智能体。',
    nodes: '节点',
    edges: '关系',
    threatNodes: '威胁节点',
    memory: '持久记忆',
    eventMemory: '时空事件记忆',
    impactVectors: '影响向量',
    gridCells: '网格单元',
    research: '研究与基准',
    windows: '时间窗口',
    regions: '区域',
    sources: '来源',
    modelRuns: '模型运行'
  } : {
    title: 'Threat knowledge graph and agentic reasoning',
    body: 'The graph persists hazards, city diagnostics, anomalies, sources, regions and global-effect relations as local memory. Agent results are compressed back into the chat context.',
    objective: 'Assess current compound climate threats, anomaly clusters, weak evidence links, and 1/3/7 day verification priorities.',
    run: 'Run agents',
    running: 'Running...',
    agents: 'Agents',
    graph: 'Graph memory',
    domains: 'Global effect domains',
    priority: 'High-priority nodes',
    outputs: 'Agent outputs',
    recent: 'Recent runs',
    noRun: 'No agent run yet.',
    nodes: 'Nodes',
    edges: 'Edges',
    threatNodes: 'Threat nodes',
    memory: 'Persistent memory',
    eventMemory: 'Spatiotemporal event memory',
    impactVectors: 'Impact vectors',
    gridCells: 'Grid cells',
    research: 'Research and benchmark',
    windows: 'Temporal windows',
    regions: 'Regions',
    sources: 'Sources',
    modelRuns: 'Model runs'
  };
  const [agents, setAgents] = useState([]);
  const [runs, setRuns] = useState([]);
  const [selected, setSelected] = useState(['graph-curator', 'anomaly-scientist', 'forecast-sentinel']);
  const [objective, setObjective] = useState(copy.objective);
  const [running, setRunning] = useState(false);
  const [lastRun, setLastRun] = useState(null);
  const summary = graph.summary || {};
  const byType = summary.byType || {};
  const highRank = summary.highRank || [];
  const domains = summary.domains || [];
  const storeSummary = eventStore.summary || {};
  const windows = eventStore.temporal_windows || [];
  const impactVectors = eventStore.impact_vectors || [];
  const benchmark = eventStore.benchmark || {};
  const modelRuns = eventStore.model_runs || [];

  useEffect(() => {
    let cancelled = false;
    fetch(apiUrl('/api/agents'))
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        setAgents(data.agents || []);
        setRuns(data.runs || []);
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    setObjective(copy.objective);
  }, [language]);

  const toggleAgent = (id) => {
    setSelected((items) => items.includes(id) ? items.filter((item) => item !== id) : [...items, id]);
  };

  const runAgents = async () => {
    if (running) return;
    setRunning(true);
    try {
      const response = await fetch(apiUrl('/api/agents/run'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ objective, language, agentIds: selected })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Agent run failed');
      setLastRun(data.run);
      setRuns((items) => [data.run, ...items].filter(Boolean).slice(0, 12));
      setAgents(data.agents || agents);
    } catch (error) {
      setLastRun({
        runId: `local-error-${Date.now()}`,
        objective,
        createdAt: new Date().toISOString(),
        results: [{ name: 'Agent Orchestrator', model: 'local', offline: true, content: error.message }]
      });
    } finally {
      setRunning(false);
    }
  };

  const activeRun = lastRun || runs[0];

  return (
    <>
      <DisclaimerBanner />
      <Panel className="graph-hero">
        <div className="analyst-hero-grid">
          <div>
            <div className="hero-kicker"><Network size={14} /> {copy.graph}</div>
            <h2>{copy.title}</h2>
            <p>{copy.body}</p>
          </div>
          <div className="graph-memory-card">
            <span>{copy.memory}</span>
            <strong>{formatNumber(summary.nodeCount || graph.nodes?.length || 0)}</strong>
            <small>{formatNumber(summary.edgeCount || graph.edges?.length || 0)} {copy.edges} · {formatDate(summary.updatedAt || graph.updatedAt)}</small>
          </div>
        </div>
      </Panel>

      <section className="metrics-grid">
        <MetricCard label={copy.nodes} value={formatNumber(summary.nodeCount || graph.nodes?.length || 0)} detail="Threats, sources, domains, cities and claims" icon={Network} level="blue" />
        <MetricCard label={copy.eventMemory} value={formatNumber(storeSummary.events || eventStore.events?.length || 0)} detail={`${formatNumber(storeSummary.gridCells || 0)} ${copy.gridCells} · ${formatNumber(byType.threat || 0)} ${copy.threatNodes}`} icon={Database} level="green" />
        <MetricCard label={copy.impactVectors} value={formatNumber(storeSummary.impactVectors || impactVectors.length || 0)} detail="Anomaly-to-impact pressure vectors with uncertainty bands" icon={Radar} level="orange" />
        <MetricCard label={copy.agents} value={formatNumber(agents.length || 0)} detail="Qwen/Nemotron reasoning roles" icon={Bot} level="purple" />
      </section>

      <KnowledgeGraphNetwork graph={graph} language={language} />

      <section className="two-col-layout wide-left">
        <Panel title={copy.graph} eyebrow="Entity-relation operational memory">
          <div className="graph-domain-grid">
            {domains.length ? domains.map((domain) => (
              <article key={domain.domain || domain.label}>
                <RiskBadge level={domain.level} />
                <strong>{domain.label || domain.domain}</strong>
                <span>{formatNumber(domain.pressure, 1)} pressure · {formatNumber(domain.count)} signals</span>
              </article>
            )) : <EmptyState title={copy.domains} detail="No domain pressure yet." />}
          </div>
          <div className="graph-node-list">
            <div className="section-label">{copy.priority}</div>
            {highRank.length ? highRank.slice(0, 14).map((node) => (
              <article key={node.id}>
                <div><RiskBadge level={node.level || (node.pressure >= 8 ? 'red' : node.pressure >= 5 ? 'orange' : 'yellow')} /><span>{node.type}</span></div>
                <strong>{node.label}</strong>
                <small>{node.source || node.id}</small>
              </article>
            )) : <EmptyState title={copy.priority} detail="No high-rank graph nodes yet." />}
          </div>
        </Panel>

        <Panel title={copy.agents} eyebrow="OpenRouter · Qwen/Nemotron">
          <div className="agent-picker">
            {agents.map((agent) => (
              <label key={agent.id} className="agent-option">
                <input type="checkbox" checked={selected.includes(agent.id)} onChange={() => toggleAgent(agent.id)} />
                <span><strong>{agent.name}</strong><small>{agent.model}</small></span>
              </label>
            ))}
          </div>
          <div className="agent-form">
            <textarea value={objective} onChange={(e) => setObjective(e.target.value)} rows={5} />
            <button onClick={runAgents} disabled={running || !selected.length || !objective.trim()}><Bot size={16} /> {running ? copy.running : copy.run}</button>
          </div>
        </Panel>
      </section>

      <section className="two-col-layout">
        <Panel title={copy.eventMemory} eyebrow="Geohash cells · temporal windows · live rows">
          <div className="tracking-grid">
            <div><Layers3 size={17} /><span>{copy.regions}</span><strong>{formatNumber(storeSummary.regions || eventStore.regions?.length || 0)}</strong></div>
            <div><Database size={17} /><span>{copy.sources}</span><strong>{formatNumber(storeSummary.sources || eventStore.sources?.length || 0)}</strong></div>
            <div><Network size={17} /><span>{copy.gridCells}</span><strong>{formatNumber(storeSummary.gridCells || 0)}</strong></div>
            <div><Cpu size={17} /><span>{copy.modelRuns}</span><strong>{formatNumber(storeSummary.modelRuns || modelRuns.length || 0)}</strong></div>
          </div>
          <div className="event-window-list">
            <div className="section-label">{copy.windows}</div>
            {windows.map((window) => (
              <article key={window.id}>
                <strong>{window.label}</strong>
                <span>{formatNumber(window.count)} events · {formatNumber(window.redOrOrange)} orange/red · {formatNumber(window.sources)} sources · {formatNumber(window.cells)} cells</span>
              </article>
            ))}
          </div>
        </Panel>

        <Panel title={copy.research} eyebrow={benchmark.name || 'CLIMATE-OPS-BENCH'}>
          <div className="benchmark-grid">
            <div><span>Status</span><strong>{benchmark.status || 'pending'}</strong></div>
            <div><span>Tasks</span><strong>{formatNumber(benchmark.tasks?.length || 0)}</strong></div>
            <div><span>Baselines</span><strong>{formatNumber(benchmark.baselines?.length || 0)}</strong></div>
            <div><span>Metrics</span><strong>{formatNumber(benchmark.metrics?.length || 0)}</strong></div>
          </div>
          <div className="impact-vector-list">
            {impactVectors.slice(0, 6).map((vector) => (
              <article key={vector.id}>
                <div><RiskBadge level={vector.level} /><span>{formatNumber(vector.normalizedPressure, 2)} normalized</span></div>
                <strong>{vector.label || vector.domain}</strong>
                <small>{formatNumber(vector.crossSourceAgreement, 2)} agreement · {vector.uncertaintyBand?.low}-{vector.uncertaintyBand?.high} uncertainty</small>
              </article>
            ))}
          </div>
        </Panel>
      </section>

      <Panel title={copy.outputs} eyebrow={activeRun ? `${activeRun.runId || copy.recent} · ${formatDate(activeRun.createdAt)}` : copy.recent}>
        {activeRun?.results?.length ? <div className="agent-output-grid">
          {activeRun.results.map((result) => (
            <article key={`${activeRun.runId}-${result.agentId || result.name}`}>
              <div><strong>{result.name}</strong><span>{result.model}</span>{result.offline && <span>fallback</span>}</div>
              <p>{result.content}</p>
            </article>
          ))}
        </div> : <EmptyState title={copy.noRun} detail="" />}
      </Panel>
    </>
  );
}

function ImpactInsightsView({ insights = {}, language = 'en' }) {
  const copy = language === 'zh' ? {
    hero: '行动型影响洞察',
    body: '该视图把智能体输出、知识图谱、事件记忆和不确定性信息加工成两层解释：普通公众可以理解的影响和行动，学术人员可以用于验证、复现和论文实验的研究线索。',
    generated: '生成时间',
    topDomain: '最高影响领域',
    processed: '已处理智能体运行',
    insightCount: '洞察数量',
    public: '公众视角',
    academic: '学术视角',
    actions: '建议行动',
    evidence: '智能体文本证据',
    chart: '领域行动分数',
    uncertainty: '不确定性与来源一致性',
    matrix: '公众/学术行动矩阵',
    empty: '暂无洞察',
    emptyDetail: '运行智能体或刷新实时数据后会生成行动型洞察。'
  } : {
    hero: 'Actionable impact insights',
    body: 'This view processes agent outputs, the knowledge graph, event memory and uncertainty into two useful layers: plain-language impact guidance for common people and research hooks for academics.',
    generated: 'Generated',
    topDomain: 'Top impact domain',
    processed: 'Agent runs processed',
    insightCount: 'Insights',
    public: 'For common people',
    academic: 'For academics',
    actions: 'Actionable next steps',
    evidence: 'Agent text evidence',
    chart: 'Domain action scores',
    uncertainty: 'Uncertainty and source agreement',
    matrix: 'Public / academic action matrix',
    empty: 'No insights yet',
    emptyDetail: 'Run agents or refresh live data to generate actionable insights.'
  };
  const rows = insights.insights || [];
  const bars = insights.visuals?.domainBars || rows;
  const bands = insights.visuals?.uncertaintyBands || [];
  const matrix = insights.visuals?.audienceMatrix || [];
  const top = rows[0];

  return (
    <>
      <DisclaimerBanner />
      <Panel className="insights-hero">
        <div className="analyst-hero-grid">
          <div>
            <div className="hero-kicker"><BarChart3 size={14} /> {copy.hero}</div>
            <h2>{copy.hero}</h2>
            <p>{copy.body}</p>
          </div>
          <div className="graph-memory-card">
            <span>{copy.topDomain}</span>
            <strong>{top ? formatNumber(top.score) : '—'}</strong>
            <small>{top?.label || copy.empty} · {formatDate(insights.updatedAt)}</small>
          </div>
        </div>
      </Panel>

      <section className="metrics-grid">
        <MetricCard label={copy.insightCount} value={formatNumber(insights.summary?.insights || rows.length)} detail="Processed public and academic insight cards" icon={BarChart3} level="blue" />
        <MetricCard label={copy.processed} value={formatNumber(insights.summary?.agentRunsProcessed || 0)} detail="Recent agent outputs mined for evidence themes" icon={Bot} level="purple" />
        <MetricCard label={copy.topDomain} value={top?.domain || '—'} detail={top?.label || 'No top domain yet'} icon={Radar} level={top?.level || 'green'} />
        <MetricCard label={copy.generated} value={insights.updatedAt ? timeAgo(insights.updatedAt) : '—'} detail="Insight processor freshness" icon={Database} level="green" />
      </section>

      <section className="two-col-layout">
        <Panel title={copy.chart} eyebrow="Agent text + graph pressure + event uncertainty">
          {bars.length ? (
            <div className="chart-box simple">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={bars} layout="vertical" margin={{ left: 16, right: 20, top: 8, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(143,168,194,.14)" />
                  <XAxis type="number" domain={[0, 100]} />
                  <YAxis dataKey="domain" type="category" width={96} tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="score" radius={[0, 7, 7, 0]}>
                    {bars.map((item) => <Cell key={item.domain} fill={riskColor(item.level)} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : <EmptyState title={copy.empty} detail={copy.emptyDetail} />}
        </Panel>

        <Panel title={copy.uncertainty} eyebrow="Calibration-facing diagnostics">
          <div className="uncertainty-list">
            {bands.length ? bands.slice(0, 8).map((band) => (
              <article key={band.domain}>
                <div><strong>{band.label}</strong><span>{formatNumber(band.sourceAgreement, 2)} agreement</span></div>
                <div className="uncertainty-track"><i style={{ left: `${Math.max(0, Math.min(100, (band.low || 0) * 100))}%`, width: `${Math.max(3, Math.min(100, ((band.high || 0) - (band.low || 0)) * 100))}%` }} /></div>
                <small>{formatNumber(band.low, 2)} to {formatNumber(band.high, 2)} uncertainty band</small>
              </article>
            )) : <EmptyState title={copy.empty} detail={copy.emptyDetail} />}
          </div>
        </Panel>
      </section>

      <div className="insight-card-grid">
        {rows.length ? rows.map((item) => (
          <Panel key={item.id} className="impact-card">
            <div className="impact-card-head">
              <div><RiskBadge level={item.level} /><h3>{item.label}</h3></div>
              <strong>{formatNumber(item.score)}</strong>
            </div>
            <div className="impact-split">
              <div>
                <span>{copy.public}</span>
                <p>{item.publicSummary}</p>
                <ul>{(item.commonActions || []).map((action) => <li key={action}>{action}</li>)}</ul>
              </div>
              <div>
                <span>{copy.academic}</span>
                <p>{item.academicSummary}</p>
                <ul>{(item.academicActions || []).map((action) => <li key={action}>{action}</li>)}</ul>
              </div>
            </div>
            {item.agentEvidence?.length ? (
              <div className="agent-evidence">
                <span>{copy.evidence}</span>
                {item.agentEvidence.slice(0, 3).map((snippet, index) => <p key={`${item.id}-${index}`}>{snippet}</p>)}
              </div>
            ) : null}
          </Panel>
        )) : <Panel><EmptyState title={copy.empty} detail={copy.emptyDetail} /></Panel>}
      </div>

      <Panel title={copy.matrix} eyebrow="Different outputs for different users">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Domain</th><th>{copy.public}</th><th>{copy.academic}</th><th>Score</th></tr></thead>
            <tbody>{matrix.map((row) => (
              <tr key={row.domain}>
                <td><strong>{row.domain}</strong></td>
                <td>{row.publicAction}</td>
                <td>{row.academicAction}</td>
                <td>{formatNumber(row.score)}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </Panel>
    </>
  );
}

function TippingView() {
  const currentWarming = 1.43;
  return (
    <>
      <DisclaimerBanner />
      <Panel className="tipping-hero">
        <div className="tipping-head"><div><div className="eyebrow">Earth-system thresholds</div><h2>Tipping points are risk ranges, not alarm-clock dates</h2><p>The chance and impact of abrupt or irreversible change increases with every fraction of warming. Thresholds have broad uncertainty ranges and crossing a threshold may commit a slow change rather than produce an instant catastrophe.</p></div><div className="warming-marker"><span>2025 WMO annual mean</span><strong>+{currentWarming}°C</strong><small>above 1850–1900</small></div></div>
      </Panel>
      <div className="tipping-list">{TIPPING_ELEMENTS.map((item) => {
        const scaleMax = 8;
        const left = (item.min / scaleMax) * 100;
        const width = ((item.max - item.min) / scaleMax) * 100;
        const central = (item.central / scaleMax) * 100;
        const current = (currentWarming / scaleMax) * 100;
        return <Panel key={item.name} className="tipping-card"><div className="tipping-card-head"><div><RiskBadge level={item.status === 'crossing' ? 'red' : item.status === 'at-risk' ? 'orange' : 'yellow'} /><h3>{item.name}</h3></div><span>{item.timescale}</span></div><div className="threshold-axis"><div className="axis-track"><i className="uncertainty" style={{ left: `${left}%`, width: `${width}%` }}/><i className="central" style={{ left: `${central}%` }}/><i className="current" style={{ left: `${current}%` }}/></div><div className="axis-labels"><span>0°C</span><span>2°C</span><span>4°C</span><span>6°C</span><span>8°C</span></div></div><div className="tipping-details"><div><span>Estimated range</span><strong>{item.min}–{item.max}°C</strong></div><div><span>Central estimate</span><strong>{item.central}°C</strong></div><div><span>Potential consequence</span><p>{item.consequence}</p></div></div><small className="confidence-note">{item.confidence}</small></Panel>;
      })}</div>
      <Panel title="How to interpret the chart" eyebrow="Legend and limitations">
        <div className="interpret-grid"><div><i className="legend-range"/><strong>Uncertainty range</strong><span>Published estimates span a wide interval.</span></div><div><i className="legend-central"/><strong>Central estimate</strong><span>A best estimate, not a precise trigger.</span></div><div><i className="legend-current"/><strong>Current context</strong><span>2025 annual warming from WMO.</span></div><div><AlertTriangle size={18}/><strong>Cascades remain uncertain</strong><span>Interactions may amplify risk, but exact timing is not predictable.</span></div></div>
      </Panel>
    </>
  );
}

function HealthView({ feeds, updatedAt }) {
  return (
    <>
      <DisclaimerBanner />
      <section className="two-col-layout">
        <Panel title="Feed diagnostics" eyebrow="Connection and record health">
          <div className="source-list">{feeds.length ? feeds.map((source, i) => <SourceStatus key={`${source.name}-${i}`} source={source}/>) : <EmptyState title="No feed status yet" detail="Start the backend and refresh."/>}</div>
          <div className="last-update"><Radio size={15}/><span>Dashboard refresh: {updatedAt ? formatDate(updatedAt) : 'not yet completed'}</span></div>
        </Panel>
        <Panel title="Warning logic" eyebrow="Experimental operational thresholds">
          <div className="logic-list"><div><ThermometerSun/><span>Heat</span><strong>Yellow 35°C · Orange 40°C · Red 45°C apparent max</strong></div><div><Droplets/><span>Rain</span><strong>25 · 50 · 100 mm/day</strong></div><div><Wind/><span>Wind gust</span><strong>62 · 89 · 118 km/h</strong></div><div><Waves/><span>River surge</span><strong>1.4× · 2× · 3× versus prior 7-day median</strong></div></div>
        </Panel>
      </section>
      <Panel title="Country geospatial analytics methodology" eyebrow="Operational V1, physics-ML-ready diagnostics">
        <div className="methodology-grid">
          <div><span>1</span><strong>Satellite GIS layers</strong><p>NASA GIBS provides VIIRS true-color and MODIS Terra cloud-fraction raster overlays, giving visible cloud/land/ocean context directly on the Leaflet map.</p></div>
          <div><span>2</span><strong>Country coverage grid</strong><p>Natural Earth polygons define each country. The backend keeps 9 flood sample points and adds up to 36 polygon-contained coverage points for heat, cloud, wind and upper-air diagnostics.</p></div>
          <div><span>3</span><strong>Weather and flow vectors</strong><p>Open-Meteo provides cloud cover, heat, CAPE, precipitation, 10 m/100 m winds and 250/300 hPa jet proxies. The map highlights heat/cloud coverage plus surface wind, jet-stream and water-discharge vectors.</p></div>
          <div><span>4</span><strong>Surrogate-ready flow</strong><p>The flow module estimates advection, shear, vorticity and upper-lower coupling from sampled forecast gradients. These diagnostics are designed as inputs for neural operators, DeepONet or PINN-style residual checks.</p></div>
        </div>
        <div className="method-note"><Info size={16} /><p>Satellite layers are visual GIS rasters; quantitative diagnostics come from sampled gridded weather/flood feeds. Country analytics are not official warnings, local inundation forecasts, satellite-pixel attribution, trained neural-operator/PINN forecasts, or high-resolution climate simulations.</p></div>
      </Panel>
      <Panel title="Data-source catalogue" eyebrow="What each feed can and cannot tell you">
        <div className="table-wrap"><table><thead><tr><th>Source</th><th>Role</th><th>Cadence</th><th>Important limitation</th></tr></thead><tbody>{SOURCE_CATALOG.map((s) => <tr key={s.name}><td><strong>{s.name}</strong></td><td>{s.role}</td><td>{s.cadence}</td><td className="wide-cell">{s.caveat}</td></tr>)}</tbody></table></div>
      </Panel>
      <Panel title="Catastrophe Pressure Index methodology" eyebrow="Transparent, non-official composite">
        <div className="methodology-grid"><div><span>1</span><strong>Collect signals</strong><p>GDACS/EONET hazards, USGS earthquakes, weather extremes and river-discharge surges.</p></div><div><span>2</span><strong>Assign pressure weights</strong><p>Red and orange events contribute more than low-severity observations. Larger earthquakes receive higher weights.</p></div><div><span>3</span><strong>Compress to 0–100</strong><p>An exponential transform prevents event counts from growing without bound. The score is relative situational pressure, not expected mortality.</p></div><div><span>4</span><strong>Keep sources separate</strong><p>The UI always exposes the components so a user can see why the score changed.</p></div></div>
        <div className="code-formula"><code>CPI = 100 × (1 − exp(−raw_signal / 70))</code></div>
      </Panel>
      <Panel title="Authoritative references" eyebrow="Climate interpretation layer">
        <div className="reference-links"><ExternalLink href="https://wmo.int/publication-series/state-of-global-climate/state-of-global-climate-2025">WMO State of the Global Climate 2025</ExternalLink><ExternalLink href="https://www.ipcc.ch/report/ar6/syr/summary-for-policymakers/">IPCC AR6 Synthesis Summary</ExternalLink><ExternalLink href="https://global-tipping-points.org/">Global Tipping Points Report</ExternalLink><ExternalLink href="https://earthdata.nasa.gov/gibs">NASA GIBS satellite imagery</ExternalLink><ExternalLink href="https://open-meteo.com/en/docs">Open-Meteo forecast API</ExternalLink><ExternalLink href="https://open-meteo.com/en/docs/flood-api">Open-Meteo / GloFAS flood API</ExternalLink><ExternalLink href="https://open-meteo.com/en/docs/ensemble-mean-api">Open-Meteo ensemble API</ExternalLink><ExternalLink href="https://eonet.gsfc.nasa.gov/docs/v3">NASA EONET API</ExternalLink><ExternalLink href="https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php">USGS earthquake feeds</ExternalLink></div>
      </Panel>
    </>
  );
}

export default App;
