export const effectLabels = {
  aoe: "Area damage",
  singleTarget: "Single target damage",
  guard: "Guard",
  tumble: "Tumble",
  miss: "Miss",
  summonMinion: "Summon minion",
};

export function createDiceRollArena(lastAction, leftPlayerId, rightPlayerId) {
  const panel = document.createElement("div");
  panel.className = "duel-arena__dice-panel";
  panel.setAttribute("aria-live", "polite");

  if (lastAction?.roll) {
    if (lastAction.playerId === rightPlayer?.id) {
      panel.classList.add("duel-arena__dice-panel--right");
    } else if (lastAction.playerId === leftPlayer?.id) {
      panel.classList.add("duel-arena__dice-panel--left");
    }

    const diceFace = document.createElement("img");
    diceFace.className = "duel-arena__dice-face";
    diceFace.src = `/img/props/dice/diceFace${lastAction.roll}.svg`;
    diceFace.alt = `Dice face ${lastAction.roll}`;
    panel.append(diceFace);

    if (lastAction.effect) {
      const effect = document.createElement("p");
      effect.className = "duel-arena__effect";
      effect.textContent = effectLabels[lastAction.effect] || lastAction.effect;
      panel.append(effect);
    }
  } else if (!lastAction && startingRolls && leftPlayer && rightPlayer) {
    panel.classList.add("duel-arena__dice-panel--starting");
    appendStartingRoll(panel, leftPlayer, startingRolls.player1Roll);
    appendStartingRoll(panel, rightPlayer, startingRolls.player2Roll);

    const startingPlayer = leftPlayer.isActive ? leftPlayer : rightPlayer;
    const announcement = document.createElement("p");
    announcement.className = "duel-arena__starting-message";
    announcement.textContent = `${startingPlayer.name} starts!`;
    panel.append(announcement);
  if (lastAction?.action !== "roll" || !lastAction.roll) return panel;

  if (lastAction.playerId === rightPlayerId) {
    panel.classList.add("duel-arena__dice-panel--right");
  } else if (lastAction.playerId === leftPlayerId) {
    panel.classList.add("duel-arena__dice-panel--left");
  }

  const diceFace = document.createElement("img");
  diceFace.className = "duel-arena__dice-face";
  diceFace.src = `/img/props/dice/diceFace${lastAction.roll}.svg`;
  diceFace.alt = `Dice face ${lastAction.roll}`;
  panel.append(diceFace);

  if (lastAction.effect) {
    const effect = document.createElement("p");
    effect.className = "duel-arena__effect";
    effect.textContent = effectLabels[lastAction.effect] || lastAction.effect;
    panel.append(effect);
  }

  return panel;
}

function appendStartingRoll(panel, player, roll) {
  const playerRoll = document.createElement("div");
  playerRoll.className = "duel-arena__starting-roll";

  const playerName = document.createElement("p");
  playerName.className = "duel-arena__starting-name";
  playerName.textContent = player.name;

  const diceFace = document.createElement("img");
  diceFace.className = "duel-arena__dice-face";
  diceFace.src = `/img/props/dice/diceFace${roll}.svg`;
  diceFace.alt = `${player.name} rolled ${roll}`;

  playerRoll.append(playerName, diceFace);
  panel.append(playerRoll);
}
