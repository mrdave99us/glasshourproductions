# glasshourproductions.com

Paul Mullay's production company site. Started 2026-09-03 (David: "coming soon site and a
staging skeleton... get the boring parts out of the way").

## What is here

| Path | What |
|---|---|
| `index.html` + `src/coming-soon/` | The live coming-soon page. Plain HTML + one CSS file, no fonts, no script. 3 KB. |
| `staging/index.html` + `src/staging/` | The staging skeleton at `/staging/`: React shell, three.js hero (`glass-scene.ts`), noindex. |
| `public/` | CNAME, robots.txt, favicon.svg, og.png (share card), .nojekyll |
| `tools/gate.py` | Build gate: dashes, placeholders, links resolve, coming-soon has no script and stays under 24 KB, staging noindex, CNAME/robots shipped |
| `tools/shoot.cjs` | Headless Edge sweep (no deps): shots + a JSON truth line per page; `card` mode renders `tools/card.html` to `public/og.png` |
| `tools/card.html` | The 1200x630 share card source |
| `.github/workflows/pages.yml` | Build on push to `main`, deploy to GitHub Pages |
| `docs/HOSTING-DNS.md` | Where it is hosted, the DNS records, how to roll back |
| `docs/PLAN.md` | State and next steps |

## Commands

```bash
npm install
npm run dev          # Vite dev server, http://localhost:5192/ and /staging/
npm run build        # dist/
npm run gate         # python tools/gate.py over dist/
npm run serve        # preview dist/ on :8092 (the sweep needs this running)
npm run shoot        # node tools/shoot.cjs -> shots/*.png + truth lines
node tools/shoot.cjs card   # re-render the share card to public/og.png
```

## Rules

- No em or en dashes anywhere in copy (the gate fails the build).
- The coming-soon page stays plain: no script, no web fonts. It is the page that has to load instantly.
- `/staging/` is where the head-turning work goes (WebGL, React). It is noindex and linked only from the footer.
- Deploy = push to `main`. GitHub Actions builds and publishes; nothing is uploaded by hand.
- Headless captures: never retry a hung capture; the tool kills only its own browser tree.

## Paul's reference sites (Dec 13 2026: "study these for style and ideas"; he meets DAVID-8 that night to start the real site)
Pictures: review/refs_1213/<site> and <site>_scroll (sheet_desk.jpg shows a whole page). Studied from stills and code, not watched moving.
- merge.ai (big agency): near-black green #133B34, paper #EAE8E3, mint accent; Epilogue + Fraunces. Opens on a scroll-driven aerial film with one "We are..." sentence per screen; menu rows each carry a one-line promise; work = tilted cards with a result headline, filters. Borrow: one thought per screen over our own footage. Avoid: 9,000 px of scroll before any work.
- sidescreative.com (one-man studio, Doylestown PA; the closest match to Glass Hour): royal blue, cyan accent #32D4FF; heavy Foco + Work Sans. First screen holds headline ("Design with horsepower"), one-sentence pitch, Start a project, Google stars, a client quote AND the first work card. Then "Meet Dan: no account managers", a "currently building" list, just launched, logos, eight services as single words, a retainer with a public price ($2,500/month, 15 hours), FAQ with "how much does a website cost". Phone hero is a swipeable work card. Avoid: seasonal decorations, all-blue page fighting the client work.
- evergreensites.co (NJ lead-gen shop): black #050505 with greens; Literata italic serif. One page, no nav, numbered sections (01 | Testimonials...), ends in a three-step enquiry form. Borrow: the stepped form, numbered labels, testimonials before services. Avoid: no portfolio, template neon icons.
- luxurylloyd.com (small UK luxury agency): pure white and black, no accent; Hedvig Letters Serif + Lato Light. Reads like a letter: candid, funny copy, founder portrait and quote ("no account managers straight out of college"), Pricing / Competitors / FAQ pages as trust. Borrow: the founder's plain voice, restraint so the work gives the colour. Avoid: small type, long centred paragraphs.
- cremebrands.com (boutique branding studio): cream #EFEBE2, charcoal, taupe; Saol Display Light + Riggs Extended wide caps. Full-bleed photo of the designer at work, rotating headline word, thin rules across the page as a signature, a two-door split (Branding | Websites), launches carousel, client-outcome statistic, portfolio filtered by industry. Avoid: pop-ups, reveal animations on everything.
- americaneagle.com: NOT SEEN (the site blocks automated visits). Ask Paul what he likes about it.
- COMMON (his taste): confident plain first-person voice with a dig at big agencies ("you deal with us"); short benefit headlines, not service lists; low density, one idea per screen; ONE colour field with one accent, or neutral with none, never multi-coloured; a characterful display face (serif on four of five) against a plain text face, small wide-spaced caps for labels; proof early (stars, quotes, logos); work in device mock-ups or cards; one repeated call to action; two are open about money.
- FORKS for Paul to choose: dark and saturated vs light and editorial; cinematic scroll vs still page; agency "we" vs personal "Paul"; prices shown vs hidden; bold sans vs fine serif; how the two sides of Glass Hour (web vs film/music) share the home page (Creme's two-door split is the model).
- Nothing designed yet. Next: ask Paul the forks, then show a few quick directions before building (do not guess the whole thing).

## V3 (started Dec 17 2026, Paul on the DAVID-8 line)
Paul: "start from scratch in a V3. A super clean white site with websites featured on desktop and mobile" (his two Paul Noir mock-ups:
a monitor with a phone in front, and the whole desktop and mobile pages laid flat side by side), "interactive, with creative ways to
view them". First six: Hollywood Nights, Magical Mystery Doors, Blue Raven, Wide Awake, Lost In Paris, Go Go Gadjet. Plus a Novelties
section (the LIP pinball table and other website additions). V2 (the shop) is left as it was; Paul did not ask to remove it.
- Page: `staging-v3/index.html`, `src/v3/` (site.css, home.js, sites.js = data and the pure rules), live at /staging-v3/ (noindex).
- Pictures: real screen-by-screen captures of the live sites (scrollshots.py at 1440x900 and 390x844) in review/v3_frames,
  turned into public/v3/sites by `tools/v3_assets.py` (drops repeated screens). Recapture a site, rerun that, rebuild.
- Views: drawn monitor + phone that scroll together screen by screen; "Full page" lays both captures flat (his first mock-up);
  "Use it live" puts the real site in the frames, only for Blue Raven, Wide Awake and Lost In Paris. Hollywood Nights, MMD and
  Go Go Gadjet refuse to be framed (X-Frame-Options: SAMEORIGIN); allowing glasshourproductions.com on those three would make them live too.
- Checks: `node scripts/v3Test.mjs` (same module as the page), gate, and scripts/v3_probe.js run through pagefilm.py (clicks every
  control and reads the state back). Looked at 1440x900, 3440x1440 and 390x844.
- Known: Lost In Paris on a phone opens on a screen that is pulled up by touch, so its phone capture is one screen. Wide Awake is one
  screen by design. Captures are screens, not one seamless page (pinned and scroll-driven sites cannot be captured seamlessly).
- NOT checked: a real phone, Safari/Firefox, the pinball table played inside the page, mouse-wheel feel inside the screens.
- Waiting on Paul: the headline and the words (mine, plain, first pass), "we" or "Paul", whether film and music belong here,
  whether the six want case-study pages, more novelties to add.

### V3 turntable (Dec 17 2026, 8:10 PM, Paul)
Paul: the big screen should be a LAPTOP and look real ("more people have them"); the switch between sites "needs to be the
impressive part", like a lazy susan spinning each site into place; "our mechanisms and visuals on this site have to be off the charts".
He chose the turntable + lid idea (of four offered: turntable, lid, revolve, line-up).
- `src/v3/turntable.js` (three.js, loaded only when needed): six laptop and phone pairs on one platter. Picking a name turns the
  platter the short way round; lids lift and phones turn to face front as a station arrives (all driven by one angle, rules in sites.js).
  Drag or flick the platter to spin it. Arrows and arrow keys slide the next capture up both screens. Draws only while moving.
- The flat drawn frames remain as the fallback (no WebGL, or reduced motion). "Use it live" is hidden in the 3D view for now.
- Checks: v3Test.mjs covers the turning rules; scripts/v3_tt_probe.js through pagefilm.py picks, steps, drags and reads state back
  (about 60 frames a second on the studio card). Looked at 1440x900 and 390x844 at rest and mid-turn.
- This is a ROUGH for Paul to judge the motion. The laptop is built from simple shapes; a properly modelled one (Blender) is the next
  step if he likes the mechanism. NOT checked: a real phone or a weak laptop (speed), Safari, 3440 wide, dragging by real hand.

### V3 turntable, second pass (Dec 17 2026, 8:25 PM)
Paul liked the rough and asked: can it be bigger for "use it live", what do I like and dislike, should it be centered. He agreed with
every dislike I listed ("was going to mention a few of those things"). Done in this pass:
- Centered: the platter is the whole first screen, full width, names in a row beneath it with a one-line caption.
- Use it live: the camera pushes in square on to the laptop (or the phone) and the real site is laid exactly over the screen
  (about 1080 px across on a 1440x900 window, was 790). Blue Raven, Wide Awake, Lost In Paris only (the other three refuse framing).
- Weight: the platter angle rides a spring (push off, small overshoot, settle); a drag hands its speed to the spin.
- Lids and phones ride their own softer spring, so they open a beat after arriving. Waiting laptops stay ajar with screens glowing.
- Stations closer together (no empty middle mid-turn), phones on a small dock leaning back and lying back while waiting,
  the camera drifts a little against the turn.
- STILL TO DO, in the order agreed: properly modelled laptop and phone (the "look real" request), then polish.
- NOT checked: a real phone or slow laptop, Safari, 3440 wide for this layout, the drag by a real hand, sound in a live site.

### V3 turntable, third pass (Dec 17 2026, 8:40 PM)
Paul: would it be slicker with no grey lip, "just spun like some alien thing"; can the laptop be bigger or zoom when it is centered
(he liked how big the screen was on the first flat monitor); "will that ruin what we are building?" My answer: no, both help. Done:
- No visible platter at all. The sites turn on nothing; soft shadows are the only sign of a floor.
- The camera pulls back while the platter turns and pushes in once a site has landed (screen about 540 px across at 1440x900, was 385).
- Headline made compact so the turntable and the names share the first screen.

### V3 realistic devices (Dec 17 2026, 8:51 PM, Paul: "Ok nice! I like it")
Motion approved, so the agreed next step: `src/v3/devices.js`. Laptop and phone rebuilt to real proportions in centimetres: slabs with
true rounded corners and a fine bevel, a lettered deck with speaker grilles and trackpad, hinge, feet, ports, a camera dot, rounded
screen corners, a faint glass sheen, and the Glass Hour hourglass as a mirror inlay on each lid back. Phone: titanium frame, camera
island and lenses, side buttons, rounded screen, on a small dock. Still drawn in the page (no model files to load).
- NOT checked: a real phone or slow laptop (the models are heavier than the rough ones), Safari.
- If Paul wants them more real still: a Blender-modelled pair with baked lighting is the step after this.

### V3, Dec 17 2026, 9:04 PM (Paul)
Paul: he could not see the hourglass on the lids; should the side laptops and phones be more faded; and he is thinking about an
ALTERNATE version where the laptop and phone sink into the floor and a new one comes in from the top. Done:
- Lid mark is now dark chrome and larger, so it shows on the silver.
- Waiting devices fade back much further once a site has landed (the back ones disappear).
- "Drop" variant beside the turntable (a Turntable | Drop switch under the stage, or ?move=drop): the pair sinks through the floor
  (cut off at floor level), the stage is empty for a beat, the next laptop falls in, lands with a small bounce and opens, and the
  phone follows a beat later. Their shadows arrive on the floor first. Live view and the screen arrows work in both.
- The switch is there for Paul to COMPARE. Once he picks one, remove the switch (or keep both if he says so).
- NOT checked: a real phone, Safari, the drop at phone size.

### V3, Dec 17 2026, 9:12 PM (Paul)
Paul: "No the spin is better" (the Drop variant is REJECTED; its switch is removed, the code stays unused in turntable.js as setMode).
"The bottom of the laptop is too thick" and "can it zoom in even further, so the screen is bigger". Done:
- Laptop base thinned from 1.12 to 0.7 cm, lid, hinge and ports to match.
- Landed view: the camera comes down and in, the phone stands close beside the laptop's front corner, the stage is taller.
  Laptop screen about 630 px across at 1440x900 (first turntable 385, second 540). The whole laptop stays in the picture.

### V3, Dec 17 2026, 9:24 PM (Paul)
Paul: "This is a good size" (the landed laptop). He wants all the important details in the frame: headline on top with the line
"Glass Hour designs and builds sites that are fun and create an emotional connection" (he asked for a better way to say it),
the band names along the bottom of the frame, and asked where the other details can go. First proposal, live:
- Line under the headline: "Glass Hour designs and builds websites that are fun to use and hard to forget." (mine; alternates offered, HIS CALL).
- Names sit directly under the stage. The site's kind, one-line description and "Visit <address>" are pinned to the stage's upper
  left corner; the screen arrows and counter, Use it live and Full page to its upper right. Below 1100 px wide they stack under the names.
- Waiting on Paul: the wording of that line, and whether the corner labels are where he wants the details.

### V3, Dec 17 2026, 9:32 PM (Paul)
Line under the headline, PAUL'S CHOICE: "Glass Hour designs and builds websites that feel like you, and are fun for everyone who visits."
(He wants it to say the sites have a fun factor and an emotional connection for the client.)
He asked what can make the fonts and buttons in the top section fun and interesting while keeping the simple clean look. First pass, live:
- The headline's letters swell in weight toward the pointer, and one swell crosses the line when the page opens.
- One underline for the six names that rides the platter's own angle (glides, overshoots, settles, follows a drag).
- The hourglass in the corner turns over with every site change. The corner label slides in fresh. Arrows nudge on hover.
- Caught by looking: my change shifted the names row 96 px down (an old `top` came alive); fixed.
- NOT checked: how the headline swell FEELS by hand (tested by synthetic pointer only), touch devices (no pointer hover there).

### V3, Dec 17 2026, 9:43 PM (Paul)
- The playful touches in the top section: "Leave it for now. We'll come back to that." (They stay as they are; do not add more until he returns to it.)
- Full page view REJECTED ("I'm not liking the full page feature that much. Can we just go right for use it live"). Button, dialog and code removed.
- Use it live is the one action, a solid black button in the stage's upper right. For Hollywood Nights, Magical Mystery Doors and
  Go Go Gadjet the same button reads "Open it live" and opens the site in a new tab, because those three send X-Frame-Options: SAMEORIGIN
  (Apache, set on the hosting, not in any project file here). To make them live inside the laptop like the others, the hosting must send
  `Content-Security-Policy: frame-ancestors 'self' https://glasshourproductions.com` and drop X-Frame-Options, on those three sites.
  That needs the hosting login (no tool on Paul's line reaches it): DESK job. Then set live:true for the three in src/v3/sites.js.

- Dec 17 2026, 9:46 PM, Paul: the Blue Raven picture is to be the FIRST image after its animated intro ("America's Number One Tribute Agency"), not the Eaglemania roster slide. Done for laptop and phone (tools/v3_assets.py takes _br0 shot 2).

### V3 lights out (Dec 17 2026, 9:55 PM, Paul)
Paul: the bottom "Novelties" section will be very different and not called that (leave it; he will come back to it). What he wants now:
"a dramatic change from light to dark. What's the most intriguing switch you can create?" Built, live:
- Scroll down from the turntable and the room's lights go out over the first quarter screen of scroll. The page goes from white to
  near black, the laptops and phones fall into silhouette, and the screens are the only light left. The laptop's deck is lit by its
  own screen, in that site's overall colour (a point light fed by the screen's average colour). Scroll back up and the lights return.
- One number drives everything (--d, 0 day to 1 night): every page colour is a CSS mix of its day and night value, and the 3D room
  (sun, surroundings, fog, shadows, glow) follows the same number through turntable.setDark().
- Waiting on Paul: whether this is the switch he wants; the dark section's real content and name.
- NOT checked: a real phone, Safari (color-mix needs Safari 16.2 or later), live view while dark, the turn while dark on film.
- Also waiting: the hosting change for MMD only (Hollywood Nights and Go Go Gadjet done Dec 17 10:15 PM, see below) (Paul: "we'll come back to this"), the playful top touches ("leave it for now").

- Dec 17 2026, ~10:15 PM (desk, David): FRAME CHANGE DONE for two of the three. Hollywood Nights: the band's own .htaccess
  (source HollywoodNightsPitch/tools/live/.htaccess, same edit in live/public_html, saved to the server by cPanel, read back)
  now sends `Content-Security-Policy: frame-ancestors 'self' https://glasshourproductions.com https://www.glasshourproductions.com`
  instead of X-Frame-Options SAMEORIGIN; old copies in HollywoodNightsPitch/_removed/2026-12-17. Go Go Gadjet: the header came from
  WordPress, so a Code Snippet (id 23, "DAVID-8 frame rule for Glass Hour showcase", source ggg/tools/d8_frame_snippet.php) removes
  X-Frame-Options and sends the same CSP; page cache cleared. Undo = deactivate snippet 23 + clear cache. sites.js: both now
  live: true (commit 050e5db); seen playing inside the laptop on the live staging-v3. STILL "Open it live": Magical Mystery Doors.
  Its SAMEORIGIN comes from our MMD hardening mu-plugin (MMD-Security/mmd-hardening.php, line 171) on Jeff's GoDaddy cPanel, which
  no key here reaches, and MMD has no Code Snippets plugin. Needs that one line changed in cPanel File Manager by Paul or Dave.
