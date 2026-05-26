# Namma Anthem - RCB

An animated Kannada lyrics player for **Royal Challengers Bengaluru** fans, served at
[prabhuhiremath.in](https://prabhuhiremath.in). Built with React, TypeScript, Tailwind CSS,
and Framer Motion.

> *Ee sala cup namde!*

## Features

- Time-synced Kannada + transliterated English lyrics
- Spinning vinyl artwork, animated visualizer, and floating particles
- Real audio playback when an audio file is provided, with a graceful lyrics-only fallback
- Keyboard shortcuts: `Space` to play/pause, `←` / `→` to seek 5s, `M` to mute
- Web Share API with copy-link fallback
- Accessible controls: ARIA labels, focus rings, `prefers-reduced-motion` support
- SEO + Open Graph metadata, SVG favicon, custom theme color

## Run locally

Prerequisites: Node.js 18+

```bash
npm install
npm run dev   # http://localhost:3000
```

## Add real audio

The player ships in lyrics-only preview mode. To enable real playback, drop an audio file at
`public/anthem.mp3` (or change `AUDIO_SRC` in `src/App.tsx`). Duration is read from the file
metadata automatically.

## Build

```bash
npm run build      # production build to dist/
npm run preview    # preview the production build
npm run lint       # type-check with tsc --noEmit
```

## Tech

- React 19 + TypeScript
- Vite 6
- Tailwind CSS 4
- Framer Motion (`motion`)
- `lucide-react` icons

## Disclaimer

A fan-made project. Not affiliated with, endorsed by, or associated with Royal Challengers Bengaluru
or the BCCI.
