# Website change log

## 13 December 2026 - Full-width scroll video hero and cleanup

- Replaced the photo sequence with the supplied movie, using 120 desktop and
  120 portrait WebP frames, independent posters and locally hosted motion libraries.
- Kept the original centered headline, introduction and Our Story button over
  the entire animation, with no extra scrolling captions, counters or prompts.
- Filled the viewport without borders across desktop, ultrawide and mobile
  screens; preserved short-window scrolling, static fallbacks and Live Server support.
- Archived the unchanged MP4, supplied instructions, 290 superseded JPG frames,
  old photo builder and temporary inspection output with a local hash manifest.
- Updated the authoring and deployment checks to use the current WebP sequence.
  The prior implementation remains recoverable from Git commit `e3d3f73`.
- Validation passed: production build, all six pages' images and 240 animation
  frames, six responsive Live Server cases in three languages, full-width canvas
  checks through 3440 pixels, and all 295 archive hashes.

## 2 December 2026 - Correct name to Otium Group International

- Applied the corrected word order to all six pages, English/French brand strings,
  page titles, social metadata, logo labels, opening screen and inquiry messages.
  The natural Arabic name remains مجموعة أوتيوم الدولية.
- Corrected the logo subtitle to GROUP INTERNATIONAL, with a new filename and
  cache version shared by every logo placement.
- Preserved the superseded brand's prompt and verification records as history.
- Validation passed: production build, all 65 paragraphs and six responsive pages
  in three languages, images and animation frames, mocked contact submissions,
  translated brief downloads, logo previews, and a clean deployable brand scan.

## 2 December 2026 - Otium International Group

- Renamed the group throughout the six pages, English/French/Arabic translations,
  page titles and social metadata, logo labels, language entry and contact inquiries.
- Replaced the logo subtitle with INTERNATIONAL GROUP and refreshed its asset URL.
- Updated Our Name in the About page and Our Story dialog in all three languages
  to explain International while preserving the Otium explanation.
- Retained the original document path and hash for provenance; the current copy
  includes this requested rebrand.
- Validation passed: production build, all 65 paragraphs in three languages,
  six responsive pages, images and animation frames, contact payloads and local
  brief downloads, seven local browser origins, and a clean deployable brand scan.

## 18 November 2026 - Repository and local folder cleanup

- Removed superseded About/story helpers, the old portal-frame extractor and the
  obsolete brand check; current authoring and verification workflows remain intact.
- Moved intermediate concept data to an authoring-only module outside deployment.
- Removed four unused WebP aliases while keeping their original photos and all
  hero-animation frames. The intermediate authoring stage reuses current images.
- Archived the original Word document and retained client photography and backups.
- Added `npm run clean` for generated builds and previews, with workspace path and
  symlink guards. Runtime files and all 290 animation frames remain unchanged.
- Validation passed: SHA-256 preservation of all 357 retained runtime files, exact
  regeneration of six pages, all 65 client paragraphs, desktop/mobile navigation in
  three languages, images, frame-loading fallbacks and the Vercel production build.
- Previous source commit: `e6436d6`; removed tracked files remain in Git history.

## 18 November 2026 - Homepage company navigation

- Fixed the Productions and Events cards to open their pages directly. Removed
  the company-dialog click interception and duplicated hidden company copy.
- Retained the Our Story dialog and all company text on the destination pages.
- Fixed the slideshow play/pause button needing a second click after focus changed
  by keeping its icon stable when restarting the timer.
- Made page transitions honor reduced-motion settings without starting an animation.
- Expanded navigation checks to follow links by mouse, keyboard and mobile tap,
  including header/footer/mobile links, browser Back and all three languages.
- Validation passed: navigation, all 65 client paragraphs, images and frames,
  language entry, mocked form submissions, both slideshows and service carousels
  down to 320 pixels, actual Mux playback and cleanup, and the Vercel build.

## 18 November 2026 - Complete client website text

- Applied all 65 non-empty paragraphs and placement instructions from the supplied
  Word document, with exact English copy and complete French and Arabic translations.
- Updated the homepage, Our Story and About page, Productions and Events pages,
  company directory, shared identity, office cities, metadata and inquiry branding.
- Added Productions and Events dialogs while preserving full-page links, the
  approved logo, photography, animation frames and video portfolio.
- Removed the obsolete rule that stripped international positioning from copy.
- Added a source-document hash and paragraph-by-paragraph coverage report. See
  [the content update guide](CLIENT-CONTENT-UPDATE.md).
- Validation passed: 65/65 document paragraphs, all three languages, six responsive
  pages at widths down to 320 pixels, dialog controls and focus restoration, asset
  and navigation checks, local inquiry downloads, and the production build.

## 17 November 2026 - Approved earthy logo and folder cleanup

- Applied the approved earthy-gradient logo to the shared website asset. Retained
  the sculptural I, original lettering and depth; removed the airplane and extended
  NEXUS GROUP across the wordmark.
- Regenerated the browser icon from the approved I and versioned brand URLs to refresh
  cached images. Navbar and page sizing were retained.
- Kept one approved brand presentation and its generation directions in `docs/brand/`.
- Archived the loose original PNGs, client photo ZIP, and all previous logo concepts.
  Kept the organized photo-review folder in place because the media scripts use it.
- Created a complete ZIP of the previously committed site plus separate previous
  logo/favicon copies and hashes before editing. Backup location:
  `_archive/brand-update-2026-11-17/`.
- Previous source commit: `0c31430a7314f6916e774905afe887719305b94e`.
- Per-file source/destination paths and verification hashes are in
  [the brand manifests](brand/README.md). Recovery: [ROLLBACK.md](ROLLBACK.md).
- Validation: production build, all six pages and 290 frame files, approved asset hash,
  and unchanged navbar/logo dimensions at 1440, 390 and 320 pixels. Detailed results:
  [verification.json](brand/verification.json).
- Cleanup exception: Windows is retaining two empty concept working directories locally
  until their handles are released. All actual concept files are already backed up and
  removed from the working folder; paths are recorded in the cleanup manifest.

## 17 November 2026 - Client photography and hero

- Commit `0c31430`: replaced stock images with approved client photos, added About/Story
  imagery, and built the London / Qatar desert / Beirut photo-animation hero.
- Verified all six pages and 290 frames, forward/reverse scroll, reduced motion,
  loader fallbacks, slideshows, and desktop/mobile layouts in English, French and Arabic.
- Previous photo delivery images and portal frames are preserved locally under
  `_archive/client-photo-update-2026-11-17/`.
