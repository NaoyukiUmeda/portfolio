# AE showreel — 2026-12-10

## Deliverable

- Script: `tools/ae/build-card-showreel.jsx`.
- Footage: `assets/card/ae/source/` — six JPEG imports derived from the supplied photographs. No live-action video was supplied in this conversation.
- Output after execution: `assets/card/ae/naoyuki-showreel.aep` with desktop 1280×720 and mobile 720×1280 compositions, 24 fps, 18 seconds.
- Design: eased dolly/position motion, 0.55-second blur-to-focus transitions, split reveals, subtle blue light trace, loop return. The HTML name remains separate from the video.
- Photo/video replacements use the named `REPLACE_FOOTAGE_*` layers. No external plugins are required.
- The script leaves a nonempty open project untouched. Start in an empty project, run the JSX, inspect the compositions, then render the two queued outputs.
- If H.264 output templates are available, the script selects one. Otherwise render AVI and encode to H.264 with ffmpeg. Inspect the actual output before replacing website MP4 assets.

## Execution state

- Adobe After Effects 2026 and 2027 executables are installed. `aerender -help` reports version 26.5.3x9.
- CLI script-launch attempts did not produce the probe report. Normal app startup through Computer Use timed out waiting for app approval.
- The JSX is prepared but has not been executed or rendered successfully. Do not describe the current website footage as AE-rendered.

## References

- Adobe scripting: https://helpx.adobe.com/after-effects/desktop/automate-in-after-effects/automate-animation/scripts.html
- Adobe aerender: https://helpx.adobe.com/jp/after-effects/desktop/render-and-export/automate-rendering/automated-rendering-network-rendering.html

## Event listing

- Verified through the authenticated CRM calendar on 2026-12-10: 実験室飲み会, 2026-12-27 18:00 JST, LINK（新宿）, 開催予定.
- Only title, date/time and venue were copied. No attendee information, private meetings, pricing or registration availability was inferred.
- The website currently contains a checked snapshot, not an automatic connection to the private CRM. It hides rows after the event's calendar day ends in JST. Future synchronization must publish a minimal approved public feed; the public site must not contain CRM credentials.
