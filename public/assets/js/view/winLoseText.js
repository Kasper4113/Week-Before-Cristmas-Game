export function createWinLoseText(status) {
  if (status !== "win" && status !== "lost") return null;

  const image = document.createElement("img");
  image.className = "duel-arena__win-lose";
  image.src = status === "win"
    ? "/img/messages/youWon.svg"
    : "/img/messages/youDied.svg";
  image.alt = status === "win" ? "You won" : "You died";
  return image;
}

