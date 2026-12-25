# Morphe Studio

AI rendering studio for architects, interior designers and real estate teams, built by MorpheLabs.
Upload a photo, sketch, floor plan or 3D viewport screenshot, pick a style, and get a finished render,
a staged room or a short video.

## Tools (13)

| Group | Tool | Model (default, via fal.ai) |
| --- | --- | --- |
| Render | Exterior render, Interior render, Floor plan render, Sketch to render, 3D model to render | Nano Banana 2 edit (draft) or Nano Banana Pro edit (final) |
| Real estate | Renovate before/after, Virtual staging, Remove furniture, Day to dusk | Same |
| Refine | Edit part of an image (paint a mask), Upscale 2x/4x | Same / Clarity Upscaler |
| Create | Render to video (5 or 10 s), Concept from text | Kling 2.5 Turbo Pro / Nano Banana 2 |

## Landing page, photos and themes

- `/` is the landing page for architects; the studio lives at `/studio`, `/tools/<id>` and `/results`.
- Motion (GSAP + ScrollTrigger, Lenis smooth scroll):
  - a grid-lined intro loader with a counter (once per session);
  - a pinned hero, about five screens of scroll: the headline parts, a small framed pencil sketch
    opens up to fill the page, a render line sweeps it into the finished photo, then studio details
    and a closing line settle over it;
  - word-by-word text reveals and count-up stats;
  - a sideways-scrolling architects section with photo cards;
  - a pinned stack of the four tool groups, each card sliding up over the last;
  - a numbered before/after slider, an endless strip, a parallax closing photo, rolling-letter hover
    on links and a magnetic closing button.
  All of it switches off for people who ask their system for reduced motion.
- Photos: 13 real architecture photos from Unsplash, free for commercial use under the Unsplash
  License. They are listed with photographers in `CREDITS.md` and defined in `lib/photos.ts`. They
  load from Unsplash's image CDN by default; run `npm run photos` and set `NEXT_PUBLIC_LOCAL_PHOTOS=1`
  to serve copies from `public/photos` instead. The "input" side of the landing page's before/after
  is the same photo with a pencil or clay filter (`components/PencilFilter.tsx`), and the page says so.
- Demo mode returns matching sample photos for render, staging and dusk tools, each labelled as a
  sample that was not made from your image. Upscale, floor plan and edit still show a tinted copy of
  your own image. Most tools also offer "Try a sample photo" on the empty canvas.
- Themes: light by default, dark on request. The palette is gallery ivory and deep ink with a violet
  to coral gradient, plus teal and amber; each tool group has its own colour (`lib/groups.ts`). Type
  is Fraunces (display) and Inter Tight (text), bundled with the app. The switch is in the landing nav
  and the side menu; the choice is saved, and where the browser supports it the new theme spreads out
  in a circle from the switch. Colours are CSS variables in `app/globals.css`, used through Tailwind
  tokens such as `bg-surface`, `text-ink`, `bg-accent` and `text-teal`.

## The workspace

Every tool opens in the same three-part workspace:

- **Side menu:** all tools by group, Home and My results. It collapses to icons.
- **Canvas:** drop an image anywhere on it. Zoom with the wheel or the toolbar, drag to pan, fit to
  screen. Tools that edit part of an image get a brush and eraser to paint the area to change.
  When a result is selected, a draggable before/after slider sits over it.
- **Settings panel:** source image, the changes you want, Look (style and options), Match a look
  (reference image), Include toggles (landscaping, people, cars, lights on and so on), and Output
  (1 to 4 variations, draft or final quality, 1K to 4K). The Generate button shows the cost.
- **Versions strip:** the original and every variation from every run in this session. Click one to
  show it on the canvas, download it, or use it as the new input for the next run.

Results are also kept in the browser under My results.

## Run it

```bash
npm install
cp .env.example .env.local   # leave FAL_KEY empty for demo mode
npm run dev                  # http://localhost:3000
```

With no `FAL_KEY` the app runs in **demo mode**: every tool returns an instant placeholder and no
paid model is called. Add a fal.ai key to `.env.local` (or your host's environment) for real output.

Checks: `npm run ci` runs the type check, the tests (catalogue, providers and the workspace UI in
jsdom) and a production build.

## Environment

| Variable | Needed | What it does |
| --- | --- | --- |
| `FAL_KEY` | For real output | fal.ai API key. Server-side only, never sent to the browser. |
| `STUDIO_ACCESS_CODE` | Recommended on a public URL | Every generation needs this code, so strangers can't spend your credits. |
| `FAL_MODEL_*` | No | Swap any model endpoint (see `.env.example`). |
| `NEXT_PUBLIC_LOCAL_PHOTOS` | No | Set to `1` after `npm run photos` to serve the photos from your own domain. |

## Cost per run (fal.ai list prices, Dec 2026)

- Draft render or edit: $0.08 at 1K, $0.12 at 2K, $0.16 at 4K
- Final render or edit: $0.15, or $0.30 at 4K
- Upscale: about $0.03 per output megapixel
- Video: $0.35 for 5 s, $0.70 for 10 s

The app shows the estimate under the Generate button.

## How it works

```
browser (Next.js page)
  └─ POST /api/jobs        validate (zod) → build prompt (lib/tools.ts) → provider.submit
        mock provider:     returns a placeholder at once
        fal provider:      upload images to fal storage → fal queue submit → signed job id
  └─ GET /api/jobs/:id     poll every 3 s → fal queue status/result → image or video URL
```

- `lib/tools.ts`: tool catalogue, prompt builders and cost estimates (shared, unit-tested).
- `lib/server/providers.ts`: mock and fal.ai providers. The job id encodes the model key, so the
  browser can never point the server at an arbitrary endpoint.
- `components/workspace/`: the workspace. `Workspace.tsx` holds the state and polling, `Canvas.tsx`
  the zoomable stage, mask painting and compare slider, `SettingsPanel.tsx` the right panel.
- `components/Sidebar.tsx`: the side menu.
- Masked edits: the painted area is sent as a second image tinted red and the prompt says to change
  only that area (Nano Banana takes no separate mask input).

## Deploy

Works on Vercel or Netlify as a standard Next.js app. Set `FAL_KEY` and `STUDIO_ACCESS_CODE` in the
project's environment variables. Images are downscaled to 2048 px JPEG in the browser, keeping
requests under Vercel's 4.5 MB body limit.

## Not built yet

- Accounts, credits and billing (Stripe or a local gateway), and saving results server-side
  (history is per browser for now).
- Floor plan tracer and floor plan to 3D, material generator, 3D props, fee proposals and pitch
  decks (see the research doc's build shortlist).
- Native Revit, SketchUp and Rhino plugins (screenshot upload covers these for now).
