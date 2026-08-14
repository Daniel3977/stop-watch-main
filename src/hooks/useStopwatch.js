// ---------------------------------------------------------------------------
// useStopwatch — a custom hook that encapsulates all stopwatch logic.
//
// Design notes:
//   • The source of truth for elapsed time is a `startedAt` ref + an
//     `accumulated` ref. We never rely on React state for the tick itself
//     (that would re-render too often and lose precision); instead a 10ms
//     interval bumps a counter that does drive a re-render.
//   • Using `performance.now()` for the anchor gives sub-millisecond precision
//     and is monotonic, so the timer is accurate even after long idle pauses.
//   • The interval is always cleared on unmount and on every state transition
//     (start/pause/stop) to prevent leaked timers — a common React bug.
//   • Laps are stored with both their *split* (lap duration) and *total* time.
//     The hook derives fastest/slowest lap on the fly using a memoized helper.
// ---------------------------------------------------------------------------

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const TICK_MS = 10; // Update interval (10ms = 100 ticks/sec)

/**
 * @typedef {Object} Lap
 * @property {number} id        Unique identifier
 * @property {number} index     1-based lap number
 * @property {number} split     Duration of just this lap (ms)
 * @property {number} total     Total elapsed time at the moment of the lap (ms)
 */

/**
 * @typedef {Object} UseStopwatchApi
 * @property {number} elapsed      Current elapsed time in ms
 * @property {'idle'|'running'|'paused'|'stopped'} status
 * @property {Lap[]} laps          Recorded laps
 * @property {Lap|null} fastestLap
 * @property {Lap|null} slowestLap
 * @property {() => void} start
 * @property {() => void} pause
 * @property {() => void} resume
 * @property {() => void} stop
 * @property {() => void} reset
 * @property {() => void} recordLap
 * @property {() => void} clearLaps
 * @property {() => void} bump     Trigger a one-shot animation (returned to UI)
 */

export const useStopwatch = () => {
  // The tick counter drives a re-render every TICK_MS while running.
  // Using a counter (rather than storing elapsed in state directly) means
  // we can read `elapsed` from the ref synchronously without stale closures.
  const [, setTick] = useState(0);

  // Mutable refs — updated synchronously, do not cause re-renders.
  const statusRef = useRef('idle'); // 'idle' | 'running' | 'paused' | 'stopped'
  const accumulatedRef = useRef(0); // ms elapsed across previous run segments
  const startedAtRef = useRef(0);  // performance.now() of the current run start
  const intervalRef = useRef(null);
  const lapIdRef = useRef(0);

  // Bump signal — incremented whenever the UI should re-run its pulse animation.
  const [bump, setBump] = useState(0);

  // Public reactive state.
  const [status, setStatus] = useState('idle');
  const [elapsed, setElapsed] = useState(0);
  const [laps, setLaps] = useState([]);

  // ---- internal helpers --------------------------------------------------

  const clearTickInterval = () => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  /**
   * Start the 10ms tick. The tick only triggers a React state update;
   * all math is derived from refs to avoid stale-state bugs.
   */
  const startTick = useCallback(() => {
    clearTickInterval();
    intervalRef.current = setInterval(() => {
      const current = accumulatedRef.current +
        (performance.now() - startedAtRef.current);
      setElapsed(current);
      setTick((n) => (n + 1) & 0x3fffffff); // bounded; prevents int overflow
    }, TICK_MS);
  }, []);

  const triggerBump = () => setBump((n) => n + 1);

  // ---- public actions ----------------------------------------------------

  const start = useCallback(() => {
    if (statusRef.current === 'running') return;
    // Fresh start: clear any previous elapsed time and laps.
    accumulatedRef.current = 0;
    startedAtRef.current = performance.now();
    statusRef.current = 'running';
    setStatus('running');
    setElapsed(0);
    startTick();
    triggerBump();
  }, [startTick]);

  const pause = useCallback(() => {
    if (statusRef.current !== 'running') return;
    // Freeze the elapsed time and stop ticking.
    accumulatedRef.current += performance.now() - startedAtRef.current;
    statusRef.current = 'paused';
    setStatus('paused');
    setElapsed(accumulatedRef.current);
    clearTickInterval();
  }, []);

  const resume = useCallback(() => {
    if (statusRef.current !== 'paused') return;
    startedAtRef.current = performance.now();
    statusRef.current = 'running';
    setStatus('running');
    startTick();
  }, [startTick]);

  const stop = useCallback(() => {
    if (statusRef.current === 'idle') return;
    // Stop = pause AND zero out elapsed time. Reset is a separate action.
    if (statusRef.current === 'running') {
      accumulatedRef.current += performance.now() - startedAtRef.current;
    }
    statusRef.current = 'idle';
    setStatus('idle');
    setElapsed(0);
    accumulatedRef.current = 0;
    clearTickInterval();
  }, []);

  const reset = useCallback(() => {
    statusRef.current = 'idle';
    setStatus('idle');
    setElapsed(0);
    accumulatedRef.current = 0;
    clearTickInterval();
    setLaps([]);
    triggerBump();
  }, []);

  const recordLap = useCallback(() => {
    if (statusRef.current !== 'running') return;
    // Compute the live total (don't rely on the possibly-stale state value).
    const total = accumulatedRef.current +
      (performance.now() - startedAtRef.current);
    const previousTotal = laps.length
      ? laps[laps.length - 1].total
      : 0;
    const split = total - previousTotal;
    lapIdRef.current += 1;
    const lap = {
      id: lapIdRef.current,
      index: laps.length + 1,
      split,
      total,
    };
    setLaps((prev) => [...prev, lap]);
  }, [laps]);

  const clearLaps = useCallback(() => setLaps([]), []);

  // ---- derived data: fastest / slowest lap -------------------------------
  // We exclude zero-duration laps (e.g. a lap pressed at the very start).
  const { fastestLap, slowestLap } = useMemo(() => {
    if (laps.length < 2) return { fastestLap: null, slowestLap: null };
    let min = laps[0];
    let max = laps[0];
    for (const lap of laps) {
      if (lap.split > 0 && lap.split < min.split) min = lap;
      if (lap.split > max.split) max = lap;
    }
    // Edge case: if all laps are equal, no highlight.
    if (min === max) return { fastestLap: null, slowestLap: null };
    return { fastestLap: min, slowestLap: max };
  }, [laps]);

  // ---- cleanup -----------------------------------------------------------
  // Critical: clear the interval on unmount to prevent leaked timers
  // (a classic source of "Maximum update depth exceeded" warnings).
  useEffect(() => () => clearTickInterval(), []);

  return {
    elapsed,
    status,
    laps,
    fastestLap,
    slowestLap,
    start,
    pause,
    resume,
    stop,
    reset,
    recordLap,
    clearLaps,
    bump,
  };
};
