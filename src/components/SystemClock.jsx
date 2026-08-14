// SystemClock — a small live readout of the user's wall-clock time.
// Uses a 1-second interval; isolated so it doesn't affect the stopwatch
// tick frequency or trigger expensive parent re-renders.

import React, { useEffect, useState } from 'react';
import { ClockIcon } from './icons.jsx';

const formatClock = (date) => {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  const s = String(date.getSeconds()).padStart(2, '0');
  return `${h}:${m}:${s}`;
};

const formatDate = (date) =>
  date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

function SystemClock() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    // Align the first tick to the next whole second so the displayed
    // second value changes in sync with the system clock.
    const delay = 1000 - (Date.now() % 1000);
    let intervalId;
    const timeoutId = setTimeout(() => {
      setNow(new Date());
      intervalId = setInterval(() => setNow(new Date()), 1000);
    }, delay);
    return () => {
      clearTimeout(timeoutId);
      if (intervalId) clearInterval(intervalId);
    };
  }, []);

  return (
    <div className="card__sys-time" aria-label={`Current time ${formatClock(now)}`}>
      <span className="card__sys-time-dot" aria-hidden="true" />
      <ClockIcon width={14} height={14} aria-hidden="true" />
      <span aria-hidden="true">{formatClock(now)}</span>
      <span style={{ color: 'var(--text-3)', marginLeft: 6 }} aria-hidden="true">
        · {formatDate(now)}
      </span>
    </div>
  );
}

export default SystemClock;
