# Handover (updated 2026-12-25)

Status: v0.2 workspace. 13 tools in a side menu + canvas + settings panel layout, demo mode by default.

Verified here:
- `npm run typecheck`, `npm test` (19 tests, including the workspace UI in jsdom) and `npm run build` pass.
- Workspace UI tests cover: empty canvas intro, upload, 3 variations, picking a variation, compare
  slider, the paint-first rule for edits, text-to-image with no upload, and server errors.
- All 13 tools return results through the API in demo mode; missing image, missing mask, missing
  description, unknown tool and non-image uploads are all refused with a plain message.
- Access code blocks generation when set.

Not verified here:
- Live fal.ai calls. This build machine cannot reach fal.ai, so the first real run with a key should
  try one draft render, one upscale and one video before sharing the app.
- Clicking through the UI in a real browser (no browser on the build machine). Pages render
  server-side with the expected controls.

Next steps, in order: live key test → deploy with an access code → accounts and credits →
render-to-video polish → fee proposal and pitch deck tools.
