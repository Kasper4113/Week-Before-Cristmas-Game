import { classStats } from "../players/classStats.js";

export function basicAttack(
  selectedClass: string,
  positions: {
    position1: { health: number } | null;
    position2: { health: number } | null;
    position3: { health: number } | null;
    position4: { health: number } | null;
  },
): { position: number; damage: number } | null {
  const attackerClass = classStats.find(
    (classStat) => classStat.name === selectedClass,
  );

  if (!attackerClass) {
    throw new Error(`Unknown class: ${selectedClass}`);
  }

  const target = [
    { position: 1, enemy: positions.position1 },
    { position: 2, enemy: positions.position2 },
    { position: 3, enemy: positions.position3 },
    { position: 4, enemy: positions.position4 },
  ].find(({ enemy }) => enemy !== null && enemy.health > 0);

  if (!target || !target.enemy) {
    return null;
  }

  const damage = Math.min(attackerClass.baseDamage, target.enemy.health);
  target.enemy.health -= damage;

  return { position: target.position, damage };
}