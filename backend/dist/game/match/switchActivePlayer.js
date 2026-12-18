export function switchActivePlayer(players) {
    if (players.length !== 2) {
        throw new Error("Exactly two players are required to switch turns.");
    }
    const activePlayer = players.find((player) => player.isActive);
    const nextPlayer = players.find((player) => !player.isActive);
    if (!activePlayer || !nextPlayer) {
        throw new Error("Exactly one player must be active before switching.");
    }
    activePlayer.isActive = false;
    nextPlayer.isActive = true;
    return nextPlayer;
}
//# sourceMappingURL=switchActivePlayer.js.map