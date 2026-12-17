import { classStats } from "../players/classStats.js";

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

export function basicAttack(
  selectedClass: string,
  positions: AttackPositions,
): { position: number; damage: number } | null {
  const attackerClass = classStats.find(
    (classStat) => classStat.name === selectedClass,
  );

  if (!attackerClass) {
    throw new Error(`Unknown class: ${selectedClass}`);
  }

  return basicAttackWithDamage(attackerClass.baseDamage, positions);
}

export function basicAttackWithDamage(
  baseDamage: number,
  positions: AttackPositions,
): { position: number; damage: number } | null {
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

export function applyDamage(target: AttackTarget, baseDamage: number): number {
  if (target.health <= 0 || baseDamage <= 0) {
    return 0;
  }

  const adjustedDamage = Math.max(
    0,
    Math.round(baseDamage * (target.incomingDamageMultiplier ?? 1)),
  );
  const damage = Math.min(target.health, adjustedDamage);
  target.health -= damage;

  return damage;
}