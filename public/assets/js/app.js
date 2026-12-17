import { mountChooseClass } from "./view/chooseClass.js";
import { mountDuelArena } from "./view/duelArena.js";
import { mountFrontPage } from "./view/frontpageView.js";
import { mountHostGame } from "./view/hostGame.js";
import { mountHostOrJoin } from "./view/hostOrJoin.js";
import { mountJoinGame } from "./view/joinGame.js";

const app = document.getElementById("app");
const screenHistory = [];
const socketUrl = `http://${window.location.hostname}:3001`;
let socket;
let currentScreen;
let pendingMode;
let pendingCode;
let game;
let playerId;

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

function navigateTo(screen) {
  screenHistory.push(currentScreen);
  currentScreen = screen;
  clearNotice();
  currentScreen();
}

function goBack() {
  const previousScreen = screenHistory.pop();
  if (!previousScreen) return;
  currentScreen = previousScreen;
  clearNotice();
  currentScreen();
}

function showFrontPage() {
  mountFrontPage(app, () => navigateTo(showHostOrJoin));
}

function showHostOrJoin() {
  mountHostOrJoin(
    app,
    () => navigateTo(showJoinGame),
    () => {
      pendingMode = "host";
      pendingCode = null;
      navigateTo(showChooseClass);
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
      navigateTo(showChooseClass);
    },
    goBack,
  );
}

function showChooseClass() {
  mountChooseClass(
    app,
    (className) => {
      if (!socket) {
        showNotice("Could not load the game server client. Start the backend and refresh.");
        return;
      }

      const classKey = className.toLowerCase();
      const payload = {
        playerName: className,
        className: classKey,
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

function leaveGame() {
  socket.emit("lobby:leave");
  resetGame();
  screenHistory.length = 0;
  currentScreen = showHostOrJoin;
  currentScreen();
}

function resetGame() {
  game = null;
  playerId = null;
  pendingCode = null;
  pendingMode = null;
}

async function loadSocketIoClient() {
  if (window.io) return window.io;

  await new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `${socketUrl}/socket.io/socket.io.js`;
    script.onload = resolve;
    script.onerror = () => reject(
      new Error("Could not load the game server client. Start the backend on port 3001."),
    );
    document.head.append(script);
  });

  if (!window.io) {
    throw new Error("The game server client loaded without Socket.IO.");
  }
  return window.io;
}

function registerSocketHandlers() {
  socket.on("connect", clearNotice);
  socket.on("connect_error", () => {
    showNotice("Could not connect to the game server. Make sure the backend is running on port 3001.");
  });

  socket.on("lobby:created", (payload) => {
    game = payload.game;
    playerId = payload.playerId;
    showLobby();
  });

  socket.on("lobby:joined", (payload) => {
    game = payload.game;
    playerId = payload.playerId;
    showLobby();
  });

  socket.on("lobby:updated", (updatedGame) => {
    game = updatedGame;
    if (game.status === "waiting") {
      showLobby();
    } else {
      showBattle();
    }
  });

  socket.on("lobby:closed", (message) => {
    if (!game) return;
    resetGame();
    screenHistory.length = 0;
    currentScreen = showHostOrJoin;
    currentScreen();
    showNotice(message);
  });

  socket.on("match:started", (updatedGame) => {
    game = updatedGame;
    showBattle();
  });

  socket.on("match:updated", (updatedGame) => {
    game = updatedGame;
    if (game.status === "finished") {
      showBattle();
      return;
    }
    showBattle();
  });

  socket.on("game:error", showNotice);
}

currentScreen = showFrontPage;
currentScreen();

try {
  const io = await loadSocketIoClient();
  socket = io(socketUrl);
  registerSocketHandlers();
} catch (error) {
  showNotice(error instanceof Error ? error.message : "Could not load the game server client.");
}
