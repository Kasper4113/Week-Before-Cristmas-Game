import {
  basicAttackWithDamage,
  type AttackPositions,
} from "./basicAttack.js";

export const minionStats = {
  name: "minion",
  health: 20,
  baseDamage: 2,
};

export function summonMinion(positions: AttackPositions): number | null {
  if (positions.position1 === null || positions.position1.health <= 0) {
    positions.position1 = { ...minionStats };
    return 1;
  }

  if (positions.position2 === null || positions.position2.health <= 0) {
    positions.position2 = { ...minionStats };
    return 2;
  }

  if (positions.position3 === null || positions.position3.health <= 0) {
    positions.position3 = { ...minionStats };
    return 3;
  }

  return null;
}

export function minionsBasicAttack(
  minionPositions: AttackPositions,
  enemyPositions: AttackPositions,
): { minionPosition: number; targetPosition: number; damage: number }[] {
  const attacks: {
    minionPosition: number;
    targetPosition: number;
    damage: number;
  }[] = [];

  const minions = [
    { position: 1, minion: minionPositions.position1 },
    { position: 2, minion: minionPositions.position2 },
    { position: 3, minion: minionPositions.position3 },
  ];

  for (const { position, minion } of minions) {
    if (!minion || minion.health <= 0) {
      continue;
    }

    const attack = basicAttackWithDamage(
      minionStats.baseDamage,
      enemyPositions,
    );

    if (attack) {
      attacks.push({
        minionPosition: position,
        targetPosition: attack.position,
        damage: attack.damage,
      });
    }
  }

  return attacks;
}
