# Ticketing (Frontend + NestJS Backend)

A simple ticketing/support app with:
- **React frontend** (ticket list + chat panel)
- **NestJS backend** (REST auth + ticket APIs + Socket.IO realtime messaging)

> Placeholder images are included below (see `![...](./docs/images/...)`).

---

## Monorepo structure

- `packages/ticket-app` — React frontend
- `packages/ticketing_nest` — NestJS backend (REST + WebSocket)

---

## Architecture overview

### Frontend (React)
- Auth flow (login/signup) stores JWT in `localStorage`
- Connects to Socket.IO at `http://localhost:3000/tickets`
- Loads ticket list via REST, then uses websocket events for updates



### Backend (NestJS)
- REST endpoints for auth and ticket queries
- Socket.IO gateway (namespace `tickets`) for realtime events:
  - create/pick tickets
  - send messages
  - resolve/close tickets


---

## Routes & features

## Backend REST routes (`ticketing_nest`)

All REST routes are prefixed with:
- `/api` in the frontend usage (see Vite/API usage)
- `ticketing_nest` controllers define internal prefixes (e.g. `auth/*`, `ticketing/*`)

### Auth
| Method | Path | Feature |
|---|---|---|
| `POST` | `/auth/login` | Login, returns JWT tokens |
| `POST` | `/auth/signup` | Register new user |
| `POST` | `/auth/refresh-token` | Refresh access token |
| `POST` | `/auth/reset-password` | Reset password |
| `POST` | `/auth/email-confirmation` | Confirm email (token) |

### Users
| Method | Path | Feature |
|---|---|---|
| `GET` | `/users` | Demo endpoint: creates and returns a random user |

### Ticketing
Controller prefix: `ticketing`

| Method | Path | Roles / Feature |
|---|---|---|
| `POST` | `/ticketing/create-ticket` | Create ticket (guarded by `AuthGuard`) |
| `GET` | `/ticketing/user-tickets` | Tickets created by current user (guarded) |
| `GET` | `/ticketing/ticket-by-id/:id` | Fetch ticket by id (guarded) |
| `POST` | `/ticketing/assign-ticket` | Assign ticket to agent (`ADMIN` permission + guards) |
| `POST` | `/ticketing/update-ticket-status` | Resolve/close status (`ADMIN` + `SUPPORT` permission + guards) |
| `GET` | `/ticketing` | List tickets (support sees assigned tickets; users see own tickets) |

> Note: websocket actions also exist for pick/resolve/close; REST is still present for data loading.

### Messaging
Controller prefix: `messaging`

| Method | Path | Feature |
|---|---|---|
| `GET` | `/messaging/:ticketId?me=true` | Message history for a ticket; optional filter to only current user messages |

---

## Backend WebSocket events (Socket.IO, namespace `tickets`)

Frontend connects to: `io('http://localhost:3000/tickets', { auth: { token } })`

### Supported events
| Client → Server | Purpose |
|---|---|
| `ticket:create` | Create ticket (support room broadcasts `ticket:new`) |
| `ticket:pick` | Support picks/assigns a ticket → emits `ticket:assigned` + `ticket:updated` |
| `message:send` | Send message to a ticket room → emits `message:new` |
| `ticket:resolve` | Support marks ticket resolved → emits `ticket:updated` |
| `ticket:close` | Support closes ticket → emits `ticket:updated` |
| `ticket:join` | Join `ticket-<id>` room for receiving updates |

### Server → Client events
| Event | What updates |
|---|---|
| `ticket:new` | New ticket appears in ticket list |
| `ticket:updated` | Ticket status changes update the list |
| `ticket:assigned` | Support assignment notice to the ticket creator |
| `message:new` | Append new message in the active ticket thread |

---

## Frontend pages / “routes”

This React app does not use `react-router` in the code shown; it switches screens by auth state.

### Auth screen
- `AuthPage` (`login` / `signup` mode)
- Calls REST auth endpoints via `AuthContext`



### Main support/dashboard screen
- `AppPage` layout:
  - Sidebar: ticket list (support sees **all tickets**, user sees **your tickets**)
  - Main: `ChatPanel` for selected ticket


### Ticket chat panel features
In `ChatPanel` / `ChatView`:
- Fetches message history via REST
- Sends new message via websocket
- Support actions (depending on ticket status):
  - **Pick ticket** (`ticket:pick`)
  - **Resolve** (`ticket:resolve`)
  - **Close ticket** (`ticket:close`)
- Input disabled when ticket is resolved/closed



---

## How to run each side

### 1) Run backend only
```bash
npm run dev:backend
```
- Starts NestJS on: `http://localhost:3000`
- Socket.IO namespace: `tickets`
- Swagger docs: `http://localhost:3000/api/docs`

> You must configure environment variables required by NestJS (MongoDB connection + JWT secrets). See `packages/ticketing_nest/.env.example`.

### 2) Run frontend only
```bash
npm run dev:frontend
```
- Starts Vite on: `http://localhost:5173`
- Frontend calls backend REST at `http://localhost:3000`
- Socket connects to `http://localhost:3000/tickets`

### 3) Run both at once (recommended)
```bash
npm run dev
```
- Runs frontend and backend concurrently.

---

## Notes / assumptions
- Frontend expects JWT at `localStorage.token`
- Socket authentication passes JWT via `socket.io` `auth.token`
- Image placeholders are located under `./docs/images/` (create that folder if missing)

---

## Quick checklist
1. Backend: ensure MongoDB is reachable and JWT/MONGO env vars are set
2. Start both: `npm run dev`
3. Open: `http://localhost:5173`
4. Login/signup, then create/pick tickets and chat in realtime

