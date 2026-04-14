import { useCrowd } from '../context/CrowdContext';
import { QueueEntry } from '../types';
import { Clock, Star, ChevronUp, Trophy, Zap, TrendingDown, Timer } from 'lucide-react';

function WaitBar({ minutes }: { minutes: number }) {
  const pct = Math.min(100, (minutes / 30) * 100);
  const color = pct < 30 ? 'var(--accent-emerald)' : pct < 60 ? 'var(--accent-amber)' : 'var(--accent-rose)';
  return (
    <div style={{ height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '100px', overflow: 'hidden' }}>
      <div style={{ height: '100%', width: `${pct}%`, background: color, transition: 'width 1.5s cubic-bezier(0.4, 0, 0.2, 1)', boxShadow: `0 0 10px ${color}30` }} />
    </div>
  );
}

function QueueCard({ q, rank }: { q: QueueEntry; rank: number }) {
  const isQuick = q.waitMinutes <= 5;
  return (
    <div className="card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column' }}>
      {rank === 1 && (
        <div style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'rgba(16, 185, 129, 0.1)', color: 'var(--accent-emerald)', border: '1px solid rgba(16, 185, 129, 0.3)', borderRadius: '100px', padding: '0.25rem 0.75rem', fontSize: '0.6875rem', fontWeight: 800, letterSpacing: '0.05em' }}>
          <Trophy size={12} /> TOP PICK
        </div>
      )}
      
      <div style={{ display: 'flex', gap: '1.25rem', marginBottom: '2rem' }}>
        <div style={{ 
          width: '56px', height: '56px', borderRadius: '14px', background: 'rgba(255,255,255,0.03)', 
          border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', 
          fontSize: '1.75rem', flexShrink: 0 
        }}>
          {q.speciality === 'Nachos' ? '🌮' : q.speciality === 'Pizza' ? '🍕' : q.speciality === 'Burgers' ? '🍔' : q.speciality === 'Drinks' ? '🥤' : q.speciality === 'Noodles' ? '🍜' : '🍦'}
        </div>
        <div>
          <h3 style={{ fontSize: '1.125rem', fontWeight: 800, color: 'white', marginBottom: '0.25rem' }}>{q.name}</h3>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{q.speciality}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.5rem', color: 'var(--accent-amber)', fontSize: '0.8125rem', fontWeight: 700 }}>
            <Star size={12} fill="var(--accent-amber)" /> {q.rating.toFixed(1)}
          </div>
        </div>
      </div>

      <div style={{ marginTop: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'between', alignItems: 'end', marginBottom: '1rem' }}>
          <div>
            <div style={{ fontSize: '0.6875rem', color: 'var(--text-dim)', fontWeight: 800, letterSpacing: '0.05em', marginBottom: '0.25rem' }}>QUEUE DEPTH</div>
            <div style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-secondary)' }}>{q.queueLength} <span style={{ fontSize: '0.8125rem', color: 'var(--text-dim)', fontWeight: 500 }}>people</span></div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.6875rem', color: 'var(--text-dim)', fontWeight: 800, letterSpacing: '0.05em', marginBottom: '0.25rem' }}>WAIT TIME</div>
            <div style={{ 
              fontSize: '1.75rem', fontWeight: 900, fontFamily: 'var(--font-display)',
              color: q.waitMinutes <= 5 ? 'var(--accent-emerald)' : q.waitMinutes <= 15 ? 'var(--accent-amber)' : 'var(--accent-rose)',
            }}>
              {q.waitMinutes}<span style={{ fontSize: '0.875rem', marginLeft: '2px', fontWeight: 600 }}>m</span>
            </div>
          </div>
        </div>

        <WaitBar minutes={q.waitMinutes} />

        {isQuick && (
          <div style={{ marginTop: '1.25rem', fontSize: '0.75rem', color: 'var(--accent-emerald)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Zap size={12} /> Priority Service Available
          </div>
        )}
      </div>
    </div>
  );
}

export function QueuesPage() {
  const { queues } = useCrowd();
  const sorted = [...queues].sort((a, b) => a.waitMinutes - b.waitMinutes);
  const avg = queues.length ? Math.round(queues.reduce((s, q) => s + q.waitMinutes, 0) / queues.length) : 0;
  const quickStalls = queues.filter(q => q.waitMinutes <= 5).length;

  return (
    <div className="page" style={{ paddingBottom: '6rem' }}>
      <div className="container">
        <div className="page-header" style={{ marginBottom: '4rem' }}>
          <h1 className="text-display" style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '0.75rem' }}>Fidelity Queuing</h1>
          <p style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Real-time wait time predictions for all venue concessions.</p>
        </div>

        {/* Global Stats */}
        <div className="grid-3 mb-6">
          {[
            { label: 'System Average',  value: `${avg}m`, icon: Clock, color: 'var(--accent-indigo)' },
            { label: 'Priority Stalls', value: quickStalls, icon: Zap, color: 'var(--accent-emerald)' },
            { label: 'Active Channels', value: queues.length, icon: Timer, color: 'var(--accent-cyan)' },
          ].map(s => (
            <div key={s.label} className="stat-card" style={{ padding: '1.5rem 2rem', position: 'relative' }}>
              <div style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', opacity: 0.1 }}>
                <s.icon size={44} style={{ color: s.color }} />
              </div>
              <div style={{ fontSize: '0.6875rem', fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>{s.label.toUpperCase()}</div>
              <div className="stat-value" style={{ fontSize: '2.5rem', color: 'white' }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Best pick banner */}
        {sorted[0] && (
          <div className="card animate-fadeup" style={{ marginBottom: '3rem', padding: '1.5rem 2.5rem', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.15)', display: 'flex', alignItems: 'center', gap: '2rem' }}>
            <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem' }}>
              <Trophy className="text-accent" style={{ color: 'var(--accent-emerald)' }} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--accent-emerald)', letterSpacing: '0.1em', marginBottom: '0.25rem' }}>STRATEGIC RECOMMENDATION</div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>Visit {sorted[0].name} for minimum wait.</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                Current wait time is <b>{sorted[0].waitMinutes} minutes</b> with <b>{sorted[0].queueLength}</b> patrons in line.
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '2.5rem', fontWeight: 900, fontFamily: 'var(--font-display)', color: 'var(--accent-emerald)', lineHeight: 1 }}>
                {sorted[0].waitMinutes}<span style={{ fontSize: '1.25rem', fontWeight: 600 }}>m</span>
              </div>
              <div style={{ fontSize: '0.625rem', fontWeight: 800, color: 'var(--text-dim)', marginTop: '0.25rem' }}>OPTIMIZED TIME</div>
            </div>
          </div>
        )}

        {queues.length === 0 ? (
          <div className="card" style={{ height: '400px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
            <div style={{ border: '3px solid var(--border)', borderTopColor: 'var(--accent-indigo)', borderRadius: '50%', width: '40px', height: '40px', animation: 'spin 1s linear infinite', marginBottom: '1.5rem' }} />
            <p style={{ color: 'var(--text-muted)', fontWeight: 500 }}>Synchronizing queue telemetry...</p>
          </div>
        ) : (
          <div className="grid-3" style={{ gap: '2.5rem' }}>
            {sorted.map((q, i) => <QueueCard key={q.id} q={q} rank={i + 1} />)}
          </div>
        )}
      </div>
    </div>
  );
}
