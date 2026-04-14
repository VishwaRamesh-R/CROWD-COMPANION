import { useEffect, useState } from 'react';
import { useCrowd } from '../context/CrowdContext';
import { Alert, HistoryPoint, Prediction } from '../types';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell,
} from 'recharts';
import { Activity, AlertTriangle, Users, Clock, MapPin, TrendingUp } from 'lucide-react';

function AlertRow({ alert }: { alert: Alert }) {
  return (
    <div className={`alert-toast ${alert.severity}`} style={{ padding: '0.75rem 1rem', marginBottom: '0.5rem', borderRadius: 'var(--radius-sm)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <span style={{ fontSize: '1.25rem' }}>{alert.severity === 'high' ? '🔴' : alert.severity === 'medium' ? '🟡' : '🟢'}</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: '0.8125rem', color: 'var(--text-primary)' }}>{alert.zoneName}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.125rem' }}>{alert.message}</div>
        </div>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', fontWeight: 500 }}>
          {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </div>
  );
}

const DENSITY_BAR_COLOR: Record<string, string> = {
  low: '#10b981', medium: '#f59e0b', high: '#f43f5e',
};

export function AdminDashboard() {
  const { zones, queues, alerts, connected } = useCrowd();
  const [history, setHistory]         = useState<HistoryPoint[]>([]);
  const [predictions, setPredictions] = useState<Prediction[]>([]);

  useEffect(() => {
    fetch('/api/history').then(r => r.json()).then(setHistory).catch(() => {});
    fetch('/api/predict').then(r => r.json()).then(setPredictions).catch(() => {});
  }, []);

  const totalCount     = zones.reduce((s, z) => s + z.count, 0);
  const highZones      = zones.filter(z => z.density === 'high').length;
  const medZones       = zones.filter(z => z.density === 'medium').length;
  const totalCapacity  = zones.reduce((s, z) => s + z.capacity, 0);
  const capacityPct    = totalCapacity ? Math.round((totalCount / totalCapacity) * 100) : 0;
  const avgWait        = queues.length ? Math.round(queues.reduce((s, q) => s + q.waitMinutes, 0) / queues.length) : 0;

  const historyChartData = history.slice(-24).map(h => ({
    time: new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    count: h.totalCount,
    density: +(h.avgDensity * 100).toFixed(1),
  }));

  const predChart = predictions.map(p => ({
    hour: `${p.hour}:00`,
    level: p.expectedDensity === 'high' ? 3 : p.expectedDensity === 'medium' ? 2 : 1,
    density: p.expectedDensity,
  }));

  const zoneTableData = [...zones].sort((a, b) => b.count - a.count);

  const stats = [
    { label: 'Total Attendees',  value: totalCount.toLocaleString(), sub: `${capacityPct}% capacity`, color: 'var(--accent-indigo)', icon: Users },
    { label: 'High Alert Zones', value: highZones,  sub: 'Requires Action', color: 'var(--accent-rose)', icon: AlertTriangle },
    { label: 'Medium Density',   value: medZones,   sub: 'Monitoring', color: 'var(--accent-amber)', icon: Activity },
    { label: 'Avg Wait Time',    value: `${avgWait}m`, sub: 'Concessions', color: 'var(--accent-purple)', icon: Clock },
  ];

  return (
    <div className="page" style={{ paddingBottom: '5rem' }}>
      <div className="container">
        <div className="page-header flex justify-between items-center" style={{ marginBottom: '3rem' }}>
          <div>
            <h1 className="text-display" style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>Command Center</h1>
            <p style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Real-time stadium analytics, surge forecasting, and emergency protocols.</p>
          </div>
          <div className="card" style={{ padding: '0.75rem 1.25rem', borderRadius: '100px', display: 'flex', alignItems: 'center', gap: '0.75rem', background: 'rgba(255,255,255,0.02)' }}>
            <span className={`pulse-dot${connected ? ' live' : ''}`} />
            <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: connected ? 'var(--accent-emerald)' : 'var(--accent-rose)', letterSpacing: '0.05em' }}>
              {connected ? 'SYSTEMS ONLINE' : 'CONNECTION LOST'}
            </span>
          </div>
        </div>

        {/* KPI Grid */}
        <div className="grid-4 mb-6">
          {stats.map(s => (
            <div key={s.label} className="stat-card">
              <div style={{ display: 'flex', justifyContent: 'between', alignItems: 'start', marginBottom: '1.5rem' }}>
                <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-sm)', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}>
                  <s.icon size={20} style={{ color: s.color }} />
                </div>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-emerald)', display: 'flex', alignItems: 'center', gap: '0.125rem' }}>
                  <TrendingUp size={12} /> Live
                </div>
              </div>
              <div className="stat-value" style={{ fontSize: '2.5rem', marginBottom: '0.25rem' }}>{s.value}</div>
              <div className="stat-label">{s.label}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '0.75rem', fontWeight: 600 }}>{s.sub}</div>
            </div>
          ))}
        </div>

        {/* Charts Section */}
        <div className="grid-2 mb-6">
          <div className="card" style={{ padding: '2rem' }}>
            <div className="flex justify-between items-center mb-6">
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Attendance Velocity</h3>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>LAST 12 HOURS</div>
            </div>
            <div className="chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={historyChartData}>
                  <defs>
                    <linearGradient id="crowdGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--accent-indigo)" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="var(--accent-indigo)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-dim)', fontSize: 11 }} interval={3} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-dim)', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-bright)', borderRadius: 'var(--radius-sm)', fontSize: 12 }}
                    itemStyle={{ color: 'var(--accent-indigo)', fontWeight: 700 }}
                  />
                  <Area type="monotone" dataKey="count" stroke="var(--accent-indigo)" strokeWidth={3} fill="url(#crowdGrad)" name="Attendees" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card" style={{ padding: '2rem' }}>
            <div className="flex justify-between items-center mb-6">
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Surge Prediction</h3>
              <div style={{ fontSize: '0.75rem', color: 'var(--accent-cyan)', fontWeight: 700 }}>AI FORECAST</div>
            </div>
            <div className="chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={predChart}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="hour" axisLine={false} tickLine={false} tick={{ fill: 'var(--text-dim)', fontSize: 10 }} interval={3} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--text-dim)', fontSize: 11 }} ticks={[1, 2, 3]} tickFormatter={v => ['', 'Low', 'Med', 'High'][v]} />
                  <Tooltip
                    cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                    contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-bright)', borderRadius: 'var(--radius-sm)', fontSize: 12 }}
                    formatter={(value: any, name: any, props: any) => [props.payload.density.toUpperCase(), 'Risk Level']}
                  />
                  <Bar dataKey="level" radius={[6, 6, 0, 0]} barSize={32}>
                    {predChart.map((p, i) => (
                      <Cell key={i} fill={DENSITY_BAR_COLOR[p.density]} opacity={0.8} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Status Table & Alerts */}
        <div className="grid-2">
          <div className="card" style={{ padding: '2rem' }}>
            <div className="flex items-center gap-2 mb-6">
              <MapPin size={18} className="text-secondary" />
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Zone Integrity</h3>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ color: 'var(--text-muted)', borderBottom: '1px solid var(--border)' }}>
                    <th style={{ textAlign: 'left', padding: '1rem 0', fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase' }}>Zone</th>
                    <th style={{ textAlign: 'right', padding: '1rem 0', fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase' }}>Count</th>
                    <th style={{ textAlign: 'right', padding: '1rem 0', fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {zoneTableData.filter(z => z.id !== 'pitch').map(z => (
                    <tr key={z.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                      <td style={{ padding: '1.25rem 0', fontWeight: 600, color: 'white' }}>{z.name}</td>
                      <td style={{ textAlign: 'right', padding: '1.25rem 0', fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--text-secondary)' }}>
                        {z.count} <span style={{ color: 'var(--text-dim)', fontWeight: 400, fontSize: '0.75rem' }}>/ {z.capacity}</span>
                      </td>
                      <td style={{ textAlign: 'right', padding: '1.25rem 0' }}>
                        <span className={`badge badge-${z.density}`}>{z.density}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card" style={{ padding: '2rem', maxHeight: '600px', display: 'flex', flexDirection: 'column' }}>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <AlertTriangle size={18} style={{ color: 'var(--accent-rose)' }} />
                <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Incident Log</h3>
              </div>
              {alerts.length > 0 && (
                <span style={{ padding: '0.125rem 0.625rem', borderRadius: '100px', background: 'var(--accent-rose)', color: 'white', fontSize: '0.6875rem', fontWeight: 900 }}>
                  {alerts.length} NEW
                </span>
              )}
            </div>
            <div style={{ overflowY: 'auto', flex: 1, paddingRight: '0.5rem' }}>
              {alerts.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '5rem 0', color: 'var(--text-dim)', fontSize: '0.875rem' }}>
                  <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🎉</div>
                  Operational clarity achieved.<br/>No active incidents.
                </div>
              ) : alerts.slice(0, 20).map(a => <AlertRow key={a.id} alert={a} />)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
