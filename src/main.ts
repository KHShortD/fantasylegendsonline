import {
  ArcRotateCamera,
  Engine,
  MeshBuilder,
  StandardMaterial,
  Color3,
  Scene,
  Vector3,
} from '@babylonjs/core';
import { initializeTelegram } from './telegram';
import { Controls } from './game/controls';
import { animatePlayer, attackPlayer, createPlayer } from './game/player';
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
  preserveDrawingBuffer: false,
  stencil: true,
  antialias: true,
  powerPreference: 'high-performance',
});
const scene = new Scene(engine);
createWorld(scene);
const player = createPlayer(scene);

const camera = new ArcRotateCamera('third-person-camera', -Math.PI / 2, 1.12, 10, new Vector3(0, 1.35, 3), scene);
camera.lowerRadiusLimit = 6;
camera.upperRadiusLimit = 13;
camera.lowerBetaLimit = 0.72;
camera.upperBetaLimit = 1.42;
camera.wheelPrecision = 45;
camera.panningSensibility = 0;
camera.attachControl(canvas, true);
camera.inputs.removeByType('ArcRotateCameraKeyboardMoveInput');

const joystick = document.querySelector<HTMLElement>('#joystick');
const stick = document.querySelector<HTMLElement>('#stick');
if (!joystick || !stick) throw new Error('Mobile controls were not found.');
const controls = new Controls(joystick, stick);

let walkTime = 0;
let elapsed = 0;
engine.runRenderLoop(() => {
  const delta = Math.min(engine.getDeltaTime() / 1000, 0.05);
  elapsed += delta;
  const movement = controls.getMovement();
  const moving = Math.hypot(movement.x, movement.z) > 0.05;

  if (moving) {
    const forward = camera.getForwardRay().direction;
    forward.y = 0;
    forward.normalize();
    const right = Vector3.Cross(forward, Vector3.Up()).normalize().scale(-1);
    const direction = right.scale(movement.x).add(forward.scale(movement.z)).normalize();
    player.position.addInPlace(direction.scale(4.2 * delta));
    // Hero's modeled front faces local +Z; rotate its +Z axis toward travel direction.
    player.rotation.y = Math.atan2(direction.x, direction.z);
    walkTime += delta * 10;
    player.position.y = Math.abs(Math.sin(walkTime)) * 0.045;
  } else {
    player.position.y += (0 - player.position.y) * Math.min(delta * 8, 1);
  }

  player.position.x = Math.max(-42, Math.min(42, player.position.x));
  player.position.z = Math.max(-42, Math.min(42, player.position.z));
  animatePlayer(player, moving, elapsed, delta);
  camera.target = Vector3.Lerp(camera.target, player.position.add(new Vector3(0, 1.42, 0)), Math.min(delta * 5, 1));
  scene.render();
});

window.addEventListener('resize', () => engine.resize());

const toast = document.querySelector<HTMLElement>('#toast');
let toastTimer = 0;
function showToast(message: string): void {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('visible'), 1800);
}

document.querySelector('#interact-button')?.addEventListener('click', () => showToast('There is no interaction nearby yet.'));
const attackButton = document.querySelector<HTMLButtonElement>('#attack-button');
attackButton?.addEventListener('click', () => {
  if (!attackPlayer(player)) return;
  showToast('Sword attack!');
  // Short-lived stylized slash cue in front of the hero.
  const slash = MeshBuilder.CreateTorus('hero-slash-effect', { diameter: 2.0, thickness: 0.055, tessellation: 32 }, scene);
  slash.position.copyFrom(player.position.add(new Vector3(0, 1.35, 0.72)));
  slash.rotation.x = Math.PI / 2;
  const slashMat = new StandardMaterial('hero-slash-material', scene);
  slashMat.emissiveColor = new Color3(0.55, 0.82, 1);
  slashMat.alpha = 0.82;
  slash.material = slashMat;
  window.setTimeout(() => { slash.dispose(); slashMat.dispose(); }, 260);
});

document.querySelector('#menu-button')?.addEventListener('click', () => document.querySelector('#menu-panel')?.classList.remove('hidden'));
document.querySelector('#close-menu')?.addEventListener('click', () => document.querySelector('#menu-panel')?.classList.add('hidden'));

document.querySelector('#menu-panel')?.addEventListener('click', (event) => {
  const panel = event.currentTarget as HTMLElement | null;

  if (event.target === panel) {
    panel?.classList.add('hidden');
  }
});

if (!telegram.isTelegram) showToast('Browser preview mode · Open inside Telegram to connect your account.');
