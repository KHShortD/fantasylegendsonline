import {
  ArcRotateCamera, Engine, MeshBuilder, StandardMaterial, Color3, Scene, Vector3,
} from '@babylonjs/core';
import { initializeTelegram } from './telegram';
import { Controls } from './game/controls';
import { animatePlayer, attackPlayer, createPlayer } from './game/player';
import type { HeroGender } from './game/player';
import { createWorld } from './game/world';
import './style.css';

const canvas = document.querySelector<HTMLCanvasElement>('#game-canvas');
if (!canvas) throw new Error('Game canvas was not found.');
const telegram = initializeTelegram();
const playerName = document.querySelector<HTMLElement>('#player-name');
const connectionPill = document.querySelector<HTMLElement>('#connection-pill');
if (playerName) playerName.textContent = telegram.displayName;
if (connectionPill) connectionPill.textContent = telegram.isTelegram ? 'TELEGRAM · DEMO' : 'BROWSER · DEMO';

const engine = new Engine(canvas, true, {
  preserveDrawingBuffer: false, stencil: true, antialias: true, powerPreference: 'high-performance',
});
const scene = new Scene(engine);
createWorld(scene);
const camera = new ArcRotateCamera('third-person-camera', -Math.PI / 2, 1.12, 10, new Vector3(0, 1.35, 3), scene);
camera.lowerRadiusLimit = 6; camera.upperRadiusLimit = 13;
camera.lowerBetaLimit = 0.72; camera.upperBetaLimit = 1.42;
camera.wheelPrecision = 45; camera.panningSensibility = 0;
camera.attachControl(canvas, true);
camera.inputs.removeByType('ArcRotateCameraKeyboardMoveInput');

const joystick = document.querySelector<HTMLElement>('#joystick');
const stick = document.querySelector<HTMLElement>('#stick');
if (!joystick || !stick) throw new Error('Mobile controls were not found.');
const controls = new Controls(joystick, stick);
const selectScreen = document.querySelector<HTMLElement>('#character-select');
const menuCharacter = document.querySelector<HTMLElement>('#menu-character');
const menuPanel = document.querySelector<HTMLElement>('#menu-panel');
function loadHeroPreference(): HeroGender | null {
  try {
    const value = window.localStorage.getItem('flo-selected-hero');
    return value === 'male' || value === 'female' ? value : null;
  } catch {
    return null;
  }
}
function storeHeroPreference(gender: HeroGender): void {
  try { window.localStorage.setItem('flo-selected-hero', gender); } catch { /* selection still works for this session */ }
}
const savedHero = loadHeroPreference();
let selectedHero: HeroGender = savedHero ?? 'male';
let player = createPlayer(scene, selectedHero);
let walkTime = 0;
let elapsed = 0;

function applyHero(gender: HeroGender): void {
  selectedHero = gender;
  storeHeroPreference(gender);
  player.dispose();
  player = createPlayer(scene, gender);
  camera.target.copyFrom(player.position.add(new Vector3(0, 1.35, 0)));
  if (menuCharacter) menuCharacter.textContent = gender === 'male' ? 'Male Hero' : 'Female Hero';
  selectScreen?.classList.add('hidden');
  menuPanel?.classList.add('hidden');
  showToast(gender === 'male' ? 'Male Hero dipilih!' : 'Female Hero dipilih!');
}

// Bind directly to both buttons, then add a document-level capture fallback.
// This works even when clicks land on the icon/text nested inside the button.
const heroButtons = document.querySelectorAll<HTMLButtonElement>('#character-select button[data-hero]');
heroButtons.forEach((button) => {
  const choose = (event: Event) => {
    event.preventDefault();
    event.stopPropagation();
    applyHero(button.dataset.hero === 'female' ? 'female' : 'male');
  };
  button.addEventListener('click', choose);
});
document.addEventListener('click', (event) => {
  const origin = event.target;
  if (!(origin instanceof Element)) return;
  const button = origin.closest<HTMLButtonElement>('#character-select button[data-hero]');
  if (!button) return;
  // If direct binding did not run for any reason, this capture fallback handles it.
  if (!selectScreen?.classList.contains('hidden')) {
    event.preventDefault();
    applyHero(button.dataset.hero === 'female' ? 'female' : 'male');
  }
}, true);

if (savedHero && selectScreen) selectScreen.classList.add('hidden');
if (menuCharacter) menuCharacter.textContent = gender === 'male' ? 'Male Hero' : 'Female Hero';
  if (selectScreen) selectScreen.classList.add('hidden');
  if (menuPanel) menuPanel.classList.add('hidden');
  showToast(gender === 'male' ? 'Male Hero dipilih!' : 'Female Hero dipilih!');
}
document.querySelectorAll<HTMLButtonElement>('[data-hero]').forEach((button) => {
  button.addEventListener('click', () => applyHero(button.dataset.hero === 'female' ? 'female' : 'male'));
});
if (localStorage.getItem('flo-selected-hero') === 'male' || localStorage.getItem('flo-selected-hero') === 'female') {
  if (selectScreen) selectScreen.classList.add('hidden');
}
if (menuCharacter) menuCharacter.textContent = selectedHero === 'male' ? 'Male Hero' : 'Female Hero';

engine.runRenderLoop(() => {
  const delta = Math.min(engine.getDeltaTime() / 1000, 0.05);
  elapsed += delta;
  const movement = controls.getMovement();
  const moving = Math.hypot(movement.x, movement.z) > 0.05;
  if (moving && !selectScreen?.classList.contains('hidden')) {
    // Movement remains disabled until the player makes a character choice.
  } else if (moving) {
    const forward = camera.getForwardRay().direction;
    forward.y = 0; forward.normalize();
    const right = Vector3.Cross(forward, Vector3.Up()).normalize().scale(-1);
    const direction = right.scale(movement.x).add(forward.scale(movement.z)).normalize();
    player.position.addInPlace(direction.scale(4.2 * delta));
    player.rotation.y = Math.atan2(direction.x, direction.z);
    walkTime += delta * 10;
    player.position.y = Math.abs(Math.sin(walkTime)) * 0.045;
  } else {
    player.position.y += (0 - player.position.y) * Math.min(delta * 8, 1);
  }
  player.position.x = Math.max(-42, Math.min(42, player.position.x));
  player.position.z = Math.max(-42, Math.min(42, player.position.z));
  animatePlayer(player, moving && !!selectScreen?.classList.contains('hidden'), elapsed, delta);
  camera.target = Vector3.Lerp(camera.target, player.position.add(new Vector3(0, 1.42, 0)), Math.min(delta * 5, 1));
  scene.render();
});
window.addEventListener('resize', () => engine.resize());

const toast = document.querySelector<HTMLElement>('#toast');
let toastTimer = 0;
function showToast(message: string): void {
  if (!toast) return;
  toast.textContent = message; toast.classList.add('visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('visible'), 1800);
}
document.querySelector('#interact-button')?.addEventListener('click', () => showToast('Belum ada interaksi di dekatmu.'));
document.querySelector<HTMLButtonElement>('#attack-button')?.addEventListener('click', () => {
  if (!selectScreen?.classList.contains('hidden')) { showToast('Pilih karakter terlebih dahulu.'); return; }
  if (!attackPlayer(player)) return;
  showToast('Serangan pedang!');
  const slash = MeshBuilder.CreateTorus('hero-slash-effect', { diameter: 2, thickness: .055, tessellation: 32 }, scene);
  slash.position.copyFrom(player.position.add(new Vector3(0, 1.35, .72)));
  slash.rotation.x = Math.PI / 2;
  const slashMat = new StandardMaterial('hero-slash-material', scene);
  slashMat.emissiveColor = new Color3(.55, .82, 1); slashMat.alpha = .82; slash.material = slashMat;
  window.setTimeout(() => { slash.dispose(); slashMat.dispose(); }, 260);
});
document.querySelector('#menu-button')?.addEventListener('click', () => menuPanel?.classList.remove('hidden'));
document.querySelector('#close-menu')?.addEventListener('click', () => menuPanel?.classList.add('hidden'));
document.querySelector('#change-character')?.addEventListener('click', () => {
  menuPanel?.classList.add('hidden');
  selectScreen?.classList.remove('hidden');
});
menuPanel?.addEventListener('click', (event) => {
  if (event.target === menuPanel) menuPanel.classList.add('hidden');
});
if (!telegram.isTelegram) showToast('Mode pratinjau browser · Buka melalui Telegram untuk akunmu.');
