import { type AttackPositions } from "./basicAttack.js";
export declare const minionStats: {
    name: string;
    health: number;
    baseDamage: number;
};
export declare function summonMinion(positions: AttackPositions): number | null;
export declare function minionsBasicAttack(minionPositions: AttackPositions, enemyPositions: AttackPositions): {
    minionPosition: number;
    targetPosition: number;
    damage: number;
}[];
//# sourceMappingURL=minionStats.d.ts.map