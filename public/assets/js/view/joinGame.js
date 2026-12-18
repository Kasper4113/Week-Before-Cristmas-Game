import { createTextButton, JOIN_HOST_BUTTON } from "./button.js";
import { createBackButton } from "./backButton.js";
import { createTitle } from "./title.js";

export const joinGameImageUrl = "/img/baggrounds/JoinGround.png";

export function createJoinGame(
  onJoinHost,
  onBack,
  initialCode = "",
  onCodeInput = () => {},
) {
  const page = document.createElement("main");
  page.className = "join-game";

  const background = document.createElement("div");
  background.className = "join-game__background";

  const backgroundImage = document.createElement("img");
  backgroundImage.className = "join-game__image";
  backgroundImage.src = joinGameImageUrl;
  backgroundImage.alt = "";
  backgroundImage.setAttribute("aria-hidden", "true");

  const title = createTitle();
  const form = document.createElement("form");
  form.className = "join-game__form";

  const prompt = document.createElement("label");
  prompt.className = "join-game__prompt";
  prompt.htmlFor = "join-code";
  prompt.textContent = "Join a Host!";

  const codeInput = document.createElement("input");
  codeInput.className = "join-game__code";
  codeInput.id = "join-code";
  codeInput.name = "joinCode";
  codeInput.type = "text";
  codeInput.autocomplete = "off";
  codeInput.placeholder = "Enter join code";
  codeInput.setAttribute("aria-label", "Join code");
  codeInput.value = initialCode;
  codeInput.addEventListener("input", () => onCodeInput(codeInput.value));

  const joinButton = createTextButton(JOIN_HOST_BUTTON, {
    className: "join-game__button",
    type: "submit",
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    onJoinHost(codeInput.value.trim());
  });

  form.append(prompt, codeInput, joinButton);
  background.append(backgroundImage, title, form);
  page.append(createBackButton(onBack), background);
  return page;
}

export function mountJoinGame(root, onJoinHost, onBack, initialCode, onCodeInput) {
  root.replaceChildren(
    createJoinGame(onJoinHost, onBack, initialCode, onCodeInput),
  );
}
