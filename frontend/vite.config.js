import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    // GitHub Pages serves this project from /rrswo/ rather than the domain root.
    base: '/rrswo/',
    plugins: [react(), tailwindcss()],
    server: { port: 5173 },
});
