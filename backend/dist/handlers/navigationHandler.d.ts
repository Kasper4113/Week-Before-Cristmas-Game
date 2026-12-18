import type { DefaultEventsMap, Server, Socket } from "socket.io";
import type { ClientToServerEvents, GameState, ServerToClientEvents, SocketData } from "../types/game.js";
type GameServer = Server<ClientToServerEvents, ServerToClientEvents, DefaultEventsMap, SocketData>;
type GameSocket = Socket<ClientToServerEvents, ServerToClientEvents, DefaultEventsMap, SocketData>;
export declare function registerNavigationHandlers(io: GameServer, socket: GameSocket, games: Map<string, GameState>): void;
export {};
//# sourceMappingURL=navigationHandler.d.ts.map