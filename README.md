# Yaroo

Yaroo is a full-stack real-time chat app built with Express, MongoDB, Socket.IO, React, Vite, Tailwind CSS, DaisyUI, and Zustand.

## Quick Start

Install dependencies from the project root:

```bash
npm install
npm install --prefix frontend
```

Create a local `.env` from `.env.example`, then fill the required values:

```bash
cp .env.example .env
```

Run the app in two terminals:

```bash
npm run dev
```

```bash
npm run dev --prefix frontend
```

Local URLs:

- Frontend: `http://localhost:5173`
- Backend health: `http://localhost:5000/health`
- Backend API: `http://localhost:5000/api`

## Required Local Config

Minimum backend variables:

```env
MONGODB_URI=mongodb://localhost:27017/yaroo
MONGO_AUTO_INDEX=false
PORT=5000
JWT_SECRET=replace-with-a-random-32-plus-character-secret
FRONTEND_URL=http://localhost:5173
```

## Project Structure

```text
backend/
  controllers/
  lib/
  middleware/
  model/
  routes/
  scripts/
frontend/
  src/
    components/
    Pages/
    lib/
    store/
```
