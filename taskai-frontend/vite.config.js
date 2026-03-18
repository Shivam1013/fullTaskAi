import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Vite configuration for the TaskAI React project
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,        // run on localhost:3000
    open: true,        // auto-open browser
  },
})
