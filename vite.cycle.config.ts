// Dev-only config for the explanation-video export harness: it serves src/dev/cycle.html and the
// modules it needs, without pulling the whole app's dependency graph into the dev server.
// Run: npx vite --config vite.cycle.config.ts   then open http://127.0.0.1:5173/src/dev/cycle.html
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig({
  root: path.resolve(__dirname),
  appType: 'mpa',
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(__dirname) } },
  optimizeDeps: { entries: ['src/dev/cycle.html'] },
  server: { port: 5173, strictPort: true, host: '127.0.0.1' },
});
