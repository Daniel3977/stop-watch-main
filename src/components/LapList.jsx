// LapList — renders the recorded laps. Highlights the fastest and slowest
// lap when at least two laps exist and they're not all identical.

import React from 'react';
import { formatLap, formatDelta } from '../utils/format.js';
import { TrashIcon } from './icons.jsx';

/**
 * @param {object} props
 * @param {Array} props.laps
 * @param {object|null} props.fastestLap
 * @param {object|null} props.slowestLap
 * @param {() => void} props.onClear
 */
function LapList({ laps, fastestLap, slowestLap, onClear }) {
  // Newest lap at the top — easier to scan during a session.
  const ordered = [...laps].reverse();

  // The "average" split, used to color each lap's delta.
  const avgSplit = laps.length
    ? laps.reduce((sum, l) => sum + l.split, 0) / laps.length
    : 0;

  return (
    <section className="laps" aria-label="Lap history">
      <header className="laps__header">
        <h2 className="laps__title">
          Lap History
          {laps.length > 0 && (
            <span className="laps__badge" aria-label={`${laps.length} laps total`}>
              {laps.length}
            </span>
          )}
        </h2>
        <button
          type="button"
          className="btn btn--ghost btn--small"
          onClick={onClear}
          disabled={laps.length === 0}
          aria-label="Clear all laps"
        >
          <TrashIcon width={14} height={14} />
          <span>Clear</span>
        </button>
      </header>

      {laps.length === 0 ? (
        <div className="laps__empty">
          No laps yet. Press <strong>L</strong> or click the flag while the timer is running to record a lap.
        </div>
      ) : (
        <ol className="laps__list lap-list" role="list">
          {ordered.map((lap) => {
            const isFast = fastestLap && lap.id === fastestLap.id;
            const isSlow = slowestLap && lap.id === slowestLap.id;
            const delta = lap.split - avgSplit;
            const deltaClass = delta < 0 ? 'lap__delta--fast' : delta > 0 ? 'lap__delta--slow' : '';
            return (
              <li
                key={lap.id}
                className={
                  'lap' +
                  (isFast ? ' lap--fastest' : '') +
                  (isSlow ? ' lap--slowest' : '')
                }
                aria-label={`Lap ${lap.index}, ${formatLap(lap.split)}`}
              >
                <span className="lap__index">#{lap.index}</span>
                <div>
                  <span className="lap__label">Split</span>
                  <span className="lap__time">{formatLap(lap.split)}</span>
                </div>
                <div className="lap__total">
                  <span className="lap__label">Total</span>
                  {formatLap(lap.total)}
                </div>
                <span className={`lap__delta ${deltaClass}`}>
                  {formatDelta(delta)}
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

export default LapList;
