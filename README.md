# Fantasy Legends Online — Online MVP

Playable browser MMORPG foundation: shared 3D world, real-time player movement, guest names, world chat, keyboard + touch controls, and a Colyseus room server.

> This is a functional multiplayer MVP, not a finished commercial MMORPG. Accounts, persistent characters/inventory, quests, combat progression, moderation, production security and 24/7 hosting are not included yet.

## Requirements
- Node.js 20 LTS or newer
- npm
- Two browser tabs/devices on the same network for multiplayer testing

## Run locally
From this folder:

```bash
npm run install:all
npm run dev
```

Open `http://localhost:5173` in two tabs. Both should join the same `greenhaven` room and see each other move. The Colyseus server listens on `http://localhost:2567`.

To test from another device on the same Wi-Fi:
1. Find your computer's LAN IP.
2. Start Vite with `npm --prefix client run dev -- --host 0.0.0.0`.
3. Set `VITE_SERVER_URL` in `client/.env.local` to `ws://YOUR_LAN_IP:2567`.
4. Open `http://YOUR_LAN_IP:5173` on the other device.
5. Allow Node.js through the local firewall if prompted.

## Controls
- Desktop: WASD / arrow keys to move.
- Mobile: on-screen directional pad.
- Enter to send chat; chat input also has a send button.

## Telegram Mini App
The client is a web app and can be hosted as a static site. Set `VITE_SERVER_URL` to the public secure WebSocket URL (`wss://...`) of the separately hosted server. Configure the Telegram bot's Mini App URL to the deployed client URL. A static GitHub Pages site alone cannot host the live multiplayer server.

## Important deployment note
The server must be reachable over WebSockets from players. Free hosting tiers may sleep, impose limits, or change; no provider can be promised free forever or guaranteed 24/7. Use HTTPS for the client and WSS for the server in production.

## Project layout
- `client/` — Vite + TypeScript + Babylon.js + Colyseus client
- `server/` — Colyseus Node.js server and authoritative movement room

## Next production milestones
1. Authentication and account linking (Telegram initData validation on server).
2. Database-backed character/profile/inventory persistence.
3. Server-side combat, quests, items and anti-cheat validation.
4. Moderation, rate limits, backups, monitoring and deployment.
5. Replace prototype geometry with licensed rigged GLB characters and optimized environment assets.
