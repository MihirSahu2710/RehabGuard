import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom', 'react-router-dom'],
          'vendor-motion': ['motion'],
          'vendor-gsap': ['gsap'],
          'vendor-three': ['three'],
          'vendor-r3f': ['@react-three/fiber'],
          'vendor-charts': ['recharts'],
          'vendor-icons': ['lucide-react', 'qrcode.react'],
        },
      },
    },
  },
});
