# glasshourproductions.com

The website of Glass Hour Productions. Vite, three.js, GitHub Pages.

| Path | What |
|---|---|
| `index.html` + `src/live/` | The public front page. Written by `tools/golive.py`; never edit by hand. |
| `staging-v3/index.html` + `src/v3/` | Where changes are made and looked at. |
| `public/` | CNAME, robots.txt, icons, pictures and films |
| `tools/gate.py` | Checks the build before it ships |

```bash
npm install
npm run dev              # http://localhost:5192/
python tools/golive.py   # copy staging-v3 onto the front page
npm run build
npm run gate
```

A push to `main` builds and publishes the site.

© 2026 Glass Hour Productions. All rights reserved.
