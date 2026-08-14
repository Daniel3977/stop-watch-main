// Stopwatch — composition root. Wires up the custom hook, the theme
// toggle, the system clock, and the keyboard shortcut listener.
//
// The whole component is wrapped in React.memo so its parent (App) can
// re-render for unrelated reasons without re-running all of this logic.

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useStopwatch } from '../hooks/useStopwatch.js';
import TimerDisplay from './TimerDisplay.jsx';
import Controls from './Controls.jsx';
import LapList from './LapList.jsx';
import ThemeToggle, { getInitialTheme, persistTheme } from './ThemeToggle.jsx';
import SoundToggle from './SoundToggle.jsx';
import SystemClock from './SystemClock.jsx';
import { playClick } from '../utils/sound.js';
import './../App.css';

const STATUS_LABELS = {
  idle: 'Ready',
  running: 'Running',
  paused: 'Paused',
  stopped: 'Stopped',
};

function Stopwatch() {
  // --- stopwatch state ----------------------------------------------------
  const {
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
  } = useStopwatch();

  // --- theme state --------------------------------------------------------
  const [theme, setTheme] = useState(getInitialTheme);
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    persistTheme(theme);
  }, [theme]);
  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
    playClick({ frequency: 660 });
  }, []);

  // --- sound state --------------------------------------------------------
  const [soundOn, setSoundOn] = useState(false);
  const toggleSound = useCallback(() => setSoundOn((s) => !s), []);

  // Click sound — wraps an action with a soft tone when sound is on.
  const sfx = useCallback(
    (fn, freq = 880) => {
      if (soundOn) playClick({ frequency: freq });
      fn();
    },
    [soundOn]
  );

  // --- keyboard shortcuts -------------------------------------------------
  useEffect(() => {
    const handler = (e) => {
      // Ignore key events while typing in form fields.
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || e.target?.isContentEditable) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        if (status === 'running') sfx(pause, 520);
        else if (status === 'paused') sfx(resume, 780);
        else sfx(start, 880);
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        sfx(reset, 440);
      } else if (e.key === 'l' || e.key === 'L') {
        if (status !== 'running') return;
        e.preventDefault();
        sfx(recordLap, 1100);
      } else if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        toggleTheme();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [status, sfx, pause, resume, start, reset, recordLap, toggleTheme]);

  // --- derived UI bits ----------------------------------------------------
  const statusLabel = STATUS_LABELS[status] ?? 'Ready';
  const statusClass = useMemo(() => {
    if (status === 'running') return 'card__status card__status--running';
    if (status === 'paused') return 'card__status card__status--paused';
    return 'card__status card__status--idle';
  }, [status]);

  return (
    <main className="app">
      <header className="app__top" aria-label="App header">
        <div className="app__brand">
          <div className="app__logo" aria-hidden="true">⏱</div>
          <div>
            <div className="app__title">Pro Stopwatch</div>
            <div className="app__subtitle">Built with React Hooks</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <SoundToggle enabled={soundOn} onToggle={toggleSound} />
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </div>
      </header>

      <article className="card" aria-label="Stopwatch">
        <div className="card__header">
          <SystemClock />
          <div className={statusClass} role="status" aria-live="polite">
            <span className="card__status-dot" aria-hidden="true" />
            {statusLabel}
          </div>
        </div>

        <TimerDisplay ms={elapsed} status={status} bump={bump} />

        <Controls
          status={status}
          onStart={() => sfx(start, 880)}
          onPause={() => sfx(pause, 520)}
          onResume={() => sfx(resume, 780)}
          onStop={() => sfx(stop, 360)}
          onReset={() => sfx(reset, 440)}
          onLap={() => sfx(recordLap, 1100)}
        />

        <LapList
          laps={laps}
          fastestLap={fastestLap}
          slowestLap={slowestLap}
          onClear={() => sfx(clearLaps, 320)}
        />
      </article>

      <div className="shortcuts" aria-label="Keyboard shortcuts">
        <span><kbd className="kbd">Space</kbd> Start / Pause</span>
        <span><kbd className="kbd">L</kbd> Lap</span>
        <span><kbd className="kbd">R</kbd> Reset</span>
        <span><kbd className="kbd">T</kbd> Theme</span>
      </div>
    </main>
  );
}

export default Stopwatch;
