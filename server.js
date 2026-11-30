
<!DOCTYPE html>
<html lang="nl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>SHADOW STRIKE</title>
<style>
*{box-sizing:border-box}
body{margin:0;overflow:hidden;background:#101820;font-family:Arial;color:white}
#hud{position:fixed;top:15px;left:15px;z-index:5;background:#101820cc;padding:14px;border:1px solid #53d8ff;border-radius:10px}
#help{position:fixed;bottom:15px;left:15px;background:#101820cc;padding:12px;border-radius:8px;z-index:5}
#start{position:fixed;inset:0;z-index:10;background:linear-gradient(#07111add,#07111aee);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
h1{font-size:clamp(38px,8vw,75px);color:#53d8ff;text-shadow:0 0 25px #008cff;margin:10px}
button{background:#53d8ff;border:0;padding:16px 35px;font-weight:bold;font-size:19px;border-radius:8px;cursor:pointer}
</style>
</head>
<body>
<div id="start">
<h1>SHADOW STRIKE</h1>
<p>OPEN WORLD • CITY LIFE • ACTION</p>
<p>Jouw eigen wereld begint hier.</p>
<button id="play">START GAME</button>
<p>Jill heeft dit gemaakt<br>Codes gemaakt door Aaryan</p>
</div>
<div id="hud">SHADOW STRIKE<br><span id="mode">Te voet</span><br>Stad: Downtown</div>
<div id="help">WASD / pijlen = bewegen<br>SHIFT = rennen<br>E = auto in/uit<br>F = kungfu<br>Muis = camera draaien</div>

<script type="module">
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x87b9d8);
scene.fog=new THREE.Fog(0x87b9d8,100,450);

const camera=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.1,1000);
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setSize(innerWidth,innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled=true;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff,0x48515d,2));
const sun=new THREE.DirectionalLight(0xffffff,2);
sun.position.set(40,80,30);
sun.castShadow=true;
scene.add(sun);

const mat=(color)=>new THREE.MeshStandardMaterial({color,roughness:.8});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(1000,1000),mat(0x47734c));
ground.rotation.x=-Math.PI/2;
ground.position.y=-.12;
ground.receiveShadow=true;
scene.add(ground);

function cube(w,h,d,x,y,z,color){
 const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color));
 o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);return o;
}

// Wegen
cube(18,.12,1000,0,0,0,0x30343a);
for(let z=-480;z<500;z+=18)cube(.25,.03,8,0,.09,z,0xf4d65c);
cube(3,.3,1000,-10,.02,0,0x999999);
cube(3,.3,1000,10,.02,0,0x999999);

// Stad met afwisselende gebouwen
for(let z=-450;z<470;z+=24){
 for(let side of [-1,1]){
  const x=side*(17+Math.random()*12);
  const h=12+Math.random()*65;
  const w=10+Math.random()*9;
  const depth=14+Math.random()*9;
  const colors=[0x697b89,0x8d8278,0x455b70,0xb0a18d,0x59666c];
  cube(w,h,depth,x,h/2,z,colors[Math.floor(Math.random()*colors.length)]);
  // Ramen
  for(let yy=3;yy<h-2;yy+=4){
   for(let xx=-w/2+1.5;xx<w/2-1;xx+=3){
    cube(1.2,1.8,.08,x+xx,yy,z+depth/2+.06,0x91c9df);
   }
  }
  // Dak
  cube(w+.3,.5,depth+.3,x,h+.2,z,0x343b43);
 }
}

// Bomen
for(let z=-440;z<460;z+=28){
 for(let side of [-1,1]){
  const x=side*14;
  cube(.8,3,.8,x,1.5,z,0x65442c);
  const leaves=new THREE.Mesh(new THREE.SphereGeometry(2.4,8,8),mat(0x27703b));
  leaves.position.set(x,4,z);scene.add(leaves);
 }
}

// Auto's
const cars=[];
function makeCar(x,z,color){
 const g=new THREE.Group();
 const body=new THREE.Mesh(new THREE.BoxGeometry(3,1.1,5),mat(color));
 body.position.y=.9;g.add(body);
 const roof=new THREE.Mesh(new THREE.BoxGeometry(2.3,.9,2.4),mat(0x26394a));
 roof.position.set(0,1.8,-.2);g.add(roof);
 for(const xx of [-1.6,1.6])for(const zz of [-1.5,1.5]){
  const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.35,16),mat(0x151515));
  wheel.rotation.z=Math.PI/2;wheel.position.set(xx,.5,zz);g.add(wheel);
 }
 g.position.set(x,0,z);scene.add(g);cars.push(g);return g;
}
makeCar(-5,-12,0xd52e36);
makeCar(5,-35,0x2466cc);
makeCar(-5,-65,0xe3bd36);
makeCar(5,20,0xeeeeee);
makeCar(-5,55,0x252525);

// Personage
function person(color=0x202b3c){
 const g=new THREE.Group();
 const body=new THREE.Mesh(new THREE.CapsuleGeometry(.55,.9,4,8),mat(color));
 body.position.y=1.35;g.add(body);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.38,16,12),mat(0xc58b65));
 head.position.y=2.35;g.add(head);
 for(let x of [-.3,.3]){
  const leg=new THREE.Mesh(new THREE.BoxGeometry(.3,.9,.35),mat(0x202020));
  leg.position.set(x,.45,0);g.add(leg);
  const arm=new THREE.Mesh(new THREE.BoxGeometry(.25,.9,.3),mat(color));
  arm.position.set(x*2,1.35,0);g.add(arm);
 }
 scene.add(g);return g;
}
const player=person(0x172b52);
player.position.set(0,0,0);

// Bots
const bots=[];
for(let i=0;i<12;i++){
 const b=person([0x8b2931,0x32634c,0x51417a][i%3]);
 b.position.set((Math.random()-.5)*35,0,-30-Math.random()*150);
 bots.push(b);
}

// Camera en besturing
const keys={};
let yaw=0;
let driving=null;
let kickTime=0;
let started=false;

addEventListener('keydown',e=>{
 keys[e.key.toLowerCase()]=true;
 if(!started)return;
 if(e.key.toLowerCase()==='e'){
  if(driving){player.position.copy(driving.position);player.position.x+=4;driving=null;}
  else{
   let nearest=null,dist=5;
   for(const c of cars){const d=player.position.distanceTo(c.position);if(d<dist){dist=d;nearest=c;}}
   if(nearest)driving=nearest;
  }
 }
 if(e.key.toLowerCase()==='f'&&!driving){
  kickTime=25;
  for(const b of bots)if(player.position.distanceTo(b.position)<4){
   const dir=b.position.clone().sub(player.position).normalize();
   b.position.add(dir.multiplyScalar(7));
  }
 }
});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);

renderer.domElement.addEventListener('click',()=>{
 if(started&&document.pointerLockElement!==renderer.domElement)
 renderer.domElement.requestPointerLock?.();
});
addEventListener('mousemove',e=>{
 if(document.pointerLockElement===renderer.domElement)yaw-=e.movementX*.002;
});

function move(){
 const forward=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0);
 const side=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);
 const speed=keys.shift?.24:.12;
 const direction=new THREE.Vector3(side,0,-forward);
 if(direction.length()>0)direction.normalize().applyAxisAngle(new THREE.Vector3(0,1,0),yaw);
 if(driving){
  driving.position.add(direction.multiplyScalar(speed*2.7));
  driving.rotation.y=yaw;
  player.position.copy(driving.position);
  player.position.y=0;
 }else{
  player.position.add(direction.multiplyScalar(speed));
  player.rotation.y=yaw;
 }
 // Bots volgen rustig de speler
 for(let i=0;i<bots.length;i++){
  const b=bots[i],d=b.position.distanceTo(player.position);
  if(d>5&&d<80){
   const v=player.position.clone().sub(b.position).normalize();
   b.position.add(v.multiplyScalar(.018));
   b.rotation.y=Math.atan2(v.x,v.z);
  }
 }
}

function animate(){
 requestAnimationFrame(animate);
 if(started){
  move();
  const target=player.position.clone();
  const offset=new THREE.Vector3(Math.sin(yaw)*10,6,Math.cos(yaw)*10);
  camera.position.lerp(target.clone().add(offset),.09);
  camera.lookAt(target.x,target.y+1.5,target.z);
  document.getElementById('mode').textContent=driving?'In auto':'Te voet';
 }
 renderer.render(scene,camera);
}
camera.position.set(0,6,10);
animate();

document.getElementById('play').onclick=()=>{
 started=true;
 document.getElementById('start').style.display='none';
 renderer.domElement.requestPointerLock?.();
};

addEventListener('resize',()=>{
 camera.aspect=innerWidth/innerHeight;
 camera.updateProjectionMatrix();
 renderer.setSize(innerWidth,innerHeight);
});
</script>
</body>
</html>
