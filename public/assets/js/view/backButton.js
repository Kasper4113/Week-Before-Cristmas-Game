export const backButtonImageUrl = "/img/props/goBack.svg";

export function createBackButton(onBack) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "screen-back-button";
  button.setAttribute("aria-label", "Go back");
  button.addEventListener("click", onBack);

  const image = document.createElement("img");
  image.src = backButtonImageUrl;
  image.alt = "";
  image.setAttribute("aria-hidden", "true");
  button.append(image);

  return button;
}
