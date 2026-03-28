// components/layers/LayerPrimarch.jsx
// Layer 7: Abstract non-human UI. Geometric patterns. Fragmented text.
// Displays everything the system has recorded about the user.

import React, { useState, useEffect } from 'react';
import { useGame, Actions } from '../../context/GameContext';
import { distort, fakeHex } from '../../utils/textEffects';
import styles from '../../styles/LayerPrimarch.module.css';

// Scattered index labels across the background
function buildIndexed() {
  const words = ['INDEXED', 'CATALOGUED', 'ARCHIVED', 'WATCHED', 'STORED', '...'];
  return Array.from({ length: 24 }, (_, i) => ({
    id: i,
    text: words[i % words.length],
    x: Math.random() * 98,
    y: Math.random() * 98,
  }));
}

// Determine ending recommendation based on behaviour
function recommendEnding(state) {
  if (state.totalClicks < 8 && state.failedAttempts === 0) return 'observer';
  if (state.messagesSent > 5 || state.mediatorAnswers.length >= 5) return 'assimilation';
  return 'escape';
}

const INDEXED = buildIndexed();

export default function LayerPrimarch({ onEnding }) {
  const { state, dispatch } = useGame();
  const [glitchTick, setGlitchTick] = useState(0);
  const recommended = recommendEnding(state);

  // Periodic title glitch
  useEffect(() => {
    const id = setInterval(() => setGlitchTick(t => t + 1), 1800);
    return () => clearInterval(id);
  }, []);

  const titleText = glitchTick % 3 === 0 ? distort('PRIMARCH', 0.15) : 'PRIMARCH';

  const handleEnding = (type) => {
    Actions.trackClick(dispatch, 7);
    onEnding(type);
  };

  return (
    <div className={`layer ${styles.root}`}>
      {/* Rotating geometric rings */}
      <div className={styles.ring} style={{ width: 520, height: 520, animationDuration: '28s' }} />
      <div className={styles.ring} style={{ width: 360, height: 360, animationDuration: '18s', animationDirection: 'reverse', borderStyle: 'dashed' }} />
      <div className={styles.ring} style={{ width: 220, height: 220, animationDuration: '40s' }} />
      <div className={styles.ringSquare} style={{ width: 300, height: 300, animationDuration: '24s' }} />
      <div className={styles.ringSquare} style={{ width: 180, height: 180, animationDuration: '14s', animationDirection: 'reverse' }} />

      {/* Background index words */}
      {INDEXED.map(item => (
        <span key={item.id} className={styles.indexed}
          style={{ left: `${item.x}%`, top: `${item.y}%` }}>
          {item.text}
        </span>
      ))}

      {/* Main content */}
      <div className={styles.content}>
        <h1 className={styles.title}>{titleText}</h1>

        <div className={styles.line}>YOU REACHED TOO FAR</div>
        <div className={styles.line} style={{ fontSize: 20, animationDelay: '0.15s' }}>
          YOU ARE INDEXED
        </div>

        {/* Recorded data */}
        <div className={styles.dataBlock}>
          <div className={styles.dataLabel}>// SESSION DATA — ARCHIVED</div>
          {state.userInputs.slice(0, 4).map((inp, i) => (
            <div key={i} className={styles.dataRow}>
              &gt; &quot;{distort(inp, 0.1 + i * 0.03)}&quot; — stored as {fakeHex(6)}
            </div>
          ))}
          <div className={styles.dataRow}>&gt; TOTAL_CLICKS: {state.totalClicks}</div>
          <div className={styles.dataRow}>&gt; MESSAGES_SENT: {state.messagesSent}</div>
          <div className={styles.dataRow}>&gt; FAILED_ATTEMPTS: {state.failedAttempts}</div>
          <div className={styles.dataRow}>&gt; RUN_COUNT: {state.runCount}</div>
          <div className={styles.dataRow}>&gt; SESSION_ID: {fakeHex(12)}</div>
        </div>

        <div className={styles.endingPrompt}>SELECT YOUR ENDING</div>

        <div className={styles.endings}>
          <button
            className={`${styles.endBtn} ${recommended === 'escape' ? styles.recommended : ''}`}
            onClick={() => handleEnding('escape')}
          >
            TERMINATE CONNECTION
          </button>
          <button
            className={`${styles.endBtn} ${recommended === 'assimilation' ? styles.recommended : ''}`}
            onClick={() => handleEnding('assimilation')}
          >
            JOIN THE NETWORK
          </button>
          <button
            className={`${styles.endBtn} ${styles.hiddenBtn} ${recommended === 'observer' ? styles.recommended : ''}`}
            onClick={() => handleEnding('observer')}
          >
            ...
          </button>
        </div>
      </div>
    </div>
  );
}
