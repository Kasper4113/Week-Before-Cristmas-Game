import { createTextButton } from "./button.js";
import { createBackButton } from "./backButton.js";
import { createCharacter } from "./class.js";
import { createTitle } from "./title.js";

export const hostGameImageUrl = "/img/baggrounds/HostGround.png";

function classLabel(className) {
  return className.charAt(0).toUpperCase() + className.slice(1);
}

export function createHostGame(game, playerId, onStart, onBack) {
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

  const code = document.createElement("p");
  code.className = "host-game__code";
  code.textContent = `Your code is: ${game.code}`;
  controls.append(code);

  const hostPlayer = game.players.find((player) => player.id === game.hostPlayerId);
  const opponent = game.players.find((player) => player.id !== game.hostPlayerId);
  const localIsHost = playerId === game.hostPlayerId;
  const leftPlayer = opponent;
  const rightPlayer = hostPlayer;

  const createLobbyPlayer = (player, position) => {
    const playerElement = document.createElement("div");
    playerElement.className = `host-game__player host-game__player--${position}`;

    const character = createCharacter(
      player ? classLabel(player.className) : "Pending",
      position === "host" ? "left" : "right",
      { className: "host-game__character" },
    );
    const label = document.createElement("span");
    label.className = "host-game__player-label";
    if (player) {
      label.textContent = player.id === playerId
        ? `YOU · ${player.name.toUpperCase()}`
        : player.name.toUpperCase();
    } else {
      label.textContent = "WAITING FOR PLAYER";
    }
    playerElement.append(character, label);
    return playerElement;
  };

  const pendingPlayer = createLobbyPlayer(leftPlayer, "pending");
  const hostPlayerElement = createLobbyPlayer(rightPlayer, "host");

  if (onStart) {
    controls.append(createTextButton("Start Match", {
      className: "host-game__button",
      onClick: onStart,
    }));
  } else {
    const lobbyStatus = document.createElement("p");
    lobbyStatus.className = "host-game__status";
    lobbyStatus.textContent = game.players.length === 2
      ? localIsHost ? "Ready to start!" : "Waiting for the host to start"
      : "Waiting for another player to join";
    controls.append(lobbyStatus);
  }

  background.append(
    backgroundImage,
    pendingPlayer,
    hostPlayerElement,
    title,
    controls,
  );
  page.append(createBackButton(onBack), background);
  return page;
}

export function mountHostGame(root, game, playerId, onStart, onBack) {
  root.replaceChildren(createHostGame(game, playerId, onStart, onBack));
}
