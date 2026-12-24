import { readFileSync, readdirSync } from 'node:fs'

export default {
  appType: 'mpa',
  base: process.env.BASE_PATH || '/',
  plugins: [
    {
      name: 'portfolio-404',
      configurePreviewServer(server) {
        const pages = new Set(
          readdirSync('dist', { recursive: true })
            .filter((name) => name.endsWith('.html'))
            .map((name) => '/' + name.replaceAll('\\', '/')),
        )
        return () =>
          server.middlewares.use((req, res, next) => {
            const path = req.url.split('?')[0]
            if (pages.has(path) || pages.has(path + 'index.html')) return next()
            res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' })
            const html = readFileSync('dist/404.html', 'utf8')
            // A fallback can be served at any depth, while the file preview sits at the root.
            res.end(html.replace(/((?:href|src|data-root)=")\.\//g, '$1' + server.config.base))
          })
      },
    },
  ],
}
