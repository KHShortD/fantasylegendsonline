import {
  Engine, Scene, ArcRotateCamera, Vector3, HemisphericLight, DirectionalLight,
  MeshBuilder, PBRMaterial, Color3, TransformNode, Color4, VertexData,
  VertexBuffer, ShadowGenerator, Mesh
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

const engine = new Engine(canvas, true, { antialias: true, stencil: true, preserveDrawingBuffer: false }, true);
const scene = new Scene(engine);
scene.clearColor = new Color4(0.48, 0.66, 0.78, 1);
scene.environmentIntensity = 0.7;

const camera = new ArcRotateCamera("camera", -Math.PI / 2, 1.12, 17, new Vector3(0, 1, 0), scene);
camera.lowerRadiusLimit = 8;
camera.upperRadiusLimit = 34;
camera.lowerBetaLimit = 0.58;
camera.upperBetaLimit = 1.42;
camera.wheelPrecision = 32;
camera.panningSensibility = 0;
camera.attachControl(canvas, true);

const hemi = new HemisphericLight("sky-fill", new Vector3(0.15, 1, 0.1), scene);
hemi.intensity = 0.78;
hemi.groundColor = new Color3(0.24, 0.29, 0.25);
const sun = new DirectionalLight("sun", new Vector3(-0.45, -1, 0.35), scene);
sun.position = new Vector3(90, 130, -80);
sun.intensity = 2.0;
const shadows = new ShadowGenerator(1024, sun);
shadows.useBlurExponentialShadowMap = true;
shadows.blurKernel = 24;
shadows.setDarkness(0.28);

function pbr(name: string, color: Color3, roughness = 0.88, metallic = 0) {
  const m = new PBRMaterial(name, scene);
  m.albedoColor = color;
  m.roughness = roughness;
  m.metallic = metallic;
  return m;
}
const grassMat = pbr("meadow-earth", new Color3(0.19, 0.29, 0.17));
const grassLightMat = pbr("sunlit-grass", new Color3(0.27, 0.36, 0.2));
const stoneMat = pbr("weathered-limestone", new Color3(0.39, 0.4, 0.37));
const roadMat = pbr("packed-earth-road", new Color3(0.32, 0.27, 0.19));
const woodMat = pbr("aged-oak", new Color3(0.25, 0.13, 0.075));
const roofMat = pbr("dark-roof-tiles", new Color3(0.19, 0.095, 0.075));
const leafMat = pbr("forest-canopy", new Color3(0.075, 0.19, 0.095));
const leafLightMat = pbr("canopy-sunlight", new Color3(0.13, 0.25, 0.11));
const waterMat = pbr("crystal-river", new Color3(0.045, 0.31, 0.39), 0.18, 0.28);
waterMat.alpha = 0.88;
waterMat.backFaceCulling = false;
const stoneTrimMat = pbr("stone-trim", new Color3(0.52, 0.49, 0.4));
const skinMat = pbr("character-skin", new Color3(0.69, 0.46, 0.31));
const clothMat = pbr("traveller-blue-cloth", new Color3(0.11, 0.17, 0.32));
const femaleMat = pbr("traveller-burgundy-cloth", new Color3(0.34, 0.095, 0.18));
const hairMat = pbr("dark-hair", new Color3(0.055, 0.035, 0.025));

function heightAt(x: number, z: number): number {
  const rolling = 1.7 * Math.sin(x * 0.012) * Math.cos(z * 0.014)
    + 1.05 * Math.sin((x + z) * 0.021)
    + 0.55 * Math.cos(z * 0.035 - x * 0.009);
  const hillA = 15 * Math.exp(-(((x - 145) ** 2) / 9000 + ((z + 105) ** 2) / 12000));
  const hillB = 11 * Math.exp(-(((x + 155) ** 2) / 11000 + ((z - 130) ** 2) / 10000));
  const hillC = 8 * Math.exp(-(((x - 190) ** 2) / 13000 + ((z - 170) ** 2) / 15000));
  const villageFlatten = Math.exp(-((x * x + z * z) / 5200));
  return rolling * (1 - villageFlatten * 0.72) + hillA + hillB + hillC - 1.8;
}
function riverCenter(z: number): number {
  return -88 + Math.sin(z * 0.012) * 28 + Math.sin(z * 0.027) * 9;
}
function riverDistance(x: number, z: number): number {
  return Math.abs(x - riverCenter(z));
}

const terrain = MeshBuilder.CreateGround("Greenhaven terrain", {
  width: 500, height: 500, subdivisions: 180, updatable: true
}, scene);
const positions = terrain.getVerticesData(VertexBuffer.PositionKind);
if (positions) {
  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i], z = positions[i + 2];
    positions[i + 1] = heightAt(x, z);
  }
  const indices = terrain.getIndices();
  const normals: number[] = [];
  if (indices) VertexData.ComputeNormals(positions, indices, normals);
  terrain.updateVerticesData(VertexBuffer.PositionKind, positions);
  if (normals.length) terrain.updateVerticesData(VertexBuffer.NormalKind, normals);
}
terrain.material = grassMat;
terrain.receiveShadows = true;

function makeRibbonRiver() {
  const left: Vector3[] = [], right: Vector3[] = [];
  for (let z = -250; z <= 250; z += 5) {
    const x = riverCenter(z);
    const y = heightAt(x, z) - 0.2;
    left.push(new Vector3(x - 7, y, z));
    right.push(new Vector3(x + 7, y, z));
  }
  const river = MeshBuilder.CreateRibbon("Crystal River", { pathArray: [left, right], sideOrientation: Mesh.DOUBLESIDE }, scene);
  river.material = waterMat;
  river.receiveShadows = true;
  return river;
}
makeRibbonRiver();

// A broad stone-and-earth village square, with paths leading toward the river and forest.
const plaza = MeshBuilder.CreateGround("Village Square", { width: 48, height: 42, subdivisions: 1 }, scene);
plaza.position.y = heightAt(0, 0) + 0.12;
plaza.material = stoneMat;
const road = MeshBuilder.CreateGround("North road", { width: 10, height: 155 }, scene);
road.position.set(0, heightAt(0, 75) + 0.08, 75);
road.material = roadMat;
const westRoad = MeshBuilder.CreateGround("West road", { width: 90, height: 8 }, scene);
westRoad.position.set(-58, heightAt(-58, 0) + 0.08, 0);
westRoad.material = roadMat;

function addHouse(index: number, x: number, z: number, scale: number, rotation: number) {
  const baseY = heightAt(x, z);
  const group = new TransformNode(`village-house-${index}`, scene);
  group.position.set(x, baseY, z);
  group.rotation.y = rotation;
  const width = 8 * scale, depth = 7 * scale, wallHeight = 5.2 * scale;
  const walls = MeshBuilder.CreateBox(`house-walls-${index}`, { width, height: wallHeight, depth }, scene);
  walls.parent = group;
  walls.position.y = wallHeight / 2;
  walls.material = woodMat;
  walls.receiveShadows = true;
  const roof = MeshBuilder.CreateCylinder(`house-roof-${index}`, {
    height: depth * 1.2, diameterTop: 0, diameterBottom: width * 1.42, tessellation: 4
  }, scene);
  roof.parent = group;
  roof.rotation.x = Math.PI / 2;
  roof.rotation.y = Math.PI / 4;
  roof.position.y = wallHeight + 1.1 * scale;
  roof.material = roofMat;
  roof.receiveShadows = true;
  const door = MeshBuilder.CreateBox(`door-${index}`, { width: 1.55 * scale, height: 3.1 * scale, depth: 0.16 }, scene);
  door.parent = group;
  door.position.set(0, 1.55 * scale, -depth / 2 - 0.09);
  door.material = woodMat;
  const lintel = MeshBuilder.CreateBox(`door-lintel-${index}`, { width: 2.1 * scale, height: 0.35 * scale, depth: 0.3 }, scene);
  lintel.parent = group;
  lintel.position.set(0, 3.25 * scale, -depth / 2 - 0.1);
  lintel.material = stoneTrimMat;
  const windowMat = pbr(`window-glass-${index}`, new Color3(0.12, 0.25, 0.29), 0.2, 0.2);
  for (const side of [-1, 1]) {
    const window = MeshBuilder.CreateBox(`window-${index}-${side}`, { width: 1.25 * scale, height: 1.1 * scale, depth: 0.12 }, scene);
    window.parent = group;
    window.position.set(side * width * 0.31, 3.05 * scale, -depth / 2 - 0.1);
    window.material = windowMat;
  }
  return group;
}
const houseSpots = [
  [-37, -27, 1.05, 0.2], [-43, 18, 1.15, -0.3], [-24, 39, 0.95, 0.6],
  [20, 42, 1.05, -0.2], [43, 20, 1.2, 0.4], [39, -26, 0.9, -0.5],
  [8, -48, 1.0, 0.15], [-20, -48, 1.15, 0.7], [61, -4, 1.05, -0.4],
  [-67, 55, 1.25, 0.2], [71, 57, 1.0, -0.2], [4, 78, 1.2, 0.1]
] as const;
houseSpots.forEach((h, i) => addHouse(i, h[0], h[1], h[2], h[3]));

// Landmark: a stone watchtower with a timber lookout and a warm beacon.
const towerX = 34, towerZ = 104, towerY = heightAt(towerX, towerZ);
const tower = MeshBuilder.CreateCylinder("Greenhaven watchtower", { height: 23, diameterTop: 8, diameterBottom: 11, tessellation: 12 }, scene);
tower.position.set(towerX, towerY + 11.5, towerZ);
tower.material = stoneTrimMat;
tower.receiveShadows = true;
const lookout = MeshBuilder.CreateCylinder("watchtower timber lookout", { height: 3, diameter: 12, tessellation: 8 }, scene);
lookout.position.set(towerX, towerY + 23.5, towerZ);
lookout.material = woodMat;
const beacon = MeshBuilder.CreateCylinder("watchtower beacon", { height: 5, diameterTop: 0, diameterBottom: 3, tessellation: 8 }, scene);
beacon.position.set(towerX, towerY + 28, towerZ);
beacon.material = pbr("beacon-gold", new Color3(0.9, 0.48, 0.12), 0.3, 0.1);

// Forest instances keep the draw-call count modest while filling the wider landscape.
const trunkSource = MeshBuilder.CreateCylinder("tree-trunk-source", { height: 7, diameterTop: 0.65, diameterBottom: 1.05, tessellation: 7 }, scene);
trunkSource.material = woodMat;
trunkSource.isVisible = false;
const crownSource = MeshBuilder.CreateSphere("tree-crown-source", { diameter: 7.2, segments: 10 }, scene);
crownSource.material = leafMat;
crownSource.isVisible = false;
const crownLightSource = MeshBuilder.CreateSphere("tree-crown-light-source", { diameter: 5.5, segments: 9 }, scene);
crownLightSource.material = leafLightMat;
crownLightSource.isVisible = false;

let seed = 20261219;
function random() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
}
let treeCount = 0;
for (let i = 0; i < 520; i++) {
  const x = (random() - 0.5) * 470;
  const z = (random() - 0.5) * 470;
  const dRiver = riverDistance(x, z);
  const inVillage = Math.abs(x) < 78 && Math.abs(z) < 92;
  if (dRiver < 16 || inVillage || (x * x + z * z < 58 * 58)) continue;
  const y = heightAt(x, z);
  const scale = 0.72 + random() * 0.75;
  const trunk = trunkSource.createInstance(`tree-trunk-${treeCount}`);
  trunk.position.set(x, y + 3.5 * scale, z);
  trunk.scaling.set(scale, scale, scale);
  const crown = crownSource.createInstance(`tree-crown-${treeCount}`);
  crown.position.set(x, y + 7.2 * scale, z);
  crown.scaling.set(scale, scale * (0.88 + random() * 0.3), scale);
  const lightCrown = crownLightSource.createInstance(`tree-highlight-${treeCount}`);
  lightCrown.position.set(x + 0.8 * scale, y + 8.1 * scale, z - 0.5 * scale);
  lightCrown.scaling.set(scale * 0.72, scale * 0.7, scale * 0.72);
  treeCount++;
}

// Rock clusters add natural variation along the riverbanks and the outer hills.
const rockMat = pbr("riverbank-rock", new Color3(0.31, 0.32, 0.29));
const rockSource = MeshBuilder.CreateIcoSphere("rock-source", { radius: 1, subdivisions: 1 }, scene);
rockSource.material = rockMat;
rockSource.isVisible = false;
for (let i = 0; i < 110; i++) {
  const z = (random() - 0.5) * 470;
  const x = riverCenter(z) + (random() < 0.5 ? -1 : 1) * (9 + random() * 8);
  const scale = 0.5 + random() * 1.8;
  const rock = rockSource.createInstance(`river-rock-${i}`);
  rock.position.set(x, heightAt(x, z) + scale * 0.35, z);
  rock.scaling.set(scale * 1.2, scale * 0.7, scale);
  rock.rotation.set(random(), random() * Math.PI, random());
}

// Small lantern posts around the village square.
const lanternMat = pbr("lantern-bronze", new Color3(0.24, 0.16, 0.07), 0.38, 0.55);
const glowMat = pbr("lantern-glow", new Color3(1, 0.55, 0.16), 0.3, 0);
glowMat.emissiveColor = new Color3(0.9, 0.3, 0.06);
for (const [x, z] of [[-22, -20], [22, -20], [-22, 20], [22, 20]]) {
  const y = heightAt(x, z);
  const post = MeshBuilder.CreateCylinder("lantern-post", { height: 4, diameter: 0.22 }, scene);
  post.position.set(x, y + 2, z); post.material = lanternMat;
  const lamp = MeshBuilder.CreateSphere("lantern-light", { diameter: 0.65, segments: 8 }, scene);
  lamp.position.set(x, y + 4.15, z); lamp.material = glowMat;
}

// Player avatar and controls.
let selectedGender = "male";
let player: TransformNode | null = null;
let started = false;
const keys = new Set<string>();
const speed = 0.34;

function makePlayer(gender: string) {
  const root = new TransformNode("local-player", scene);
  const body = MeshBuilder.CreateCapsule("body", { height: 1.7, radius: 0.39 }, scene);
  body.parent = root; body.position.y = 1.05; body.material = gender === "female" ? femaleMat : clothMat;
  const head = MeshBuilder.CreateSphere("head", { diameter: 0.68, segments: 20 }, scene);
  head.parent = root; head.position.y = 2.15; head.material = skinMat;
  const hair = MeshBuilder.CreateSphere("hair", { diameter: 0.72, segments: 16 }, scene);
  hair.parent = root; hair.position.y = 2.38; hair.scaling.y = 0.55; hair.material = hairMat;
  const leftLeg = MeshBuilder.CreateBox("left-leg", { width: 0.25, height: 0.7, depth: 0.3 }, scene);
  leftLeg.parent = root; leftLeg.position.set(-0.19, 0.35, 0); leftLeg.material = clothMat;
  const rightLeg = leftLeg.clone("right-leg");
  if (rightLeg) rightLeg.position.x = 0.19;
  const leftArm = MeshBuilder.CreateBox("left-arm", { width: 0.25, height: 0.82, depth: 0.28 }, scene);
  leftArm.parent = root; leftArm.position.set(-0.48, 1.1, 0); leftArm.material = body.material;
  const rightArm = leftArm.clone("right-arm");
  if (rightArm) rightArm.position.x = 0.48;
  const belt = MeshBuilder.CreateBox("leather-belt", { width: 0.78, height: 0.16, depth: 0.42 }, scene);
  belt.parent = root; belt.position.y = 0.8; belt.material = woodMat;
  root.position.set(0, heightAt(0, 0), 0);
  root.getChildMeshes().forEach((mesh: Mesh) => shadows.addShadowCaster(mesh));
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
    document.querySelector(".status")?.classList.add("online");
    camera.target = new Vector3(0, heightAt(0, 0) + 1.2, 0);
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
playButton.addEventListener("pointerup", () => { if (!started) enterWorld(); });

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
      player.position.y = heightAt(player.position.x, player.position.z);
      player.rotation.y = Math.atan2(dx, dz);
      camera.target = new Vector3(player.position.x, player.position.y + 1.2, player.position.z);
    }
  }
  scene.render();
});
window.addEventListener("resize", () => engine.resize());
statusText.textContent = "Siap dimainkan · solo";
population.textContent = "0 pemain";
