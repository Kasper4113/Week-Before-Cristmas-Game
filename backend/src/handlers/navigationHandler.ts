import type {
  DefaultEventsMap,
  Server,
  Socket,
} from "socket.io";
import { checkWinLoss } from "../game/match/checkWinLoss.js";
import { toGameView } from "../game/match/gameState.js";
import type {
  ClientToServerEvents,
  GameState,
  ServerToClientEvents,
  SocketData,
} from "../types/game.js";

type GameServer = Server<
  ClientToServerEvents,
  ServerToClientEvents,
  DefaultEventsMap,
  SocketData
>;
type GameSocket = Socket<
  ClientToServerEvents,
  ServerToClientEvents,
  DefaultEventsMap,
  SocketData
>;

const DISCONNECT_GRACE_PERIOD_MS = 60_000;
const pendingDisconnects = new Map<string, ReturnType<typeof setTimeout>>();

export function registerNavigationHandlers(
  io: GameServer,
  socket: GameSocket,
  games: Map<string, GameState>,
): void {
  socket.on("lobby:resume", async (payload) => {
    const sessionToken = payload?.sessionToken;
    if (typeof sessionToken !== "string" || !sessionToken) {
      socket.emit("game:error", "Your saved game session is invalid.");
      return;
    }

    if (socket.data.gameCode) {
      socket.emit("game:error", "You are already in a lobby or match.");
      return;
    }

    const match = findPlayerBySessionToken(games, sessionToken);
    if (!match) {
      socket.emit("game:error", "Your lobby or match is no longer available.");
      return;
    }

    const timer = pendingDisconnects.get(sessionToken);
    if (timer) {
      clearTimeout(timer);
      pendingDisconnects.delete(sessionToken);
    }

    const previousSocketId = match.player.socketId;
    match.player.socketId = socket.id;
    socket.data.gameCode = match.game.code;
    socket.data.playerId = match.player.id;
    await socket.join(match.game.code);

    if (previousSocketId !== socket.id) {
      io.sockets.sockets.get(previousSocketId)?.disconnect(true);
    }

    socket.emit("lobby:resumed", {
      game: toGameView(match.game),
      playerId: match.player.id,
      sessionToken,
    });
  });

  socket.on("lobby:leave", () => {
    const code = socket.data.gameCode;
    const playerId = socket.data.playerId;
    if (!code || !playerId) return;

    const game = games.get(code);
    const player = game?.players.find(
      (gamePlayer) => gamePlayer.id === playerId,
    );
    if (player) {
      const timer = pendingDisconnects.get(player.sessionToken);
      if (timer) {
        clearTimeout(timer);
        pendingDisconnects.delete(player.sessionToken);
      }
    }

    removePlayer(io, games, code, playerId);
    delete socket.data.gameCode;
    delete socket.data.playerId;
    void socket.leave(code);
  });

  socket.on("disconnect", () => {
    const code = socket.data.gameCode;
    const playerId = socket.data.playerId;
    const game = code ? games.get(code) : undefined;
    const player = game?.players.find(
      (gamePlayer) => gamePlayer.id === playerId,
    );
    if (!code || !player || player.socketId !== socket.id) return;

    const timer = setTimeout(() => {
      pendingDisconnects.delete(player.sessionToken);
      const currentGame = games.get(code);
      const currentPlayer = currentGame?.players.find(
        (gamePlayer) => gamePlayer.id === player.id,
      );
      if (currentPlayer?.socketId !== socket.id) return;
      removePlayer(io, games, code, player.id);
    }, DISCONNECT_GRACE_PERIOD_MS);

    pendingDisconnects.set(player.sessionToken, timer);
  });
}

function findPlayerBySessionToken(
  games: Map<string, GameState>,
  sessionToken: string,
): { game: GameState; player: GameState["players"][number] } | null {
  for (const game of games.values()) {
    const player = game.players.find(
      (gamePlayer) => gamePlayer.sessionToken === sessionToken,
    );
    if (player) return { game, player };
  }
  return null;
}

function removePlayer(
  io: GameServer,
  games: Map<string, GameState>,
  code: string,
  playerId: string,
): void {
  const game = games.get(code);
  const player = game?.players.find(
    (gamePlayer) => gamePlayer.id === playerId,
  );
  if (!game || !player) return;

  if (game.status === "waiting") {
    if (player.id === game.hostPlayerId) {
      io.to(code).emit("lobby:closed", "The host left the lobby.");
      games.delete(code);
    } else {
      game.players = game.players.filter(
        (gamePlayer) => gamePlayer.id !== player.id,
      );
      io.to(code).emit("lobby:updated", toGameView(game));
    }
    return;
  }

  if (game.status === "playing") {
    const opponent = game.players.find(
      (gamePlayer) => gamePlayer.id !== player.id,
    );
    if (!opponent) return;

    player.board.position4.health = 0;
    checkWinLoss(player.board.position4, opponent.board.position4);
    player.isActive = false;
    opponent.isActive = false;
    game.status = "finished";
    io.to(code).emit("match:updated", toGameView(game));
  }
}
