// TimerDisplay — the big HH : MM : SS : MS readout. Animates a "bump"
// pulse each time `bump` increments (start / reset).

import React, { useEffect, useState } from 'react';
import { formatTime } from '../utils/format.js';

const TimerDisplay = React.memo(function TimerDisplay({ ms, status, bump }) {
  const { hh, mm, ss, ms: cs } = formatTime(ms);
  const [bumping, setBumping] = useState(false);

  // One-shot bump animation. We toggle the class on, then off after the
  // animation finishes so it can be re-triggered.
  useEffect(() => {
    if (bump === 0) return;
    setBumping(true);
    const t = setTimeout(() => setBumping(false), 450);
    return () => clearTimeout(t);
  }, [bump]);

  const isRunning = status === 'running';
  const classes = ['timer__digits'];
  if (isRunning) classes.push('is-running');
  if (bumping) classes.push('is-bump');

  return (
    <div className="timer" role="timer" aria-live="off" aria-atomic="true">
      <div className={classes.join(' ')} aria-label={`Elapsed time ${hh} hours ${mm} minutes ${ss} seconds`}>
        <span className="timer__col">{hh}</span>
        <span className="timer__sep">:</span>
        <span className="timer__col">{mm}</span>
        <span className="timer__sep">:</span>
        <span className="timer__col">{ss}</span>
        <span className="timer__sep">:</span>
        <span className="timer__col timer__ms">{cs}</span>
      </div>
      <div className="timer__label">Hours · Minutes · Seconds · Centiseconds</div>
    </div>
  );
});

export default TimerDisplay;
