import {
  createTextButton,
  JOIN_GAME_BUTTON,
  HOST_GAME_BUTTON,
} from "./button.js";
import { createBackButton } from "./backButton.js";
import { createCharacter } from "./class.js";
import { createTitle } from "./title.js";

export const hostOrJoinImageUrl = "/img/baggrounds/HostOrJoin.png";

export function createHostOrJoin(onJoin, onHost, onBack) {
  const page = document.createElement("main");
  page.className = "host-or-join";

  const background = document.createElement("div");
  background.className = "host-or-join__background";

  const backgroundImage = document.createElement("img");
  backgroundImage.className = "host-or-join__image";
  backgroundImage.src = hostOrJoinImageUrl;
  backgroundImage.alt = "";
  backgroundImage.setAttribute("aria-hidden", "true");

  const ranger = createCharacter("Ranger", "left", {
    className: "host-or-join__character host-or-join__character--ranger",
  });
  const mage = createCharacter("Mage", "right", {
    className: "host-or-join__character host-or-join__character--mage",
  });

  const title = createTitle();
  const buttons = document.createElement("div");
  buttons.className = "host-or-join__buttons";

  const joinButton = createTextButton(JOIN_GAME_BUTTON, {
    className: "host-or-join__button",
    onClick: onJoin,
  });

  const hostButton = createTextButton(HOST_GAME_BUTTON, {
    className: "host-or-join__button",
    onClick: onHost,
  });

  buttons.append(joinButton, hostButton);
  background.append(backgroundImage, ranger, mage, title, buttons);
  page.append(createBackButton(onBack), background);
  return page;
}

export function mountHostOrJoin(root, onJoin, onHost, onBack) {
  root.replaceChildren(createHostOrJoin(onJoin, onHost, onBack));
}