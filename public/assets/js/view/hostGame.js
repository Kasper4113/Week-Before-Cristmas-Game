import { createTextButton, CREATE_MATCH_BUTTON } from "./button.js";
import { createBackButton } from "./backButton.js";
import { createCharacter } from "./class.js";
import { createTitle } from "./title.js";

export const hostGameImageUrl = "/img/baggrounds/HostGround.png";

export function createHostGame(onCreateMatch, onBack) {
  const page = document.createElement("main");
  page.className = "host-game";

  const background = document.createElement("div");
  background.className = "host-game__background";

  const backgroundImage = document.createElement("img");
  backgroundImage.className = "host-game__image";
  backgroundImage.src = hostGameImageUrl;
  backgroundImage.alt = "";
  backgroundImage.setAttribute("aria-hidden", "true");

  const title = createTitle();
  const controls = document.createElement("div");
  controls.className = "host-game__controls";

  const createMatchButton = createTextButton(CREATE_MATCH_BUTTON, {
    className: "host-game__button",
    onClick: onCreateMatch,
  });

  const code = document.createElement("p");
  code.className = "host-game__code";
  code.textContent = "Your code is: _ _ _ _ _ _";
  controls.append(createMatchButton, code);

  const pendingPlayer = document.createElement("div");
  pendingPlayer.className = "host-game__player host-game__player--pending";
  const pendingCharacter = createCharacter("Pending", "right", {
    className: "host-game__character",
  });
  const pendingLabel = document.createElement("span");
  pendingLabel.className = "host-game__player-label";
  pendingLabel.textContent = "PENDING";
  pendingPlayer.append(pendingCharacter, pendingLabel);

  const hostPlayer = document.createElement("div");
  hostPlayer.className = "host-game__player host-game__player--host";
  const hostCharacter = createCharacter("Ranger", "left", {
    className: "host-game__character",
  });
  const hostLabel = document.createElement("span");
  hostLabel.className = "host-game__player-label";
  hostLabel.textContent = "YOU";
  hostPlayer.append(hostCharacter, hostLabel);

  background.append(
    backgroundImage,
    pendingPlayer,
    hostPlayer,
    title,
    controls,
  );
  page.append(createBackButton(onBack), background);
  return page;
}

export function mountHostGame(root, onCreateMatch, onBack) {
  root.replaceChildren(createHostGame(onCreateMatch, onBack));
}
