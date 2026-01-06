import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { visualizer } from 'rollup-plugin-visualizer';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    visualizer({
      filename: 'dist/stats.html',
      open: true,
      gzipSize: true,
      brotliSize: true,
    }) as any,
  ],
  optimizeDeps: {
    // Removed lucide-react exclusion to fix loading issues
  },
  build: {
    outDir: 'build',
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          // Keep React and React Router together to avoid context issues
          if (id.includes('react') || id.includes('react-router')) {
            return 'react-vendor';
          }
          if (id.includes('lucide-react') || id.includes('react-loading-indicators')) {
            return 'ui-vendor';
          }
          if (id.includes('pdfjs-dist')) {
            return 'pdf-vendor';
          }
          if (id.includes('react-syntax-highlighter')) {
            return 'syntax-vendor';
          }
          if (id.includes('@emailjs') || id.includes('xlsx')) {
            return 'utils-vendor';
          }
        },
        chunkFileNames: (chunkInfo) => {
          const facadeModuleId = chunkInfo.facadeModuleId ? chunkInfo.facadeModuleId.split('/').pop() : 'chunk';
          return `assets/[name]-[hash].js`;
        },
      },
    },
    target: 'esnext',
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: false, // Keep console for debugging
        drop_debugger: true,
      },
    },
  },
});
