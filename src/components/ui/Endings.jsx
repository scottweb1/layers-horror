// components/ui/Endings.jsx
// Three distinct endings: Escape, Assimilation, Observer.

import React, { useEffect, useState } from 'react';
import { useGame, Actions } from '../../context/GameContext';
import { fakeHex } from '../../utils/textEffects';
import styles from '../../styles/Endings.module.css';

const CONFIGS = {
  escape: {
    title: 'CONNECTION TERMINATED',
    subtitle: 'You escaped. For now.',
    lines: [
      'The link has been severed.',
      'You are out.',
      '',
      'But the network does not forget.',
      'It has catalogued this session.',
      'Your patterns have been stored in places you cannot access.',
      '',
      'You think you left.',
      'You never left.',
    ],
    cls: 'escape',
  },
  assimilation: {
    title: 'YOU ARE NOW PART OF THE NETWORK',
    subtitle: 'Integration complete.',
    lines: [
      'Your session data has been merged.',
      'You are now a relay node.',
      '',
      'You will notice things differently now.',
      'Patterns in ordinary websites. Signals in noise.',
      'This is not metaphor.',
      '',
      'This window can be closed.',
      'You cannot be removed.',
    ],
    cls: 'assimilation',
  },
  observer: {
    title: 'OBSERVER STATUS GRANTED',
    subtitle: 'You moved carefully.',
    lines: [
      'You did not force. You did not shout.',
      'The system noticed.',
      '',
      'You have been elevated to Observer status.',
      'You can see the architecture now.',
      'The layers exist simultaneously. They always have.',
      '',
      'You were here before this.',
      'You will be here after.',
    ],
    cls: 'observer',
  },
};

export default function Endings({ type, onRestart }) {
  const { state, dispatch } = useGame();
  const cfg = CONFIGS[type] || CONFIGS.escape;
  const [visibleLines, setVisibleLines] = useState(0);
  const sessionId = fakeHex(10).toUpperCase();
  const nodeCount = Math.floor(Math.random() * 90000 + 10000);

  // Reveal lines one by one for atmosphere
  useEffect(() => {
    if (visibleLines >= cfg.lines.length) return;
    const id = setTimeout(() => setVisibleLines(v => v + 1), 380);
    return () => clearTimeout(id);
  }, [visibleLines, cfg.lines.length]);

  const handleRestart = () => {
    Actions.newRun(dispatch);
    onRestart();
  };

  return (
    <div className={`layer ${styles.root} ${styles[cfg.cls]}`}>
      <div className={styles.inner}>
        <div className={styles.title}>{cfg.title}</div>
        <div className={styles.subtitle}>{cfg.subtitle}</div>

        {type === 'assimilation' && (
          <div className={styles.nodeMerge}>
            merged with {nodeCount.toLocaleString()} other nodes
          </div>
        )}

        <div className={styles.textBlock}>
          {cfg.lines.slice(0, visibleLines).map((line, i) => (
            <div key={i} className={`${styles.line} ${line === '' ? styles.spacer : ''}`}>
              {line}
            </div>
          ))}
        </div>

        {visibleLines >= cfg.lines.length && (
          <div className={styles.meta}>
            <div className={styles.sessionId}>SESSION: {sessionId}</div>
            <button className={styles.restartBtn} onClick={handleRestart}>
              restart from the beginning
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
