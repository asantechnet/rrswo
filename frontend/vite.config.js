import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ command }) => ({
    // GitHub Pages serves this project from /rrswo/, while the dev server runs at /.
    base: command === 'build' ? '/rrswo/' : '/',
    plugins: [react(), tailwindcss()],
    server: { port: 5173 },
}));
