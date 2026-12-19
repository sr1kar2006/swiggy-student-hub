import React from 'react';
import { CAMPUS, DROP_POINTS, HOSTELS, LANDMARKS, PICKUP_CLUSTERS } from '../data/campus.js';
import { fencePath } from '../lib/geofence.js';

/**
 * Hand-drawn campus plan on a 0–100 local grid. Not a real map tile — an
 * original schematic, which is also what a campus Batch Point diagram needs.
 */
export default function MapCanvas({
  height = 190,
  you = [30, 30],
  activeDropId = null,
  riderProgress = null,
  riderFrom = 'cl-1',
  showFence = true,
  showClusters = false,
  dim = false,
  style,
}) {
  const active = DROP_POINTS.find((d) => d.id === activeDropId);
  const from = PICKUP_CLUSTERS.find((c) => c.id === riderFrom) || PICKUP_CLUSTERS[0];
  const rider =
    riderProgress != null && active
      ? [from.x + (active.x - from.x) * riderProgress, from.y + (active.y - from.y) * riderProgress]
      : null;

  return (
    <div className="map" style={{ height, ...style }}>
      <svg viewBox={showClusters ? '0 2 100 110' : '4 6 92 92'} preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#f2f5ef" />
            <stop offset="1" stopColor="#e7ece3" />
          </linearGradient>
          <pattern id="grid" width="8" height="8" patternUnits="userSpaceOnUse">
            <path d="M8 0H0v8" fill="none" stroke="#dde3d8" strokeWidth="0.35" />
          </pattern>
        </defs>

        <rect width="100" height="115" fill="url(#ground)" />
        <rect width="100" height="115" fill="url(#grid)" opacity="0.7" />

        {/* roads */}
        <path d="M0 96h100" stroke="#d8dcd4" strokeWidth="5" />
        <path d="M50 10v88" stroke="#e4e8e0" strokeWidth="3.4" />
        <path d="M12 48h76" stroke="#e4e8e0" strokeWidth="3" />
        <path d="M26 18v72" stroke="#e8ece4" strokeWidth="2.2" />
        <path d="M74 18v72" stroke="#e8ece4" strokeWidth="2.2" />

        {/* fence */}
        {showFence && (
          <path
            d={fencePath(CAMPUS.fence)}
            fill="rgba(109,59,245,.07)"
            stroke="var(--campus)"
            strokeWidth="0.8"
            strokeDasharray="2.4 1.8"
          />
        )}

        {/* greens */}
        {LANDMARKS.filter((l) => l.kind === 'green').map((l) => (
          <ellipse key={l.id} cx={l.x} cy={l.y} rx="11" ry="7" fill="#dbe8d2" />
        ))}

        {/* blocks */}
        {LANDMARKS.filter((l) => l.kind === 'block').map((l) => (
          <g key={l.id}>
            <rect x={l.x - 7} y={l.y - 4.5} width="14" height="9" rx="1.6" fill="#e2e5e9" stroke="#d3d8de" strokeWidth="0.4" />
            <text x={l.x} y={l.y + 1.2} fontSize="2.6" fill="#8b9099" textAnchor="middle" fontWeight="600">
              {l.name}
            </text>
          </g>
        ))}

        {/* hostels */}
        {HOSTELS.map((h) => (
          <g key={h.id}>
            <rect x={h.x - 6.5} y={h.y - 4} width="13" height="8" rx="1.4" fill="#fff" stroke="#dfe3e8" strokeWidth="0.5" />
            <text x={h.x} y={h.y + 1.3} fontSize="2.8" fill="#5d6470" textAnchor="middle" fontWeight="700">
              {h.name}
            </text>
          </g>
        ))}

        {/* pickup clusters */}
        {showClusters &&
          PICKUP_CLUSTERS.map((c) => (
            <g key={c.id} opacity="0.9">
              <rect x={c.x - 9} y={c.y - 3.4} width="18" height="6.8" rx="2" fill={c.darkStore ? '#ffe9d6' : '#fff2e2'} stroke="var(--brand)" strokeWidth="0.4" />
              <text x={c.x} y={c.y + 1.1} fontSize="2.4" fill="#b8600c" textAnchor="middle" fontWeight="700">
                {c.darkStore ? 'Dark store' : c.name.split(' ')[0]}
              </text>
            </g>
          ))}

        {/* rider route */}
        {rider && active && (
          <path
            d={`M${from.x} ${from.y} L${active.x} ${active.y}`}
            stroke="var(--brand)"
            strokeWidth="0.9"
            strokeDasharray="2 1.6"
            fill="none"
            opacity="0.75"
          />
        )}

        {/* drop points */}
        {DROP_POINTS.map((d) => {
          const on = d.id === activeDropId;
          return (
            <g key={d.id} opacity={dim && !on ? 0.4 : 1}>
              <circle cx={d.x} cy={d.y} r={on ? 3.4 : 2.4} fill={on ? 'var(--brand)' : '#fff'} stroke="var(--brand)" strokeWidth="0.9" />
              {on && <circle cx={d.x} cy={d.y} r="1.3" fill="#fff" />}
              <text
                x={d.x}
                y={d.y - (on ? 5 : 4)}
                fontSize="2.8"
                fill={on ? '#b8600c' : '#8a7e72'}
                textAnchor="middle"
                fontWeight="700"
              >
                {d.short}
              </text>
            </g>
          );
        })}

        {/* rider */}
        {rider && (
          <g>
            <circle cx={rider[0]} cy={rider[1]} r="3.6" fill="var(--brand)" opacity="0.18" />
            <circle cx={rider[0]} cy={rider[1]} r="2.2" fill="var(--brand)" stroke="#fff" strokeWidth="0.8" />
          </g>
        )}

        {/* you */}
        {you && (
          <g className="pulse-dot">
            <circle cx={you[0]} cy={you[1]} r="5.5" fill="var(--blue)" opacity="0.14" />
            <circle cx={you[0]} cy={you[1]} r="2.3" fill="var(--blue)" stroke="#fff" strokeWidth="0.9" />
          </g>
        )}
      </svg>
    </div>
  );
}
