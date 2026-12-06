# Migration Notes — Original Portfolio Audit

Source of truth: `reference/original-portfolio.html` (exact SHA-256 backup of `Ayush Anil Singh — Full-Stack Developer (2).html`).

---

## 1. Document Metadata & External Assets

- **Document Title:** `Ayush Anil Singh — Full-Stack Developer`
- **Viewport:** `width=device-width, initial-scale=1, viewport-fit=cover`
- **Fonts:** Google Fonts stylesheet loading:
  - `Bricolage Grotesque` (weights `500`, `700`, `800`)
  - `DM Mono` (weights `400`, `500`)
- **3D Library (original):** Three.js `r128` loaded from `https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js` (migrated to npm `three` package with equivalent rendering configuration).
- **External Links:**
  - `https://tpo-connect.vercel.app` (TPO Connect live deployment, `target="_blank" rel="noopener"`)
  - `https://rmos.teamparadox.workers.dev` (RMOS live deployment, `target="_blank" rel="noopener"`)
  - `https://github.com/ayush3038` (GitHub profile, `target="_blank" rel="noopener"`)
  - `https://www.linkedin.com/in/ayush-singh-169a6937b` (LinkedIn profile, `target="_blank" rel="noopener"`)
  - `mailto:ayushsingh13042008@gmail.com` (Direct email link, twice in Contact section)

---

## 2. Embedded Images Extracted

| Original Alt Text | Intrinsic Size | Format | Extracted Path | Rendering & Crop |
| --- | --- | --- | --- | --- |
| `Portrait of Ayush Anil Singh` | 597 × 911 | WebP | `/assets/portrait.webp` | `width="400" height="400"`, inside `.ph` (`aspect-ratio: 4/5`, arch `border-radius: 999px 999px 18px 18px`), `object-fit: contain; object-position: 50% 100%; filter: drop-shadow(0 10px 18px rgba(0,0,0,.35))` |
| `TPO Connect dashboard screenshot` | 1100 × 619 | JPEG | `/assets/project-images/tpo-connect.jpg` | `loading="lazy"`, inside `.vz` (`aria-hidden="true"` browser chrome frame), `width: 100%; height: auto` |
| `RMOS block planner screenshot` | 1100 × 619 | JPEG | `/assets/project-images/rmos.jpg` | `loading="lazy"`, inside `.vz` (`aria-hidden="true"` browser chrome frame), `width: 100%; height: auto` |

---

## 3. Page Structure & Semantic Landmarks

1. **Fixed WebGL Canvas:** `<canvas id="gl" aria-hidden="true">` (`position: fixed; inset: 0; z-index: 0; pointer-events: none`).
2. **Fixed Floating Navigation (`<nav id="nav">`):**
   - Brand link `<a class="lg" href="#hero">AS✦</a>`
   - Mobile toggle `<button id="mb" aria-expanded="false">Menu</button>`
   - `<ul>` with 7 section links: `Intro` (`#hero`), `About` (`#about`), `Skills` (`#skills`), `Projects` (`#projects`), `Leadership` (`#leadership`), `Education` (`#education`), `Contact` (`#contact`).
3. **Main Landmark (`<main>`):** Contains the 7 `<section>` elements directly (`main > section`), interleaved with 2 full-bleed rotated marquee divider bands (`<div class="band mq" aria-hidden="true">`):
   - **Section 1 — `#hero` (Intro / Hero):**
     - Left column: `<h1 id="nm" aria-label="Ayush Anil Singh">` split across 3 `.ln` lines (`AYUSH`, `ANIL`, `SINGH`), `.st` floating badges (`FULL-STACK DEVELOPER`, `COMPUTER ENGINEERING STUDENT`, `TPO COORDINATOR`), `.head` subheadline, intro paragraph, `.btns` (`Explore projects ↓` -> `#projects`, `Contact me` -> `#contact`).
     - Right column: `.pw[data-s=".06"]` containing `.ph#ph` portrait arch + `.rb` rotating circular SVG badge (`FULL-STACK DEVELOPER • TPO COORDINATOR • ` on `#cp`).
     - Bottom cue: `<div class="cue mono">Scroll ↓</div>` (hidden below 900px).
   - **Marquee Band 1:** `FULL-STACK DEVELOPER ✦ TPO COORDINATOR ✦ COMPUTER ENGINEERING ✦ QUASAR 5.0 ✦` (`data-d="-1"`).
   - **Section 2 — `#about` (About):**
     - `.tag.mono.rv` (`About`), `<h2>` (`Learning by building.`), `.ab.rv.l` lead statement with `<em>coordination problem</em>`, `.rv.r` paragraph, `.fc.rv` 4-card grid (`Focus`, `Studying`, `Learning`, `Based in`).
   - **Section 3 — `#skills` (Skills):**
     - `.wrap` with `max-width: none`, `.tag.mono.rv` (`Technical skills`), `<h2>` (`The toolkit.`), 4 `.sr` skill marquee rows (`Programming` `.g0`, `Frontend` `.g1`, `Backend & database` `.g2`, `Tools` `.g3`), and `.lrn.mono.rv` (`Currently learning → Java`).
   - **Section 4 — `#projects` (Projects):**
     - `.tag.mono.rv` (`Featured projects`), `<h2>` (`Two things I’ve built.`).
     - `<article class="pj a">`: `TPO Connect` (blue card, sticky `top: 11vh`, tech stack tags, Vercel link, `.vz` screenshot frame).
     - `<article class="pj b">`: `RMOS` (orange card, sticky `top: 11vh`, tech stack tags, Cloudflare Workers link, `.vz` screenshot frame).
   - **Marquee Band 2:** `TPO CONNECT ✦ RMOS ✦ REACT ✦ SPRING BOOT ✦ SUPABASE ✦` (`data-d="1"`, `transform: rotate(1.4deg)`).
   - **Section 5 — `#leadership` (Leadership & Experience):**
     - `.tag.mono.rv` (`Leadership & experience`), `<h2>` (`Beyond the classroom.`).
     - Two `.ld` timeline rows (`01` `TPO Coordinator` `.rv.l`, `02` `QUASAR 5.0` `.rv.r`).
   - **Section 6 — `#education` (Education & Certification):**
     - `.tag.mono.rv` (`Education & certification`), `<h2>` (`Always learning.`).
     - `.eg` 2-column grid: `.eb.x.rv.l` (lime card: `B.E. Computer Engineering`), `.eb.y.rv.r` (pink card: `Python Full Stack Development`).
   - **Section 7 — `#contact` (Contact):**
     - `.big.mq` marquee (`LET’S BUILD` / outlined `SOMETHING`, `data-d="-1"`), intro `.rv` paragraph, `.mail.rv` email link, `.lk.rv` CTA buttons (`GitHub ↗`, `LinkedIn ↗`, `Email ↗`).
4. **Footer (`<footer>`):**
   - `© 2026 Ayush Anil Singh`
   - `Computer Engineering · VPPCOE, Mumbai`

---

## 4. CSS Variables, Breakpoints & Visual Rules

- **CSS Custom Properties (`:root`):**
  - `--bg: #efe9dc`
  - `--ink: #111`
  - `--blue: #2d3bff`
  - `--or: #ff5b22`
  - `--lime: #ccff3b`
  - `--pk: #ffa3dc`
- **Safe-area Insets:** `padding-top: env(safe-area-inset-top, 0px)` and `padding-bottom: env(safe-area-inset-bottom, 0px)` on `:root`; `#nav` top offset `calc(14px + env(safe-area-inset-top, 0px))`; `footer` bottom padding `calc(26px + env(safe-area-inset-bottom, 0px))`.
- **Breakpoints:**
  - `@media (max-width: 860px)`: Full-width nav (`calc(100% - 28px)`), `.lg` pushed left via `margin-right: auto`, `#mb` button visible, `#nav ul` converted to dropdown panel (`top: calc(100% + 10px)`, `border-radius: 18px`, `box-shadow: 6px 6px 0 var(--ink)`), shown when `#nav.open`, nav links `20px`.
  - `@media (max-width: 900px)`: `.hg`, `.pj`, `.eg` collapse to `1fr`; `.pw` `max-width: 320px; margin: 10px auto 30px; order: -1`; `.pj` switches from `sticky` to `position: relative; top: 0`; `section` padding `100px 20px`; `.sr` negative margin `-20px`; `.cue` hidden.
  - `@media (prefers-reduced-motion: reduce)`: Disables animations (`animation-duration: .01s !important; animation-iteration-count: 1 !important`), disables transitions, sets `scroll-behavior: auto`, forces `.rv` (`opacity: 1; transform: none`) and `h2 b` (`transform: none`).
- **Note on unused CSS classes:** `.orb`, `.core`, `.orb b`, `.pls`, `.pl` and `@keyframes pulse`, `orb`, `bob` are defined in the original CSS although not present in the original HTML markup; retained in `src/styles/global.css` for strict parity.

---

## 5. Animations, Observers & Interactive JS Logic

1. **Mobile Navigation:**
   - `#mb` click toggles `.open` on `#nav` and updates `aria-expanded`.
   - Clicking any `#nav ul a` closes the menu (`.open` removed, `aria-expanded="false"`).
2. **Hero Letter & Heading Word Splitting:**
   - Each character in `#nm .ln` becomes `<i style="--d:${200 + 60 * li}ms">{char}</i>`, animated via `@keyframes rise` (`0.9s cubic-bezier(.2,.9,.2,1)`).
   - Each word in `h2` becomes `<span class="w"><b style="--d:${k * 90}ms">{word}</b></span>`, revealed when `.in` is added to `h2`.
3. **Scroll Reveal (`IntersectionObserver`):**
   - Observes `.rv, h2` with `{ threshold: 0.2 }`. Adds `.in` on intersection and unobserves.
4. **Marquees (`.mq`):**
   - Measures single-pass track width (`m.w`), duplicates track children until `track.scrollWidth >= innerWidth + m.w * 2` (max 8 additions), updates on `document.fonts.ready` and `resize`.
   - `requestAnimationFrame` advances offset by `d * (0.8 + Math.abs(v) * 0.3)` (scroll-velocity reactive) unless `prefers-reduced-motion` is active, applying `translate3d(x, 0, 0)` to `.tr`.
5. **Active Section Tracking:**
   - On each animation frame, finds the last `section` in `main > section` where `scrollY + innerHeight * 0.5 >= section.offsetTop`, toggling `.on` on the matching `#nav ul a`.
6. **Pointer Interactions (`pointermove`, passive):**
   - Updates normalized coordinates `(mx, my)`, client coordinates `(px, py)`, and target portrait tilt `(tx = mx * 10, ty = my * 8)`.
   - Hero letters within `230px` of pointer (when `scrollY < innerHeight` and `!RM`) translate up (`-p * 22px`), rotate (`p * -7deg`), scale (`1 + p * 0.14`), and turn `var(--blue)` when `p > 0.45`.
   - Portrait container `#ph` smoothly lerps `--rx` and `--ry` (`0.08` easing) for 3D tilt.
7. **Parallax & Sticky Project Stacking:**
   - Elements with `[data-s]` (`.pw`) translate vertically by `-(rect.top + rect.height/2 - vh/2) * s`.
   - Project cards `.pj` (when `innerWidth >= 900`) scale down to `1 - 0.06 * k` and rotate `-k * 1.5deg` as the next `.pj` card scrolls up over them.
8. **Three.js Background (`#gl`):**
   - `WebGLRenderer({ canvas, antialias: !MOB, alpha: true })`, DPR capped at `Math.min(devicePixelRatio, MOB ? 1.5 : 2)`.
   - `PerspectiveCamera(35, aspect, 0.1, 50)` at `z = 12`.
   - Studio environment map generated via `PMREMGenerator` from a scene with `0xb9b2a4` background and 5 emissive-like `MeshBasicMaterial` light planes.
   - 7 geometries (Sphere, Torus, TorusKnot, Icosahedron, Octahedron, Cone, Cylinder) and 6 colors (`0x2d3bff`, `0xff5b22`, `0xccff3b`, `0xffa3dc`, `0x111111`, `0xdddddd` metallic), `N = MOB ? 10 : 14` meshes.
   - Staggered pop-in (`RM ? 0 : 500 + i * 90` ms).
   - 7 section-specific layout functions `LAY[0..6]` position shapes relative to viewport half-width/half-height `(hw, hh)`, with sinusoidal float, pointer repulsion within `2.4` world units, scroll-velocity scaling, and continuous X/Y rotation.
   - Paused when `document.hidden` is true.
   - Note on Three.js version upgrade (`r128` -> current `three`): `R.outputEncoding = THREE.sRGBEncoding` is updated to `R.outputColorSpace = THREE.SRGBColorSpace` (and lighting/toneMapping verified against `reference/original-portfolio.html` to match brightness and color).
