import { randomInt } from "node:crypto";
import { createPlayer, toGameView } from "../game/match/gameState.js";
export function registerLobbyHandlers(io, socket, games) {
    socket.on("lobby:host", async (payload) => {
        if (socket.data.gameCode) {
            socket.emit("game:error", "You are already in a lobby or match.");
            return;
        }
        const name = validPlayerName(payload?.playerName);
        const className = validPlayerClass(payload?.className);
        if (!name || !className) {
            socket.emit("game:error", "Enter a player name and choose a valid class.");
            return;
        }
        const code = createLobbyCode(games);
        const player = createPlayer(socket.id, name, className);
        const game = {
            code,
            hostPlayerId: player.id,
            status: "waiting",
            turnNumber: 0,
            players: [player],
            startingRolls: null,
            lastAction: null,
        };
        games.set(code, game);
        socket.data.gameCode = code;
        socket.data.playerId = player.id;
        await socket.join(code);
        socket.emit("lobby:created", {
            game: toGameView(game),
            playerId: player.id,
            sessionToken: player.sessionToken,
        });
    });
    socket.on("lobby:join", async (payload) => {
        if (socket.data.gameCode) {
            socket.emit("game:error", "You are already in a lobby or match.");
            return;
        }
        const code = typeof payload?.code === "string"
            ? payload.code.trim().toUpperCase()
            : "";
        const name = validPlayerName(payload?.playerName);
        const className = validPlayerClass(payload?.className);
        if (!code || !name || !className) {
            socket.emit("game:error", "Enter a join code, player name, and valid class.");
            return;
        }
        const game = games.get(code);
        if (!game || game.status !== "waiting") {
            socket.emit("game:error", "That lobby code is invalid or the match has started.");
            return;
        }
        if (game.players.length !== 1) {
            socket.emit("game:error", "That lobby already has two players.");
            return;
        }
        const player = createPlayer(socket.id, name, className);
        game.players.push(player);
        socket.data.gameCode = code;
        socket.data.playerId = player.id;
        await socket.join(code);
        io.to(code).emit("lobby:updated", toGameView(game));
        socket.emit("lobby:joined", {
            game: toGameView(game),
            playerId: player.id,
            sessionToken: player.sessionToken,
        });
    });
}
function validPlayerName(value) {
    if (typeof value !== "string") {
        return null;
    }
    const name = value.trim();
    return name.length > 0 ? name.slice(0, 24) : null;
}
function validPlayerClass(value) {
    if (value === "ranger" || value === "mage" || value === "knight") {
        return value;
    }
    return null;
}
function createLobbyCode(games) {
    let code = "";
    do {
        code = randomInt(100000, 1000000).toString();
    } while (games.has(code));
    return code;
}
//# sourceMappingURL=lobbyHandler.js.map