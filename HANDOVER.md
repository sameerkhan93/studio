# Handover (updated 2026-12-25)

Status: v0.3 landing page, light and dark themes, plus the v0.2 workspace. 13 tools in a side menu + canvas + settings panel layout, demo mode by default.

Verified here:
- `npm run typecheck`, `npm test` (24 tests: catalogue, providers, workspace UI, landing page and theme switch in jsdom) and `npm run build` pass.
- Scroll-driven motion (ScrollTrigger pinning) can only be checked in a real browser; jsdom has no layout.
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
