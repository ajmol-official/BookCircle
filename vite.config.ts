import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { handleBookAssistHttpRequest } from './api/book-assist.ts';

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      react(),
      {
        name: 'bookcircle-api-dev-middleware',
        configureServer(server) {
          server.middlewares.use('/api/book-assist', (req, res) => {
            void handleBookAssistHttpRequest(req, res, {
              ...process.env,
              ...env,
              NODE_ENV: process.env.NODE_ENV || 'development',
            });
          });
        },
      },
    ],
  };
});
