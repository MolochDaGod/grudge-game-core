/** @grudge/game-core — GameHUD — mode-aware overlay with 3-state hotbar */
import React, { useState, useRef, useEffect } from 'react';
import type { GameHUDProps, ControlMode } from '../types/index.js';
import { MODE_CYCLE } from '../types/index.js';
import { HealthBar } from './HealthBar.js';
import { Hotbar, MODE_HOTBAR_PRESETS } from './Hotbar.js';
import { ModeIndicator } from './ModeIndicator.js';

interface ChatMsg { id: number; sender: string; text: string; }

export function GameHUD(props: GameHUDProps) {
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const msgId = useRef(0);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const send = () => {
    if (!chatInput.trim()) return;
    props.onSendChat?.(chatInput.trim());
    setMessages(m => [...m, { id: ++msgId.current, sender: props.characterName, text: chatInput.trim() }]);
    setChatInput('');
  };

  const cycleMode = () => {
    const idx = MODE_CYCLE.indexOf(props.controlMode);
    const next = MODE_CYCLE[(idx + 1) % MODE_CYCLE.length];
    props.onModeChange?.(next);
  };

  // Resolve hotbar slots: per-mode overrides > per-mode presets
  const hotbarSlots = props.hotbarOverrides?.[props.controlMode] ?? MODE_HOTBAR_PRESETS[props.controlMode];

  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 50, fontFamily: "'Inter', sans-serif" }}>
      {/* Top-left: Player frame */}
      <div style={{ position: 'absolute', top: 16, left: 16, pointerEvents: 'auto' }}>
        <div style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.1)', padding: 12, width: 256 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, #f59e0b, #b45309)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 'bold', color: '#000' }}>{props.level}</div>
            <div>
              <div style={{ color: '#fff', fontSize: 14, fontWeight: 'bold' }}>{props.characterName}</div>
              <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 10, textTransform: 'uppercase', letterSpacing: 1 }}>{props.heroClass}</div>
            </div>
          </div>
          <div style={{ marginBottom: 6 }}><HealthBar current={props.hp} max={props.maxHp} color="#dc2626" height={16} /></div>
          <HealthBar current={props.mana} max={props.maxMana} color="#2563eb" height={12} />
        </div>
        {/* Mode indicator below player frame */}
        <div style={{ marginTop: 8 }}>
          <ModeIndicator mode={props.controlMode} onCycle={cycleMode} />
        </div>
      </div>

      {/* Top-right: Sector + connection */}
      <div style={{ position: 'absolute', top: 16, right: 16, pointerEvents: 'auto' }}>
        <div style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.1)', padding: 12, textAlign: 'right', minWidth: 180 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8, marginBottom: 4 }}>
            <span style={{ color: '#fff', fontSize: 14, fontWeight: 'bold' }}>{props.sectorId || 'None'}</span>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: props.connected ? '#22c55e' : props.connecting ? '#eab308' : '#ef4444' }} />
          </div>
          {props.sectorBiome && <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 10, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8 }}>{props.sectorBiome}</div>}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, fontSize: 11 }}>
            <span style={{ color: '#4ade80' }}>👥 {props.playerCount}</span>
            <span style={{ color: '#f87171' }}>⚔ {props.enemyCount}</span>
          </div>
          {props.error && <div style={{ color: '#f87171', fontSize: 10, marginTop: 4, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{props.error}</div>}
        </div>
      </div>

      {/* Bottom-center: Mode-aware hotbar */}
      <div style={{ position: 'absolute', bottom: 24, left: '50%', transform: 'translateX(-50%)', pointerEvents: 'auto' }}>
        <Hotbar slots={hotbarSlots} mode={props.controlMode} onSlot={props.onHotbarSlot} />
      </div>

      {/* Build mode: snap-grid crosshair hint */}
      {props.controlMode === 'build' && (
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', pointerEvents: 'none' }}>
          <div style={{ width: 32, height: 32, border: '2px solid rgba(59,130,246,0.5)', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: 2, height: 12, background: 'rgba(59,130,246,0.6)', position: 'absolute' }} />
            <div style={{ width: 12, height: 2, background: 'rgba(59,130,246,0.6)', position: 'absolute' }} />
          </div>
        </div>
      )}

      {/* Bottom-left: Chat */}
      <div style={{ position: 'absolute', bottom: 24, left: 16, pointerEvents: 'auto' }}>
        {chatOpen ? (
          <div style={{ width: 320, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.1)', overflow: 'hidden' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 12px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
              <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12 }}>Chat</span>
              <button onClick={() => setChatOpen(false)} style={{ color: 'rgba(255,255,255,0.3)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 14 }}>×</button>
            </div>
            <div style={{ height: 128, overflowY: 'auto', padding: '6px 12px', fontSize: 12 }}>
              {messages.map(m => <div key={m.id}><span style={{ color: '#f59e0b', fontWeight: 'bold' }}>{m.sender}: </span><span style={{ color: 'rgba(255,255,255,0.8)' }}>{m.text}</span></div>)}
              <div ref={chatEndRef} />
            </div>
            <div style={{ display: 'flex', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
              <input value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()}
                placeholder="Type a message..." style={{ flex: 1, background: 'transparent', color: '#fff', fontSize: 12, padding: '8px 12px', border: 'none', outline: 'none' }} />
              <button onClick={send} style={{ padding: '0 12px', color: '#f59e0b', background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 'bold' }}>Send</button>
            </div>
          </div>
        ) : (
          <button onClick={() => setChatOpen(true)} style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.1)', padding: 10, color: 'rgba(255,255,255,0.4)', cursor: 'pointer', fontSize: 18 }}>💬</button>
        )}
      </div>
    </div>
  );
}
