import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './App';
import { installCanvasCompat } from './game/canvasCompat';
import './styles/app.css';

installCanvasCompat();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
