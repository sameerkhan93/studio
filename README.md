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

Every render tool keeps the input's geometry and camera, takes an optional style reference image,
and shows a before/after slider. Results can be fed into the next tool ("Use as new input").

## Run it

```bash
npm install
cp .env.example .env.local   # leave FAL_KEY empty for demo mode
npm run dev                  # http://localhost:3000
```

With no `FAL_KEY` the app runs in **demo mode**: every tool returns an instant placeholder and no
paid model is called. Add a fal.ai key to `.env.local` (or your host's environment) for real output.

Checks: `npm run ci` runs the type check, unit tests and a production build.

## Environment

| Variable | Needed | What it does |
| --- | --- | --- |
| `FAL_KEY` | For real output | fal.ai API key. Server-side only, never sent to the browser. |
| `STUDIO_ACCESS_CODE` | Recommended on a public URL | Every generation needs this code, so strangers can't spend your credits. |
| `FAL_MODEL_*` | No | Swap any model endpoint (see `.env.example`). |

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
- `components/ToolStudio.tsx`: the tool screen (upload, mask painting, styles, options, polling,
  before/after, history kept in the browser).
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
