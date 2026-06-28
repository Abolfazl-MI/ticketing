# Ticket Support — Frontend

React frontend for the NestJS ticketing backend.

## Setup

```bash
npm install
npm run dev
```

Opens at http://localhost:5173

## Config

The Vite proxy forwards `/api` → `http://localhost:3000` and the socket connects to `http://localhost:3000/tickets`.

If your backend runs on a different port, edit:
- `vite.config.js` → proxy target
- `src/context/SocketContext.jsx` → the `io('http://localhost:3000/tickets', ...)` URL

## What's wired up

| Gateway event | Where it's used |
|---|---|
| `ticket:create` | NewTicketModal → submit |
| `ticket:pick` | ChatView → "Pick ticket" button (support only) |
| `ticket:resolve` | ChatView → "Mark resolved" button (support only) |
| `message:send` | ChatView → input bar |
| `ticket:new` | SocketContext → prepends to ticket list (support) |
| `ticket:updated` | SocketContext → updates ticket in list |
| `ticket:assigned` | SocketContext → updates status to assigned |
| `message:new` | SocketContext → appends to message thread |

## Auth flow

JWT is stored in `localStorage`. Token is sent via:
- `Authorization: Bearer <token>` on REST calls
- `socket.handshake.auth.token` on WS connect

## REST endpoints assumed

| Method | Path | Used for |
|---|---|---|
| POST | `/auth/login` | Login |
| POST | `/auth/signup` | Register |
| GET | `/tickets/my` | Load user's own tickets |
| GET | `/tickets` | Load all tickets (support) |
| GET | `/tickets/:id/messages` | Load message history |

Adjust these paths in `src/lib/api.js` if your routes differ.
