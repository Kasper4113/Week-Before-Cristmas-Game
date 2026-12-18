export type PlayerClass = "ranger" | "mage" | "knight";
export type PlayerStatus = "playing" | "win" | "lost";
export interface MinionState {
    name: "minion";
    health: number;
    baseDamage: number;
}
export interface HeroState {
    health: number;
    status: PlayerStatus;
    incomingDamageMultiplier: number;
}
export interface PlayerBoard {
    position1: MinionState | null;
    position2: MinionState | null;
    position3: MinionState | null;
    position4: HeroState;
}
export interface PlayerIdentity {
    id: string;
    name: string;
    className: PlayerClass;
}
export interface GamePlayer extends PlayerIdentity {
    socketId: string;
    sessionToken: string;
    isActive: boolean;
    board: PlayerBoard;
}
export interface PlayerView extends PlayerIdentity {
    isActive: boolean;
    health: number;
    status: PlayerStatus;
    minions: [MinionState | null, MinionState | null, MinionState | null];
}
//# sourceMappingURL=player.d.ts.map