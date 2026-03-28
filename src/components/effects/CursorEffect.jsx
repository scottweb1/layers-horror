// components/effects/CursorEffect.jsx
// Renders a lagging custom cursor dot that trails behind the real pointer.

import React, { useEffect, useRef, useState } from 'react';

export default function CursorEffect({ lagMs = 300 }) {
  const [cursorPos, setCursorPos] = useState({ x: -100, y: -100 });
  const realPos = useRef({ x: -100, y: -100 });

  useEffect(() => {
    const onMove = (e) => {
      realPos.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      setCursorPos({ ...realPos.current });
    }, lagMs);
    return () => clearInterval(id);
  }, [lagMs]);

  return (
    <div
      style={{
        position: 'fixed',
        left: cursorPos.x,
        top: cursorPos.y,
        width: 14,
        height: 14,
        border: '1px solid rgba(100,100,120,0.6)',
        borderRadius: '50%',
        transform: 'translate(-50%, -50%)',
        pointerEvents: 'none',
        zIndex: 9000,
        transition: `left ${lagMs}ms ease, top ${lagMs}ms ease`,
        mixBlendMode: 'difference',
      }}
    />
  );
}
