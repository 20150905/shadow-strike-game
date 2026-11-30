const express = require("express");
const http = require("http");
const WebSocket = require("ws");
const path = require("path");

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });
app.use(express.static(path.join(__dirname, "public")));

const rooms = new Map();
const WIDTH = 900, HEIGHT = 520;

function send(ws, data) {
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(data));
}
function roomState(room) {
  return {
    type: "state",
    players: room.players.map(p => ({
      id: p.id, x: p.x, y: p.y, hp: p.hp, score: p.score, facing: p.facing
    })),
    bullets: room.bullets,
    status: room.players.length < 2 ? "waiting" : "playing"
  };
}
function broadcast(room) {
  const state = JSON.stringify(roomState(room));
  for (const p of room.players) if (p.ws.readyState === WebSocket.OPEN) p.ws.send(state);
}
function makeRoom(code) {
  const room = { code, players: [], bullets: [], nextBullet: 1 };
  rooms.set(code, room);
  return room;
}
function cleanRoom(room) {
  if (room.players.length === 0) rooms.delete(room.code);
}

wss.on("connection", ws => {
  let player = null, room = null;

  ws.on("message", raw => {
    let msg;
    try { msg = JSON.parse(raw.toString()); } catch { return; }

    if (msg.type === "join" && !player) {
      const code = String(msg.code || "ARENA").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
      room = rooms.get(code) || makeRoom(code);
      if (room.players.length >= 2) return send(ws, { type: "error", message: "Deze kamer is vol. Probeer een andere kamercode." });
      player = {
        id: Math.random().toString(36).slice(2, 9), ws,
        x: room.players.length === 0 ? 110 : WIDTH - 110,
        y: HEIGHT / 2, hp: 100, score: 0,
        facing: room.players.length === 0 ? 1 : -1,
        keys: {}
      };
      room.players.push(player);
      send(ws, { type: "joined", id: player.id, code });
      broadcast(room);
      return;
    }

    if (!player || !room) return;
    if (msg.type === "input") {
      const allowed = ["up", "down", "left", "right"];
      player.keys = {};
      for (const k of allowed) player.keys[k] = !!msg.keys?.[k];
    }
    if (msg.type === "shoot" && room.players.length === 2 && player.hp > 0) {
      const dx = player.facing;
      room.bullets.push({
        id: room.nextBullet++, owner: player.id,
        x: player.x + dx * 27, y: player.y,
        vx: dx * 8, life: 90
      });
    }
  });

  ws.on("close", () => {
    if (player && room) {
      room.players = room.players.filter(p => p !== player);
      room.bullets = [];
      broadcast(room);
      cleanRoom(room);
    }
  });
});

setInterval(() => {
  for (const room of rooms.values()) {
    if (room.players.length === 2) {
      for (const p of room.players) {
        if (p.hp <= 0) continue;
        const speed = 4;
        if (p.keys.left) { p.x -= speed; p.facing = -1; }
        if (p.keys.right) { p.x += speed; p.facing = 1; }
        if (p.keys.up) p.y -= speed;
        if (p.keys.down) p.y += speed;
        p.x = Math.max(30, Math.min(WIDTH - 30, p.x));
        p.y = Math.max(55, Math.min(HEIGHT - 30, p.y));
      }
      for (const b of room.bullets) {
        b.x += b.vx; b.life--;
        const target = room.players.find(p => p.id !== b.owner);
        if (target && target.hp > 0 && Math.hypot(target.x - b.x, target.y - b.y) < 27) {
          target.hp = Math.max(0, target.hp - 20);
          const shooter = room.players.find(p => p.id === b.owner);
          if (shooter) shooter.score += 10;
          b.life = 0;
        }
      }
      room.bullets = room.bullets.filter(b => b.life > 0 && b.x > 0 && b.x < WIDTH);
      if (room.players.some(p => p.hp <= 0)) {
        // A short pause before resetting the round.
        room.resetAt ??= Date.now() + 2500;
        if (Date.now() >= room.resetAt) {
          room.players.forEach(p => { p.hp = 100; p.x = p.id === room.players[0].id ? 110 : WIDTH - 110; p.y = HEIGHT / 2; });
          room.bullets = [];
          room.resetAt = null;
        }
      }
    }
    broadcast(room);
  }
}, 50);

const port = process.env.PORT || 3000;
server.listen(port, () => console.log(`Shadow Strike draait op poort ${port}`));
