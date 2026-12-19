# Fantasy Legends Online — Phase 1

A mobile-first 3D browser game prototype for Telegram Mini Apps, built with Babylon.js, TypeScript and Vite.

## Phase 1 features

- Babylon.js 3D scene with a small stylized village prototype
- Basic third-person orbit camera
- Keyboard movement (WASD / arrow keys)
- Touch virtual joystick
- Telegram Mini App initialization and user display name
- Responsive HUD and placeholder action buttons
- Browser preview fallback

> This is a client-side prototype. It does not yet include multiplayer, server-side authentication, persistent player data, combat, or production-ready character assets.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. The browser preview works without Telegram, but Telegram-specific identity is available only when opened from a configured Telegram Mini App URL.

## Build

```bash
npm run build
npm run preview
```

The production output is generated in `dist/`.

## Publish the static client with GitHub Pages

1. Create a GitHub repository named `fantasy-legends-online`.
2. Push this project to the repository.
3. In GitHub, open **Settings → Pages** and choose **GitHub Actions** as the build source.
4. Add the workflow below as `.github/workflows/deploy.yml`.
5. After the workflow succeeds, copy the HTTPS Pages URL.
6. Configure that URL as the Mini App URL in BotFather (via `/newapp` or the bot's Mini App settings).

### GitHub Actions workflow

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy Mini App
on:
  push:
    branches: [main]
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
  cancel-in-progress: true
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm install
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

If using a project Pages URL (`username.github.io/repository/`), configure Vite's `base` to `'/repository/'` instead of `'./'` if asset routing requires it. A custom domain or user-site repository can use the current relative base.

## Telegram security notes

- The client reads `initDataUnsafe.user` only to display a friendly name. It is not trusted for authentication.
- Before adding accounts, inventory, rewards or purchases, send the raw `Telegram.WebApp.initData` to your backend and validate its signature server-side using your bot token. Never put the bot token in this repository or frontend bundle.
- Do not trust client-side movement, damage, currency or inventory values when multiplayer is introduced.

## Free hosting reality

GitHub Pages can host the static client at no charge within GitHub's published limits. It does not host a persistent game server, database or WebSocket backend. A real always-on MMORPG backend cannot be guaranteed to remain free forever. Phase 1 intentionally has no backend dependency.

## Controls

- PC: WASD / arrow keys to move; drag the scene to rotate the camera; mouse wheel to zoom.
- Mobile: drag the left virtual joystick to move; drag the scene to rotate the camera.
- Action buttons are placeholders until combat and interaction systems are implemented.
