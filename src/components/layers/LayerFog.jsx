// components/layers/LayerFog.jsx
// Layer 6: Heavy fog overlay, lagging cursor, randomly appearing/disappearing elements.

import React, { useState, useEffect, useCallback } from 'react';
import { useGame, Actions } from '../../context/GameContext';
import FogOverlay from '../effects/FogOverlay';
import CursorEffect from '../effects/CursorEffect';
import { distort } from '../../utils/textEffects';
import styles from '../../styles/LayerFog.module.css';

const buildElements = (state) => [
  { id: 'f1', text: 'you cannot see clearly',                 x: 18, y: 18, clickable: false },
  { id: 'f2', text: 'the fog is part of it',                  x: 62, y: 32, clickable: false },
  { id: 'f3', text: 'something is behind you',                x: 8,  y: 52, clickable: false },
  { id: 'f4', text: 'CLICK TO CONTINUE',                      x: 38, y: 48, clickable: true  },
  { id: 'f5', text: state.mediatorAnswers[0] || '???',         x: 68, y: 62, clickable: false },
  { id: 'f6', text: 'you are almost at the bottom',           x: 22, y: 73, clickable: false },
  { id: 'f7', text: distort('LAYER 7 AWAITS', 0.1),           x: 50, y: 84, clickable: false },
  { id: 'f8', text: '// one final depth',                     x: 80, y: 20, clickable: false },
];

const SHAPES = [
  { type: 'triangle', x: 28, y: 22, size: 50, delay: 0   },
  { type: 'circle',   x: 72, y: 58, size: 70, delay: 3   },
  { type: 'triangle', x: 14, y: 70, size: 35, delay: 6   },
  { type: 'rect',     x: 55, y: 30, size: 40, delay: 9   },
];

function Shape({ s }) {
  const style = {
    position: 'absolute',
    left: `${s.x}%`,
    top: `${s.y}%`,
    opacity: 0,
    animation: `appear-vanish 9s ${s.delay}s ease-in-out infinite`,
    pointerEvents: 'none',
  };
  if (s.type === 'triangle') return (
    <svg style={style} width={s.size} height={s.size} viewBox="0 0 100 100">
      <polygon points="50,8 92,92 8,92" fill="none" stroke="#1a1a22" strokeWidth="0.8" />
    </svg>
  );
  if (s.type === 'circle') return (
    <svg style={style} width={s.size} height={s.size} viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="44" fill="none" stroke="#1a1a22" strokeWidth="0.8" />
    </svg>
  );
  return (
    <svg style={style} width={s.size} height={s.size} viewBox="0 0 100 100">
      <rect x="8" y="8" width="84" height="84" fill="none" stroke="#1a1a22" strokeWidth="0.8" />
    </svg>
  );
}

export default function LayerFog({ onDescend }) {
  const { state, dispatch } = useGame();
  const elements = buildElements(state);
  const [visibility, setVisibility] = useState(
    () => Object.fromEntries(elements.map(el => [el.id, el.clickable ? 0.65 : Math.random() * 0.5 + 0.1]))
  );

  // Random flicker of elements
  const flicker = useCallback(() => {
    setVisibility(prev => {
      const next = { ...prev };
      elements.forEach(el => {
        if (!el.clickable) {
          next[el.id] = Math.random() < 0.45 ? 0.7 : 0.05 + Math.random() * 0.2;
        }
      });
      return next;
    });
  }, [elements.length]);

  useEffect(() => {
    const id = setInterval(flicker, 1800);
    return () => clearInterval(id);
  }, [flicker]);

  // Idle: elements vanish more aggressively
  useEffect(() => {
    if (state.idleSeconds > 10 && state.currentLayer === 6) {
      setVisibility(prev => {
        const next = { ...prev };
        elements.forEach(el => {
          if (!el.clickable) next[el.id] = 0;
        });
        return next;
      });
    }
  }, [state.idleSeconds, state.currentLayer, elements.length]);

  const handleClick = (el) => {
    Actions.trackClick(dispatch, 6);
    if (el.clickable) onDescend();
  };

  return (
    <div className={`layer ${styles.root}`} style={{ cursor: 'none' }}>
      <FogOverlay density={0.9} lagMs={320} />
      <CursorEffect lagMs={300} />

      {/* Hidden shapes */}
      {SHAPES.map(s => <Shape key={s.delay + s.type} s={s} />)}

      {/* Fog elements */}
      {elements.map(el => (
        <div
          key={el.id}
          className={`${styles.fogEl} ${el.clickable ? styles.clickable : ''}`}
          style={{
            left: `${el.x}%`,
            top: `${el.y}%`,
            opacity: visibility[el.id] ?? 0.3,
          }}
          onClick={() => handleClick(el)}
        >
          {el.text}
        </div>
      ))}

      {/* Ambient label */}
      <div className={styles.label}>THE FOG</div>
    </div>
  );
}
