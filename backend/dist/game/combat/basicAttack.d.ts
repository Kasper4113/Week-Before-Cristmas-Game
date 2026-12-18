export interface AttackTarget {
    health: number;
    incomingDamageMultiplier?: number;
}
export interface AttackPositions {
    position1: AttackTarget | null;
    position2: AttackTarget | null;
    position3: AttackTarget | null;
    position4: AttackTarget;
}
export declare function basicAttack(selectedClass: string, positions: AttackPositions): {
    position: number;
    damage: number;
} | null;
export declare function basicAttackWithDamage(baseDamage: number, positions: AttackPositions): {
    position: number;
    damage: number;
} | null;
export declare function applyDamage(target: AttackTarget, baseDamage: number): number;
//# sourceMappingURL=basicAttack.d.ts.map