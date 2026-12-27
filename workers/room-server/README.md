# AZ Duel room server

This small Cloudflare Worker provides ephemeral WebSocket rooms backed by Durable Objects. It replaces Supabase Realtime for online room presence and broadcasts; it does not store accounts, questions, or long-term match history.

## Deploy

1. Create a Cloudflare account and install Wrangler: `npm install -g wrangler`.
2. From this directory, authenticate: `wrangler login`.
3. Deploy: `wrangler deploy`.
4. Copy the Worker URL, for example `https://az-duel-room-server.<your-subdomain>.workers.dev`.

## Connect the web app

Set the Vite environment variable `VITE_ROOM_SERVER_URL` to the Worker origin (no trailing path), then rebuild/redeploy the web app. For local development, put it in the root `.env.local`:

```env
VITE_ROOM_SERVER_URL=https://az-duel-room-server.<your-subdomain>.workers.dev
```

The client opens `wss://.../room/ROOMCODE` automatically. Do not put secrets in this Vite variable; it is public configuration.

## Notes

- Durable Objects coordinate each room and broadcast presence and game events to connected browsers.
- Game state remains host-authoritative in the existing game engine and is broadcast to other players. The room server does not decide answers or winners.
- Room presence is ephemeral. When everyone leaves, the room has no persistent game history; a host disconnect ends that live session.
- Use HTTPS for the app and Worker in production. Cloudflare serves the WebSocket endpoint over TLS.
