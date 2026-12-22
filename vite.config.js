import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const rawApiBase = (env.VITE_API_BASE_URL || '').trim()
  const proxyTarget =
    rawApiBase.startsWith('http://') || rawApiBase.startsWith('https://')
      ? rawApiBase.replace(/\/api\/?$/, '')
      : env.VITE_DEV_PROXY_TARGET || 'http://localhost:8081'

  return {
    plugins: [react()],
    server: {
      host: true,
      port: 5173,
      proxy: {
        '/api': {
          target: proxyTarget,
          changeOrigin: true,
        },
      },
    },
  }
})
