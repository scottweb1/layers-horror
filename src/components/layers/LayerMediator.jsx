// components/layers/LayerMediator.jsx
// Layer 5: Minimalist input-based layer. Asks questions, stores answers, echoes them back.

import React, { useState, useEffect, useRef } from 'react';
import { useGame, Actions } from '../../context/GameContext';
import { distort } from '../../utils/textEffects';
import styles from '../../styles/LayerMediator.module.css';

const QUESTIONS = [
  'Why are you here?',
  'Do you feel observed?',
  'What are you looking for?',
  'Do you believe this is real?',
  'Are you alone?',
];

export default function LayerMediator({ onDescend }) {
  const { state, dispatch } = useGame();
  const [inputVal, setInputVal] = useState('');
  const [phase, setPhase] = useState('asking'); // 'asking' | 'echo' | 'done'
  const [glitching, setGlitching] = useState(false);
  const inputRef = useRef(null);

  const qIdx = state.mediatorAnswers.length % QUESTIONS.length;
  const question = QUESTIONS[qIdx];
  const answers = state.mediatorAnswers;

  // Focus input on mount and question change
  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 300);
  }, [qIdx]);

  // Periodic glitch on the question text
  useEffect(() => {
    const id = setInterval(() => {
      setGlitching(true);
      setTimeout(() => setGlitching(false), 400);
    }, 6000);
    return () => clearInterval(id);
  }, [qIdx]);

  const submit = () => {
    const text = inputVal.trim();
    if (!text) return;
    setInputVal('');
    Actions.mediatorAnswer(dispatch, text);

    // After 3 answers, show echo then descend
    if (answers.length + 1 >= 3) {
      setPhase('echo');
      setTimeout(() => {
        setPhase('done');
        setTimeout(onDescend, 1800);
      }, 3200);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter') submit();
  };

  // Distorted echoes of previous answers
  const renderEchoes = () =>
    answers.map((a, i) => (
      <span key={i} className={styles.echo} style={{ opacity: 0.12 + i * 0.06 }}>
        {distort(a, 0.06 + i * 0.04)}
      </span>
    ));

  if (phase === 'done') {
    return (
      <div className={`layer ${styles.root}`}>
        <div className={styles.inner}>
          <div className={styles.doneMsg}>
            <span>data received.</span>
            <span style={{ opacity: 0.4 }}>descending.</span>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'echo') {
    return (
      <div className={`layer ${styles.root}`}>
        <div className={styles.inner}>
          <div className={styles.echoBlock}>
            <div className={styles.echoLabel}>// PREVIOUS RESPONSES — STORED</div>
            {answers.map((a, i) => (
              <div key={i} className={styles.echoEntry}>
                <span className={styles.echoQ}>{QUESTIONS[i % QUESTIONS.length]}</span>
                <span className={styles.echoA}>{distort(a, 0.08 + i * 0.04)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`layer ${styles.root}`}>
      <div className={styles.inner}>
        <div className={styles.systemLabel}>
          MEDIATOR SYSTEM // QUERY {qIdx + 1}/{QUESTIONS.length}
        </div>

        <h2 className={`${styles.question} ${glitching ? styles.questionGlitch : ''}`}>
          {glitching ? distort(question, 0.18) : question}
        </h2>

        <input
          ref={inputRef}
          className={styles.input}
          value={inputVal}
          onChange={e => setInputVal(e.target.value)}
          onKeyDown={handleKey}
          placeholder="respond..."
          autoComplete="off"
          spellCheck={false}
          maxLength={100}
        />

        <button className={styles.submitBtn} onClick={submit}>
          SUBMIT
        </button>

        {answers.length > 0 && (
          <div className={styles.echoesArea}>
            <div className={styles.echoLabel}>// PREVIOUS</div>
            <div className={styles.echoList}>{renderEchoes()}</div>
          </div>
        )}
      </div>
    </div>
  );
}
