import { createBackButton } from "./backButton.js";
import { createCharacter } from "./class.js";
import { createTitle } from "./title.js";
import { createTextButton } from "./button.js";

export const duelArenaImageUrl = "/img/baggrounds/DuelArena.png";

const effectLabels = {
  aoe: "Area damage",
  singleTarget: "Single target damage",
  guard: "Guard",
  tumble: "Tumble",
  miss: "Miss",
  summonMinion: "Summon minion",
};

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
    isPlayer && className === "Knight" ? "duel-arena__unit--knight" : "",
    minionPosition ? "duel-arena__unit--minion" : "",
    minionPosition ? `duel-arena__unit--minion-${minionPosition}` : "",
  ].filter(Boolean).join(" ");

  if (!empty) {
    const healthLabel = document.createElement("span");
    healthLabel.className = "duel-arena__health";
    healthLabel.textContent = `${health} HP`;

    const character = createCharacter(className, direction, {
      className: [
        "duel-arena__character",
        isPlayer && className === "Knight" ? "duel-arena__character--knight" : "",
        isPlayer && (className === "Mage" || className === "Ranger")
          ? "duel-arena__character--smaller"
          : "",
      ].filter(Boolean).join(" "),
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
    : createUnit("", isLeft ? "right" : "left", 0, "", true));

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

  const dicePanel = document.createElement("div");
  dicePanel.className = "duel-arena__dice-panel";
  dicePanel.setAttribute("aria-live", "polite");
  const lastAction = game.lastAction;
  if (lastAction?.roll) {
    const diceFace = document.createElement("img");
    diceFace.className = "duel-arena__dice-face";
    diceFace.src = `/img/props/dice/diceFace${lastAction.roll}.svg`;
    diceFace.alt = `Dice face ${lastAction.roll}`;
    dicePanel.append(diceFace);

    const effect = document.createElement("p");
    effect.className = "duel-arena__effect";
    effect.textContent = effectLabels[lastAction.effect] || lastAction.effect;
    dicePanel.append(effect);
  }

  const turnStatus = document.createElement("p");
  turnStatus.className = "duel-arena__turn";
  turnStatus.textContent = game.status === "finished"
    ? localPlayer?.status === "win" ? "You won!" : "You lost!"
    : localTurn ? "Your turn" : "Opponent's turn";

  const result = document.createElement("p");
  result.className = "duel-arena__result";
  result.setAttribute("aria-live", "polite");
  result.textContent = lastAction?.message || "";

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

  background.append(backgroundImage, title);
  const backButton = createBackButton(onBack);
  backButton.classList.add("duel-arena__back-button");
  page.append(backButton, background);
  return page;
}

export function mountDuelArena(root, game, playerId, onAction, onBack) {
  root.replaceChildren(createDuelArena(game, playerId, onAction, onBack));
}
