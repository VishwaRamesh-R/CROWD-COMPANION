import { useNavigate } from 'react-router-dom';
import { Map, Navigation, Clock, LayoutDashboard, Shield, Zap, Users, TrendingUp, ChevronRight, Play } from 'lucide-react';
import { useCrowd } from '../context/CrowdContext';

const FEATURES = [
  {
    icon: '🗺️',
    title: 'Live Heatmap',
    desc: 'Breathtaking real-time visualization of crowd patterns, updated every 4 seconds with sub-meter precision.',
    color: 'var(--accent-indigo)',
  },
  {
    icon: '🧭',
    title: 'Smart Navigation',
    desc: 'Dijkstra-optimized pathfinding that bypasses congestion, ensuring the fastest route to your seat.',
    color: 'var(--accent-cyan)',
  },
  {
    icon: '⏱️',
    title: 'Queue Intelligence',
    desc: 'Predictive wait times backed by computer vision. Get your snacks when lines are at their shortest.',
    color: 'var(--accent-purple)',
  },
  {
    icon: '🔔',
    title: 'Instant Alerts',
    desc: 'Strategic notifications for sudden surge events. Stay informed and avoid bottlenecks effortlessly.',
    color: 'var(--accent-amber)',
  },
  {
    icon: '📊',
    title: 'Admin Analytics',
    desc: 'A powerful command center for venue operators. Predict surges before they happen.',
    color: 'var(--accent-emerald)',
  },
  {
    icon: '🤖',
    title: 'AI Detection',
    desc: 'Proprietary YOLOv8 models analyze CCTV streams to count attendees with 99.2% accuracy.',
    color: 'var(--accent-blue)',
  },
];

const STATS = [
  { icon: Users, value: '25K+', label: 'Tracked / Min', color: 'var(--accent-indigo)' },
  { icon: TrendingUp, value: '60%', label: 'Less Congestion', color: 'var(--accent-purple)' },
  { icon: Zap, value: '4s',   label: 'Data Refresh', color: 'var(--accent-cyan)' },
  { icon: Shield, value: '99%', label: 'Uptime SLA', color: 'var(--accent-emerald)' },
];

export function LandingPage() {
  const navigate = useNavigate();
  const { connected, zones } = useCrowd();

  const highZones = zones.filter(z => z.density === 'high').length;
  const totalCount = zones.reduce((s, z) => s + z.count, 0);

  return (
    <div className="landing-wrapper">
      {/* ── Background Mesh ── */}
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, height: '100vh',
        background: 'radial-gradient(circle at 50% -20%, rgba(168, 85, 247, 0.15) 0%, transparent 60%), radial-gradient(circle at 10% 20%, rgba(34, 211, 238, 0.05) 0%, transparent 40%)',
        zIndex: -1, pointerEvents: 'none'
      }} />

      {/* ── Hero Section ── */}
      <section style={{ padding: '8rem 0 6rem', position: 'relative' }}>
        <div className="container" style={{ textAlign: 'center' }}>
          <div className="animate-fadeup" style={{ marginBottom: '2rem' }}>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: '0.75rem',
              padding: '0.5rem 1.25rem', borderRadius: '100px',
              background: 'rgba(168, 85, 247, 0.08)', border: '1px solid rgba(168, 85, 247, 0.2)',
              fontSize: '0.8125rem', color: 'var(--accent-cyan)', fontWeight: 700, letterSpacing: '0.05em'
            }}>
              <span className="pulse-dot live" />
              {connected ? `${totalCount.toLocaleString()} ATTENDEES TRACKED LIVE` : 'NEXT-GEN CROWD INTELLIGENCE'}
            </span>
          </div>

          <h1 className="text-display animate-fadeup animate-fadeup-d1" style={{ 
            fontSize: 'clamp(48px, 8vw, 100px)', fontWeight: 900, lineHeight: 0.95, 
            letterSpacing: '-0.04em', marginBottom: '2rem',
            background: 'linear-gradient(to bottom, #fff 40%, rgba(255,255,255,0.5) 100%)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
          }}>
            Master the Crowd.<br />
            Optimize the <span className="text-accent">Experience.</span>
          </h1>

          <p className="animate-fadeup animate-fadeup-d2" style={{ 
            fontSize: 'clamp(18px, 2.5vw, 22px)', color: 'var(--text-secondary)', 
            maxWidth: '800px', margin: '0 auto 3rem', lineHeight: 1.6, fontWeight: 500
          }}>
            CrowdCompanion uses real-time AI computer vision to transform chaos into 
            orchestrated flow. The ultimate tool for modern arena management.
          </p>

          <div className="animate-fadeup animate-fadeup-d3" style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn btn-primary" style={{ padding: '1rem 2.5rem', fontSize: '1rem' }} onClick={() => navigate('/map')}>
              <Map size={20} /> View Live Map <ChevronRight size={18} />
            </button>
            <button className="btn btn-outline" style={{ padding: '1rem 2.5rem', fontSize: '1rem' }} onClick={() => navigate('/dashboard')}>
              <LayoutDashboard size={20} /> Launch Dashboard
            </button>
          </div>
        </div>
      </section>

      {/* ── Stats Banner ── */}
      <section style={{ padding: '4rem 0', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', background: 'rgba(255,255,255,0.01)' }}>
        <div className="container grid-4">
          {STATS.map(({ icon: Icon, value, label, color }) => (
            <div key={label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ fontSize: '3rem', fontWeight: 900, fontFamily: 'var(--font-display)', color: 'white', marginBottom: '0.25rem' }}>{value}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: color, fontWeight: 700, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                <Icon size={14} /> {label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features Grid ── */}
      <section style={{ padding: '10rem 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '6rem' }}>
            <h2 className="text-display" style={{ fontSize: 'clamp(32px, 5vw, 60px)', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: '1.5rem' }}>
              Precision modules for<br/><span className="text-accent">Elite Stadiums</span>
            </h2>
            <div style={{ width: '60px', height: '4px', background: 'var(--accent-indigo)', margin: '0 auto', borderRadius: '2px' }} />
          </div>

          <div className="grid-3">
            {FEATURES.map((f, i) => (
              <div key={f.title} className="card animate-fadeup" style={{ animationDelay: `${i * 0.1}s`, padding: '2.5rem' }}>
                <div style={{ 
                  width: '64px', height: '64px', borderRadius: '16px', background: 'rgba(255,255,255,0.03)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem',
                  marginBottom: '2rem', border: '1px solid var(--border)'
                }}>
                  {f.icon}
                </div>
                <h3 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '1rem', color: 'white' }}>{f.title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: 1.6 }}>{f.desc}</p>
                <div style={{ marginTop: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: f.color, fontWeight: 700, fontSize: '0.875rem', cursor: 'pointer' }}>
                  Learn More <ChevronRight size={16} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Visual Demo Section ── */}
      <section style={{ paddingBottom: '10rem' }}>
        <div className="container">
          <div className="card" style={{ 
            height: '600px', padding: '0', overflow: 'hidden', 
            background: 'linear-gradient(135deg, #0f172a 0%, #020617 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ 
                width: '80px', height: '80px', borderRadius: '50%', background: 'var(--accent-indigo)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 2rem',
                cursor: 'pointer', boxShadow: '0 0 30px var(--accent-indigo-glow)'
              }}>
                <Play fill="white" size={32} />
              </div>
              <h3 className="text-display" style={{ fontSize: '2rem', marginBottom: '1rem' }}>See CrowdCompanion in Action</h3>
              <p style={{ color: 'var(--text-muted)' }}>Watch how our YOLOv8 model tracks 50,000+ points in real-time.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer style={{ padding: '4rem 0', borderTop: '1px solid var(--border)', background: 'rgba(0,0,0,0.2)' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'between', flexWrap: 'wrap', gap: '2rem', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontSize: '1.5rem' }}>🏟️</span>
              <span style={{ fontWeight: 800, fontSize: '1.25rem' }}>CrowdCompanion</span>
            </div>
            <div style={{ color: 'var(--text-dim)', fontSize: '0.875rem' }}>
              © 2026 CrowdCompanion AI. All rights reserved. Professional Grade Venue Intelligence.
            </div>
            <div style={{ display: 'flex', gap: '1.5rem' }}>
              <button className="btn btn-outline btn-sm">Privacy</button>
              <button className="btn btn-outline btn-sm">Terms</button>
              <button className="btn btn-primary btn-sm">Contact Support</button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
