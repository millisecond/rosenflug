import { defineConfig } from 'vite';

// Relative paths, so the build works from any folder on a web server.
export default defineConfig({ base: './', build: { target: 'es2022', chunkSizeWarningLimit: 900 } });
