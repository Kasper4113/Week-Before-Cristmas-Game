import express from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";
import type { DefaultEventsMap } from "socket.io";
import { registerLobbyHandlers } from "./handlers/lobbyHandler.js";
import { registerMatchHandlers } from "./handlers/matchHandler.js";
import { registerNavigationHandlers } from "./handlers/navigationHandler.js";
import type {
  ClientToServerEvents,
  GameState,
  ServerToClientEvents,
  SocketData,
} from "./types/game.js";

const app = express();
const httpServer = createServer(app);
const port = Number(process.env.PORT ?? 3001);
const games = new Map<string, GameState>();

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be a valid TCP port.");
}

app.get("/health", (_request, response) => {
  response.json({ status: "ok" });
});

const io = new Server<
  ClientToServerEvents,
  ServerToClientEvents,
  DefaultEventsMap,
  SocketData
>(httpServer, {
  cors: {
    origin: process.env.CLIENT_ORIGIN ?? "*",
  },
});

io.on("connection", (socket) => {
  registerLobbyHandlers(io, socket, games);
  registerMatchHandlers(io, socket, games);
  registerNavigationHandlers(io, socket, games);
});

httpServer.listen(port, "0.0.0.0", () => {
  console.log(`Game backend listening on port ${port}.`);
});