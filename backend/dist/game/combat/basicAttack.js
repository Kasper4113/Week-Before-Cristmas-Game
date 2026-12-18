import { classStats } from "../players/classStats.js";
export function basicAttack(selectedClass, positions) {
    const attackerClass = classStats.find((classStat) => classStat.name === selectedClass);
    if (!attackerClass) {
        throw new Error(`Unknown class: ${selectedClass}`);
    }
    return basicAttackWithDamage(attackerClass.baseDamage, positions);
}
export function basicAttackWithDamage(baseDamage, positions) {
    const target = [
        { position: 1, enemy: positions.position1 },
        { position: 2, enemy: positions.position2 },
        { position: 3, enemy: positions.position3 },
        { position: 4, enemy: positions.position4 },
    ].find(({ enemy }) => enemy !== null && enemy.health > 0);
    if (!target || !target.enemy) {
        return null;
    }
    const damage = applyDamage(target.enemy, baseDamage);
    return { position: target.position, damage };
}
export function applyDamage(target, baseDamage) {
    if (target.health <= 0 || baseDamage <= 0) {
        return 0;
    }
    const adjustedDamage = Math.max(0, Math.round(baseDamage * (target.incomingDamageMultiplier ?? 1)));
    const damage = Math.min(target.health, adjustedDamage);
    target.health -= damage;
    return damage;
}
//# sourceMappingURL=basicAttack.js.map