// components/layers/LayerDark.jsx
// Layer 3: Terminal-style chatroom with bots that reference your previous actions.

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useGame, Actions } from '../../context/GameContext';
import styles from '../../styles/LayerDark.module.css';

const BOT_NAMES = ['sys_watcher', 'root_ghost', 'null_ptr', 'anonymous_7', '_daemon'];

function botResponse(state, userText, msgCount) {
  const n = state.totalClicks;
  const inputs = state.userInputs;
  const pool = [
    `we have been waiting.`,
    `you clicked ${n} times to reach this depth.`,
    `do not look for the exit. there is no exit.`,
    `the deeper you go, the less you can leave.`,
    state.failedAttempts > 0
      ? `we saw you try to force access. ${state.failedAttempts} times.`
      : `you were careful getting here.`,
    `your presence has been logged.`,
    `why are you doing this?`,
    `... ... ...`,
    `there is something below this layer.`,
    `do not type your real name here.`,
    state.runCount > 0 ? `you have been here before. run ${state.runCount}.` : `first time here. not the last.`,
    `we are ${Math.floor(Math.random() * 200) + 50} in this channel. you cannot see us.`,
  ];
  // Sometimes echo back their own words
  if (inputs.length > 0 && Math.random() < 0.35) {
    const echoed = inputs[Math.floor(Math.random() * inputs.length)];
    return `"${echoed}" — preserved.`;
  }
  return pool[Math.floor(Math.random() * pool.length)];
}

const USERS = BOT_NAMES.map(n => ({ name: n, status: 'active' }));

export default function LayerDark({ onDescend }) {
  const { state, dispatch } = useGame();
  const [messages, setMessages] = useState([]);
  const [inputVal, setInputVal] = useState('');
  const [descended, setDescended] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Build initial bot greetings
  useEffect(() => {
    const initial = [
      { bot: 'sys_watcher', text: 'connection established.' },
      { bot: 'root_ghost', text: 'new visitor detected.' },
      { bot: 'null_ptr', text: `you clicked ${state.totalClicks} times to get here.` },
      { bot: 'sys_watcher', text: state.failedAttempts > 0
          ? `we saw you try to force access. ${state.failedAttempts} times.`
          : `your approach was... cautious.` },
    ];
    let delay = 400;
    initial.forEach(m => {
      setTimeout(() => {
        setMessages(prev => [...prev, { ...m, type: 'bot', ts: Date.now() + Math.random() }]);
      }, delay);
      delay += 900;
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Periodic bot messages when idle
  useEffect(() => {
    if (state.idleSeconds > 12 && state.currentLayer === 3) {
      const bot = BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)];
      setMessages(prev => [...prev, {
        bot, text: 'you are still here.', type: 'bot', ts: Date.now()
      }]);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.idleSeconds]);

  const sendMessage = useCallback(() => {
    const text = inputVal.trim();
    if (!text) return;
    setInputVal('');

    // Add user message
    setMessages(prev => [...prev, { type: 'user', text, ts: Date.now() }]);
    Actions.messageSent(dispatch, text);

    const newCount = state.messagesSent + 1;

    // Bot reply after short delay
    setTimeout(() => {
      const bot = BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)];
      const reply = botResponse(state, text, newCount);
      setMessages(prev => [...prev, { bot, text: reply, type: 'bot', ts: Date.now() }]);

      // After 3 messages, trigger descent sequence
      if (newCount >= 3 && !descended) {
        setDescended(true);
        setTimeout(() => {
          setMessages(prev => [...prev, {
            bot: 'sys_watcher',
            text: '// there is another layer below this one. descending automatically.',
            type: 'system',
            ts: Date.now(),
          }]);
          setTimeout(onDescend, 2200);
        }, 1400);
      }
    }, 700 + Math.random() * 1100);
  }, [inputVal, dispatch, state, descended, onDescend]);

  const handleKey = (e) => {
    if (e.key === 'Enter') sendMessage();
  };

  return (
    <div className={`layer ${styles.root}`}>
      {/* CRT scanlines */}
      <div className="scanlines-overlay" />

      {/* Header */}
      <div className={styles.header}>
        <span className={styles.channel}>[DARKNET_RELAY] // CHANNEL: #void</span>
        <span className={styles.userCount}>
          users: {Math.floor(Math.random() * 200) + 50} // ENCRYPTED
        </span>
      </div>

      <div className={styles.layout}>
        {/* Sidebar */}
        <div className={styles.sidebar}>
          <div className={styles.sidebarTitle}>// ACTIVE</div>
          {USERS.map(u => (
            <div key={u.name} className={styles.user}>
              <span className={styles.statusDot} />
              <span>{u.name}</span>
            </div>
          ))}
          <div className={`${styles.user} ${styles.you}`}>
            <span className={styles.statusDot} style={{ opacity: 0.3 }} />
            <span>[ you ]</span>
          </div>
        </div>

        {/* Chat area */}
        <div className={styles.chatArea}>
          <div className={styles.messages}>
            {messages.map((m, i) => (
              <div key={i} className={`${styles.msg} ${styles[m.type]}`}>
                {m.type !== 'user' && (
                  <div className={styles.author}>
                    {m.type === 'system' ? '[SYSTEM]' : m.bot}
                  </div>
                )}
                {m.type === 'user' && (
                  <div className={styles.author} style={{ color: '#003d0f' }}>you</div>
                )}
                <div className={styles.msgText}>{m.text}</div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className={styles.inputRow}>
            <input
              ref={inputRef}
              className={styles.chatInput}
              value={inputVal}
              onChange={e => setInputVal(e.target.value)}
              onKeyDown={handleKey}
              placeholder="type here..."
              autoComplete="off"
              spellCheck={false}
            />
            <button className={styles.sendBtn} onClick={sendMessage}>
              SEND
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
