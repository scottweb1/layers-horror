// hooks/useGlitch.js
// Periodically distorts a ref's text content for ambient horror effect.

import { useEffect, useRef, useCallback } from 'react';
import { distort } from '../utils/textEffects';

/**
 * @param {string} text - The original text to glitch
 * @param {object} options
 * @param {number} options.intervalMs - How often to trigger (default 6000)
 * @param {number} options.durationMs - How long each glitch lasts (default 400)
 * @param {number} options.intensity  - Distortion level 0–1 (default 0.25)
 * @param {boolean} options.enabled   - Toggle on/off
 * @returns {{ ref, glitchNow }} - Attach ref to element, call glitchNow() manually
 */
export function useGlitch(text, {
  intervalMs = 6000,
  durationMs = 400,
  intensity = 0.25,
  enabled = true,
} = {}) {
  const ref = useRef(null);
  const loopRef = useRef(null);

  const glitchNow = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const frameRef = { id: null };
    const start = Date.now();

    const tick = () => {
      if (!ref.current) return;
      if (Date.now() - start >= durationMs) {
        ref.current.textContent = text;
        return;
      }
      ref.current.textContent = distort(text, intensity);
      frameRef.id = setTimeout(tick, 50);
    };
    tick();

    return () => clearTimeout(frameRef.id);
  }, [text, durationMs, intensity]);

  useEffect(() => {
    if (!enabled) return;
    loopRef.current = setInterval(glitchNow, intervalMs);
    return () => clearInterval(loopRef.current);
  }, [enabled, intervalMs, glitchNow]);

  return { ref, glitchNow };
}
