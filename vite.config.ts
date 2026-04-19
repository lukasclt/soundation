import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    target: 'esnext',
    rollupOptions: {
      external: ['stream', 'http', 'https', 'zlib', 'util', 'timers', 'querystring', 'vm', 'buffer', 'events', 'url', 'net', 'tls', 'stream', 'fs', 'path', 'crypto', 'process']
    }
  },
  optimizeDeps: {
    exclude: ['ytdl-core']
  }
})