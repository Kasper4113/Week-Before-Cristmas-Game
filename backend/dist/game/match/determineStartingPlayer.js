import { rollD6 } from "../dice/diceEffects.js";
export function determineStartingPlayer(player1, player2) {
    let player1Roll;
    let player2Roll;
    do {
        player1Roll = rollD6();
        player2Roll = rollD6();
    } while (player1Roll === player2Roll);
    const player1Starts = player1Roll > player2Roll;
    player1.isActive = player1Starts;
    player2.isActive = !player1Starts;
    return { player1Roll, player2Roll };
}
//# sourceMappingURL=determineStartingPlayer.js.map