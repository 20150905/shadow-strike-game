const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status");
const joinBtn = document.getElementById("join");
let socket, myId = null, state = {players:[], bullets:[], status:"waiting"};
const keys = {};
const keyMap = {ArrowUp:"up",w:"up",ArrowDown:"down",s:"down",ArrowLeft:"left",a:"left",ArrowRight:"right",d:"right"};

function connect() {
  const code = document.getElementById("code").value.trim().toUpperCase() || "ARENA";
  if (socket) socket.close();
  const scheme = location.protocol === "https:" ? "wss" : "ws";
  socket = new WebSocket(`${scheme}://${location.host}`);
  statusEl.textContent = "Verbinden…";
  socket.onopen = () => socket.send(JSON.stringify({type:"join", code}));
  socket.onmessage = event => {
    const msg = JSON.parse(event.data);
    if (msg.type === "joined") {
      myId = msg.id; statusEl.textContent = `Kamer ${msg.code}`;
      joinBtn.disabled = true;
    } else if (msg.type === "state") {
      state = msg;
      statusEl.textContent = msg.status === "waiting" ? "Wachten op speler 2…" : "Gevecht bezig!";
      updateLabels();
    } else if (msg.type === "error") statusEl.textContent = msg.message;
  };
  socket.onclose = () => { statusEl.textContent = "Verbinding verbroken"; joinBtn.disabled = false; };
}
joinBtn.addEventListener("click", connect);
window.addEventListener("keydown", e => {
  if (keyMap[e.key]) { keys[keyMap[e.key]] = true; e.preventDefault(); }
  if (e.code === "Space") { shoot(); e.preventDefault(); }
});
window.addEventListener("keyup", e => { if (keyMap[e.key]) keys[keyMap[e.key]] = false; });
function shoot() {
  if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify({type:"shoot"}));
}
setInterval(() => {
  if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify({type:"input", keys}));
}, 50);

function updateLabels() {
  const mine = state.players.find(p => p.id === myId);
  const other = state.players.find(p => p.id !== myId);
  document.getElementById("you").textContent = mine ? `Jij: ${mine.hp} ❤️ · ${mine.score} punten` : "Jij: —";
  document.getElementById("them").textContent = other ? `Tegenstander: ${other.hp} ❤️ · ${other.score} punten` : "Tegenstander: —";
}
function draw() {
  ctx.clearRect(0,0,900,520);
  ctx.fillStyle = "#0b1426"; ctx.fillRect(0,0,900,520);
  ctx.strokeStyle = "#172b49"; ctx.lineWidth = 1;
  for(let x=0;x<900;x+=45){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,520);ctx.stroke()}
  for(let y=0;y<520;y+=45){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(900,y);ctx.stroke()}
  ctx.fillStyle="#284366";ctx.fillRect(0,0,900,8);ctx.fillRect(0,512,900,8);
  if(state.players.length<2){
    ctx.fillStyle="#dcecff";ctx.textAlign="center";ctx.font="bold 28px system-ui";
    ctx.fillText("WACHTEN OP EEN TEGENSTANDER",450,235);
    ctx.font="18px system-ui";ctx.fillStyle="#9db5d5";ctx.fillText("Laat iemand dezelfde kamercode invullen",450,275);
  }
  for(const p of state.players){
    ctx.save();ctx.translate(p.x,p.y);
    ctx.fillStyle=p.id===myId?"#29d8f2":"#ffb14d";
    ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=18;
    ctx.beginPath();ctx.arc(0,0,21,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
    ctx.fillStyle="#08111f";ctx.fillRect(p.facing*5-3,-7,8,8);
    ctx.fillStyle="#dcecff";ctx.font="12px system-ui";ctx.textAlign="center";
    ctx.fillText(p.id===myId?"JIJ":"RIVAAL",0,-34);
    ctx.restore();
  }
  for(const b of state.bullets){
    ctx.fillStyle="#ffe66d";ctx.shadowColor="#ffe66d";ctx.shadowBlur=12;
    ctx.beginPath();ctx.arc(b.x,b.y,6,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
  }
  requestAnimationFrame(draw);
}
draw();