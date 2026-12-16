const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, "public")));
app.get("/health", (_, res) => res.json({ ok: true, app: "ROVEX" }));

const players = new Map();
io.on("connection", socket => {
  socket.on("join-game", ({ gameId, name, color }) => {
    for (const room of socket.rooms) if (room !== socket.id) socket.leave(room);
    const room = String(gameId || "obby");
    socket.join(room);
    players.set(socket.id, { id: socket.id, name: String(name || "Player").slice(0,18), color: color || "#8b5cf6", x: 120 + Math.random()*240, y: 220 });
    socket.emit("world-state", [...players.values()].filter(p => p.id !== socket.id));
    socket.to(room).emit("player-joined", players.get(socket.id));
  });
  socket.on("move", pos => {
    const p = players.get(socket.id);
    if (!p || !pos) return;
    p.x = Math.max(20, Math.min(760, Number(pos.x) || p.x));
    p.y = Math.max(20, Math.min(430, Number(pos.y) || p.y));
    for (const room of socket.rooms) if (room !== socket.id) socket.to(room).emit("player-moved", p);
  });
  socket.on("disconnecting", () => {
    for (const room of socket.rooms) if (room !== socket.id) socket.to(room).emit("player-left", socket.id);
  });
  socket.on("disconnect", () => players.delete(socket.id));
});
server.listen(PORT, () => console.log(`ROVEX running on ${PORT}`));