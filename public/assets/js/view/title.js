export const titleImageUrl = "/img/messages/Title.svg";

export function createTitle() {
  const title = document.createElement("img");
  title.className = "screen-title";
  title.src = titleImageUrl;
  title.alt = "Stickman Game";
  return title;
}