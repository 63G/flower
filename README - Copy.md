# The Flower That Chose You

A cinematic interactive romantic web experience built with Next.js, TypeScript, TailwindCSS, Framer Motion, SVG animation, and canvas atmosphere effects.

## Experience

The flower does not bloom immediately. The user moves through a dark garden, emotional memory choices, a constellation drawing interaction, and a delayed cinematic bloom before the final reveal.

Included:

- Five-scene narrative flow
- Canvas particles, fireflies, glow, wind, and parallax
- Interactive memory choices with dynamic palettes
- Constellation game that secretly forms petals
- SVG flower growth, leaves, petal bloom, light pulses, and petal release
- Ambient Web Audio soundtrack toggle and subtle interaction tones
- Mobile haptics where supported
- Hidden "look closer" easter egg
- Dynamic ending based on emotional choice
- Reduced motion support
- Editable copy and palette config in `src/config/experience.ts`

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Project Structure

```text
src/app/                  Next.js app shell and global styles
src/components/           Scene, canvas, flower, audio, and interaction components
src/config/experience.ts  Editable messages, choices, palettes, and endings
src/lib/                  Small browser helpers
src/types.ts              Shared experience types
public/audio/             Reserved for authored audio assets
public/textures/          Reserved for future texture overlays
public/images/            Reserved for future still imagery
```

## Creative Notes

The visual language intentionally stays quiet and premium: restrained type, cinematic darkness, warm glows, and slow emotional pacing. Audio is synthesized in the browser so the experience works without external assets, while the public asset folders are ready for custom sound design or art direction.

## Accessibility

The experience uses semantic buttons, visible focus states, labels for icon controls, and respects `prefers-reduced-motion`. Audio starts only after user action.
