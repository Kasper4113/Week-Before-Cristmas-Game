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
