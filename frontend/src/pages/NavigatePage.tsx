import { useState } from 'react';
import { useCrowd } from '../context/CrowdContext';
import { PathStep, RouteResult } from '../types';
import { Navigation, ArrowRight, Clock, MapPin, Loader, Info, AlertOctagon, ChevronRight } from 'lucide-react';

const ZONE_OPTIONS = [
  { id: 'gate-a',       label: '🚪 Gate A (North)' },
  { id: 'gate-b',       label: '🚪 Gate B (South)' },
  { id: 'gate-c',       label: '🚪 Gate C (East)' },
  { id: 'gate-d',       label: '🚪 Gate D (West)' },
  { id: 'north-stand',  label: '🏟️ North Stand' },
  { id: 'south-stand',  label: '🏟️ South Stand' },
  { id: 'east-stand',   label: '🏟️ East Stand' },
  { id: 'west-stand',   label: '🏟️ West Stand' },
  { id: 'concourse-n',  label: '🚶 North Concourse' },
  { id: 'concourse-s',  label: '🚶 South Concourse' },
  { id: 'food-row-1',   label: '🍕 Food Row East' },
  { id: 'food-row-2',   label: '🍔 Food Row West' },
  { id: 'stall-1',      label: '🌮 Hot Dogs & Nachos' },
  { id: 'stall-2',      label: '🍕 Pizza Corner' },
  { id: 'stall-3',      label: '🍔 Burger Barn' },
  { id: 'stall-4',      label: '🥤 Drinks & Snacks' },
  { id: 'stall-5',      label: '🍜 Noodle Bar' },
  { id: 'stall-6',      label: '🍦 Ice Cream & Waffles' },
];

export function NavigatePage() {
  const { zones } = useCrowd();
  const [from, setFrom]   = useState('gate-a');
  const [to, setTo]       = useState('stall-3');
  const [result, setResult] = useState<RouteResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState('');

  async function handleRoute() {
    if (from === to) { setError('Please select different start and destination zones.'); return; }
    setLoading(true); setError(''); setResult(null);
    try {
      const res = await fetch(`/api/routes?from=${from}&to=${to}`);
      if (!res.ok) throw new Error('No path found');
      const data = await res.json();
      setResult(data);
    } catch {
      setError('Could not find a route. Please try different zones.');
    } finally { setLoading(false); }
  }

  const highZones = zones.filter(z => z.density === 'high').map(z => z.name);

  return (
    <div className="page">
      <div className="container">
        <div className="page-header" style={{ marginBottom: '4rem' }}>
          <h1 className="text-display" style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '0.75rem' }}>Precision Routing</h1>
          <p style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>AI dynamically re-weights stadium pathways based on live density flows.</p>
        </div>

        {/* Global Congestion Alert */}
        {highZones.length > 0 && (
          <div className="animate-fadeup" style={{ 
            marginBottom: '2.5rem', padding: '1.25rem 1.5rem', borderRadius: 'var(--radius-md)', 
            background: 'rgba(244, 63, 94, 0.05)', border: '1px solid rgba(244, 63, 94, 0.15)', 
            display: 'flex', gap: '1rem', alignItems: 'center' 
          }}>
            <AlertOctagon size={20} style={{ color: 'var(--accent-rose)' }} />
            <div>
              <span style={{ fontWeight: 800, fontSize: '0.75rem', color: 'var(--accent-rose)', letterSpacing: '0.05em', marginRight: '0.5rem' }}>CONGESTION WARNING:</span>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                High density detected in <b>{highZones.length}</b> zones. Routing engine is automatically calculating alternative paths.
              </span>
            </div>
          </div>
        )}

        <div className="grid-2" style={{ gap: '3rem', alignItems: 'start' }}>
          {/* Planner Card */}
          <div className="flex flex-col gap-4">
            <div className="card" style={{ padding: '2.5rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Navigation size={20} className="text-accent" /> Route Configuration
              </h3>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '0.75rem', letterSpacing: '0.05em' }}>
                  ORIGIN SECTOR
                </label>
                <div style={{ position: 'relative' }}>
                  <MapPin size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
                  <select 
                    style={{ paddingLeft: '2.75rem', width: '100%', height: '52px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: 'white', fontWeight: 600 }}
                    value={from} onChange={e => setFrom(e.target.value)} id="nav-from"
                  >
                    {ZONE_OPTIONS.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
                  </select>
                </div>
              </div>

              <div style={{ padding: '0.75rem 0', textAlign: 'center' }}>
                <div style={{ height: '1px', background: 'var(--border)', width: '40px', margin: '0 auto' }} />
              </div>

              <div style={{ marginBottom: '2rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', marginBottom: '0.75rem', letterSpacing: '0.05em' }}>
                  DESTINATION
                </label>
                <div style={{ position: 'relative' }}>
                  <Navigation size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--accent-indigo)' }} />
                  <select 
                    style={{ paddingLeft: '2.75rem', width: '100%', height: '52px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', color: 'white', fontWeight: 600 }}
                    value={to} onChange={e => setTo(e.target.value)} id="nav-to"
                  >
                    {ZONE_OPTIONS.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
                  </select>
                </div>
              </div>

              {error && (
                <div style={{ padding: '0.75rem 1rem', background: 'rgba(244,63,94,0.1)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(244,63,94,0.2)', color: 'var(--accent-rose)', fontSize: '0.8125rem', marginBottom: '1.5rem', fontWeight: 600 }}>
                  {error}
                </div>
              )}

              <button className="btn btn-primary w-full" style={{ height: '54px' }} onClick={handleRoute} disabled={loading} id="nav-go">
                {loading ? <><Loader className="animate-spin" size={18} /> Optimization in Progress...</> : <><Navigation size={18} /> Calculate Optimal Route</>}
              </button>
            </div>

            <div className="card" style={{ padding: '1.5rem 2rem' }}>
              <div className="flex items-center gap-2 mb-4">
                <Info size={16} className="text-muted" />
                <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '0.05em' }}>ROUTING PARAMETERS</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                {[
                  { label: 'Congestion Penalty', val: 'Active', color: 'var(--accent-emerald)' },
                  { label: 'Path Refresh', val: '4s', color: 'var(--accent-cyan)' },
                  { label: 'Algorithm', val: 'Dijkstra', color: 'var(--accent-indigo)' },
                  { label: 'Safety Index', val: '99.9%', color: 'var(--accent-indigo)' }
                ].map(p => (
                  <div key={p.label}>
                    <div style={{ fontSize: '0.625rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>{p.label}</div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 700, color: p.color }}>{p.val}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Result Column */}
          <div style={{ minHeight: '500px' }}>
            {!result && !loading && (
              <div className="card" style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', borderStyle: 'dashed', background: 'transparent' }}>
                <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(255,255,255,0.02)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem', border: '1px solid var(--border)' }}>
                  <Navigation size={32} style={{ color: 'var(--text-dim)', opacity: 0.5 }} />
                </div>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '0.5rem' }}>Engine Ready</h3>
                <p style={{ color: 'var(--text-dim)', fontSize: '0.875rem', maxWidth: '280px' }}>Select origin and destination to calculate the least congested path.</p>
              </div>
            )}

            {loading && (
              <div className="card" style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
                <div style={{ border: '3px solid var(--border)', borderTopColor: 'var(--accent-indigo)', borderRadius: '50%', width: '48px', height: '48px', animation: 'spin 1s linear infinite', marginBottom: '1.5rem' }} />
                <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '0.5rem' }}>Rerouting...</h3>
                <p style={{ color: 'var(--text-dim)', fontSize: '0.875rem' }}>Analyzing crowd density points for {from} → {to}</p>
              </div>
            )}

            {result && !loading && (
              <div className="animate-fadeup">
                <div className="card" style={{ padding: '2.5rem' }}>
                  <div className="flex justify-between items-center mb-10">
                    <div>
                      <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.25rem' }}>Primary Directive</h3>
                      <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', fontWeight: 600 }}>OPTIMIZED TRAJECTORY</p>
                    </div>
                    <div className="flex flex-col items-end">
                      <div className="flex items-center gap-2" style={{ color: 'var(--accent-cyan)', fontSize: '1.5rem', fontWeight: 900 }}>
                        <Clock size={20} /> ~{result.estimatedMinutes}m
                      </div>
                      <span style={{ fontSize: '0.625rem', fontWeight: 800, color: 'var(--text-dim)' }}>EST. TRAVEL TIME</span>
                    </div>
                  </div>

                  <div style={{ position: 'relative', paddingLeft: '1rem' }}>
                    {/* Visual line */}
                    <div style={{ position: 'absolute', left: '1.5rem', top: '1rem', bottom: '1rem', width: '2px', background: 'linear-gradient(to bottom, var(--accent-indigo) 0%, var(--accent-cyan) 100%)', opacity: 0.3 }} />
                    
                    {result.path.map((step: PathStep, i: number) => (
                      <div key={step.id} style={{ marginBottom: i < result.path.length - 1 ? '1.5rem' : '0', position: 'relative', zIndex: 1 }}>
                        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                          <div style={{ 
                            width: '32px', height: '32px', borderRadius: '50%', background: 'var(--bg-primary)', 
                            border: `2px solid ${i === 0 || i === result.path.length -1 ? 'var(--accent-indigo)' : 'var(--border-bright)'}`,
                            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 800, color: 'white'
                          }}>
                            {i === 0 ? <MapPin size={12} /> : i === result.path.length -1 ? <Navigation size={12} /> : i + 1}
                          </div>
                          <div style={{ flex: 1, padding: '1rem 1.25rem', borderRadius: 'var(--radius-sm)', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)', display: 'flex', justifyContent: 'between', alignItems: 'center' }}>
                            <div>
                              <div style={{ fontSize: '0.9375rem', fontWeight: 700 }}>{step.name}</div>
                              {i === 0 && <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 700 }}>ORIGIN</span>}
                              {i === result.path.length - 1 && <span style={{ fontSize: '0.6875rem', color: 'var(--accent-indigo)', fontWeight: 700 }}>DESTINATION</span>}
                            </div>
                            {step.density !== 'n/a' && <span className={`badge badge-${step.density}`} style={{ fontSize: '0.625rem' }}>{step.density}</span>}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div style={{ marginTop: '2.5rem', display: 'flex', gap: '1rem' }}>
                    <button className="btn btn-primary" style={{ flex: 1 }}>Start Voice Guidance</button>
                    <button className="btn btn-outline" style={{ flex: 1 }}>Share Route</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
