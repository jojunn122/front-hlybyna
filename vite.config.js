import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
  build: {
    // збираємо тільки React-сторінку, решту сторінок віддає сервер як є
    rollupOptions: { input: 'app.html' }
  }
});
