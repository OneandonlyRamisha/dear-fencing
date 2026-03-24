# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

```bash
npm run dev      # start dev server
npm run build    # production build
npm run start    # run production build
npm run lint     # run eslint
```

No test runner is configured.

## Architecture

This is a **Next.js 16.2.0 / React 19.2.4** app using the **App Router** (`app/` directory).

- `app/layout.tsx` — root layout with Geist Sans + Geist Mono via `next/font/google`, global CSS
- `app/page.tsx` — home page (currently a placeholder)
- `app/globals.css` + `app/page.module.css` — CSS Modules for styling

### Media assets

The project is structured for a **scroll-driven, frame-by-frame animated website** using pre-rendered video frames:

- `public/vid-{1-9}.mp4` — 9 source video clips
- `public/scenes/scene-{1-9}/frame_XXXX.webp` — extracted frames per scene:
  - scene-1: 73 frames, scene-2–5: 121 frames each, scene-6: 73 frames, scene-7–8: 97 frames each, scene-9: 145 frames

Frames are sequentially numbered (e.g. `frame_0001.webp`) and intended to be rendered on a `<canvas>` element, advancing frames as the user scrolls.
