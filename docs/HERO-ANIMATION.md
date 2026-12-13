# Homepage video scroll animation

## Current video sequence - 13 December 2026

The homepage plays the supplied five-second movie forward and backward with
scrolling. The original centered headline, introduction and Our Story button stay
over the image. There are no additional scrolling captions, counters or prompts.

- Assets: 120 desktop WebP frames at 1600 by 900, plus 120 portrait crops at
  540 by 960, under `frames/hero-video/` and `frames/hero-video/mobile/`.
- Posters: independent first-frame images in `assets/images/hero-video-1600.webp`
  and `assets/images/hero-video-mobile.webp`.
- Runtime: static HTML, CSS and JavaScript, with locally hosted Lenis, GSAP and
  ScrollTrigger. No Node server, CDN or video processing is needed by visitors.
- Layout: centered cover fills every viewport edge. Desktop scroll length is
  300svh; phone scroll length is 260svh. Short windows allow the opening text to
  scroll into view before the animation stage pins.
- Loading: four compressed-frame requests at once, with at most 30 decoded
  desktop images or 24 decoded phone images retained. The language picker can
  reveal the page while the remaining sequence loads.
- Fallbacks: reduced motion, data saving, missing canvas or a failed first frame
  retain the independent poster. With JavaScript disabled, the original copy
  remains in normal document flow. Missing later frames are skipped.

The original MP4 and supplied instructions are preserved unchanged in
`_archive/cleanup-2026-12-13/source/`. The local archive's `manifest.json` contains
SHA-256 hashes for the originals and all superseded files. Archives are excluded
from Git and deployments; back them up separately.

## Editing and rebuilding

Edit the hero's markup in `scripts/home-video-hero.cjs` and the page authoring
helpers, styling in `video-hero.css`, and scrolling/rendering in `js/hero.js`.
Run `node scripts/render-pages.cjs --home-only` after markup changes. The sequence
configuration lives in generated `data/hero-video.js`.

`npm run prepare:hero` rebuilds frames, portrait crops, posters, the manifest and
local motion libraries from the archived source. This optional authoring command
needs Sharp, FFmpeg, GSAP and Lenis installed locally. On another machine, pass
those sources explicitly with `node scripts/build-video-hero.cjs "path/to/source.mp4"`.
The builder expects this five-second, 24-fps sequence and uses scene-specific
portrait crops; adjust it when substituting another video. Ordinary builds use
the committed assets and do not need the original video or authoring tools.

English, French and Arabic entry remains in `scripts/home-intro-markup.cjs`,
`js/home-intro.js` and `hero.css`. Selecting a language reveals the same page
without navigation. Keep approved copy in the existing content and translation
sources; see [translations](TRANSLATIONS.md).

## Preview and verification

Open the project with VS Code Live Server or run `npm run dev` and visit
`http://127.0.0.1:4173/`. No application build is required for the homepage.

Run `npm run test:assets`, `npm run test:loading`, `npm run test:hero` and
`npm run test:hero:preview` against the local server. Set `TEST_BASE_URL` to use
an existing preview such as `http://127.0.0.1:5500/`. These checks cover all six
pages' images, current frames, entry/fallback behavior, forward/reverse playback,
centered persistent copy, short windows, phone sizes and the Our Story dialog.
Generated screenshots stay in ignored `preview/`.

`npm run build:vercel` stages the same static files in `dist/` for deployment.
`npm run clean` removes only generated `dist/` and `preview/` output.

## Previous animations

The former 290-JPG London/Qatar/dinner sequence, photo builder and previous
animation guide are preserved in `_archive/cleanup-2026-12-13/legacy/`.
Restore scripts to their original paths before running them. The complete prior
implementation is also in Git commit `e3d3f73`. Original client photos and edited
source images in `src/hero-images/` remain available. The earliest portal movie
is preserved at `_archive/vid16.mp4`.
