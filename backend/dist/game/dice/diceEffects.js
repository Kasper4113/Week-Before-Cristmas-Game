const diceEffects = [
    { roll: 1, effect: "aoe", damage: 25 },
    { roll: 2, effect: "singleTarget", damage: 40 },
    {
        roll: 3,
        effect: "guard",
        incomingDamageMultiplier: 0.2,
        duration: "followingTurn",
    },
    {
        roll: 4,
        effect: "tumble",
        incomingDamageMultiplier: 1.1,
        duration: "followingTurn",
    },
    { roll: 5, effect: "miss", turnLost: true },
    { roll: 6, effect: "summonMinion", spawnPositions: [1, 2, 3] },
];
export function rollD6() {
    return Math.floor(Math.random() * 6) + 1;
}
export function rollDice() {
    const roll = rollD6();
    const result = diceEffects.find((diceEffect) => diceEffect.roll === roll);
    if (!result) {
        throw new Error(`No dice effect configured for roll ${roll}`);
    }
    return result;
}
//# sourceMappingURL=diceEffects.js.map