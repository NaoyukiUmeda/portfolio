# NFC card implementation ledger

Plan: docs/superpowers/plans/2026-12-09-nfc-card.md

- Authorization: user explicitly requested implementation with mock information and Cloudflare preview publication.
- Ruling: native workspace tools are unavailable and terminal Git cannot reach GitHub. Create an isolated local repository from accessible public portfolio source files; preserve source directory without writes. Upstream history will be retained when source is published through the GitHub connector.
- Ruling: this is a preview, so production-only asset and contact requirements remain warnings. A real MP4 showreel will be generated from existing portfolio photographs for animation review, explicitly described as mock footage.
- Ruling: use CSS/ES modules without new runtime dependencies. Browser QA through the supported browser tool; dependency installation is blocked by terminal DNS.
- Pre-flight: content -> renderer -> build -> static page -> client controllers share the same asset paths. Native details remains the no-JS baseline. Hero controller is consumed by media dialog and respects user pause.

- Task 1: complete — static content, existing portfolio import, escaping and preview validation; 4 tests RED -> GREEN.
- Task 2: complete — mobile typography and fixed top socials; 320/390/768/1440 browser overflow and 44px control checks passed.
- Task 3: complete — real photograph montage, playback and pause verified in deployed browser.
- Task 4: complete — inline details, photo modal, iframe lifecycle and focus return; deep links verified.
- Task 5: preview complete — dedicated Cloudflare Worker deployed; production/real-device acceptance remains separate.
- Final: fixed initial offscreen autoplay and competing play requests — regression tests RED -> GREEN, 9/9 suite PASS. Reduced motion now returns poster.
- Final: minor (deferred): malformed URL hashes such as #% can throw during hash decoding; standard generated anchors are unaffected.
- Final: Ruling: Google Fonts CDN used for this visual mock because dependency downloads are unavailable in terminal — keeps preview legible; offline/self-host font assurance remains for production.

