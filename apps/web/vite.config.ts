import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'google-auth-redirect-guard',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          // If browser reloads or navigates directly to /api/auth/google, redirect back to home page
          if (req.url?.startsWith('/api/auth/google')) {
            res.writeHead(302, { Location: '/' });
            res.end();
            return;
          }
          next();
        });
      },
    },
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
});

