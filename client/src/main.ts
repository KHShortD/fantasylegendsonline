import {
  Engine, Scene, ArcRotateCamera, Vector3, HemisphericLight, DirectionalLight,
  MeshBuilder, StandardMaterial, Color3, TransformNode, ShadowGenerator
} from "@babylonjs/core";
import { Client } from "colyseus.js";
import type { Room } from "colyseus.js";
import "./style.css";

type PlayerData = {
  id: string; name: string; gender: string;
  x: number; z: number; rotation: number;
};

const canvas = document.getElementById("renderCanvas") as HTMLCanvasElement;
const engine = new Engine(canvas, true, {
  preserveDrawingBuffer: false, stencil: true, antialias: true
});
const scene = new Scene(engine);
scene.clearColor = new Color3(0.055, 0.09, 0.13).toColor4(1);

// Third-person orbit camera: drag to rotate, wheel/pinch to zoom.
const camera = new ArcRotateCamera(
  "camera", -Math.PI / 2, 1.12, 13, new Vector3(0, 1, 0), scene
);
camera.lowerRadiusLimit = 6;
camera.upperRadiusLimit = 22;
camera.lowerBetaLimit = 0.65;
camera.upperBetaLimit = 1.45;
camera.wheelPrecision = 35;
camera.panningSensibility = 0;
camera.attachControl(canvas, true);

const hemi = new HemisphericLight("ambient", new Vector3(0, 1, 0), scene);
hemi.intensity = 0.78;
const sun = new DirectionalLight("sun", new Vector3(-0.5, -1, 0.4), scene);
sun.position = new Vector3(20, 35, -20);
sun.intensity = 1.1;
const shadows = new ShadowGenerator(1024, sun);
shadows.useBlurExponentialShadowMap = true;
shadows.blurKernel = 16;

function material(name: string, color: Color3, roughness = 0.8) {
  const m = new StandardMaterial(name, scene);
  m.diffuseColor = color;
  m.specularColor = new Color3(0.18, 0.18, 0.18);
  m.roughness = roughness;
  return m;
}

const grass = material("grass", new Color3(0.16, 0.29, 0.22));
const stone = material("stone", new Color3(0.34, 0.37, 0.4));
