import { useState } from 'react';
import { useCrowd } from '../context/CrowdContext';
import { Zone } from '../types';
import { Map as MapIcon, Info, Layers, Maximize, Filter } from 'lucide-react';

const DENSITY_COLOR: Record<string, string> = {
  low: 'rgba(16, 185, 129, 0.2)',
  medium: 'rgba(245, 158, 11, 0.3)',
  high: 'rgba(244, 63, 94, 0.4)',
};
const DENSITY_BORDER: Record<string, string> = {
  low: 'rgba(16, 185, 129, 0.6)',
  medium: 'rgba(245, 158, 11, 0.6)',
  high: 'rgba(244, 63, 94, 0.8)',
};

interface TooltipState {
  zone: Zone;
  x: number;
  y: number;
}

export function MapPage() {
  const { zones, connected } = useCrowd();
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const [filterDensity, setFilterDensity] = useState<string>('all');

  const totalCount = zones.reduce((s, z) => s + z.count, 0);
  const highCount = zones.filter(z => z.density === 'high').length;
  const medCount  = zones.filter(z => z.density === 'medium').length;
  const lowCount  = zones.filter(z => z.density === 'low').length;

  const filtered = filterDensity === 'all' ? zones : zones.filter(z => z.density === filterDensity);

  return (
    <div className="page" style={{ paddingBottom: '6rem' }}>
      <div className="container">
        <div className="page-header flex justify-between items-end" style={{ marginBottom: '3rem' }}>
          <div>
            <h1 className="text-display" style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>Venue Heatmap</h1>
            <p style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Live spatial density metrics across all architectural sectors.</p>
          </div>
          <div className="flex gap-2">
            <button className="btn btn-outline btn-sm"><Layers size={14} /> Map Layers</button>
            <button className="btn btn-outline btn-sm"><Maximize size={14} /> Fullscreen</button>
          </div>
        </div>

        {/* Top Intelligence Stats */}
        <div className="grid-4 mb-6">
          {[
            { label: 'Live Attendees', value: totalCount.toLocaleString(), color: 'var(--accent-indigo)' },
            { label: 'Critical Sectors', value: highCount, color: 'var(--accent-rose)' },
            { label: 'Moderate Flow',   value: medCount,  color: 'var(--accent-amber)' },
            { label: 'Clear Sections',  value: lowCount,  color: 'var(--accent-emerald)' },
          ].map(s => (
            <div key={s.label} className="stat-card" style={{ padding: '1.25rem 1.75rem' }}>
              <div style={{ fontSize: '0.6875rem', fontWeight: 800, color: 'var(--text-muted)', letterSpacing: '0.1em', marginBottom: '0.5rem' }}>{s.label.toUpperCase()}</div>
              <div className="stat-value" style={{ color: s.color, fontSize: '2rem' }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Map Controls */}
        <div className="card" style={{ marginBottom: '1.5rem', padding: '1rem 1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', flexWrap: 'wrap' }}>
            <div className="flex items-center gap-2">
              <span className={`pulse-dot${connected ? ' live' : ''}`} />
              <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                {connected ? 'LIVE FEED ACTIVE' : 'RECONNECTING...'}
              </span>
            </div>
            
            <div style={{ borderLeft: '1px solid var(--border)', height: '24px' }} />

            <div className="flex items-center gap-3">
              <Filter size={14} className="text-muted" />
              <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-muted)' }}>FILTER BY INTENSITY:</span>
              <div className="flex gap-1">
                {['all', 'low', 'medium', 'high'].map(d => (
                  <button key={d} 
                    className={`btn btn-sm ${filterDensity === d ? 'btn-primary' : 'btn-outline'}`}
                    onClick={() => setFilterDensity(d)} 
                    style={{ textTransform: 'capitalize', fontSize: '0.75rem', padding: '0.4rem 0.8rem' }}>
                    {d}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Main Heatmap Visualization */}
        <div className="heatmap-container" style={{ border: '1px solid var(--border-bright)', boxShadow: 'inset 0 0 100px rgba(0,0,0,0.5)' }}>
          <svg
            viewBox="0 0 100 100"
            width="100%"
            style={{ display: 'block', aspectRatio: '16/9', maxHeight: '70vh' }}
            onMouseLeave={() => setTooltip(null)}
          >
            {/* Architectural Grid */}
            <defs>
              <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                <path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(255,255,255,0.03)" strokeWidth="0.1" />
              </pattern>
            </defs>
            <rect width="100" height="100" fill="url(#grid)" />

            {/* Stadium Blueprint Outline */}
            <ellipse cx="50" cy="50" rx="48" ry="48" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="0.2" />
            <ellipse cx="50" cy="50" rx="44" ry="44" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="0.1" />
            
            {/* Playing Field */}
            <rect x="27" y="29" width="46" height="42" rx="2" fill="rgba(16, 185, 129, 0.03)" stroke="rgba(16, 185, 129, 0.15)" strokeWidth="0.3" />
            <text x="50" y="51" textAnchor="middle" fill="rgba(255,255,255,0.15)" fontSize="2.5" fontFamily="var(--font-display)" fontWeight="800" style={{ letterSpacing: '0.2em' }}>FIELD OF PLAY</text>

            {/* Zone Visualization */}
            {zones.map(zone => {
              if (zone.id === 'pitch') return null;
              const isFiltered = filterDensity !== 'all' && zone.density !== filterDensity;
              
              const fill   = isFiltered ? 'rgba(255,255,255,0.02)' : DENSITY_COLOR[zone.density];
              const stroke = isFiltered ? 'rgba(255,255,255,0.05)' : DENSITY_BORDER[zone.density];

              return (
                <g key={zone.id}
                  onMouseMove={e => {
                    const svgEl = (e.currentTarget.closest('svg') as SVGElement);
                    const rect = svgEl.getBoundingClientRect();
                    setTooltip({ zone, x: e.clientX - rect.left, y: e.clientY - rect.top });
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <rect
                    x={zone.x} y={zone.y} width={zone.w} height={zone.h} rx="1"
                    fill={fill} stroke={stroke} strokeWidth="0.4"
                    style={{ transition: 'all 0.8s ease' }}
                  />
                  
                  {/* High Density Pulse Warning */}
                  {!isFiltered && zone.density === 'high' && (
                    <rect x={zone.x} y={zone.y} width={zone.w} height={zone.h} rx="1"
                      fill="none" stroke="var(--accent-rose)" strokeWidth="0.6"
                      style={{ animation: 'pulse-ring 2s infinite' }}
                    />
                  )}

                  <text
                    x={zone.x + zone.w / 2} y={zone.y + zone.h / 2 - 0.8}
                    textAnchor="middle" fill={isFiltered ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.9)'}
                    fontSize="1.6" fontFamily="var(--font-display)" fontWeight="800"
                  >
                    {zone.name.split(' ')[0].toUpperCase()}
                  </text>
                  <text
                    x={zone.x + zone.w / 2} y={zone.y + zone.h / 2 + 2}
                    textAnchor="middle" fill={isFiltered ? 'none' : 'rgba(255,255,255,0.4)'}
                    fontSize="1.4" fontFamily="var(--font-main)" fontWeight="600"
                  >
                    {zone.count}
                  </text>
                </g>
              );
            })}

            {/* Custom SVG Tooltip */}
            {tooltip && (
              <foreignObject
                x={Math.min(tooltip.x / (document.querySelector('.heatmap-container svg')?.getBoundingClientRect().width || 800) * 100 + 1, 75)}
                y={Math.min(tooltip.y / (document.querySelector('.heatmap-container svg')?.getBoundingClientRect().height || 500) * 100 + 1, 80)}
                width="24" height="20"
                style={{ overflow: 'visible', pointerEvents: 'none' }}
              >
                <div style={{ 
                  background: 'rgba(15, 23, 42, 0.95)', 
                  border: '1px solid var(--border-bright)', 
                  borderRadius: 'var(--radius-sm)', 
                  padding: '10px 12px', 
                  fontSize: '9px', 
                  color: 'white', 
                  width: '140px',
                  boxShadow: '0 10px 15px -3px rgba(0,0,0,0.5)',
                  backdropFilter: 'blur(4px)'
                }}>
                  <div style={{ fontWeight: 800, marginBottom: '6px', fontSize: '10px', color: 'var(--accent-indigo)' }}>{tooltip.zone.name.toUpperCase()}</div>
                  <div style={{ display: 'flex', justifyContent: 'between', marginBottom: '4px' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Capacity:</span>
                    <span style={{ fontWeight: 700 }}>{tooltip.zone.count} / {tooltip.zone.capacity}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Intensity:</span>
                    <span style={{ fontWeight: 800, color: tooltip.zone.density === 'high' ? 'var(--accent-rose)' : tooltip.zone.density === 'medium' ? 'var(--accent-amber)' : 'var(--accent-emerald)' }}>
                      {tooltip.zone.density.toUpperCase()}
                    </span>
                  </div>
                </div>
              </foreignObject>
            )}
          </svg>
        </div>

        {/* Legend & Details */}
        <div style={{ marginTop: '2rem', display: 'flex', gap: '2rem' }}>
          <div className="card" style={{ flex: 1, padding: '1.5rem 2rem' }}>
            <div className="flex items-center gap-2 mb-4">
              <Info size={16} className="text-muted" />
              <h3 style={{ fontSize: '1rem', fontWeight: 800 }}>DENSITY PARAMETERS</h3>
            </div>
            <div className="flex gap-8">
              {[
                { label: 'Low Intensity', color: 'var(--accent-emerald)', desc: 'Optimal flow, < 40% capacity.' },
                { label: 'Moderate Flow', color: 'var(--accent-amber)', desc: 'Managed movement, 40-75% capacity.' },
                { label: 'Peak Capacity', color: 'var(--accent-rose)', desc: 'High saturation, > 75% capacity.' }
              ].map(item => (
                <div key={item.label}>
                  <div className="flex items-center gap-2 mb-1">
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: item.color }} />
                    <span style={{ fontSize: '0.8125rem', fontWeight: 700 }}>{item.label}</span>
                  </div>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
