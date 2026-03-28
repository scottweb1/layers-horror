// components/effects/FogOverlay.jsx
// Full-screen fog that follows (or lags behind) the mouse cursor.

import React, { useEffect, useRef, useState } from 'react';

export default function FogOverlay({ density = 0.88, lagMs = 350 }) {
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const targetRef = useRef({ x: 50, y: 50 });

  // Track real mouse position
  useEffect(() => {
    const onMove = (e) => {
      targetRef.current = {
        x: (e.clientX / window.innerWidth) * 100,
        y: (e.clientY / window.innerHeight) * 100,
      };
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  // Lag the displayed position behind the real one
  useEffect(() => {
    const id = setInterval(() => {
      setPos({ ...targetRef.current });
    }, lagMs);
    return () => clearInterval(id);
  }, [lagMs]);

  const fog = `radial-gradient(
    ellipse 220px 180px at ${pos.x}% ${pos.y}%,
    transparent 0%,
    rgba(0,0,0,${density * 0.4}) 50%,
    rgba(0,0,0,${density}) 100%
  )`;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: fog,
        pointerEvents: 'none',
        zIndex: 80,
        transition: `background ${lagMs}ms ease`,
      }}
    />
  );
}
