import React from 'react';
import ReactDOM from 'react-dom/client';
import 'bootstrap/dist/css/bootstrap.min.css';
import './styles/tokens.css';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { applyQuality } from './lib/quality';

applyQuality();

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);

reportWebVitals();