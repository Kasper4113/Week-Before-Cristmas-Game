import { createTextButton, PLAY_BUTTON } from "./button.js";

export const frontPageImageUrl = "/img/baggrounds/FrontPage.png";

export function createFrontPage(onPlay) {
  const page = document.createElement("main");
  page.className = "front-page";

  const background = document.createElement("div");
  background.className = "front-page__background";

  const backgroundImage = document.createElement("img");
  backgroundImage.className = "front-page__image";
  backgroundImage.src = frontPageImageUrl;
  backgroundImage.alt = "";
  backgroundImage.setAttribute("aria-hidden", "true");

  const playButton = createTextButton(PLAY_BUTTON, {
    className: "front-page__play",
    onClick: onPlay,
  });

  background.append(backgroundImage, playButton);
  page.append(background);
  return page;
}

export function mountFrontPage(root, onPlay) {
  root.replaceChildren(createFrontPage(onPlay));
}