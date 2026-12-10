import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Production base matches the GitHub Pages repository name; dev serves from the root.
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/Adopcion-de-Mascotas/' : '/',
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.{ts,mjs}'],
    setupFiles: ['./src/test-setup.ts'],
  },
}));
