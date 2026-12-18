export const effectLabels = {
  aoe: "Area damage",
  singleTarget: "Single target damage",
  guard: "Guard",
  tumble: "Tumble",
  miss: "Miss",
  summonMinion: "Summon minion",
};

let lastDiceRoll = null;
let lastDiceEffect = null;
let lastDicePlayerId = null;

export function createDiceRollArena(lastAction, leftPlayerId, rightPlayerId) {
  const panel = document.createElement("div");
  panel.className = "duel-arena__dice-panel";
  panel.setAttribute("aria-live", "polite");

  if (lastAction?.roll) {
    lastDiceRoll = lastAction.roll;
    lastDiceEffect = lastAction.effect;
  }
  if (lastAction?.playerId) {
    lastDicePlayerId = lastAction.playerId;
  }

  if (lastDicePlayerId === rightPlayerId) {
    panel.classList.add("duel-arena__dice-panel--right");
  } else if (lastDicePlayerId === leftPlayerId) {
    panel.classList.add("duel-arena__dice-panel--left");
  }

  if (lastDiceRoll) {
    const diceFace = document.createElement("img");
    diceFace.className = "duel-arena__dice-face";
    diceFace.src = `/img/props/dice/diceFace${lastDiceRoll}.svg`;
    diceFace.alt = `Dice face ${lastDiceRoll}`;
    panel.append(diceFace);

    if (lastDiceEffect) {
      const effect = document.createElement("p");
      effect.className = "duel-arena__effect";
      effect.textContent = effectLabels[lastDiceEffect] || lastDiceEffect;
      panel.append(effect);
    }
  }

  return panel;
}