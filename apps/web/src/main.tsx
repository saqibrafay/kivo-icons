import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/dm-sans/opsz.css';
import '@fontsource/dm-mono/latin-400.css';
import './styles.css';
import { App } from './App';
createRoot(document.getElementById('root')!).render(<StrictMode><App page={document.documentElement.dataset.page === 'icons' ? 'icons' : 'home'} /></StrictMode>);
