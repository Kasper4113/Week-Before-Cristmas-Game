export declare function rollD6(): number;
export declare function rollDice(): {
    readonly roll: 1;
    readonly effect: "aoe";
    readonly damage: 25;
} | {
    readonly roll: 2;
    readonly effect: "singleTarget";
    readonly damage: 40;
} | {
    readonly roll: 3;
    readonly effect: "guard";
    readonly incomingDamageMultiplier: 0.2;
    readonly duration: "followingTurn";
} | {
    readonly roll: 4;
    readonly effect: "tumble";
    readonly incomingDamageMultiplier: 1.1;
    readonly duration: "followingTurn";
} | {
    readonly roll: 5;
    readonly effect: "miss";
    readonly turnLost: true;
} | {
    readonly roll: 6;
    readonly effect: "summonMinion";
    readonly spawnPositions: readonly [1, 2, 3];
};
//# sourceMappingURL=diceEffects.d.ts.map