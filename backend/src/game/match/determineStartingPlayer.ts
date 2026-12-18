import { rollD6 } from "../dice/diceEffects.js";
import type { StartingRolls } from "../../types/game.js";

export function determineStartingPlayer(
  player1: { isActive: boolean },
  player2: { isActive: boolean },
): StartingRolls {
  let player1Roll: number;
  let player2Roll: number;

  do {
    player1Roll = rollD6();
    player2Roll = rollD6();
  } while (player1Roll === player2Roll);

  const player1Starts = player1Roll > player2Roll;
  player1.isActive = player1Starts;
  player2.isActive = !player1Starts;

  return { player1Roll, player2Roll };
}
