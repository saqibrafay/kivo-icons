import react from '@vitejs/plugin-react';
import { defineConfig, type Connect, type Plugin } from 'vite';
// Hosts such as Netlify, Cloudflare Pages and GitHub Pages answer /icons with icons.html. The local servers do the same.
const answer: Connect.NextHandleFunction = (req, _res, next) => { req.url = req.url?.replace(/^\/icons(?=\?|$)/, '/icons.html'); next(); };
const shortAddress: Plugin = { name: 'short-address', configureServer: (s) => { s.middlewares.use(answer); }, configurePreviewServer: (s) => { s.middlewares.use(answer); } };
export default defineConfig({ base: './', plugins: [react(), shortAddress], build: { rolldownOptions: { input: ['index.html', 'icons.html'] } }, server: { port: 5199, strictPort: true, fs: { allow: ['../..'] } } });
