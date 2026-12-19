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
