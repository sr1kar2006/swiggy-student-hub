import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import App from './App.jsx';

// No StrictMode on purpose: its double-invocation in dev makes every MCP call
// appear twice in the on-screen console, which misreads badly on camera.
createRoot(document.getElementById('root')).render(<App />);
