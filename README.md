# Fitting Room Queue

A simple two-sided fitting-room queue for clothing stores. Customers join without an account, add items they want to try, and receive a live position. Staff manage the queue and room cleaning workflow from `/staff`.

## Features

- Customer queue with clothing item selection
- Live position and estimated wait time
- Staff dashboard with four fitting rooms
- Call next customer and assign a free room
- Occupied -> cleaning -> free workflow
- Polling-based live updates
- MongoDB with automatic in-memory fallback
- Netlify + Render deployment ready
- Demo reset control

## Local setup

Open two terminals:

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`. The staff view is at `http://localhost:5173/staff`.

### Environment variables

Server `.env`:

```env
PORT=5000
MONGODB_URI=
CLIENT_URL=http://localhost:5173
```

Client `.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Set `MONGODB_URI` to a MongoDB Atlas connection string when available. If it is missing, invalid, or cannot connect within a few seconds, the API starts in memory mode automatically. The API and UI behave the same in both modes; memory data resets when the server restarts.

## Deployment

### Render

Create a Node web service rooted at `server` with build command `npm install` and start command `npm start`. Set `MONGODB_URI`, `CLIENT_URL`, and the port is supplied by Render automatically.

### Netlify

Build from `client` with `npm install && npm run build`, publish `dist`, and set `VITE_API_URL` to the deployed Render API URL ending in `/api`. `client/public/_redirects` handles refreshes for `/staff` and `/status/:id`.

## API

- `GET /api/health`
- `POST /api/customers`
- `GET /api/customers?status=waiting`
- `GET /api/customers/:id`
- `GET /api/rooms`
- `POST /api/rooms/call-next`
- `POST /api/rooms/:roomId/finish`
- `POST /api/rooms/:roomId/free`
- `POST /api/demo/reset`
