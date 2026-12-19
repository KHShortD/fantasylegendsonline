import {
  Engine, Scene, ArcRotateCamera, Vector3, HemisphericLight, DirectionalLight,
  MeshBuilder, StandardMaterial, Color3, TransformNode, Color4
} from "@babylonjs/core";
import "./style.css";

const byId = <T extends HTMLElement>(id: string) => {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Elemen #${id} tidak ditemukan`);
  return el as T;
};

const canvas = byId<HTMLCanvasElement>("renderCanvas");
const overlay = byId<HTMLDivElement>("joinOverlay");
const playButton = byId<HTMLButtonElement>("playButton");
const nameInput = byId<HTMLInputElement>("nameInput");
const heroName = byId<HTMLElement>("heroName");
const statusText = byId<HTMLElement>("statusText");
const population = byId<HTMLElement>("population");
const toast = byId<HTMLDivElement>("toast");
const chatForm = byId<HTMLFormElement>("chatForm");
const chatInput = byId<HTMLInputElement>("chatInput");
const chatLog = byId<HTMLDivElement>("chatLog");

const engine = new Engine(canvas, true, { antialias: true, stencil: true });
const scene = new Scene(engine);
scene.clearColor = new Color4(0.055, 0.09, 0.13, 1);

const camera = new ArcRotateCamera("camera", -Math.PI / 2, 1.12, 11, new Vector3(0, 1, 0), scene);
camera.lowerRadiusLimit = 5;
camera.upperRadiusLimit = 18;
camera.lowerBetaLimit = 0.65;
camera.upperBetaLimit = 1.45;
camera.wheelPrecision = 35;
camera.attachControl(canvas, true);

const hemi = new HemisphericLight("ambient", new Vector3(0, 1, 0), scene);
hemi.intensity = 0.9;
const sun = new DirectionalLight("sun", new Vector3(-0.5, -1, 0.4), scene);
sun.position = new Vector3(15, 25, -15);
sun.intensity = 1.2;

function mat(name: string, color: Color3) {
  const m = new StandardMaterial(name, scene);
  m.diffuseColor = color;
  return m;
}
const grassMat = mat("grass", new Color3(0.16, 0.29, 0.22));
const stoneMat = mat("stone", new Color3(0.36, 0.38, 0.4));
const woodMat = mat("wood", new Color3(0.25, 0.14, 0.09));
const leafMat = mat("leaves", new Color3(0.12, 0.27, 0.16));
const skinMat = mat("skin", new Color3(0.78, 0.56, 0.4));
const clothMat = mat("cloth", new Color3(0.22, 0.24, 0.48));
const femaleMat = mat("female-cloth", new Color3(0.48, 0.18, 0.34));

const ground = MeshBuilder.CreateGround("ground", { width: 70, height: 70 }, scene);
ground.material = grassMat;
const plaza = MeshBuilder.CreateGround("plaza", { width: 13, height: 13 }, scene);
plaza.position.y = 0.025;
plaza.material = stoneMat;

for (let i = 0; i < 14; i++) {
  const a = (Math.PI * 2 * i) / 14;
  const x = Math.cos(a) * 13, z = Math.sin(a) * 13;
  const trunk = MeshBuilder.CreateCylinder(`tree-trunk-${i}`, { height: 2.3, diameter: 0.45 }, scene);
  trunk.position.set(x, 1.15, z); trunk.material = woodMat;
  const crown = MeshBuilder.CreateSphere(`tree-crown-${i}`, { diameter: 2.5, segments: 10 }, scene);
  crown.position.set(x, 3, z); crown.material = leafMat;
}
for (let i = 0; i < 8; i++) {
  const angle = i * Math.PI / 4;
  const house = MeshBuilder.CreateBox(`house-${i}`, { width: 3.2, height: 2.5, depth: 3 }, scene);
  house.position.set(Math.cos(angle) * 22, 1.25, Math.sin(angle) * 22);
  house.material = woodMat;
  const roof = MeshBuilder.CreateCylinder(`roof-${i}`, { height: 3.8, diameterTop: 0, diameterBottom: 4.4, tessellation: 4 }, scene);
  roof.rotation.y = Math.PI / 4;
  roof.position.set(house.position.x, 3.15, house.position.z);
  roof.material = mat(`roofmat-${i}`, new Color3(0.25, 0.12, 0.1));
}

let selectedGender = "male";
let player: TransformNode | null = null;
let started = false;
const keys = new Set<string>();
const speed = 0.11;

function makePlayer(gender: string) {
  const root = new TransformNode("local-player", scene);
  const body = MeshBuilder.CreateCapsule("body", { height: 1.45, radius: 0.34 }, scene);
  body.parent = root; body.position.y = 1.0; body.material = gender === "female" ? femaleMat : clothMat;
  const head = MeshBuilder.CreateSphere("head", { diameter: 0.62, segments: 16 }, scene);
  head.parent = root; head.position.y = 2.0; head.material = skinMat;
  const hair = MeshBuilder.CreateSphere("hair", { diameter: 0.67, segments: 12 }, scene);
  hair.parent = root; hair.position.y = 2.22;
  hair.scaling.y = 0.55; hair.material = mat("hair", new Color3(0.12, 0.075, 0.045));
  const leftLeg = MeshBuilder.CreateBox("left-leg", { width: 0.22, height: 0.65, depth: 0.25 }, scene);
  leftLeg.parent = root; leftLeg.position.set(-0.17, 0.35, 0); leftLeg.material = clothMat;
  const rightLeg = leftLeg.clone("right-leg");
  if (rightLeg) rightLeg.position.x = 0.17;
  const leftArm = MeshBuilder.CreateBox("left-arm", { width: 0.22, height: 0.75, depth: 0.25 }, scene);
  leftArm.parent = root; leftArm.position.set(-0.43, 1.05, 0); leftArm.material = body.material;
  const rightArm = leftArm.clone("right-arm");
  if (rightArm) rightArm.position.x = 0.43;
  root.position.y = 0;
  return root;
}

function showToast(message: string) {
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2200);
}
function addChat(message: string, cls = "") {
  const p = document.createElement("p");
  p.textContent = message;
  if (cls) p.className = cls;
  chatLog.appendChild(p);
  chatLog.scrollTop = chatLog.scrollHeight;
}

document.querySelectorAll<HTMLButtonElement>(".gender").forEach(button => {
  button.addEventListener("click", () => {
    selectedGender = button.dataset.gender || "male";
    document.querySelectorAll(".gender").forEach(b => b.classList.remove("selected"));
    button.classList.add("selected");
  });
});

function enterWorld() {
  if (started) return;
  const name = nameInput.value.trim() || "Petualang";
  try {
    player = makePlayer(selectedGender);
    heroName.textContent = name;
    statusText.textContent = "Mode solo · offline";
    population.textContent = "1 pemain";
    const status = document.querySelector(".status");
    status?.classList.add("online");
    camera.target = new Vector3(0, 1, 0);
    overlay.classList.add("hidden");
    started = true;
    addChat(`Selamat datang, ${name}!`, "system");
    showToast("Berhasil masuk ke Greenhaven!");
  } catch (error) {
    console.error("Gagal masuk ke dunia:", error);
    showToast("Gagal memulai game. Periksa Console browser.");
    playButton.disabled = false;
  }
}
playButton.addEventListener("click", enterWorld);
playButton.addEventListener("pointerup", (event) => {
  // Backup untuk browser/perangkat yang tidak meneruskan click dengan normal.
  if (!started) enterWorld();
});

window.addEventListener("keydown", e => {
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)) e.preventDefault();
  keys.add(e.key.toLowerCase());
});
window.addEventListener("keyup", e => keys.delete(e.key.toLowerCase()));

document.querySelectorAll<HTMLButtonElement>("[data-dir]").forEach(button => {
  const dir = button.dataset.dir || "";
  const down = (e: Event) => { e.preventDefault(); keys.add(dir); };
  const up = (e: Event) => { e.preventDefault(); keys.delete(dir); };
  button.addEventListener("pointerdown", down);
  button.addEventListener("pointerup", up);
  button.addEventListener("pointerleave", up);
  button.addEventListener("pointercancel", up);
});

chatForm.addEventListener("submit", e => {
  e.preventDefault();
  const message = chatInput.value.trim();
  if (!message) return;
  addChat(`${nameInput.value.trim() || "Petualang"}: ${message}`);
  chatInput.value = "";
});

engine.runRenderLoop(() => {
  if (player && started) {
    let dx = 0, dz = 0;
    if (keys.has("w") || keys.has("arrowup") || keys.has("up")) dz += 1;
    if (keys.has("s") || keys.has("arrowdown") || keys.has("down")) dz -= 1;
    if (keys.has("a") || keys.has("arrowleft") || keys.has("left")) dx -= 1;
    if (keys.has("d") || keys.has("arrowright") || keys.has("right")) dx += 1;
    if (dx || dz) {
      const len = Math.hypot(dx, dz);
      dx /= len; dz /= len;
      player.position.x += dx * speed;
      player.position.z += dz * speed;
      player.rotation.y = Math.atan2(dx, dz);
      camera.target = new Vector3(player.position.x, 1, player.position.z);
    }
  }
  scene.render();
});
window.addEventListener("resize", () => engine.resize());
statusText.textContent = "Siap dimainkan · solo";
population.textContent = "0 pemain";
