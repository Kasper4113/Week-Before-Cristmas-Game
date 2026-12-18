import { mountChooseClass } from "./view/chooseClass.js";
import { mountDuelArena } from "./view/duelArena.js";
import { mountFrontPage } from "./view/frontpageView.js";
import { mountHostGame } from "./view/hostGame.js";
import { mountHostOrJoin } from "./view/hostOrJoin.js";
import { mountJoinGame } from "./view/joinGame.js";

const app = document.getElementById("app");
const isLocalDevelopment = ["localhost", "127.0.0.1"].includes(window.location.hostname);
const socketUrl = isLocalDevelopment
  ? window.location.origin
  : "https://backend-production-e66d1f68.up.railway.app";
const storageKeys = {
  screen: "stickman-game-screen",
  history: "stickman-game-history",
  sessionToken: "stickman-game-session",
  pendingMode: "stickman-game-pending-mode",
  pendingCode: "stickman-game-pending-code",
  joinCodeDraft: "stickman-game-join-code-draft",
};
const screenHistory = (sessionStorage.getItem(storageKeys.history) || "")
  .split(",")
  .filter(Boolean);
let currentScreenName = sessionStorage.getItem(storageKeys.screen) || "front-page";
let socket;
let pendingMode = sessionStorage.getItem(storageKeys.pendingMode);
let pendingCode = sessionStorage.getItem(storageKeys.pendingCode);
let sessionToken = sessionStorage.getItem(storageKeys.sessionToken);
let game;
let playerId;
let resumePending = Boolean(sessionToken);

function showNotice(message) {
  let notice = app.querySelector(".game-notice");
  if (!notice) {
    notice = document.createElement("p");
    notice.className = "game-notice";
    notice.setAttribute("role", "alert");
    app.append(notice);
  }
  notice.textContent = message;
}

function clearNotice() {
  app.querySelector(".game-notice")?.remove();
}

function persistHistory() {
  sessionStorage.setItem(storageKeys.history, screenHistory.join(","));
}

function showScreen(screenName) {
  const renderer = screenRenderers[screenName];
  if (!renderer) {
    showScreen("front-page");
    return;
  }
  currentScreenName = screenName;
  sessionStorage.setItem(storageKeys.screen, screenName);
  clearNotice();
  renderer();
}

function navigateTo(screenName) {
  screenHistory.push(currentScreenName);
  persistHistory();
  showScreen(screenName);
}

function goBack() {
  const previousScreen = screenHistory.pop();
  if (!previousScreen) return;
  persistHistory();
  showScreen(previousScreen);
}

function showFrontPage() {
  mountFrontPage(app, () => navigateTo("host-or-join"));
}

function showHostOrJoin() {
  mountHostOrJoin(
    app,
    () => navigateTo("join-game"),
    () => {
      pendingMode = "host";
      pendingCode = null;
      sessionStorage.setItem(storageKeys.pendingMode, pendingMode);
      sessionStorage.removeItem(storageKeys.pendingCode);
      navigateTo("choose-class");
    },
    goBack,
  );
}

function showJoinGame() {
  mountJoinGame(
    app,
    (code) => {
      pendingMode = "join";
      pendingCode = code.toUpperCase();
      sessionStorage.setItem(storageKeys.pendingMode, pendingMode);
      sessionStorage.setItem(storageKeys.pendingCode, pendingCode);
      sessionStorage.removeItem(storageKeys.joinCodeDraft);
      navigateTo("choose-class");
    },
    goBack,
    sessionStorage.getItem(storageKeys.joinCodeDraft) || "",
    (code) => sessionStorage.setItem(storageKeys.joinCodeDraft, code),
  );
}

function showChooseClass() {
  mountChooseClass(
    app,
    (className) => {
      if (!socket?.connected) {
        showNotice("Could not connect to the game server. Make sure the backend is running on port 3001.");
        return;
      }

      const payload = {
        playerName: className,
        className: className.toLowerCase(),
      };

      if (pendingMode === "host") {
        socket.emit("lobby:host", payload);
      } else if (pendingMode === "join" && pendingCode) {
        socket.emit("lobby:join", { ...payload, code: pendingCode });
      } else {
        showNotice("Choose Host Game or Join Game before selecting a class.");
      }
    },
    goBack,
  );
}

function showLobby() {
  if (!game || !playerId) return;
  const isHost = game.hostPlayerId === playerId;
  const canStart = isHost && game.players.length === 2;
  mountHostGame(
    app,
    game,
    playerId,
    canStart ? () => socket.emit("lobby:start") : null,
    leaveGame,
  );
}

function showBattle() {
  if (!game || !playerId) return;
  mountDuelArena(
    app,
    game,
    playerId,
    (action) => socket.emit("match:action", { action }),
    leaveGame,
  );
}

const screenRenderers = {
  "front-page": showFrontPage,
  "host-or-join": showHostOrJoin,
  "join-game": showJoinGame,
  "choose-class": showChooseClass,
  lobby: showLobby,
  battle: showBattle,
};

function showCurrentGame() {
  showScreen(game.status === "waiting" ? "lobby" : "battle");
}

function saveSessionToken(token) {
  sessionToken = token;
  sessionStorage.setItem(storageKeys.sessionToken, token);
}

function clearGameSession() {
  game = null;
  playerId = null;
  sessionToken = null;
  pendingMode = null;
  pendingCode = null;
  resumePending = false;
  sessionStorage.removeItem(storageKeys.sessionToken);
  sessionStorage.removeItem(storageKeys.pendingMode);
  sessionStorage.removeItem(storageKeys.pendingCode);
  sessionStorage.removeItem(storageKeys.joinCodeDraft);
}

function leaveGame() {
  if (socket?.connected) {
    socket.emit("lobby:leave");
  }
  clearGameSession();
  screenHistory.length = 0;
  persistHistory();
  showScreen("host-or-join");
}

function showReconnectScreen() {
  const main = document.createElement("main");
  main.className = "game-reconnecting";
  const message = document.createElement("p");
  message.textContent = "Reconnecting to your game...";
  main.append(message);
  app.replaceChildren(main);
}

function handleResumeError(message) {
  resumePending = false;
  clearGameSession();
  screenHistory.length = 0;
  persistHistory();
  showScreen("host-or-join");
  showNotice(message);
}

async function loadSocketIoClient() {
  if (window.io) return window.io;

  await new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `${socketUrl}/socket.io/socket.io.js`;
    script.onload = resolve;
    script.onerror = () => reject(
      new Error(`Could not load the game server client from ${socketUrl}.`),
    );
    document.head.append(script);
  });

  if (!window.io) {
    throw new Error("The game server client loaded without Socket.IO.");
  }
  return window.io;
}

function registerSocketHandlers() {
  socket.on("connect", () => {
    if (sessionToken) {
      resumePending = true;
      socket.emit("lobby:resume", { sessionToken });
    } else {
      clearNotice();
    }
  });

  socket.on("connect_error", () => {
    showNotice(`Could not connect to the game server at ${socketUrl}.`);
  });

  const handleLobbyEntry = (payload) => {
    game = payload.game;
    playerId = payload.playerId;
    saveSessionToken(payload.sessionToken);
    pendingMode = null;
    pendingCode = null;
    sessionStorage.removeItem(storageKeys.pendingMode);
    sessionStorage.removeItem(storageKeys.pendingCode);
    sessionStorage.removeItem(storageKeys.joinCodeDraft);
    showCurrentGame();
  };

  socket.on("lobby:created", handleLobbyEntry);
  socket.on("lobby:joined", handleLobbyEntry);
  socket.on("lobby:resumed", (payload) => {
    resumePending = false;
    handleLobbyEntry(payload);
  });

  socket.on("lobby:updated", (updatedGame) => {
    game = updatedGame;
    showCurrentGame();
  });

  socket.on("lobby:closed", (message) => {
    clearGameSession();
    screenHistory.length = 0;
    persistHistory();
    showScreen("host-or-join");
    showNotice(message);
  });

  socket.on("match:started", (updatedGame) => {
    game = updatedGame;
    showCurrentGame();
  });

  socket.on("match:updated", (updatedGame) => {
    game = updatedGame;
    showCurrentGame();
  });

  socket.on("game:error", (message) => {
    if (resumePending) {
      handleResumeError(message);
      return;
    }
    showNotice(message);
  });
}

if (sessionToken) {
  showReconnectScreen();
} else if (currentScreenName === "lobby" || currentScreenName === "battle") {
  showScreen("host-or-join");
} else {
  showScreen(currentScreenName);
}

try {
  const io = await loadSocketIoClient();
  socket = io(socketUrl, { autoConnect: false });
  registerSocketHandlers();
  socket.connect();
} catch (error) {
  if (!sessionToken) {
    showScreen(currentScreenName);
  }
  showNotice(error instanceof Error ? error.message : "Could not load the game server client.");
}
