// Controls — the action button row. The set of visible buttons changes
// based on the current status so the user always sees the most useful action.

import React from 'react';
import { PlayIcon, PauseIcon, ResetIcon, FlagIcon, StopIcon } from './icons.jsx';

/**
 * @param {object} props
 * @param {'idle'|'running'|'paused'|'stopped'} props.status
 * @param {() => void} props.onStart
 * @param {() => void} props.onPause
 * @param {() => void} props.onResume
 * @param {() => void} props.onStop
 * @param {() => void} props.onReset
 * @param {() => void} props.onLap
 */
function Controls({ status, onStart, onPause, onResume, onStop, onReset, onLap }) {
  // Status drives the primary button and which secondary buttons are enabled.
  const isRunning = status === 'running';
  const isPaused = status === 'paused';
  const isIdle = status === 'idle' || status === 'stopped';
  const hasAnyTime = isPaused || isRunning;

  return (
    <div className="controls" role="group" aria-label="Stopwatch controls">
      {/* Primary action: Start, Pause, or Resume depending on status */}
      {isIdle && (
        <button
          type="button"
          className="btn btn--primary"
          onClick={onStart}
          aria-label="Start stopwatch (Space)"
        >
          <PlayIcon className="btn__icon" />
          <span>Start</span>
        </button>
      )}

      {isRunning && (
        <button
          type="button"
          className="btn btn--primary"
          onClick={onPause}
          aria-label="Pause stopwatch (Space)"
        >
          <PauseIcon className="btn__icon" />
          <span>Pause</span>
        </button>
      )}

      {isPaused && (
        <button
          type="button"
          className="btn btn--success"
          onClick={onResume}
          aria-label="Resume stopwatch (Space)"
        >
          <PlayIcon className="btn__icon" />
          <span>Resume</span>
        </button>
      )}

      <button
        type="button"
        className="btn"
        onClick={onLap}
        disabled={!isRunning}
        aria-label="Record lap (L)"
        aria-keyshortcuts="L"
      >
        <FlagIcon className="btn__icon" />
        <span>Lap</span>
      </button>

      <button
        type="button"
        className="btn btn--ghost"
        onClick={onStop}
        disabled={isIdle}
        aria-label="Stop stopwatch"
      >
        <StopIcon className="btn__icon" />
        <span>Stop</span>
      </button>

      <button
        type="button"
        className="btn btn--danger"
        onClick={onReset}
        disabled={isIdle && !hasAnyTime}
        aria-label="Reset stopwatch (R)"
        aria-keyshortcuts="R"
      >
        <ResetIcon className="btn__icon" />
        <span>Reset</span>
      </button>
    </div>
  );
}

export default Controls;
