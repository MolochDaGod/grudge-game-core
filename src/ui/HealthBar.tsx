/** @grudge/game-core — HealthBar */
import React from 'react';

export interface HealthBarProps { current: number; max: number; color: string; height?: number; label?: string; }

export function HealthBar({ current, max, color, height = 16, label }: HealthBarProps) {
  const pct = max > 0 ? (current / max) * 100 : 0;
  return (
    <div style={{ position: 'relative', height, background: `${color}22`, borderRadius: 9999, overflow: 'hidden', border: `1px solid ${color}44` }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 9999, width: `${pct}%`, background: `linear-gradient(90deg, ${color}cc, ${color})`, transition: 'width 0.3s' }} />
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ fontSize: height * 0.6, fontWeight: 'bold', color: '#fff', textShadow: '0 1px 2px rgba(0,0,0,0.5)' }}>
          {label ?? `${current} / ${max}`}
        </span>
      </div>
    </div>
  );
}
