import express from "express";
import { createServer } from "node:http";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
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
const publicDirectory = resolve(dirname(fileURLToPath(import.meta.url)), "../../public");

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be a valid TCP port.");
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.get("/", (_request, response) => {
  response.sendFile(resolve(publicDirectory, "index.html"));
});
app.use(express.static(publicDirectory));

app.get("/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.use((_request, response) => {
  response.status(404).send("404 - site not found");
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

  socket.on("chat:message", (message) => {
    if (
      typeof message?.name !== "string" ||
      typeof message.text !== "string" ||
      !message.name.trim() ||
      !message.text.trim()
    ) {
      socket.emit("chat:error", "Enter a name and a message.");
      return;
    }

    io.emit("chat:message", {
      name: message.name.trim().slice(0, 24),
      text: message.text.trim().slice(0, 500),
      timestamp: Date.now(),
    });
  });
});

httpServer.listen(port, "0.0.0.0", () => {
  console.log(`Game backend listening on port ${port}.`);
});