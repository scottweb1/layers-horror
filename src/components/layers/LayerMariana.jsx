// components/layers/LayerMariana.jsx
// Layer 4: Floating, drifting UI with elements that move and morph.

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useGame, Actions } from '../../context/GameContext';
import GlitchEffect from '../effects/GlitchEffect';
import { distort, fakeHex } from '../../utils/textEffects';
import styles from '../../styles/LayerMariana.module.css';

function randomPos() {
  return {
    x: 5 + Math.random() * 75,
    y: 8 + Math.random() * 75,
  };
}

const INITIAL_ELEMENTS = [
  { id: 'e1', text: 'YOU ARE BEING TRACKED',     size: 18, clickable: false },
  { id: 'e2', text: 'depth: 4 / signal: lost',   size: 12, clickable: false },
  { id: 'e3', text: 'LINK_404_REDIRECT',          size: 14, clickable: false },
  { id: 'e4', text: 'where are you going',        size: 15, clickable: false },
  { id: 'e5', text: '▓▓▓▓▓▓▓▓▓',                size: 16, clickable: false },
  { id: 'e6', text: 'MARIANA TRENCH: LAYER 4',   size: 13, clickable: false },
  { id: 'e7', text: '',                            size: 12, clickable: false, dynamic: true },
  { id: 'e8', text: 'CLICK TO DESCEND',           size: 20, clickable: true  },
];

// Scatter of background symbols
const BG_SYMBOLS = Array.from({ length: 40 }, (_, i) => ({
  id: i,
  text: ['0x' + fakeHex(4), '>>>', '...', '/dev/null', 'ERR', '???', '//'][i % 7],
  x: Math.random() * 100,
  y: Math.random() * 100,
  op: 0.04 + Math.random() * 0.14,
}));

export default function LayerMariana({ onDescend }) {
  const { state, dispatch } = useGame();

  const [positions, setPositions] = useState(() =>
    Object.fromEntries(INITIAL_ELEMENTS.map(el => [el.id, randomPos()]))
  );
  const driftRef = useRef(null);

  // Drift elements periodically
  const drift = useCallback(() => {
    setPositions(prev => {
      const next = { ...prev };
      Object.keys(next).forEach(id => {
        if (id === 'e8') return; // keep descend button more reachable
        const nx = Math.max(2, Math.min(85, prev[id].x + (Math.random() - 0.5) * 12));
        const ny = Math.max(5, Math.min(88, prev[id].y + (Math.random() - 0.5) * 8));
        next[id] = { x: nx, y: ny };
      });
      return next;
    });
  }, []);

  useEffect(() => {
    driftRef.current = setInterval(drift, 3000);
    return () => clearInterval(driftRef.current);
  }, [drift]);

  // More aggressive drift when idle
  useEffect(() => {
    if (state.idleSeconds > 8 && state.currentLayer === 4) drift();
  }, [state.idleSeconds, state.currentLayer, drift]);

  const handleClick = (el) => {
    Actions.trackClick(dispatch, 4);
    if (el.clickable) onDescend();
  };

  // Build dynamic element text
  const getElText = (el) => {
    if (el.dynamic) {
      if (state.userInputs.length > 0) return `"${state.userInputs[0]}"`;
      return 'unidentified visitor';
    }
    return el.text;
  };

  return (
    <div className={`layer ${styles.root}`}>
      {/* Background scatter */}
      {BG_SYMBOLS.map(s => (
        <span
          key={s.id}
          className={styles.bgSymbol}
          style={{ left: `${s.x}%`, top: `${s.y}%`, opacity: s.op }}
        >
          {s.text}
        </span>
      ))}

      {/* Depth indicator */}
      <div className={styles.depthBar}>
        MARIANA'S WEB // DEPTH: {(4200 + state.totalClicks * 17).toLocaleString()}m // SIGNAL: DEGRADED
      </div>

      {/* Drifting elements */}
      {INITIAL_ELEMENTS.map(el => {
        const pos = positions[el.id];
        const text = getElText(el);
        return (
          <div
            key={el.id}
            className={`${styles.floatEl} ${el.clickable ? styles.clickableEl : ''}`}
            style={{
              left: `${pos.x}%`,
              top: `${pos.y}%`,
              fontSize: el.size,
              animationDuration: `${6 + parseInt(el.id[1]) * 1.3}s`,
              animationDelay: `${parseInt(el.id[1]) * 0.4}s`,
            }}
            onClick={() => handleClick(el)}
          >
            <GlitchEffect
              text={text}
              intensity={el.clickable ? 0.08 : 0.18}
              intervalMs={el.clickable ? 4000 : 2500 + Math.random() * 2000}
              durationMs={250}
              className={styles.floatText}
            />
          </div>
        );
      })}

      <div className={styles.footer}>
        the longer you stay, the more it changes
      </div>
    </div>
  );
}
