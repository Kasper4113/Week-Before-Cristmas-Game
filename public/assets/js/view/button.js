export const buttonImageUrl = "/img/props/button.svg";

export function createTextButton(label, options = {}) {
  const button = document.createElement("button");
  button.type = options.type || "button";
  button.className = `game-button ${options.className || ""}`.trim();
  button.setAttribute("aria-label", options.ariaLabel || label);

  if (options.onClick) {
    button.addEventListener("click", options.onClick);
  }

  const image = document.createElement("img");
  image.className = "game-button__image";
  image.src = buttonImageUrl;
  image.alt = "";
  image.setAttribute("aria-hidden", "true");

  const text = document.createElement("span");
  text.className = "game-button__text";
  text.textContent = label;

  button.append(image, text);
  return button;
}

export const PLAY_BUTTON = "Play";
export const JOIN_GAME_BUTTON = "Join Game";
export const JOIN_HOST_BUTTON = "Join Host";
export const HOST_GAME_BUTTON = "Host Game";
export const CREATE_MATCH_BUTTON = "Create Match";