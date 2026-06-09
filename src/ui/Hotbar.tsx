/** @grudge/game-core — Hotbar */
import React from 'react';
import type { HotbarSlot } from '../types/index.js';

export const DEFAULT_HOTBAR: HotbarSlot[] = [
  { slot: 1, key: '1', label: 'Skill 1', color: '#ff6b57' },
  { slot: 2, key: '2', label: 'Skill 2', color: '#6aa9ff' },
  { slot: 3, key: '3', label: 'Skill 3', color: '#6bdc8b' },
  { slot: 4, key: '4', label: 'Skill 4', color: '#c792ff' },
  { slot: 5, key: '5', label: '',         color: '#333' },
  { slot: 6, key: '6', label: 'Food',     color: '#f6c945' },
  { slot: 7, key: '7', label: 'Potion',   color: '#ff4466' },
  { slot: 8, key: '8', label: 'Relic',    color: '#9966ff' },
];

export interface HotbarProps { slots?: HotbarSlot[]; onSlot?: (slot: number) => void; }

export function Hotbar({ slots = DEFAULT_HOTBAR, onSlot }: HotbarProps) {
  return (
    <div style={{ display: 'flex', gap: 6, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', borderRadius: 16, border: '1px solid rgba(255,255,255,0.1)', padding: 8 }}>
      {slots.map(s => (
        <div key={s.slot} onClick={() => onSlot?.(s.slot)}
          style={{ position: 'relative', width: 48, height: 48, borderRadius: 12, border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', background: `linear-gradient(180deg, ${s.color}22, ${s.color}08)` }}>
          <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: 10, fontWeight: 500 }}>{s.label || '—'}</span>
          <span style={{ position: 'absolute', top: 2, left: 6, fontSize: 9, color: 'rgba(255,255,255,0.3)', fontWeight: 'bold' }}>{s.key}</span>
        </div>
      ))}
    </div>
  );
}
