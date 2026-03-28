// components/ui/LayerTransition.jsx
// Full-screen black transition shown while moving between layers.

import React, { useEffect, useState } from 'react';
import { fakeHex } from '../../utils/textEffects';

const MESSAGES = [
  'ESTABLISHING SECURE CONNECTION...',
  'ROUTING THROUGH ANONYMIZATION NODES...',
  'DESCENDING...',
  'LAYER ACCESS GRANTED',
  'YOU SHOULD NOT BE HERE',
  'GOING DEEPER',
  'INITIALIZING PRIMARCH HANDSHAKE...',
];

export default function LayerTransition({ targetLayer }) {
  const [dots, setDots] = useState('');
  const msg = MESSAGES[Math.min(targetLayer - 1, MESSAGES.length - 1)];
  const sessionId = fakeHex(6);

  useEffect(() => {
    const id = setInterval(() => {
      setDots(d => d.length >= 3 ? '' : d + '.');
    }, 320);
    return () => clearInterval(id);
  }, []);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: '#000',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        fontFamily: "'Share Tech Mono', monospace",
        gap: 16,
        animation: 'fade-in 0.3s ease',
      }}
    >
      <div style={{ fontSize: 11, letterSpacing: 4, color: '#222' }}>
        {msg}{dots}
      </div>
      <div style={{ fontSize: 9, letterSpacing: 3, color: '#111' }}>
        LAYER {targetLayer} // SESSION: {sessionId}
      </div>
    </div>
  );
}
