import { createBackButton } from "./backButton.js";
import { createCharacter } from "./class.js";
import { createTitle } from "./title.js";
import { createTextButton } from "./button.js";
// Dice, win/lose, and turn counter view changes
import { createDiceRollArena } from "./diceRollArena.js";
import { createWinLoseText } from "./winLoseText.js";
import { createTurnCounter } from "./turnCounter.js";

export const duelArenaImageUrl = "/img/baggrounds/DuelArena.png";

function createUnit(
  className,
  direction,
  health,
  name,
  empty = false,
  isPlayer = false,
  minionPosition = 0,
) {
  const unit = document.createElement("div");
  unit.className = [
    "duel-arena__unit",
    empty ? "duel-arena__unit--empty" : "",
    isPlayer ? "duel-arena__unit--player" : "",
    minionPosition ? "duel-arena__unit--minion" : "",
    minionPosition ? `duel-arena__unit--minion-${minionPosition}` : "",
  ].filter(Boolean).join(" ");

  if (!empty) {
    const healthLabel = document.createElement("span");
    healthLabel.className = "duel-arena__health";
    healthLabel.textContent = `${health} HP`;

    const character = createCharacter(className, direction, {
      className: "duel-arena__character",
    });

    const nameLabel = document.createElement("span");
    nameLabel.className = "duel-arena__unit-name";
    nameLabel.textContent = name;
    unit.append(character, nameLabel, healthLabel);
  }

  return unit;
}

function createTeam(player, direction) {
  const team = document.createElement("section");
  team.className = `duel-arena__team duel-arena__team--${direction}`;
  team.setAttribute("aria-label", `${player.name}'s team`);

  const isLeft = direction === "left";
  const className = player.className.charAt(0).toUpperCase() + player.className.slice(1);
  const units = player.minions.map((minion, index) => minion
    ? createUnit(
      "Minion",
      isLeft ? "right" : "left",
      minion.health,
      `Minion ${index + 1}`,
      false,
      false,
      index + 1,
    )
    : createUnit("", isLeft ? "right" : "left", 0, "", true, false, index + 1));

  units.push(createUnit(
    className,
    isLeft ? "right" : "left",
    player.health,
    className,
    false,
    true,
  ));
  team.append(...units);
  return team;
}

export function createDuelArena(game, playerId, onAction, onBack) {
  const page = document.createElement("main");
  page.className = "duel-arena";

  const background = document.createElement("div");
  background.className = "duel-arena__background";

  const backgroundImage = document.createElement("img");
  backgroundImage.className = "duel-arena__image";
  backgroundImage.src = duelArenaImageUrl;
  backgroundImage.alt = "";
  backgroundImage.setAttribute("aria-hidden", "true");

  const title = createTitle();
  const [player1, player2] = game.players;
  const leftPlayer = player1;
  const rightPlayer = player2;
  const localPlayer = game.players.find((player) => player.id === playerId);
  const localTurn = Boolean(localPlayer?.isActive);

  if (leftPlayer && rightPlayer) {
    background.append(
      createTeam(leftPlayer, "left"),
      createTeam(rightPlayer, "right"),
    );
  }

  // Dice and win/lose view changes
  const lastAction = game.lastAction;
  const dicePanel = createDiceRollArena(
    lastAction,
    leftPlayer,
    rightPlayer,
    game.startingRolls,
  );

  const turnStatus = document.createElement("p");
  turnStatus.className = "duel-arena__turn";
  turnStatus.hidden = game.status === "finished";
  turnStatus.textContent = localTurn ? "Your turn" : "Opponent's turn";

  const result = document.createElement("p");
  result.className = "duel-arena__result";
  result.setAttribute("aria-live", "polite");
  result.textContent = formatLastActionMessage(lastAction, game.players);

  const actions = document.createElement("div");
  actions.className = "duel-arena__actions";
  const basicAttack = createTextButton("Basic Atk", {
    className: "duel-arena__action",
    onClick: () => onAction("basicAttack"),
  });
  const rollDice = createTextButton("Roll Dice", {
    className: "duel-arena__action",
    onClick: () => onAction("roll"),
  });
  basicAttack.disabled = !localTurn || game.status !== "playing";
  rollDice.disabled = !localTurn || game.status !== "playing";
  actions.append(basicAttack, rollDice);
  background.append(dicePanel, turnStatus, result, actions);

  // Dice, win/lose, and turn counter view changes
  const turnCounter = createTurnCounter(game.turnNumber);
  background.append(turnCounter);

  const winLoseText = createWinLoseText(localPlayer?.status);
  if (winLoseText) background.append(winLoseText);

  background.append(backgroundImage, title);
  // Reset button shown only after the match is over
  if (game.status === "finished") {
    const resetButton = createTextButton("Reset", {
      className: "duel-arena__reset-button",
      onClick: onBack,
    });
    background.append(resetButton);
  }

  const backButton = createBackButton(onBack);
  backButton.classList.add("duel-arena__back-button");
  background.append(backButton);
  page.append(background);
  return page;
}

function formatLastActionMessage(lastAction, players) {
  if (!lastAction) {
    return "";
  }

  const isTargetedAttack = lastAction.action === "basicAttack" ||
    (lastAction.action === "roll" && lastAction.effect === "singleTarget");
  if (!isTargetedAttack || lastAction.targetPosition === null) {
    return lastAction.message || "";
  }

  const attacker = players.find((player) => player.id === lastAction.playerId);
  const target = players.find((player) => player.id !== lastAction.playerId);
  if (!attacker || !target) {
    return lastAction.message || "";
  }

  const messages = [
    `${attacker.name} dealt ${lastAction.damage} damage to ${getTargetName(target, lastAction.targetPosition)}.`,
  ];
  for (const attack of lastAction.minionAttacks || []) {
    messages.push(
      `${getTargetName(attacker, attack.minionPosition)} dealt ${attack.damage} damage to ${getTargetName(target, attack.targetPosition)}.`,
    );
  }

  return messages.join(" ");
}

function getTargetName(player, position) {
  if (position === 4) {
    return player.className.charAt(0).toUpperCase() + player.className.slice(1);
  }

  return `Minion ${position}`;
}

export function mountDuelArena(root, game, playerId, onAction, onBack) {
  root.replaceChildren(createDuelArena(game, playerId, onAction, onBack));
}
