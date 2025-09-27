import { defineConfig } from 'vite'
import { resolve } from 'path'

export default defineConfig({
  root: 'src/client',
  build: {
    outDir: '../../dist/client',
    emptyOutDir: true,
    target: 'es2015', // Support untuk browser lama
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true
      }
    },
    rollupOptions: {
      output: {
        manualChunks: {
          'phaser': ['phaser'],
          'utils': [
            './utils/ResponsiveUtils',
            './utils/TouchControls', 
            './utils/BrowserUtils',
            './utils/CrossBrowserCompatibility'
          ]
        }
      }
    }
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  server: {
    port: 3000,
    open: true,
    host: true, // Allow external connections untuk testing di device
    cors: true
  },
  optimizeDeps: {
    include: ['phaser']
  }
})
