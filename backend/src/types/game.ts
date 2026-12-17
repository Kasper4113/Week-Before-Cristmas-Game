import type { GamePlayer, PlayerClass, PlayerView } from "./player.js";

export type GameStatus = "waiting" | "playing" | "finished";

export type TurnAction = "basicAttack" | "roll";

export type MinionAttackResult = {
  minionPosition: number;
  targetPosition: number;
  damage: number;
};

export type TurnResult = {
  playerId: string;
  action: TurnAction;
  roll: number | null;
  effect: string | null;
  damage: number;
  targetPosition: number | null;
  summonedPosition: number | null;
  minionAttacks: MinionAttackResult[];
  message: string;
};

export type GameState = {
  code: string;
  hostPlayerId: string;
  status: GameStatus;
  turnNumber: number;
  players: GamePlayer[];
  lastAction: TurnResult | null;
};

export type GameView = {
  code: string;
  hostPlayerId: string;
  status: GameStatus;
  turnNumber: number;
  players: PlayerView[];
  lastAction: TurnResult | null;
};

export type SocketData = {
  gameCode?: string;
  playerId?: string;
};

export type ClientToServerEvents = {
  "lobby:host": (payload: { playerName: string; className: PlayerClass }) => void;
  "lobby:join": (
    payload: { code: string; playerName: string; className: PlayerClass },
  ) => void;
  "lobby:start": () => void;
  "lobby:leave": () => void;
  "match:action": (payload: { action: TurnAction }) => void;
};

export type ServerToClientEvents = {
  "lobby:created": (payload: { game: GameView; playerId: string }) => void;
  "lobby:joined": (payload: { game: GameView; playerId: string }) => void;
  "lobby:updated": (game: GameView) => void;
  "lobby:closed": (message: string) => void;
  "match:started": (game: GameView) => void;
  "match:updated": (game: GameView) => void;
  "game:error": (message: string) => void;
};