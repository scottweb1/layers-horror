// components/layers/LayerDeep.jsx
// Layer 2: Database/terminal UI. Hidden login, live logs, file system.

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useGame, Actions } from '../../context/GameContext';
import { fakeHex, fakeUserId } from '../../utils/textEffects';
import styles from '../../styles/LayerDeep.module.css';

const FILES = [
  { name: 'access_log_corrupted.bin',  size: '???',  hint: true  },
  { name: 'network_map_partial.dat',   size: '2.3MB', hint: false },
  { name: 'user_trace_active.tmp',     size: '0B',    hint: false },
  { name: 'hidden_path_7.enc',         size: '1KB',   hint: true  },
  { name: 'README_DONT_READ.txt',      size: '4KB',   hint: false },
];

function buildInitialLogs(state) {
  return [
    { type: 'info', msg: `Connection established — node: ${fakeHex(6)}` },
    { type: 'info', msg: `Visitor #${Math.floor(Math.random() * 9000) + 1000} entered` },
    { type: 'warn', msg: 'Unencrypted access detected' },
    { type: 'info', msg: 'User is still active. Watching.' },
    { type: 'err',  msg: 'Authorization level: INSUFFICIENT' },
    state.runCount > 0
      ? { type: 'warn', msg: `[RUN ${state.runCount}] This visitor has been here before.` }
      : { type: 'info', msg: `Session opened — ${new Date().toLocaleTimeString()}` },
  ];
}

export default function LayerDeep({ onDescend }) {
  const { state, dispatch } = useGame();
  const [logs, setLogs] = useState(() => buildInitialLogs(state));
  const [hoverCount, setHoverCount] = useState(0);
  const [hiddenVisible, setHiddenVisible] = useState(false);
  const [loginMsg, setLoginMsg] = useState('');
  const [loginMsgClass, setLoginMsgClass] = useState('');
  const [userVal, setUserVal] = useState('');
  const [passVal, setPassVal] = useState('');
  const logRef = useRef(null);

  const addLog = useCallback((entry) => {
    setLogs(prev => [...prev, entry]);
  }, []);

  // Auto-scroll log
  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [logs]);

  // Periodic live log entries
  useEffect(() => {
    const liveMsgs = [
      { type: 'info', msg: 'User still active. Recording.' },
      { type: 'info', msg: `Packet trace enabled — session: ${fakeHex(4)}` },
      { type: 'warn', msg: 'Unusual access pattern noted.' },
      { type: 'info', msg: `${fakeUserId()} also watching.` },
      { type: 'info', msg: 'You have been here for a while.' },
    ];
    let i = 0;
    const id = setInterval(() => {
      addLog(liveMsgs[i % liveMsgs.length]);
      i++;
    }, 5000);
    return () => clearInterval(id);
  }, [addLog]);

  // File click
  const handleFile = (f) => {
    Actions.trackClick(dispatch, 2);
    addLog({ type: 'warn', msg: `File accessed: ${f.name}` });
    if (f.hint) {
      Actions.triggerEvent(dispatch, 'deep-file-hint');
      setTimeout(() => addLog({ type: 'err', msg: 'You should not have opened that file.' }), 800);
    }
    if (state.totalClicks + 1 >= 10) setTimeout(onDescend, 600);
  };

  // Login attempt
  const handleLogin = () => {
    Actions.failedAttempt(dispatch);
    Actions.trackClick(dispatch, 2);
    const n = state.failedAttempts + 1;
    const msgs = [
      ['ERROR: Access denied. Invalid credentials.', 'warn'],
      ['ERROR: No. Stop.', 'warn'],
      ['STOP FORCING ACCESS', 'err'],
      ['We know who you are.', 'err'],
      [`Trace initiated — ${fakeHex(8)}`, 'err'],
    ];
    const [msg, cls] = msgs[Math.min(n - 1, msgs.length - 1)];
    setLoginMsg(msg);
    setLoginMsgClass(cls);
    addLog({ type: 'err', msg: `FORCED_ACCESS_ATTEMPT #${n} — ${fakeHex(4)}` });
    if (n >= 5) setTimeout(onDescend, 1200);
  };

  // Hidden path reveal on hover
  const handleHiddenHover = () => {
    const next = hoverCount + 1;
    setHoverCount(next);
    if (next >= 3) setHiddenVisible(true);
  };

  return (
    <div className={`layer ${styles.root}`}>
      <div className={styles.header}>
        DEEP_WEB_INTERFACE v2.1.7 // RESTRICTED // UNAUTHORIZED ACCESS LOGGED
      </div>

      <div className={styles.terminal}>
        {/* Title bar */}
        <div className={styles.titleBar}>
          <div className={styles.dots}>
            <span style={{ background: '#ff5555' }} />
            <span style={{ background: '#ffbb00' }} />
            <span style={{ background: '#55cc55' }} />
          </div>
          <span className={styles.termTitle}>system_access_panel.sh</span>
          <span className={styles.recording}>⬤ RECORDING</span>
        </div>

        <div className={styles.body}>
          {/* Live log */}
          <div className={styles.logBox} ref={logRef}>
            {logs.map((l, i) => (
              <div key={i} className={`${styles.logEntry} ${styles[l.type]}`}>
                [{l.type.toUpperCase()}] {l.msg}
              </div>
            ))}
          </div>

          {/* File list */}
          <div className={styles.fileSection}>
            <div className={styles.sectionLabel}>// AVAILABLE FILES</div>
            {FILES.map((f, i) => (
              <div key={i} className={styles.file} onClick={() => handleFile(f)}>
                <span className={styles.fileArrow}>›</span>
                <span className={styles.fileName}>{f.name}</span>
                <span className={styles.fileSize}>[{f.size}]</span>
              </div>
            ))}
          </div>

          {/* Login form */}
          <div className={styles.formSection}>
            <div className={styles.sectionLabel}>AUTHENTICATION REQUIRED</div>
            <input
              className={styles.input}
              type="text"
              placeholder="user_id"
              value={userVal}
              onChange={e => setUserVal(e.target.value)}
              autoComplete="off"
              spellCheck={false}
            />
            <input
              className={styles.input}
              type="password"
              placeholder="access_key"
              value={passVal}
              onChange={e => setPassVal(e.target.value)}
              autoComplete="off"
            />
            <button className={styles.btn} onClick={handleLogin}>
              REQUEST ACCESS
            </button>
            {loginMsg && (
              <div className={`${styles.loginMsg} ${styles[loginMsgClass]}`}>
                {loginMsg}
              </div>
            )}
          </div>

          {/* Hidden path */}
          <div
            className={styles.hiddenPath}
            onMouseEnter={handleHiddenHover}
            style={{ color: hiddenVisible ? '#4488aa' : '#0a1520' }}
          >
            {hiddenVisible ? (
              <span>
                // <span
                  className={styles.hiddenLink}
                  onClick={onDescend}
                >
                  proceed without authorization
                </span>
              </span>
            ) : (
              <span>// no further paths available</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
