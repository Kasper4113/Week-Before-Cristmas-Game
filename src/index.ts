import express, { type Request, type Response } from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";

// Describes the name and text sent by a browser with chat:message.
interface ChatMessageInput {
  name: string;
  text: string;
}

// Describes the full message sent back from the server to every browser.
interface ChatMessage {
  name: string;
  text: string;
  timestamp: number;
}

// Lists the events and data types that browsers may send to the server.
interface ClientToServerEvents {
  "chat:message": (message: ChatMessageInput) => void;
}

// Lists the events and data types that the server may send to browsers.
interface ServerToClientEvents {
  "chat:message": (message: ChatMessage) => void;
  "chat:error": (message: string) => void;
}

// Create the Express app and use an environment port when one is configured.
const app = express();
const port = Number(process.env.PORT || 3000);

// Allow Express to read JSON and form data from request bodies.
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve the HTML, CSS, and browser JavaScript from the public folder.
app.use(express.static("public"));

// Send the chat page when a browser opens the root address.
app.get("/", (req: Request, res: Response) => {
  res.sendFile("index.html", { root: "public" });
});

// Express handles HTTP requests; the same server also carries Socket.IO traffic.
const httpServer = createServer(app);

// Attach Socket.IO to the HTTP server and apply the event types to both sides.
const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer);

// Run once whenever a browser opens a Socket.IO connection.
io.on("connection", (socket) => {
  // Listen for a chat:message event from this specific connected browser.
  socket.on("chat:message", (message) => {
    // Reject missing values, empty names, and empty messages.
    if (
      typeof message?.name !== "string" ||
      typeof message.text !== "string" ||
      !message.name.trim() ||
      !message.text.trim()
    ) {
      socket.emit("chat:error", "Enter a name and a message.");
      return;
    }

    // Send the cleaned message to every connected browser.
    io.emit("chat:message", {
      name: message.name.trim().slice(0, 24),
      text: message.text.trim().slice(0, 500),
      timestamp: Date.now(),
    });
  });
});

// Return a simple response for addresses that do not match a route.
app.use((req: Request, res: Response) => {
  res.status(404).send("404 - site not found");
});

// Listen on every network interface so another device can use this computer's IP.
httpServer.listen(port, "0.0.0.0", () => {
  console.log(`Chat is running at http://localhost:${port}`);
  console.log("To chat from another device, use this computer's local IP address.");
});
