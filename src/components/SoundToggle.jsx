// SoundToggle — small pill button that toggles the click sound on/off.

import React from 'react';
import { VolumeOnIcon, VolumeOffIcon } from './icons.jsx';

function SoundToggle({ enabled, onToggle }) {
  return (
    <button
      type="button"
      className="sound-toggle"
      onClick={onToggle}
      aria-pressed={enabled}
      aria-label={enabled ? 'Mute click sound' : 'Enable click sound'}
      title={enabled ? 'Mute click sound' : 'Enable click sound'}
    >
      {enabled ? (
        <VolumeOnIcon width={14} height={14} />
      ) : (
        <VolumeOffIcon width={14} height={14} />
      )}
      <span>{enabled ? 'Sound on' : 'Sound off'}</span>
    </button>
  );
}

export default SoundToggle;
