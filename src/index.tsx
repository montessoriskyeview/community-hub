import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { applySeasonalPalette } from './theme/applySeasonalPalette';
import './styles/theme.css';
import './components/ui/ui.css';
import './index.css';

applySeasonalPalette();

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

reportWebVitals();
