# Pocket Universe

[Open the interactive demo](https://pocket-universe-demo.silly-frost-2279.chatgpt.site)

A mobile prototype for the Joystick Ring and Orbit Pendant. Try tilting, rotating or pressing a wearable to control simulated music playback. Turn off Music control to try the same gestures without changing the music.

Built with React, TypeScript, Vite and Tailwind CSS. The demo uses local state and requires no hardware or streaming account.

## Run locally

Use Node.js 22.12+ and pnpm 10.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the local URL printed by Vite. Edit the UI and illustrations in `src/App.tsx` and styles in `src/index.css`. Run `pnpm exec tsc --noEmit` to check types and `pnpm build` to build the static site in `dist/`.
