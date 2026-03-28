// components/effects/GlitchEffect.jsx
// Wraps any text/element and applies periodic glitch animation via CSS or JS.

import React, { useState, useEffect, useCallback } from 'react';
import { distort } from '../../utils/textEffects';

/**
 * Renders children with optional periodic glitch distortion.
 *
 * Props:
 *   text       {string}  - The canonical text to display and glitch
 *   intensity  {number}  - 0–1 distortion strength (default 0.2)
 *   intervalMs {number}  - How often to glitch in ms (default 7000)
 *   durationMs {number}  - How long each glitch lasts (default 350)
 *   className  {string}  - Extra CSS class
 *   style      {object}  - Extra inline style
 *   tag        {string}  - HTML tag to use (default 'span')
 */
export default function GlitchEffect({
  text,
  intensity = 0.2,
  intervalMs = 7000,
  durationMs = 350,
  className = '',
  style = {},
  tag: Tag = 'span',
  children,
}) {
  const [displayed, setDisplayed] = useState(text || '');
  const [isGlitching, setIsGlitching] = useState(false);

  const runGlitch = useCallback(() => {
    const source = text || '';
    setIsGlitching(true);
    const start = Date.now();
    const tickInterval = setInterval(() => {
      setDisplayed(distort(source, intensity));
    }, 50);
    setTimeout(() => {
      clearInterval(tickInterval);
      setDisplayed(source);
      setIsGlitching(false);
    }, durationMs);
  }, [text, intensity, durationMs]);

  useEffect(() => {
    setDisplayed(text || '');
  }, [text]);

  useEffect(() => {
    const id = setInterval(runGlitch, intervalMs);
    return () => clearInterval(id);
  }, [runGlitch, intervalMs]);

  return (
    <Tag
      className={`${className} ${isGlitching ? 'glitch-text' : ''}`}
      style={style}
    >
      {displayed || children}
    </Tag>
  );
}
