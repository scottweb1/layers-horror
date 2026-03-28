// utils/textEffects.js
// Reusable text manipulation helpers used across layers.

const GLITCH_CHARS = '!@#$%^&*<>?/\\|~`░▓▒█▄▀■□▪▫'.split('');

/**
 * Returns a distorted version of a string.
 * @param {string} text - Original text
 * @param {number} intensity - 0.0 to 1.0, how many chars get distorted
 */
export function distort(text, intensity = 0.2) {
  return text
    .split('')
    .map(char => {
      if (char === ' ' || char === '\n') return char;
      return Math.random() < intensity
        ? GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)]
        : char;
    })
    .join('');
}

/**
 * Runs a distort animation on a DOM element, then restores original text.
 * @param {HTMLElement} el
 * @param {string} originalText
 * @param {number} durationMs
 * @param {number} intensity
 */
export function glitchElement(el, originalText, durationMs = 500, intensity = 0.3) {
  if (!el) return;
  const interval = setInterval(() => {
    el.textContent = distort(originalText, intensity);
  }, 50);
  setTimeout(() => {
    clearInterval(interval);
    if (el) el.textContent = originalText;
  }, durationMs);
}

/**
 * Randomly distorts text once (no animation loop).
 */
export function oneShot(text, intensity = 0.1) {
  return distort(text, intensity);
}

/**
 * Returns whether the user's local time is "night" (22:00 – 05:00).
 */
export function isNight() {
  const h = new Date().getHours();
  return h >= 22 || h < 5;
}

/**
 * Generates a fake hex ID string.
 */
export function fakeHex(length = 8) {
  return Math.random().toString(16).slice(2, 2 + length).toUpperCase();
}

/**
 * Generates a fake user ID.
 */
export function fakeUserId() {
  return 'USER_' + Math.random().toString(36).slice(2, 9).toUpperCase();
}
