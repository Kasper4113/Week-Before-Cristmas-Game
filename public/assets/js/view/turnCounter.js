export function createTurnCounter(turnNumber) {
  const counter = document.createElement("p");
  counter.className = "duel-arena__turn-counter";
  counter.setAttribute("aria-live", "polite");
  counter.textContent = `Turn ${turnNumber}`;
  return counter;
}