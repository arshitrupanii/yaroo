# Yaroo 10k Concurrent Chat Architecture

This is the production target architecture for supporting about 10,000 concurrent chat users with room for horizontal growth.

## Runtime Topology

- Run one Node.js API instance for realtime state.
- Enable WebSocket support on the load balancer.
- Keep MongoDB as the source of truth for users, friendships, messages, delivery state, and unread state.
- Realtime fan-out and online presence remain process-local.

## Realtime Flow

Each authenticated socket joins a stable room:

```text
user:<userId>
```

Message, friend, typing, seen, edit, and delete events emit to user rooms instead of local socket IDs.

## Implemented In This Repo

- JWT cookie authentication for sockets.
- Stale-token and deleted-user rejection on socket connect.
- Realtime helpers:
  - `emitToUser`
  - `emitToUsers`
  - `emitToUserWithAck`
- In-memory online presence for the active backend process.
- Message and friend controllers now use room-based emits.
- CORS allows `PATCH`, which is required by realtime read receipts.
- Client sockets send credentials and no longer trust a spoofable `userId` query.

## Production Environment For 10k

```env
NODE_ENV=production
MONGODB_URI=<mongodb atlas or replica set uri>
JWT_SECRET=<32+ character secret>
FRONTEND_URL=https://your-domain.com
MONGO_AUTO_INDEX=false
```


Run indexes during deploy or maintenance:

```bash
npm run db:indexes
```

## Capacity Notes

For 10k concurrent users, start with:

- 1 Node.js instance sized for the expected Socket.IO and HTTP load.
- 1-2 vCPU and 1-2 GB RAM as a baseline.
- MongoDB Atlas M10+ or equivalent, then scale based on slow queries and connection pressure.
- CDN/object storage for media. Cloudinary already handles uploaded images.

## Load Balancer Requirements

- WebSocket upgrade enabled.
- Idle timeout above Socket.IO ping timeout, for example 60 seconds or higher.
- Forward cookies to the Node.js app.
- Preserve `X-Forwarded-*` headers.

## Production Checks

Before deploy:

```bash
npm run build
npm run db:indexes
npm audit --omit=dev
npm audit --omit=dev --prefix frontend
```

After deploy:

```bash
curl https://your-domain.com/health
```

Expected health response should have `status: "ok"` and database `status: "connected"`.

## Next Scale Improvements

- Add stale-presence reconciliation if worker crashes become frequent.
- Add structured JSON logging and request metrics.
- Add per-user message send limits to reduce spam.
- Add queue-backed media processing if image traffic grows.
- Add load tests with Artillery or k6 before raising the concurrency target beyond 10k.
