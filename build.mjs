import { build } from 'vite'
import { createHash } from 'node:crypto'
import { writeFile, mkdir, copyFile, readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { resolve, dirname } from 'node:path'
import assert from 'node:assert/strict'

const films = JSON.parse(await readFile('src/data/films.json', 'utf8'))
for (const [id, film] of Object.entries(films)) {
  const times = film.chapters.map((chapter) => chapter.at)
  assert(times.includes(film.focusAt), id + ' must open on an existing chapter')
  assert(times.every((time, i) => time >= 0 && time < film.duration && (!i || time > times[i - 1])), id)
}

const dist = 'dist'
const site = process.env.SITE_URL && new URL(process.env.SITE_URL)
if (site) assert(site.protocol === 'https:' && site.href.endsWith('/') && !site.search && !site.hash)
const base = site?.pathname || process.env.BASE_PATH || '/'
assert(/^\/(?:[a-zA-Z0-9_.-]+\/)*$/.test(base))
const common = {
  configFile: false,
  base: './',
  logLevel: 'warn',
  esbuild: { jsx: 'transform' },
  define: { 'process.env.NODE_ENV': '"production"' },
}
const ssrDir = 'node_modules/.vite/portfolio-ssr'
await build({
  ...common,
  publicDir: false,
  ssr: { noExternal: ['gsap', '@gsap/react'] },
  build: {
    ssr: 'src/render.jsx',
    outDir: ssrDir,
    emptyOutDir: true,
    rollupOptions: { output: { entryFileNames: 'server.mjs' } },
  },
})
const { render, projects } = await import(pathToFileURL(resolve(ssrDir, 'server.mjs')).href)
assert.equal(new Set(projects.map((p) => p.id)).size, 16)
for (const p of projects) {
  assert(/^[a-z0-9-]+$/.test(p.id))
  for (const field of [
    'role',
    'title',
    'summary',
    'teaser',
    'method',
    'headline',
  ]) {
    assert(p[field].ko && p[field].en, p.id + '/' + field)
  }
}
// Load case studies only on detail pages. Keep file:// previews self-contained.
for (const offline of [false, true]) {
  const result = await build({
    ...common,
    publicDir: offline ? false : 'public',
    build: {
      outDir: dist,
      write: !offline,
      cssCodeSplit: false,
      assetsInlineLimit: 0,
      target: 'es2020',
      rollupOptions: {
        input: 'src/client.jsx',
        output: {
          format: offline ? 'iife' : 'es',
          inlineDynamicImports: offline,
          // Both entry and detail must import the same React instance, independent of the entry query.
          manualChunks: offline ? undefined : { app: ['src/App.jsx'] },
          entryFileNames: offline ? 'offline.js' : 'site.js',
          chunkFileNames: 'assets/[name]-[hash].js',
          assetFileNames: '[name][extname]',
        },
      },
    },
  })
  if (offline) {
    const bundle = result.output.find(file => file.isEntry)
    assert(bundle && !bundle.dynamicImports.length)
    await writeFile(dist + '/offline.js', bundle.code)
  }
}
const ver = createHash('sha256')
  .update(await readFile(dist + '/site.js'))
  .update(await readFile(dist + '/style.css'))
  .digest('hex').slice(0, 8)
await writeFile(dist + '/boot.js', `// Online entry: site.js?v=${ver}
{
  const ver = '${ver}'
  const offline = location.protocol === 'file:'
  // The static back link points to the index until React resolves the source section.
  if (document.body.dataset.page === 'project' && new URLSearchParams(location.search).has('from')) {
    let pending
    function waitForRoute(event) {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
      pending = event.target.closest('a.back')
      if (pending) event.preventDefault()
    }
    function resume() {
      document.removeEventListener('click', waitForRoute)
      window.removeEventListener('portfolio:route', resume)
      clearTimeout(timeout)
      if (pending?.isConnected) location.assign(pending.href)
    }
    document.addEventListener('click', waitForRoute)
    window.addEventListener('portfolio:route', resume)
    const timeout = setTimeout(resume, 2200)
  }
  const script = document.createElement('script')
  if (!offline) script.type = 'module'
  script.src = new URL(offline ? 'offline.js' : 'site.js?v=' + ver, document.currentScript.src)
  document.head.appendChild(script)
}
`)
const fonts = {
  'display.woff2': '@fontsource-variable/red-hat-display/files/red-hat-display-latin-wght-normal.woff2',
  'text.woff2': '@fontsource-variable/red-hat-text/files/red-hat-text-latin-wght-normal.woff2',
  'mono.woff2': '@fontsource/dm-mono/files/dm-mono-latin-400-normal.woff2',
}
await mkdir(dist + '/fonts', { recursive: true })
for (const [name, src] of Object.entries(fonts)) {
  await copyFile('node_modules/' + src, dist + '/fonts/' + name)
  await copyFile('node_modules/' + src.split('/files')[0] + '/LICENSE', dist + '/fonts/' + name + '.txt')
}
// SVGs loaded through <img> cannot inherit the page's web fonts.
const beautiq = dist + '/art/brand/creator-insights.svg'
const mono = await readFile(dist + '/fonts/mono.woff2', 'base64')
const card = await readFile(beautiq, 'utf8')
await writeFile(beautiq, card.replace('<style>', `<style>
      @font-face { font-family: 'DM Mono'; src: url(data:font/woff2;base64,${mono}) format('woff2') }`))
const esc = (value) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
const sitemap = []
let count = 0
async function page(lang, kind, path, id = '', alias = false) {
  const error = kind === 'error'
  const folder = alias || error ? '' : lang + '/' + path
  const root = error && (site || process.env.BASE_PATH)
    ? base
    : '../'.repeat(folder.split('/').length - 1) || './'
  const props = { lang, page: kind, id, root }
  const { title, description, content } = render(props)
  const canonical = (site?.href || root) + lang + '/' + path
  if (site && !alias && !error) sitemap.push(canonical)
  const head = error
    ? ''
    : '<link rel="canonical" href="' +
      canonical +
      '">' +
      ['ko', 'en']
        .map(
          (l) =>
            '<link rel="alternate" hreflang="' +
            l +
            '" href="' +
            (site?.href || root) +
            l +
            '/' +
            path +
            '">',
        )
        .join('')
  const html = `<!doctype html>
<html lang="${lang}" data-type="software" data-motion="swiss"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>@view-transition { navigation: auto; }</style>
<title>${esc(title)}</title><meta name="description" content="${esc(description)}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website"><meta name="page-type" content="software"><meta name="site-kind" content="software">
${site && !error ? '<meta property="og:url" content="' + canonical + '"><meta property="og:image" content="' + site.href + 'art/cover-' + lang + '.jpg"><meta name="twitter:card" content="summary_large_image">' : ''}
<meta name="theme-color" content="#ecebe7">
${!site || error ? '<meta name="robots" content="noindex,nofollow">' : ''}${head}
<link rel="icon" href="${root}mark.svg" type="image/svg+xml">
<link rel="stylesheet" href="${root}fonts.css"><link rel="stylesheet" href="${root}style.css?v=${ver}"><script defer src="${root}boot.js?v=${ver}"></script>
<noscript><style>.case-choices,.case-check,.case-help,.case-reset{display:none}.case-alternatives summary{font-size:1.12rem;text-decoration:underline}</style></noscript>
</head><body data-page="${kind}"><div id="site" data-lang="${lang}" data-page="${kind}" data-id="${id}" data-root="${root}">${content}</div></body></html>`
  const file = dist + '/' + folder + (error ? '404.html' : 'index.html')
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, html)
  count++
}
await page('ko', 'home', '', '', true)
for (const lang of ['ko', 'en']) {
  await page(lang, 'home', '')
  const legacy = dist + '/' + lang + '/workshop'
  await mkdir(legacy, { recursive: true })
  const label = lang === 'ko' ? '업무 자동화' : 'Review automation'
  await writeFile(legacy + '/index.html', `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><title>${label}</title>
<link rel="canonical" href="${site?.href || '../../'}${lang}/projects/review/">
<script>location.replace('../projects/review/' + (location.protocol === 'file:' ? 'index.html' : '') + location.search + location.hash)</script>
</head><body><a href="../projects/review/index.html">${label}</a></body></html>`)
  count++
  for (const { id } of projects) await page(lang, 'project', 'projects/' + id + '/', id)
}
await page('ko', 'error', '')
assert.equal(count, 38)
await writeFile(
  dist + '/robots.txt',
  site
    ? 'User-agent: *\nAllow: /\nSitemap: ' + site.href + 'sitemap.xml\n'
    : 'User-agent: *\nDisallow: /\n',
)
if (site)
  await writeFile(
    dist + '/sitemap.xml',
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      sitemap.map((url) => '<url><loc>' + url + '</loc></url>').join('') +
      '</urlset>',
  )
console.log(count + ' HTML files · ' + projects.length + ' projects · KO/EN')
