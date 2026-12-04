import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// The kit keeps its own chunk and stylesheet (under kit/), so the page loads
// the kit's CSS apart from the scene's, as it does in the playground
export default defineConfig({
  root: __dirname, base: './', plugins: [react()],
  build: {
    target: 'es2022', outDir: '/tmp/kl-dist', emptyOutDir: true, cssCodeSplit: true,
    rollupOptions: { output: {
      manualChunks: (id) => (id.includes('/kit/') ? 'kit' : id.includes('node_modules') ? 'vendor' : undefined),
      assetFileNames: (a) => (a.names?.[0] ?? a.name ?? '').startsWith('kit') ? 'kit/[name]-[hash][extname]' : 'assets/[name]-[hash][extname]',
    } },
  },
  resolve: { dedupe: ['react', 'react-dom'] },
})
