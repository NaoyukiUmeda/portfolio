# Completion preview media

- `images/about.jpg` / `images/hero.jpg`: existing portfolio photographs. Used for the personal introduction without generating a person's likeness.
- `assets/card/editorial-moods.webp`: AI-generated generic editorial imagery, six tiles (golf, darts, music, camera, bowling, breakfast). Decorative illustrations of interests, not photographs of the user's activities, equipment, meals, or professional results.
- The generated contact sheet is used as one CSS background atlas. No tile is presented as an existing client work.
- Existing portfolio work thumbnails, images, and video references remain unchanged.
- Profile introduction, activity descriptions, and idea notes include provisional presentation copy authorized for the mock. No fabricated clients, awards, customer results, qualifications, or dates were added.
- Preview footer discloses provisional copy, generated hobby/wellness imagery, concept GOLMORE UI.

- LINE contact URL supplied by the owner on 2026-12-10; header and footer links enabled.

## Owner content update — 2026-12-10

- 20 supplied photographs imported as optimized WebP under `assets/card/photos/`: business (3), Shichi-Go-San (4), family/children (6), laboratory event (3), live/landscape/profile (4). Source names are recorded in `content/card.json`.
- Hero showreels rebuilt from night sky, airplane sky, live performance and laboratory event photographs. These are still-image animations, not live video footage.
- Origin story and service scope use the owner statements in this conversation: Web/app development and workflow improvement first, photography/video production, Tokyo area and nationwide travel with separate expenses, individually discussed fees, LINE/online wellness consultation.
- GOLMORE remains explicitly in development; official LP link supplied by owner: https://golmore.com. No beta availability dates, fees, client results or event-organizer credit were invented.
- Live photo does not identify which performer is the owner. Laboratory event captions do not claim a specific planning/hosting/photography role.
- Original portfolio files remain unchanged. The existing public portfolio is not redeployed.
- Only golf, darts, bowling and wellness continue to use generated illustrative imagery; music/camera cards use owner-supplied photos.

## Service information update — 2026-12-10

- The owner confirmed contract participation in Sky PerfecTV website renovation, the LINE/Yahoo merger HR system, NTT DATA infrastructure migration, Toyota Times website renewal and Hot Pepper Beauty website renewal. No dates, technical stack, leadership role or metrics were added.
- The owner confirmed responsibility for all GOLMORE planning, development and operations.
- The owner confirmed a gut-health advisor qualification and free consultations. The exact credential issuer was not supplied and is not claimed.
- Wellness media image and logo copied from the existing GutMedia/ChoMirai public assets: `public/images/chomirai/consultation.webp` (plus a retained brain/gut image) and `public/brand/chomirai/v1/logo-horizontal-no-tagline.svg`. These are media imagery, not a client outcome or a photo of the advisor.
- The upcoming event list contains a verified snapshot from the CRM calendar; automatic CRM synchronization is not connected.
- AE script and JPEG sources are prepared. AE execution/rendering remains unverified because the app startup approval timed out. Existing hero MP4 files have not been replaced with an unverified render.

## AE production completed — 2026-12-10 (supersedes the earlier unverified state)

- Both hero videos were produced and rendered in After Effects 2026 through the local Higgsfield use After Effects MCP. AEP and eight file-based source assets are stored under `assets/card/ae/`, excluded from Web deployment.
- Six supplied photographs and two newly authorized city-video excerpts are used. Provenance, timings, control route and validation are in `ae-showreel.md`.
- The site uses `hero-mobile-ae.mp4` / `hero-desktop-ae.mp4` and matching AE-derived posters: 18 seconds, 24fps, silent loops.
- Event synchronization remains live as recorded in `event-sync.md`; this media update does not alter it.

## Photo reel revision R2 — 2026-12-10

- Expanded the hero from six to eighteen owner-supplied photographs, retaining one supplied city-video excerpt per aspect ratio. Eighteen distinct photos plus the opening-photo return and one video make twenty cuts.
- Replaced long wipes with rhythmic cuts, short decelerating photo movement and four six-frame traveling transitions. The final video is still 18 seconds at 24fps, silent.
- New cache-safe media URLs are `hero-mobile-ae-r2.mp4` / `hero-desktop-ae-r2.mp4` and `poster-*-ae-r2.jpg`.
- The editable AEP retains the previous version; current masters are in `04_PHOTO_R2_MASTER`. All eighteen JPEGs and both MV excerpts are included under `assets/card/ae/source/` and excluded from Web deployment.
- Native AE editing/rendering used the AE MCP. Final production, recovery and verification details are in `ae-photo-revision.md`.

## Talent and work consultation

- The owner confirmed handling freelance engineers as well as HR and administrative roles, and asked for a heading that does not limit the activity to engineering.
- Added a separate `TALENT / 人材・仕事の相談` section with the supplied role examples and the existing LINE contact. Profile text, the service navigation and activity list link to this section.
- The service navigation displays four entries in two columns on mobile and one row on desktop, using the existing visual style.
- Existing AE hero media, event synchronization and original portfolio files are unchanged.
- Published as Cloudflare version `8d8b05ff-b7a2-4756-be2b-ef24dd96a033`; the pre-change version is `d0366c11-2b67-4e1c-8bdc-48acf635e343`. The deployment changed only the card HTML and CSS. Existing 27 tests passed; navigation, LINE destination and layout were verified at 320, 390, 768 and 1440 pixels (`artifacts/talent-service/`).

## Career copy revision — 2026-12-12

- Reframed the section as `CAREER / 仕事の相談・収入アップ` at the owner's request. The headline and contact CTA address people seeking suitable work or higher income, retaining freelance engineering, HR and administrative role examples. Profile, navigation and activity-list wording are consistent.
- Published Cloudflare version `57115f63-737d-4469-bc1b-dbc70d4ea541`; only `/card/index.html` changed. All 27 existing tests passed. Navigation, LINE destination, section anchors and overflow were checked at 320, 390, 768 and 1440 pixels (`artifacts/career-copy/local/`).
