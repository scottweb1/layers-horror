// hooks/useIdle.js
// Returns current idle seconds from GameContext and fires a callback when threshold crossed.

import { useEffect, useRef } from 'react';
import { useGame } from '../context/GameContext';

/**
 * @param {number} thresholdSeconds - Fire callback when idle >= this
 * @param {Function} onIdle - Called once when threshold is crossed
 */
export function useIdle(thresholdSeconds, onIdle) {
  const { state } = useGame();
  const firedRef = useRef(false);

  useEffect(() => {
    if (state.idleSeconds >= thresholdSeconds && !firedRef.current) {
      firedRef.current = true;
      onIdle(state.idleSeconds);
    }
    // Reset once user becomes active again
    if (state.idleSeconds < thresholdSeconds) {
      firedRef.current = false;
    }
  }, [state.idleSeconds, thresholdSeconds, onIdle]);

  return state.idleSeconds;
}
