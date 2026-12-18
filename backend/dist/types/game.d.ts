import type { GamePlayer, PlayerClass, PlayerView } from "./player.js";
export type GameStatus = "waiting" | "playing" | "finished";
export type TurnAction = "basicAttack" | "roll";
export interface MinionAttackResult {
    minionPosition: number;
    targetPosition: number;
    damage: number;
}
export interface TurnResult {
    playerId: string;
    action: TurnAction;
    roll: number | null;
    effect: string | null;
    damage: number;
    targetPosition: number | null;
    summonedPosition: number | null;
    minionAttacks: MinionAttackResult[];
    message: string;
}
export interface StartingRolls {
    player1Roll: number;
    player2Roll: number;
}
export interface GameState {
    code: string;
    hostPlayerId: string;
    status: GameStatus;
    turnNumber: number;
    players: GamePlayer[];
    startingRolls: StartingRolls | null;
    lastAction: TurnResult | null;
}
export interface GameView {
    code: string;
    hostPlayerId: string;
    status: GameStatus;
    turnNumber: number;
    players: PlayerView[];
    startingRolls: StartingRolls | null;
    lastAction: TurnResult | null;
}
export interface SocketData {
    gameCode?: string;
    playerId?: string;
}
export interface ClientToServerEvents {
    "chat:message": (message: {
        name: string;
        text: string;
    }) => void;
    "lobby:host": (payload: {
        playerName: string;
        className: PlayerClass;
    }) => void;
    "lobby:join": (payload: {
        code: string;
        playerName: string;
        className: PlayerClass;
    }) => void;
    "lobby:resume": (payload: {
        sessionToken: string;
    }) => void;
    "lobby:start": () => void;
    "lobby:leave": () => void;
    "match:action": (payload: {
        action: TurnAction;
    }) => void;
}
export interface ServerToClientEvents {
    "chat:message": (message: {
        name: string;
        text: string;
        timestamp: number;
    }) => void;
    "chat:error": (message: string) => void;
    "lobby:created": (payload: {
        game: GameView;
        playerId: string;
        sessionToken: string;
    }) => void;
    "lobby:joined": (payload: {
        game: GameView;
        playerId: string;
        sessionToken: string;
    }) => void;
    "lobby:resumed": (payload: {
        game: GameView;
        playerId: string;
        sessionToken: string;
    }) => void;
    "lobby:updated": (game: GameView) => void;
    "lobby:closed": (message: string) => void;
    "match:started": (game: GameView) => void;
    "match:updated": (game: GameView) => void;
    "game:error": (message: string) => void;
}
//# sourceMappingURL=game.d.ts.map