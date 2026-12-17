export const classImages = Object.freeze({
  right: Object.freeze({
    Knight: "/img/class/LookingRight/Knight.svg",
    Mage: "/img/class/LookingRight/Mage.svg",
    Minion: "/img/class/LookingRight/Minion.svg",
    Ranger: "/img/class/LookingRight/Ranger.svg",
  }),
  left: Object.freeze({
    Knight: "/img/class/lookingLeft/KnightL.svg",
    Mage: "/img/class/lookingLeft/MageL.svg",
    Minion: "/img/class/lookingLeft/MinionL.svg",
    Ranger: "/img/class/lookingLeft/RangerL.svg",
  }),
  pending: "/img/class/Pending.svg",
});

export function createCharacter(className, direction = "right", options = {}) {
  const directionImages =
    direction === "left" ? classImages.left : classImages.right;
  const image = document.createElement("img");
  image.className = `game-character ${options.className || ""}`.trim();
  image.src = directionImages[className] || classImages.pending;
  image.alt = directionImages[className]
    ? `${className} character looking ${direction}`
    : "Pending character";
  return image;
}
