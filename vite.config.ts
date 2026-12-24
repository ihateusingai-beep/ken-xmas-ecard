import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// relative base → free GitHub project Pages without custom domain
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('three') || id.includes('@react-three') || id.includes('@dimforge')) {
              return 'three'
            }
            if (id.includes('howler') || id.includes('lz-string') || id.includes('qrcode')) {
              return 'media'
            }
            if (id.includes('react-dom') || id.includes('react-router') || id.includes('/react/')) {
              return 'react'
            }
          }
        },
      },
    },
    chunkSizeWarningLimit: 1600,
  },
})
