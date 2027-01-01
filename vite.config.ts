import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync, writeFileSync } from 'node:fs'

// Every link in the menu with a data-to gets an address of its own (/web-design): the same page, opened at that section.
const sections = () => ({
  name: 'section-addresses',
  closeBundle() {
    const html = readFileSync('dist/index.html', 'utf8'), site = 'https://glasshourproductions.com/', names: string[] = []
    const put = (from: string, to: string, page: string) => { if (page.split(from).length !== 2) throw new Error('expected once: ' + from); return page.replace(from, () => to) }
    for (const [, url, id, label] of html.matchAll(/<a (?:class="start" )?href="([a-z-]+)" data-to="(\w+)">([^<]+)<\/a>/g)) {
      let page = put('<title>Glass Hour Productions | Web Design &amp; Creative Consulting</title>', `<title>${label} | Glass Hour Productions</title>`, html)
      page = put('<meta property="og:title" content="Glass Hour Productions | Web Design &amp; Creative Consulting">', `<meta property="og:title" content="${label} | Glass Hour Productions">`, page)
      page = put(`<meta property="og:url" content="${site}">`, `<meta property="og:url" content="${site}${url}">`, page)
      page = put('</body>', `<script>if(!location.hash)document.getElementById('${id}').scrollIntoView()</script>\n</body>`, page)
      writeFileSync(`dist/${url}.html`, page); names.push(url)
    }
    if (names.length !== 6) throw new Error('expected six section addresses, got ' + names)
    // a wrong address, or one with a slash at the end, finds its way home
    writeFileSync('dist/404.html', `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Glass Hour Productions</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#07080a;color:#f3f4f6;font:18px/1.5 system-ui,sans-serif}a{color:inherit}</style><script>const p=location.pathname.toLowerCase().replace(/\\/+$/,'').slice(1);if(${JSON.stringify(names)}.includes(p))location.replace('/'+p)</script></head><body><p>That page is not here. <a href="/">Go to Glass Hour Productions</a></p></body></html>\n`)
  },
})

// Multi-page build: / is the public site, already built, in public/ (written there by tools/golive.py),
// /staging/ is the React + three.js skeleton the real site grows in.
export default defineConfig({
  plugins: [react(), sections()],
  base: '/',
  build: {
    target: 'es2020',
    rollupOptions: {
      input: {
        staging: 'staging/index.html',
        stagingV2: 'staging-v2/index.html',
        stagingV2Catalog: 'staging-v2/catalog/index.html',
        stagingV2Preview: 'staging-v2/preview/index.html',
        stagingV2Cart: 'staging-v2/cart/index.html',
        stagingV2Order: 'staging-v2/order/index.html',
        stagingV2Account: 'staging-v2/account/index.html',
        stagingV2Apps: 'staging-v2/apps/index.html',
        stagingV3: 'staging-v3/index.html',
      },
    },
  },
  server: { port: 5192, strictPort: true },
})
