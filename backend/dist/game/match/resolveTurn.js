import { applyDamage, basicAttack, basicAttackWithDamage, } from "../combat/basicAttack.js";
import { minionsBasicAttack, summonMinion, } from "../combat/minionStats.js";
import { rollDice } from "../dice/diceEffects.js";
import { checkWinLoss } from "./checkWinLoss.js";
import { switchActivePlayer } from "./switchActivePlayer.js";
export function resolveTurn(game, playerId, action) {
    if (game.status !== "playing") {
        throw new Error("The match is not in progress.");
    }
    const player = game.players.find((gamePlayer) => gamePlayer.id === playerId);
    const opponent = game.players.find((gamePlayer) => gamePlayer.id !== playerId);
    if (!player || !opponent) {
        throw new Error("Both players must be in the match.");
    }
    if (!player.isActive) {
        throw new Error("It is not your turn.");
    }
    const result = {
        playerId: player.id,
        action,
        roll: null,
        effect: null,
        damage: 0,
        targetPosition: null,
        summonedPosition: null,
        minionAttacks: [],
        message: "",
    };
    if (action === "basicAttack") {
        const attack = basicAttack(player.className, opponent.board);
        if (attack) {
            result.damage = attack.damage;
            result.targetPosition = attack.position;
            const targetName = getTargetName(opponent, attack.position);
            result.message = `${player.name} dealt ${attack.damage} damage to ${targetName}.`;
        }
    }
    else {
        const diceEffect = rollDice();
        result.roll = diceEffect.roll;
        result.effect = diceEffect.effect;
        switch (diceEffect.effect) {
            case "aoe":
                result.damage = damageAllPositions(opponent, diceEffect.damage);
                result.message = `${player.name} dealt ${result.damage} AOE damage across the enemy positions.`;
                break;
            case "singleTarget": {
                const attack = basicAttackWithDamage(diceEffect.damage, opponent.board);
                if (attack) {
                    result.damage = attack.damage;
                    result.targetPosition = attack.position;
                    const targetName = getTargetName(opponent, attack.position);
                    result.message = `${player.name} dealt ${attack.damage} damage to ${targetName}.`;
                }
                else {
                    result.message = `${player.name} had no target to attack.`;
                }
                break;
            }
            case "guard":
                player.board.position4.incomingDamageMultiplier = 0.2;
                result.message = `${player.name} will take 80% less damage during the opponent's next turn.`;
                break;
            case "tumble":
                player.board.position4.incomingDamageMultiplier = 1.1;
                result.message = `${player.name} will take 10% more damage during the opponent's next turn.`;
                break;
            case "miss":
                result.message = `${player.name} missed and lost the turn.`;
                break;
            case "summonMinion":
                result.summonedPosition = summonMinion(player.board);
                result.message = result.summonedPosition === null
                    ? `${player.name}'s minion positions are full; the turn is lost.`
                    : `${player.name} summoned a minion at position ${result.summonedPosition}.`;
                break;
        }
    }
    removeDeadMinions(opponent);
    if (!finishIfNeeded(game)) {
        result.minionAttacks = minionsBasicAttack(player.board, opponent.board);
        removeDeadMinions(opponent);
        finishIfNeeded(game);
    }
    if (result.minionAttacks.length > 0) {
        const minionMessages = result.minionAttacks.map((attack) => `${getTargetName(player, attack.minionPosition)} dealt ${attack.damage} damage to ${getTargetName(opponent, attack.targetPosition)}.`);
        result.message = [result.message, ...minionMessages]
            .filter((message) => message.length > 0)
            .join(" ");
    }
    if (game.status === "playing") {
        opponent.board.position4.incomingDamageMultiplier = 1;
        switchActivePlayer(game.players);
        game.turnNumber += 1;
    }
    game.lastAction = result;
    return result;
}
function getTargetName(target, position) {
    if (position === 4) {
        return target.className.charAt(0).toUpperCase() + target.className.slice(1);
    }
    return `Minion ${position}`;
}
function damageAllPositions(player, baseDamage) {
    const targets = [
        player.board.position1,
        player.board.position2,
        player.board.position3,
        player.board.position4,
    ];
    return targets.reduce((totalDamage, target) => target && target.health > 0
        ? totalDamage + applyDamage(target, baseDamage)
        : totalDamage, 0);
}
function removeDeadMinions(player) {
    if (player.board.position1 && player.board.position1.health <= 0) {
        player.board.position1 = null;
    }
    if (player.board.position2 && player.board.position2.health <= 0) {
        player.board.position2 = null;
    }
    if (player.board.position3 && player.board.position3.health <= 0) {
        player.board.position3 = null;
    }
}
function finishIfNeeded(game) {
    const [player1, player2] = game.players;
    if (!player1 || !player2) {
        return false;
    }
    const isFinished = checkWinLoss(player1.board.position4, player2.board.position4);
    if (isFinished) {
        game.status = "finished";
        player1.isActive = false;
        player2.isActive = false;
    }
    return isFinished;
}
//# sourceMappingURL=resolveTurn.js.map