# Game backend

Start the server locally from the repository root:

```sh
npm --prefix backend run dev
```

The server serves both the frontend and game backend, including Socket.IO, from
the same origin. It listens on port `3001` by default. `GET /health` returns
the server health.
Set `PORT` to change the port or `CLIENT_ORIGIN` to configure the Socket.IO CORS
origin.

For Railway, set the service Root Directory to `/backend` and its Start Command
to `npm run dev`. This starts `src/index.ts` from the backend directory so the
frontend and Socket.IO endpoints are available from the same public URL.

## Socket.IO events

Client events:

- `lobby:host` with `{ playerName, className }`
- `lobby:join` with `{ code, playerName, className }`
- `lobby:resume` with `{ sessionToken }`
- `lobby:start` (host only; requires two players)
- `match:action` with `{ action: "basicAttack" | "roll" }`
- `lobby:leave`

The server responds with `lobby:created` (host) or `lobby:joined` (joining
player), each with `{ game, playerId, sessionToken }`. A reconnecting player can
resume within 60 seconds using `lobby:resume`; the server responds with
`lobby:resumed` using the same payload. It also emits `lobby:updated`,
`match:started`, `match:updated`, `lobby:closed`, or `game:error`. Game state
updates include the join code, host player ID, both players, their
class/health/status, minion positions, active-player flags, and the most recent
turn result. Game sessions are kept in memory, so restarting the backend ends
all active lobbies and matches.

Classes are `ranger`, `mage`, and `knight`. Each turn, the active player chooses
a basic attack or a die roll. Minions have 20 health and 2 attack damage, attack
automatically on their owner's turn, and can occupy positions 1–3. The hero
occupies position 4.
