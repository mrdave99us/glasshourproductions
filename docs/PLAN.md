# Plan

## Done (2026-09-03)

- Discovery: domain parked on GoDaddy DNS, no hosting in Paul's account (see HOSTING-DNS.md).
- Project scaffold: Vite 8 multi-page, TypeScript, React 19 for `/staging/`, three.js.
- Coming-soon page: plain, 3 KB, no script, no fonts. Email link to glasshourproductions@gmail.com.
- Staging skeleton: React shell (header, hero, Work/About/Contact frames, footer) with the
  glass hourglass WebGL hero. noindex + robots Disallow.
- Gate + headless sweep tooling. GitHub Pages workflow. Share card.
- Deployed: repo github.com/mrdave99us/glasshourproductions, Pages source = GitHub Actions,
  custom domain glasshourproductions.com saved (DNS check pending the GoDaddy records).

- DNS switched by David 2026-09-03; LIVE at https://glasshourproductions.com/ with Enforce HTTPS on
  (every page and asset 200, certificate valid, www redirects to the apex).

## Needs Paul

- The one line under "Coming soon." and whether the Gmail address is the one he wants public.
- What Glass Hour Productions does, in his words, and the three pieces of work to show first.
- Logo or wordmark if one exists (the hourglass glyph is a stand-in).
- Socials to list.

## Next

1. Paul's brief (above).
2. Direction for the real site in `/staging/`: the hourglass is one candidate moment; the
   page shell is ready for whatever he wants.
3. When the real site is ready: it moves to `/`, the coming-soon page retires, and
   `/staging/` becomes the next version's home.

## Plan update 2026-09-04 (Claude, end of the night shift)
**Where it stands.** Live at glasshourproductions.com (GitHub Pages, HTTPS enforced) with the plain coming-soon page; /staging/ carries pass one (Paul's lockup, the glass hourglass, VISION / SCOPE / WORKED sections, empty sample galleries, noindex). Paul's brief and logo are in `docs/PAUL-BRIEF-2026-09-03.md`. He signed off for the night.

**Next.**
1. Pass two when Paul sends design examples; every revision gets a done-note email on the thread (standing rule).
2. Sample galleries fill from his work through `src/staging/samples.js` (contract-tested).
3. Keep /staging/ noindex until he says the word; then it becomes the site.
