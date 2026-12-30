import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules\/(react|react-dom|scheduler)\// },
            // Keep the public catalog cacheable across interface-only releases.
            { name: 'catalog-data', test: /src\/data\// },
          ],
        },
      },
    },
  },
  plugins: [
    react(),
    {
      name: 'mikusilicon-local-api',
      apply: 'serve',
      configureServer(server) {
        server.middlewares.use('/api/v1', async (req, res, next) => {
          try {
            const { buildApi } = await server.ssrLoadModule('/scripts/api.ts')
            const key = new URL(req.url ?? '/', 'http://localhost').pathname.slice(1)
            const body = buildApi().get(key)
            res.statusCode = body ? 200 : 404
            res.setHeader('Content-Type', 'application/json; charset=utf-8')
            res.end(body || JSON.stringify({ error: '没有这项数据' }))
          } catch (err) {
            next(err)
          }
        })
      },
    },
  ],
  server: { port: 5190, host: '127.0.0.1' },
  preview: { port: 4173, host: '127.0.0.1' },
})
