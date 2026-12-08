# Yaroo Production Notice

This file is the production handoff checklist for Yaroo. Do not commit real secrets or API keys to this repository.

## Environment Variables

Set these required values on the backend hosting platform:

```env
NODE_ENV=production
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_random_32_plus_character_secret
```

Set these recommended production values:

```env
PORT=5000
MONGO_AUTO_INDEX=false
MONGO_MAX_POOL_SIZE=20
FRONTEND_URL=https://your-app-domain.com
REDIS_URL=redis://default:your_password@your-redis-host:6379
```

Set these for image upload support:

```env
CLOUDINARY_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

## Important Notices

- Keep `JWT_SECRET` private and at least 32 characters in production.
- Keep `.env` files out of git. Use the hosting provider's environment variable settings.
- `FRONTEND_URL` must match the live frontend origin so cookies and CORS work correctly.
- `REDIS_URL` is required for multiple backend instances so realtime events and online presence work across the cluster.
- Use MongoDB Atlas or another managed MongoDB service with IP/network access configured for the backend host.
- Use a managed Redis service with TLS/network access configured for the backend host.
- Configure the load balancer for WebSocket upgrades. If long polling remains enabled, use sticky sessions.
- Keep `MONGO_AUTO_INDEX=false` in production. Run the index ensure command during deploy or maintenance instead.
- Never run `npm run seed` against production unless you intentionally want to reset sample data and set `ALLOW_DATABASE_RESET=true`.

## Deploy Steps

1. Set all backend environment variables listed above.
2. Run the production build:

```bash
npm run build
```

3. Ensure database indexes:

```bash
npm run db:indexes
```

4. Start the backend:

```bash
npm start
```

5. Check health:

```bash
curl https://your-backend-domain.com/health
```

The health response should include `"database":{"status":"connected"}`.

6. Test these flows after deploy:

- Signup
- Login
- Search users by username
- Send message while both users are online
- Send message after one user reconnects
- Image upload

## Production Behavior

- Messages are saved in MongoDB first, then delivered over WebSocket with client acknowledgement and reconnect backfill.
- Realtime message, typing, seen, friend, and notification events target authenticated user rooms. With `REDIS_URL`, Socket.IO fans those events across all backend instances.
