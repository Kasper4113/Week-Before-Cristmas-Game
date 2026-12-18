import type {
  DefaultEventsMap,
  Server,
  Socket,
} from "socket.io";
import { determineStartingPlayer } from "../game/match/determineStartingPlayer.js";
import { resolveTurn } from "../game/match/resolveTurn.js";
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

export function registerMatchHandlers(
  io: GameServer,
  socket: GameSocket,
  games: Map<string, GameState>,
): void {
  socket.on("lobby:start", () => {
    const game = getSocketGame(socket, games);
    if (!game) {
      socket.emit("game:error", "You are not in a lobby.");
      return;
    }

    if (game.hostPlayerId !== socket.data.playerId) {
      socket.emit("game:error", "Only the host can start the match.");
      return;
    }
    if (game.status !== "waiting") {
      socket.emit("game:error", "This match has already started.");
      return;
    }
    if (game.players.length !== 2) {
      socket.emit("game:error", "A second player must join before starting.");
      return;
    }

    const [player1, player2] = game.players;
    if (!player1 || !player2) {
      socket.emit("game:error", "Both players must be in the lobby.");
      return;
    }

    game.status = "playing";
    game.turnNumber = 1;
    game.startingRolls = determineStartingPlayer(player1, player2);
    io.to(game.code).emit("match:started", toGameView(game));
  });

  socket.on("match:action", (payload) => {
    const game = getSocketGame(socket, games);
    if (!game || game.status !== "playing") {
      socket.emit("game:error", "There is no active match.");
      return;
    }

    const player = game.players.find(
      (gamePlayer) => gamePlayer.id === socket.data.playerId,
    );
    if (!player) {
      socket.emit("game:error", "You are not a player in this match.");
      return;
    }
    if (!payload || (
      payload.action !== "basicAttack" &&
      payload.action !== "roll"
    )) {
      socket.emit("game:error", "Choose either a basic attack or roll the die.");
      return;
    }
    if (!player.isActive) {
      socket.emit("game:error", "It is not your turn.");
      return;
    }

    resolveTurn(game, player.id, payload.action);
    io.to(game.code).emit("match:updated", toGameView(game));
  });
}

function getSocketGame(
  socket: GameSocket,
  games: Map<string, GameState>,
): GameState | null {
  const code = socket.data.gameCode;
  return code ? games.get(code) ?? null : null;
}