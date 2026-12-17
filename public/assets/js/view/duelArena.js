import { createBackButton } from "./backButton.js";
import { createCharacter } from "./class.js";
import { createTitle } from "./title.js";

export const duelArenaImageUrl = "/img/baggrounds/DuelArena.png";

export function createDuelArena(className, onBack) {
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
  const character = createCharacter(className, "left", {
    className: "duel-arena__character",
  });

  background.append(backgroundImage, character, title);
  const backButton = createBackButton(onBack);
  backButton.classList.add("duel-arena__back-button");
  page.append(backButton, background);
  return page;
}

export function mountDuelArena(root, className, onBack) {
  root.replaceChildren(createDuelArena(className, onBack));
}
