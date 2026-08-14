# Pro Stopwatch · React

A modern, fully-functional **stopwatch** built with **React 18**, Vite, and zero runtime dependencies beyond React itself. Designed to be a portfolio-ready showcase of clean React fundamentals, custom hooks, accessibility, and a polished UI.

![Made with React](https://img.shields.io/badge/React-18-61dafb?logo=react&logoColor=61dafb&style=for-the-badge)
![Vite](https://img.shields.io/badge/Vite-5-646cff?logo=vite&logoColor=646cff&style=for-the-badge)
![No CSS framework](https://img.shields.io/badge/Styling-Plain%20CSS-264de4?style=for-the-badge)

---

## ✨ Features

### Core
- ▶️ **Start** · ⏸ **Pause** · ▶️ **Resume** · ⏹ **Stop** · 🔄 **Reset**
- ⏱ **Lap recording** with split and total times
- 🗑 **Clear laps**
- **High-precision** 10 ms (100 Hz) updates using `performance.now()`
- `HH : MM : SS : MS` display with tabular numerals
- Properly cleaned-up intervals (no leaks, no warnings)

### UI / UX
- 🌌 Animated **gradient background** with subtle parallax drift
- 🪟 **Glassmorphism** card with backdrop blur & inner highlight
- 🌙 **Dark / Light** mode toggle (persisted to `localStorage`, respects OS preference on first load)
- 🎉 **Bump animation** on the timer when starting or resetting
- 🔆 Hover/active states, focus rings, and ripple micro-interaction on every button
- 🎨 **Gradient text** digital readout with running-state glow
- 📱 **Responsive** down to 360 px (controls collapse to 2 columns on small screens)
- 🔊 Optional **WebAudio click** sound (no asset files required)

### Productivity
- ⌨️ **Keyboard shortcuts**
  - <kbd>Space</kbd> — Start / Pause / Resume
  - <kbd>L</kbd> — Record lap (only while running)
  - <kbd>R</kbd> — Reset
  - <kbd>T</kbd> — Toggle theme
- 🕒 **System clock** above the stopwatch with live date
- 🥇 **Fastest** lap highlighted in green
- 🐢 **Slowest** lap highlighted in red
- 📈 Δ-vs-average delta shown for every lap
- 📜 Scrollable lap history (newest first)

### Accessibility
- `role="timer"`, `aria-live` status, and `aria-pressed` for toggles
- Every control has an `aria-label` and `aria-keyshortcuts` where relevant
- High contrast, large hit targets (≥ 44 px), visible focus rings
- Honors `prefers-reduced-motion` — animations are disabled for users who request it
- Logical DOM order and keyboard-only navigation

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev

# 3. Build for production
npm run build

# 4. Preview the production build
npm run preview
```

Then open <http://localhost:5173>.

> **Node version:** 18 or newer (Vite 5 requirement).

---

## 📁 Project Structure

```
stopwatch-app/
├── index.html
├── package.json
├── vite.config.js
├── public/
│   └── favicon.svg
└── src/
    ├── main.jsx                # Entry, applies saved theme before first paint
    ├── App.jsx                 # Thin wrapper
    ├── App.css                 # App + card + controls + lap list styles
    ├── index.css               # CSS variables, themes, background, reset
    ├── components/
    │   ├── Stopwatch.jsx       # Composition root + keyboard shortcuts
    │   ├── TimerDisplay.jsx    # Big HH:MM:SS:MS readout with bump animation
    │   ├── Controls.jsx        # Start/Pause/Resume/Stop/Reset/Lap buttons
    │   ├── LapList.jsx         # Scrollable laps with fastest/slowest highlight
    │   ├── ThemeToggle.jsx     # Dark/light switcher (persisted)
    │   ├── SoundToggle.jsx     # Click-sound toggle
    │   ├── SystemClock.jsx     # Live wall-clock + date
    │   └── icons.jsx           # Inline SVG icon set (no icon library)
    ├── hooks/
    │   └── useStopwatch.js     # The custom hook (timer logic)
    └── utils/
        ├── format.js           # Time formatting helpers
        └── sound.js            # WebAudio click generator
```

---

## 🧠 Architecture Highlights

### `useStopwatch` — the heart of the app

The hook keeps three pieces of mutable state in `useRef`s:

| Ref              | Purpose                                              |
| ---------------- | ---------------------------------------------------- |
| `accumulatedRef` | Total ms elapsed across all *previous* run segments. |
| `startedAtRef`   | `performance.now()` timestamp of the current run.    |
| `intervalRef`    | The `setInterval` handle, so we can always clear it. |

The live elapsed time is therefore `(performance.now() - startedAtRef) + accumulatedRef`, which is **monotonic**, **drift-free**, and **sub-millisecond accurate** even after long pauses.

A 10 ms `setInterval` is used only to *trigger* a re-render via a tick counter; the math itself is always computed from the refs so we never suffer stale-closure bugs.

> **Why not store elapsed in state directly?**
> State updates inside an interval would batch and lose precision between pauses. The ref + tick approach gives smooth 100 Hz updates with no perceptible lag.

### Memory safety
- The interval is cleared inside the `pause`/`stop`/`reset` callbacks.
- A `useEffect` cleanup clears the interval on unmount.
- The keyboard listener is also removed on unmount.

### Accessibility-first markup
- `role="timer"` on the readout, `aria-live="polite"` on the status pill.
- `aria-pressed` on the theme and sound toggles.
- `aria-keyshortcuts="L"` etc. on shortcut-bound buttons.
- `prefers-reduced-motion` disables every animation in the app.

### Performance
- `TimerDisplay` is wrapped in `React.memo` so unrelated re-renders don't re-format the time.
- `SystemClock` updates at 1 Hz, isolated from the 100 Hz stopwatch tick.
- `useMemo` is used only where it pays off (status CSS class, fastest/slowest lap).

---

## 🎨 Theming

All colors, shadows, and contrast levels are driven by CSS custom properties in `src/index.css`. Two themes are defined:

- `[data-theme="dark"]` — default, indigo/violet/cyan gradient
- `[data-theme="light"]` — soft pastel gradient

To add a new theme, copy one of the blocks and adjust the variables. No JS changes are required.

---

## 🧪 Tested in

- Chrome / Edge (Chromium) 120+
- Firefox 121+
- Safari 17+

---

## 📜 License

MIT — use it, fork it, ship it.
