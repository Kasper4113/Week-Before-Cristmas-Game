import { randomUUID } from "node:crypto";
import { classStats } from "../players/classStats.js";
export function createPlayer(socketId, name, className) {
    const stats = classStats.find((classStat) => classStat.name === className);
    if (!stats) {
        throw new Error(`Unknown class: ${className}`);
    }
    return {
        id: randomUUID(),
        socketId,
        sessionToken: randomUUID(),
        name,
        className,
        isActive: false,
        board: {
            position1: null,
            position2: null,
            position3: null,
            position4: {
                health: stats.health,
                status: "playing",
                incomingDamageMultiplier: 1,
            },
        },
    };
}
export function toGameView(game) {
    return {
        code: game.code,
        hostPlayerId: game.hostPlayerId,
        status: game.status,
        turnNumber: game.turnNumber,
        lastAction: game.lastAction,
        startingRolls: game.startingRolls,
        players: game.players.map((player) => ({
            id: player.id,
            name: player.name,
            className: player.className,
            isActive: player.isActive,
            health: player.board.position4.health,
            status: player.board.position4.status,
            minions: [
                player.board.position1 ? { ...player.board.position1 } : null,
                player.board.position2 ? { ...player.board.position2 } : null,
                player.board.position3 ? { ...player.board.position3 } : null,
            ],
        })),
    };
}
//# sourceMappingURL=gameState.js.map