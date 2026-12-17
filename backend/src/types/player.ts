export type PlayerClass = "ranger" | "mage" | "knight";

export type PlayerStatus = "playing" | "win" | "lost";

export type MinionState = {
  name: "minion";
  health: number;
  baseDamage: number;
};

export type HeroState = {
  health: number;
  status: PlayerStatus;
  incomingDamageMultiplier: number;
};

export type PlayerBoard = {
  position1: MinionState | null;
  position2: MinionState | null;
  position3: MinionState | null;
  position4: HeroState;
};

export type GamePlayer = {
  id: string;
  socketId: string;
  name: string;
  className: PlayerClass;
  isActive: boolean;
  board: PlayerBoard;
};

export type PlayerView = {
  id: string;
  name: string;
  className: PlayerClass;
  isActive: boolean;
  health: number;
  status: PlayerStatus;
  minions: [MinionState | null, MinionState | null, MinionState | null];
};