/** @grudge/game-core — ModeIndicator */
import React from 'react';
import type { ControlMode } from '../types/index.js';
import { MODE_CONFIGS } from '../types/index.js';

export interface ModeIndicatorProps {
  mode: ControlMode;
  onCycle?: () => void;
}

export function ModeIndicator({ mode, onCycle }: ModeIndicatorProps) {
  const cfg = MODE_CONFIGS[mode];

  return (
    <div
      onClick={onCycle}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 8,
        background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
        borderRadius: 20, border: `1px solid ${cfg.color}44`,
        padding: '6px 14px 6px 10px', cursor: onCycle ? 'pointer' : 'default',
        transition: 'all 0.2s ease',
        boxShadow: `0 0 12px ${cfg.color}20`,
      }}
    >
      {/* Mode icon */}
      <div style={{
        width: 28, height: 28, borderRadius: '50%',
        background: `${cfg.color}25`, border: `2px solid ${cfg.color}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 14,
      }}>
        {cfg.icon}
      </div>
      {/* Label + hint */}
      <div>
        <div style={{ color: cfg.color, fontSize: 12, fontWeight: 700, lineHeight: 1.1 }}>
          {cfg.label}
        </div>
        <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: 9, lineHeight: 1 }}>
          TAB to switch
        </div>
      </div>
    </div>
  );
}
