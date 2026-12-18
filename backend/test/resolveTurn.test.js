import { strict as assert } from "node:assert";
import test from "node:test";
import { determineStartingPlayer } from "../src/game/match/determineStartingPlayer.js";
import { createPlayer } from "../src/game/match/gameState.js";
import { resolveTurn } from "../src/game/match/resolveTurn.js";
function createMatch(player1Class = "ranger") {
    const player1 = createPlayer("socket-1", "Alice", player1Class);
    const player2 = createPlayer("socket-2", "Bob", "knight");
    player1.isActive = true;
    return {
        code: "123456",
        hostPlayerId: player1.id,
        status: "playing",
        turnNumber: 1,
        players: [player1, player2],
        startingRolls: null,
        lastAction: null,
    };
}
function withDieRoll(roll, action) {
    const originalRandom = Math.random;
    Math.random = () => (roll - 1) / 6;
    try {
        return action();
    }
    finally {
        Math.random = originalRandom;
    }
}
function withDieRolls(rolls, action) {
    const originalRandom = Math.random;
    let rollIndex = 0;
    Math.random = () => {
        const roll = rolls[rollIndex++];
        if (roll === undefined) {
            throw new Error("Not enough deterministic dice rolls were provided.");
        }
        return (roll - 1) / 6;
    };
    try {
        return action();
    }
    finally {
        Math.random = originalRandom;
    }
}
test("starting-player roll records both dice and rerolls ties", () => {
    const player1 = { isActive: false };
    const player2 = { isActive: false };
    const rolls = withDieRolls([3, 3, 6, 2], () => determineStartingPlayer(player1, player2));
    assert.deepEqual(rolls, { player1Roll: 6, player2Roll: 2 });
    assert.equal(player1.isActive, true);
    assert.equal(player2.isActive, false);
});
test("basic attack hits the first position and minions attack before the turn switches", () => {
    const game = createMatch();
    const [player1, player2] = game.players;
    assert.ok(player1 && player2);
    player1.board.position1 = { name: "minion", health: 20, baseDamage: 2 };
    player2.board.position1 = { name: "minion", health: 5, baseDamage: 2 };
    const result = resolveTurn(game, player1.id, "basicAttack");
    assert.equal(result.targetPosition, 1);
    assert.equal(result.damage, 5);
    assert.equal(result.message, "Alice dealt 5 damage to Minion 1. Minion 1 dealt 2 damage to Knight.");
    assert.equal(player2.board.position1, null);
    assert.equal(player2.board.position4.health, 123);
    assert.equal(player1.isActive, false);
    assert.equal(player2.isActive, true);
    assert.equal(game.turnNumber, 2);
});
test("AOE damages every occupied enemy position", () => {
    const game = createMatch();
    const [player1, player2] = game.players;
    assert.ok(player1 && player2);
    player2.board.position1 = { name: "minion", health: 20, baseDamage: 2 };
    player2.board.position3 = { name: "minion", health: 20, baseDamage: 2 };
    player2.board.position4.health = 50;
    const result = withDieRoll(1, () => resolveTurn(game, player1.id, "roll"));
    assert.equal(result.effect, "aoe");
    assert.equal(result.damage, 65);
    assert.equal(player2.board.position1, null);
    assert.equal(player2.board.position3, null);
    assert.equal(player2.board.position4.health, 25);
});
test("single-target damage attacks the first occupied enemy position", () => {
    const game = createMatch();
    const [player1, player2] = game.players;
    assert.ok(player1 && player2);
    player2.board.position1 = { name: "minion", health: 20, baseDamage: 2 };
    player2.board.position2 = { name: "minion", health: 20, baseDamage: 2 };
    const result = withDieRoll(2, () => resolveTurn(game, player1.id, "roll"));
    assert.equal(result.effect, "singleTarget");
    assert.equal(result.damage, 20);
    assert.equal(result.targetPosition, 1);
    assert.equal(result.message, "Alice dealt 20 damage to Minion 1.");
    assert.equal(player2.board.position1, null);
    assert.equal(player2.board.position2?.health, 20);
});
for (const playerClass of ["ranger", "mage", "knight"]) {
    test(`AOE dice damage stays fixed for ${playerClass}`, () => {
        const game = createMatch(playerClass);
        const [player1, player2] = game.players;
        assert.ok(player1 && player2);
        const initialHealth = player2.board.position4.health;
        const result = withDieRoll(1, () => resolveTurn(game, player1.id, "roll"));
        assert.equal(result.damage, 25);
        assert.equal(initialHealth - player2.board.position4.health, 25);
    });
    test(`single-target dice damage stays fixed for ${playerClass}`, () => {
        const game = createMatch(playerClass);
        const [player1, player2] = game.players;
        assert.ok(player1 && player2);
        const initialHealth = player2.board.position4.health;
        const result = withDieRoll(2, () => resolveTurn(game, player1.id, "roll"));
        assert.equal(result.damage, 40);
        assert.equal(initialHealth - player2.board.position4.health, 40);
    });
}
test("basic attack names the enemy class when no minions remain", () => {
    const game = createMatch();
    const [player1] = game.players;
    assert.ok(player1);
    const result = resolveTurn(game, player1.id, "basicAttack");
    assert.equal(result.message, `Alice dealt ${result.damage} damage to Knight.`);
});
test("guard reduces damage during the opponent's next turn", () => {
    const game = createMatch();
    const [player1, player2] = game.players;
    assert.ok(player1 && player2);
    const guardResult = withDieRoll(3, () => resolveTurn(game, player1.id, "roll"));
    const attackResult = resolveTurn(game, player2.id, "basicAttack");
    assert.equal(guardResult.effect, "guard");
    assert.equal(attackResult.damage, 2);
    assert.equal(player1.board.position4.health, 98);
    assert.equal(player1.board.position4.incomingDamageMultiplier, 1);
});
test("tumble increases damage during the opponent's next turn", () => {
    const game = createMatch();
    const [player1, player2] = game.players;
    assert.ok(player1 && player2);
    const tumbleResult = withDieRoll(4, () => resolveTurn(game, player1.id, "roll"));
    const attackResult = resolveTurn(game, player2.id, "basicAttack");
    assert.equal(tumbleResult.effect, "tumble");
    assert.equal(attackResult.damage, 9);
    assert.equal(player1.board.position4.health, 91);
    assert.equal(player1.board.position4.incomingDamageMultiplier, 1);
});
test("miss has no dice effect and passes the turn", () => {
    const game = createMatch();
    const [player1, player2] = game.players;
    assert.ok(player1 && player2);
    const result = withDieRoll(5, () => resolveTurn(game, player1.id, "roll"));
    assert.equal(result.effect, "miss");
    assert.equal(result.damage, 0);
    assert.equal(player1.isActive, false);
    assert.equal(player2.isActive, true);
});
test("a full minion line skips summoning and still completes the turn", () => {
    const game = createMatch();
    const [player1, player2] = game.players;
    assert.ok(player1 && player2);
    player1.board.position1 = { name: "minion", health: 20, baseDamage: 2 };
    player1.board.position2 = { name: "minion", health: 20, baseDamage: 2 };
    player1.board.position3 = { name: "minion", health: 20, baseDamage: 2 };
    const result = withDieRoll(6, () => resolveTurn(game, player1.id, "roll"));
    assert.equal(result.summonedPosition, null);
    assert.equal(result.minionAttacks.length, 3);
    assert.equal(player2.board.position4.health, 119);
    assert.equal(player2.isActive, true);
});
test("summon places minions in the first available front position", () => {
    const game = createMatch();
    const [player1, player2] = game.players;
    assert.ok(player1 && player2);
    player1.board.position1 = { name: "minion", health: 20, baseDamage: 2 };
    const result = withDieRoll(6, () => resolveTurn(game, player1.id, "roll"));
    assert.equal(result.summonedPosition, 2);
    assert.equal(player1.board.position2?.health, 20);
    assert.equal(result.minionAttacks.length, 2);
    assert.equal(player2.board.position4.health, 121);
});
test("minions attack on each owner's turn", () => {
    const game = createMatch();
    const [player1, player2] = game.players;
    assert.ok(player1 && player2);
    player1.board.position1 = { name: "minion", health: 20, baseDamage: 2 };
    player2.board.position1 = { name: "minion", health: 20, baseDamage: 2 };
    const firstTurn = resolveTurn(game, player1.id, "basicAttack");
    assert.equal(firstTurn.minionAttacks.length, 1);
    assert.equal(player2.board.position1?.health, 8);
    assert.match(firstTurn.message, /Minion 1 dealt 2 damage to Minion 1\./);
    const secondTurn = resolveTurn(game, player2.id, "basicAttack");
    assert.equal(secondTurn.minionAttacks.length, 1);
    assert.equal(player1.board.position1?.health, 10);
    assert.match(secondTurn.message, /Minion 1 dealt 2 damage to Minion 1\./);
});
test("a defeated hero ends the match and awards the opponent the win", () => {
    const game = createMatch();
    const [player1, player2] = game.players;
    assert.ok(player1 && player2);
    player2.board.position4.health = 5;
    resolveTurn(game, player1.id, "basicAttack");
    assert.equal(game.status, "finished");
    assert.equal(player1.board.position4.status, "win");
    assert.equal(player2.board.position4.status, "lost");
    assert.equal(player1.isActive, false);
    assert.equal(player2.isActive, false);
});
//# sourceMappingURL=resolveTurn.test.js.map