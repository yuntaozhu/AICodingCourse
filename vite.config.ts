import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    hmr: process.env.DISABLE_HMR === 'true' ? false : true,
    watch: {
      // Large OA PDF mirrors under lectures/_source-kb can EBUSY/crash chokidar on Windows.
      ignored: [
        '**/src/server/data/lectures/_source-kb/**',
        '**/node_modules/**',
      ],
    },
  },
  build: {
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          if (id.includes('react-dom') || id.includes('/react/') || id.includes('\\react\\')) {
            return 'react-vendor';
          }
          if (id.includes('firebase')) return 'firebase';
          if (id.includes('reveal.js')) return 'reveal';
          if (id.includes('three')) return 'three';
          if (id.includes('/d3') || id.includes('\\d3')) return 'd3';
          if (id.includes('lucide-react')) return 'icons';
          if (id.includes('react-markdown') || id.includes('remark') || id.includes('unified')) {
            return 'markdown';
          }
        },
      },
    },
  },
});
