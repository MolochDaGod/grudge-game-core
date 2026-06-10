/** @grudge/game-core — Hotbar */
import React from 'react';
import type { HotbarSlot, ControlMode } from '../types/index.js';

// ── Per-mode hotbar presets ──────────────────────────────────────────────────

export const COMBAT_HOTBAR: HotbarSlot[] = [
  { slot: 1, key: '1', label: 'Skill 1', color: '#ff6b57' },
  { slot: 2, key: '2', label: 'Skill 2', color: '#6aa9ff' },
  { slot: 3, key: '3', label: 'Skill 3', color: '#6bdc8b' },
  { slot: 4, key: '4', label: 'Skill 4', color: '#c792ff' },
  { slot: 5, key: '5', label: '',         color: '#333' },
  { slot: 6, key: '6', label: 'Food',     color: '#f6c945' },
  { slot: 7, key: '7', label: 'Potion',   color: '#ff4466' },
  { slot: 8, key: '8', label: 'Relic',    color: '#9966ff' },
];

export const HARVEST_HOTBAR: HotbarSlot[] = [
  { slot: 1, key: '1', label: 'Pickaxe',  color: '#a3a3a3' },
  { slot: 2, key: '2', label: 'Axe',      color: '#78716c' },
  { slot: 3, key: '3', label: 'Sickle',   color: '#84cc16' },
  { slot: 4, key: '4', label: 'Rod',      color: '#38bdf8' },
  { slot: 5, key: '5', label: '',          color: '#333' },
  { slot: 6, key: '6', label: 'Seed',     color: '#a3e635' },
  { slot: 7, key: '7', label: 'Bait',     color: '#fb923c' },
  { slot: 8, key: '8', label: 'Crate',    color: '#d4a574' },
];

export const BUILD_HOTBAR: HotbarSlot[] = [
  { slot: 1, key: '1', label: 'Wall',     color: '#3b82f6' },
  { slot: 2, key: '2', label: 'Floor',    color: '#6366f1' },
  { slot: 3, key: '3', label: 'Ramp',     color: '#8b5cf6' },
  { slot: 4, key: '4', label: 'Door',     color: '#a78bfa' },
  { slot: 5, key: '5', label: '',          color: '#333' },
  { slot: 6, key: '6', label: 'Rotate',   color: '#14b8a6' },
  { slot: 7, key: '7', label: 'Delete',   color: '#ef4444' },
  { slot: 8, key: '8', label: 'Confirm',  color: '#22c55e' },
];

/** Default hotbar presets per control mode */
export const MODE_HOTBAR_PRESETS: Record<ControlMode, HotbarSlot[]> = {
  combat:  COMBAT_HOTBAR,
  harvest: HARVEST_HOTBAR,
  build:   BUILD_HOTBAR,
};

/** Legacy alias */
export const DEFAULT_HOTBAR = COMBAT_HOTBAR;

// ── Component ───────────────────────────────────────────────────────────────

export interface HotbarProps {
  slots?: HotbarSlot[];
  mode?: ControlMode;
  activeSlot?: number;
  onSlot?: (slot: number) => void;
}

export function Hotbar({ slots, mode = 'combat', activeSlot, onSlot }: HotbarProps) {
  const resolvedSlots = slots ?? MODE_HOTBAR_PRESETS[mode];

  return (
    <div style={{ display: 'flex', gap: 6, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', borderRadius: 16, border: '1px solid rgba(255,255,255,0.1)', padding: 8 }}>
      {resolvedSlots.map(s => {
        const isActive = activeSlot === s.slot;
        return (
          <div key={s.slot} onClick={() => onSlot?.(s.slot)}
            style={{
              position: 'relative', width: 48, height: 48, borderRadius: 12,
              border: isActive ? `2px solid ${s.color}` : '1px solid rgba(255,255,255,0.1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
              background: isActive ? `${s.color}30` : `linear-gradient(180deg, ${s.color}22, ${s.color}08)`,
              transition: 'all 0.15s ease',
            }}>
            <span style={{ color: isActive ? '#fff' : 'rgba(255,255,255,0.7)', fontSize: 10, fontWeight: isActive ? 700 : 500 }}>{s.label || '—'}</span>
            <span style={{ position: 'absolute', top: 2, left: 6, fontSize: 9, color: 'rgba(255,255,255,0.3)', fontWeight: 'bold' }}>{s.key}</span>
            {s.cooldown != null && s.cooldown > 0 && (
              <div style={{ position: 'absolute', inset: 0, borderRadius: 12, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ color: '#fff', fontSize: 12, fontWeight: 'bold' }}>{s.cooldown.toFixed(1)}</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
