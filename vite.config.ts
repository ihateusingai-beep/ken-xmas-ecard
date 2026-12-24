import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// relative base → free GitHub project Pages without custom domain
export default defineConfig({
  plugins: [react()],
  base: './',
})
