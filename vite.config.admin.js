import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'

const __dirname = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'serve-admin-at-root',
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const [pathname, search = ''] = (req.url || '').split('?')
          if (pathname === '/' || pathname === '/index.html') {
            req.url = `/admin.html${search ? `?${search}` : ''}`
          }
          next()
        })
      },
    },
    {
      name: 'rename-admin-to-index',
      closeBundle() {
        const distDir = 'dist-admin'
        const adminHtml = resolve(distDir, 'admin.html')
        const indexHtml = resolve(distDir, 'index.html')
        
        if (fs.existsSync(adminHtml)) {
          fs.copyFileSync(adminHtml, indexHtml)
          fs.unlinkSync(adminHtml) // Remove admin.html
          console.log('✅ Renamed admin.html to index.html for Vercel')
        }
      },
    },
  ],
  build: {
    outDir: 'dist-admin',
    rollupOptions: {
      input: resolve(__dirname, 'admin.html'),
    },
    emptyOutDir: true,
  },
  server: {
    port: 3001,
  },
})

