// Entry point — mounts the React app and applies the saved theme before render
// to avoid a flash of the wrong theme on first paint.
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

const savedTheme = (() => {
  try {
    return localStorage.getItem('stopwatch-theme') || 'dark';
  } catch {
    return 'dark';
  }
})();
document.documentElement.setAttribute('data-theme', savedTheme);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
