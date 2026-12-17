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

export function registerNavigationHandlers(
  io: GameServer,
  socket: GameSocket,
  games: Map<string, GameState>,
): void {
  const leaveGame = () => {
    const code = socket.data.gameCode;
    const playerId = socket.data.playerId;
    if (!code || !playerId) {
      return;
    }

    const game = games.get(code);
    const player = game?.players.find(
      (gamePlayer) => gamePlayer.id === playerId,
    );

    if (game && player) {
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
      } else if (game.status === "playing") {
        const opponent = game.players.find(
          (gamePlayer) => gamePlayer.id !== player.id,
        );
        if (opponent) {
          player.board.position4.health = 0;
          checkWinLoss(player.board.position4, opponent.board.position4);
          player.isActive = false;
          opponent.isActive = false;
          game.status = "finished";
          io.to(code).emit("match:updated", toGameView(game));
        }
      }
    }

    delete socket.data.gameCode;
    delete socket.data.playerId;
    void socket.leave(code);
  };

  socket.on("lobby:leave", leaveGame);
  socket.on("disconnect", leaveGame);
}