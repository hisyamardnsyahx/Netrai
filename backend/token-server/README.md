# Netrai LiveKit Token Server

Simple Express backend that the Netrai browser extension expects at `http://localhost:3001`. It mints LiveKit access tokens and provides a lightweight readiness endpoint used by the extension.

## Features
- `POST /api/livekit/token` - validates incoming payloads and returns a signed LiveKit access token.
- `GET /api/livekit/rooms` - optionally lists rooms via LiveKit Room Service (falls back to a stub response when not configured).
- `GET /health` - basic readiness signal.
- **Direct-only authentication** – requires `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`, and `LIVEKIT_SERVER_URL`.

## Setup
1. Copy the sample environment file and fill in your values:
   ```bash
   cp .env.example .env
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the dev server (auto-restarts on changes):
   ```bash
   npm run dev
   ```
   Or run in production mode: `npm start`.

The server listens on `PORT` (defaults to `3001`). Update the Netrai extension settings if you choose a different port.

## Environment variables
| Name | Required | Description |
| --- | --- | --- |
| `LIVEKIT_SERVER_URL` | Yes | The `wss://` or `https://` URL your clients use to join rooms. |
| `LIVEKIT_HOST` | Yes (room listing) | HTTPS host used by the LiveKit Room Service client (often the same as `LIVEKIT_SERVER_URL` but with `https`). |
| `LIVEKIT_API_KEY` | Yes | LiveKit API key used for signing tokens. |
| `LIVEKIT_API_SECRET` | Yes | LiveKit API secret used for signing tokens. |
| `LIVEKIT_TOKEN_TTL_SECONDS` | No | Token lifetime in seconds (default `3600`). |
| `PORT` | No | Local port to expose. Defaults to `3001`. |

## Request examples
```bash
curl -X POST http://localhost:3001/api/livekit/token \
  -H 'Content-Type: application/json' \
  -d '{"roomName":"demo-room","participantName":"maya"}'
```

```bash
curl http://localhost:3001/api/livekit/rooms
```

Both routes respond with JSON payloads. Any errors are returned with a `message` field for easier debugging inside the extension service worker logs.
