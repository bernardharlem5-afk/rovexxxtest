# ROVEX

A multiplayer game hub starter with a game discovery UI, avatar color/name customization, and three simple playable worlds.

## Run locally
1. Install Node.js 18 or newer.
2. Open a terminal in this folder.
3. Run `npm install`
4. Run `npm start`
5. Open http://localhost:3000

## Deploy
Push the whole folder to a GitHub repository and deploy it on Render as a **Web Service**:
- Build command: `npm install`
- Start command: `npm start`

The server uses Socket.IO for basic live player position syncing in each selected game room. Players also earn 25 VexBux when they reach a game's goal. The current starter stores the coin balance in the player's browser using localStorage, so it is not yet a secure account-wide wallet. The included worlds are starter mini-game scenes, not a full Roblox-scale platform. Friends accounts, persistent profiles, world creation/publishing, moderation, and production matchmaking still need to be built.
