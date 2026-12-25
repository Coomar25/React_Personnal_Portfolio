import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/eczar/500';
import '@fontsource/eczar/700';
import '@fontsource/mukta/400';
import '@fontsource/mukta/600';
import App from './App';
import './style.css'

createRoot(document.querySelector("#root")).render(<App />);
