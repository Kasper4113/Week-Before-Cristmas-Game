export function checkWinLoss(player, enemy) {
    const playerLost = player.health <= 0;
    const enemyLost = enemy.health <= 0;
    if (playerLost && enemyLost) {
        player.status = "lost";
        enemy.status = "lost";
        return true;
    }
    if (playerLost) {
        player.status = "lost";
        enemy.status = "win";
        return true;
    }
    if (enemyLost) {
        player.status = "win";
        enemy.status = "lost";
        return true;
    }
    player.status = "playing";
    enemy.status = "playing";
    return false;
}
//# sourceMappingURL=checkWinLoss.js.map