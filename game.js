
import * as THREE from
  "https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js";

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x07111f);
scene.fog = new THREE.Fog(0x07111f, 35, 100);

const camera = new THREE.PerspectiveCamera(
  70, window.innerWidth / window.innerHeight, 0.1, 200
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);
renderer.domElement.style.position = "fixed";
renderer.domElement.style.inset = "0";
renderer.domElement.style.zIndex = "0";

// Licht
scene.add(new THREE.HemisphereLight(0x9bc7ff, 0x182030, 2));

const light = new THREE.DirectionalLight(0xffffff, 3);
light.position.set(10, 20, 10);
light.castShadow = true;
scene.add(light);

// Arena vloer
const floor = new THREE.Mesh(
  new THREE.BoxGeometry(50, 1, 50),
  new THREE.MeshStandardMaterial({ color: 0x15243a })
);
floor.position.y = -0.5;
floor.receiveShadow = true;
scene.add(floor);

// Grid
const grid = new THREE.GridHelper(50, 50, 0x367bff, 0x263850);
grid.position.y = 0.02;
scene.add(grid);

// Arena muren
function wall(x, y, z, w, h, d) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({
      color: 0x263e62,
      emissive: 0x10254a
    })
  );
  mesh.position.set(x, y, z);
  scene.add(mesh);
}

wall(0, 2, -25, 50, 4, 1);
wall(0, 2, 25, 50, 4, 1);
wall(-25, 2, 0, 1, 4, 50);
wall(25, 2, 0, 1, 4, 50);

// Obstakels
for (let i = 0; i < 12; i++) {
  const block = new THREE.Mesh(
    new THREE.BoxGeometry(2, 2 + Math.random() * 3, 2),
    new THREE.MeshStandardMaterial({
      color: 0x354a68
    })
  );
  block.position.set(
    Math.random() * 36 - 18,
    block.geometry.parameters.height / 2,
    Math.random() * 36 - 18
  );
  scene.add(block);
}

// Personage maken
function createCharacter(color) {
  const group = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.6, 1.2, 4, 8),
    new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.15
    })
  );
  body.position.y = 1.2;
  body.castShadow = true;
  group.add(body);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.4, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xe0eaff })
  );
  head.position.y = 2.25;
  group.add(head);

  return group;
}

// Jij
const player = createCharacter(0x3185ff);
player.position.set(0, 0, 0);
scene.add(player);

// Bots
const bots = [];
const BOT_COUNT = 9;

for (let i = 0; i < BOT_COUNT; i++) {
  const bot = createCharacter(0xff4558);

  bot.position.set(
    Math.random() * 35 - 17,
    0,
    Math.random() * 35 - 17
  );

  scene.add(bot);

  bots.push({
    mesh: bot,
    direction: Math.random() * Math.PI * 2,
    timer: 0,
    speed: 2 + Math.random() * 1.2
  });
}

// Besturing
const keys = {};
let playing = false;
let score = 0;
let timeLeft = 120;
let lastTime = 0;

window.addEventListener("keydown", e => {
  keys[e.key.toLowerCase()] = true;
});
window.addEventListener("keyup", e => {
  keys[e.key.toLowerCase()] = false;
});

function movePlayer(dt) {
  let dx = 0;
  let dz = 0;

  if (keys["w"] || keys["arrowup"]) dz -= 1;
  if (keys["s"] || keys["arrowdown"]) dz += 1;
  if (keys["a"] || keys["arrowleft"]) dx -= 1;
  if (keys["d"] || keys["arrowright"]) dx += 1;

  const len = Math.hypot(dx, dz);
  if (len > 0) {
    dx /= len;
    dz /= len;

    player.position.x += dx * 9 * dt;
    player.position.z += dz * 9 * dt;
    player.rotation.y = Math.atan2(dx, dz);
  }

  player.position.x = THREE.MathUtils.clamp(player.position.x, -22, 22);
  player.position.z = THREE.MathUtils.clamp(player.position.z, -22, 22);
}

// Bots bewegen
function moveBots(dt) {
  bots.forEach(bot => {
    bot.timer -= dt;

    if (bot.timer <= 0) {
      bot.direction = Math.random() * Math.PI * 2;
      bot.timer = 1 + Math.random() * 3;
    }

    bot.mesh.position.x += Math.sin(bot.direction) * bot.speed * dt;
    bot.mesh.position.z += Math.cos(bot.direction) * bot.speed * dt;

    if (Math.abs(bot.mesh.position.x) > 22 ||
        Math.abs(bot.mesh.position.z) > 22) {
      bot.direction += Math.PI;
    }

    bot.mesh.position.x = THREE.MathUtils.clamp(bot.mesh.position.x, -22, 22);
    bot.mesh.position.z = THREE.MathUtils.clamp(bot.mesh.position.z, -22, 22);
  });
}

// Camera achter speler
function updateCamera() {
  const target = new THREE.Vector3(
    player.position.x,
    player.position.y + 1,
    player.position.z
  );

  const desired = new THREE.Vector3(
    player.position.x,
    8,
    player.position.z + 11
  );

  camera.position.lerp(desired, 0.08);
  camera.lookAt(target);
}

// Bots aanraken = punt
function checkTags() {
  bots.forEach(bot => {
    const distance = player.position.distanceTo(bot.mesh.position);

    if (distance < 1.8) {
      score++;
      document.getElementById("score").textContent = score;

      bot.mesh.position.set(
        Math.random() * 36 - 18,
        0,
        Math.random() * 36 - 18
      );
    }
  });
}

// Game starten
window.startGame = function() {
  score = 0;
  timeLeft = 120;
  playing = true;

  document.getElementById("menu").style.display = "none";
  document.getElementById("hud").style.display = "block";
  document.getElementById("botcount").textContent = bots.length;
  document.getElementById("score").textContent = "0";
  lastTime = performance.now();

  animate();
};

// Game loop
function animate(now = performance.now()) {
  if (!playing) return;

  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;

  movePlayer(dt);
  moveBots(dt);
  checkTags();
  updateCamera();

  timeLeft -= dt;
  document.getElementById("time").textContent = Math.ceil(timeLeft);

  renderer.render(scene, camera);

  if (timeLeft <= 0) {
    playing = false;
    document.getElementById("finalscore").textContent = score;
    document.getElementById("gameover").style.display = "flex";
    return;
  }

  requestAnimationFrame(animate);
}

// Scherm aanpassen
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

renderer.render(scene, camera);
