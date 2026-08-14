// Time formatting helper. Returns HH : MM : SS : MS strings from milliseconds.

/**
 * Pads a number to two digits with a leading zero.
 * @param {number} n
 * @returns {string}
 */
export const pad = (n) => String(n).padStart(2, '0');

/**
 * Formats a duration in milliseconds to `HH : MM : SS : MS`.
 * MS is 3 digits for ultra-precise (sub-second) display.
 * @param {number} ms
 * @returns {string}
 */
export const formatTime = (ms) => {
  const safe = Math.max(0, Math.floor(ms));
  const milliseconds = safe % 1000;
  const totalSeconds = Math.floor(safe / 1000);
  const seconds = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const minutes = totalMinutes % 60;
  const hours = Math.floor(totalMinutes / 60);

  return {
    hh: pad(hours),
    mm: pad(minutes),
    ss: pad(seconds),
    ms: pad(Math.floor(milliseconds / 10)), // 0-99 (centiseconds) for clean display
    raw: safe,
  };
};

/**
 * Formats an MM:SS.ms string for lap rows (more compact).
 * @param {number} ms
 */
export const formatLap = (ms) => {
  const safe = Math.max(0, Math.floor(ms));
  const totalSeconds = Math.floor(safe / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const cs = Math.floor((safe % 1000) / 10);
  return `${pad(minutes)}:${pad(seconds)}.${pad(cs)}`;
};

/**
 * Formats a signed delta for the lap list. Shows the sign and the
 * magnitude in MM:SS.cs when meaningful, otherwise just SS.cs.
 * @param {number} ms
 */
export const formatDelta = (ms) => {
  const safe = Math.floor(ms);
  if (safe === 0) return '±0.00';
  const sign = safe > 0 ? '+' : '−'; // typographic minus
  return sign + formatLap(Math.abs(safe));
};
