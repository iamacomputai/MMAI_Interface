import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Base URL for GitHub Pages deployment
  // For deployment to https://<username>.github.io/<repo-name>/
  // Update this to match your repository name
  base: '/MMAI_Interface/',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    // Generate sourcemaps for debugging
    sourcemap: false,
    // Ensure compatibility with older browsers
    target: 'es2015',
  },
  server: {
    port: 3000,
    open: true,
  },
})
