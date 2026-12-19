import {
  Color3,
  Mesh,
  MeshBuilder,
  Scene,
  StandardMaterial,
  TransformNode,
  Vector3,
} from '@babylonjs/core';

function mat(scene: Scene, name: string, color: Color3, specular = 0.18): StandardMaterial {
  const m = new StandardMaterial(name, scene);
  m.diffuseColor = color;
  m.specularColor = new Color3(specular, specular, specular);
  return m;
}

export interface StylizedPlayer extends TransformNode {
  animateWalk(time: number, moving: boolean): void;
}

export function createPlayer(scene: Scene): StylizedPlayer {
  const root = new TransformNode('player-root', scene) as StylizedPlayer;

  const skin = mat(scene, 'hero-skin', new Color3(0.88, 0.61, 0.42));
  const hair = mat(scene, 'hero-hair', new Color3(0.20, 0.095, 0.055));
  const tunic = mat(scene, 'hero-tunic', new Color3(0.16, 0.29, 0.53));
  const trim = mat(scene, 'hero-gold-trim', new Color3(0.92, 0.63, 0.18), 0.35);
  const leather = mat(scene, 'hero-leather', new Color3(0.24, 0.105, 0.055));
  const trousers = mat(scene, 'hero-trousers', new Color3(0.12, 0.16, 0.25));
  const bootMat = mat(scene, 'hero-boots', new Color3(0.105, 0.065, 0.045));
  const capeMat = mat(scene, 'hero-cape', new Color3(0.55, 0.12, 0.19));
  const steel = mat(scene, 'hero-steel', new Color3(0.55, 0.68, 0.76), 0.65);
  const eyeMat = mat(scene, 'hero-eyes', new Color3(0.055, 0.035, 0.025));

  const make = (mesh: Mesh, parent: TransformNode, position: Vector3, material: StandardMaterial, scaling?: Vector3) => {
    mesh.parent = parent;
    mesh.position = position;
    mesh.material = material;
    if (scaling) mesh.scaling = scaling;
    return mesh;
  };

  // Body and layered adventurer outfit
  make(MeshBuilder.CreateCapsule('hero-body', { height: 1.12, radius: 0.36, tessellation: 12 }, scene),
    root, new Vector3(0, 1.12, 0), tunic);
  make(MeshBuilder.CreateBox('hero-tunic-hem', { width: 0.78, height: 0.22, depth: 0.48 }, scene),
    root, new Vector3(0, 0.72, 0), trim);
  make(MeshBuilder.CreateBox('hero-belt', { width: 0.76, height: 0.13, depth: 0.49 }, scene),
    root, new Vector3(0, 0.99, 0), leather);
  make(MeshBuilder.CreateBox('hero-belt-buckle', { width: 0.16, height: 0.16, depth: 0.06 }, scene),
    root, new Vector3(0, 0.99, -0.255), trim);

  // Head, hair, face and ears
  make(MeshBuilder.CreateSphere('hero-head', { diameter: 0.69, segments: 16 }, scene),
    root, new Vector3(0, 1.96, -0.015), skin);
  make(MeshBuilder.CreateSphere('hero-hair-cap', { diameter: 0.72, segments: 14 }, scene),
    root, new Vector3(0, 2.19, 0.015), hair, new Vector3(1, 0.63, 1));
  make(MeshBuilder.CreateSphere('hero-fringe', { diameter: 0.38, segments: 12 }, scene),
    root, new Vector3(0, 2.18, -0.28), hair, new Vector3(1.1, 0.58, 0.55));
  for (const s of [-1, 1]) {
    make(MeshBuilder.CreateSphere(`hero-ear-${s}`, { diameter: 0.17, segments: 10 }, scene),
      root, new Vector3(s * 0.34, 1.95, -0.01), skin);
    make(MeshBuilder.CreateSphere(`hero-eye-${s}`, { diameter: 0.075, segments: 10 }, scene),
      root, new Vector3(s * 0.135, 1.99, -0.316), eyeMat);
  }

  // Shoulder armor, arms and gloves
  const armPivots: TransformNode[] = [];
  for (const s of [-1, 1]) {
    const pivot = new TransformNode(`hero-arm-pivot-${s}`, scene);
    pivot.parent = root;
    pivot.position.set(s * 0.43, 1.52, 0);
    armPivots.push(pivot);
    make(MeshBuilder.CreateCapsule(`hero-upper-arm-${s}`, { height: 0.55, radius: 0.14, tessellation: 10 }, scene),
      pivot, new Vector3(0, -0.25, 0), tunic);
    make(MeshBuilder.CreateSphere(`hero-glove-${s}`, { diameter: 0.25, segments: 10 }, scene),
      pivot, new Vector3(0, -0.55, -0.015), leather);
    make(MeshBuilder.CreateSphere(`hero-pauldron-${s}`, { diameter: 0.38, segments: 12 }, scene),
      root, new Vector3(s * 0.46, 1.61, 0), trim, new Vector3(1, 0.72, 1));
  }

  // Cape, split legs and boots
  make(MeshBuilder.CreateBox('hero-cape', { width: 0.72, height: 0.95, depth: 0.10 }, scene),
    root, new Vector3(0, 1.22, 0.31), capeMat);
  const legPivots: TransformNode[] = [];
  for (const s of [-1, 1]) {
    const pivot = new TransformNode(`hero-leg-pivot-${s}`, scene);
    pivot.parent = root;
    pivot.position.set(s * 0.19, 0.62, 0);
    legPivots.push(pivot);
    make(MeshBuilder.CreateCapsule(`hero-leg-${s}`, { height: 0.58, radius: 0.15, tessellation: 10 }, scene),
      pivot, new Vector3(0, -0.25, 0), trousers);
    make(MeshBuilder.CreateBox(`hero-boot-${s}`, { width: 0.29, height: 0.22, depth: 0.43 }, scene),
      pivot, new Vector3(0, -0.52, -0.075), bootMat);
    make(MeshBuilder.CreateBox(`hero-boot-cuff-${s}`, { width: 0.30, height: 0.10, depth: 0.30 }, scene),
      pivot, new Vector3(0, -0.35, 0), trim);
  }

  // Decorative sword on the character's back
  const sword = new TransformNode('hero-back-sword', scene);
  sword.parent = root;
  sword.position.set(0.34, 1.35, 0.34);
  sword.rotation.z = -0.35;
  make(MeshBuilder.CreateBox('hero-sword-grip', { width: 0.10, height: 0.42, depth: 0.10 }, scene),
    sword, new Vector3(0, 0, 0), leather);
  make(MeshBuilder.CreateBox('hero-sword-guard', { width: 0.34, height: 0.08, depth: 0.12 }, scene),
    sword, new Vector3(0, 0.23, 0), trim);
  make(MeshBuilder.CreateBox('hero-sword-blade', { width: 0.16, height: 0.82, depth: 0.07 }, scene),
    sword, new Vector3(0, 0.67, 0), steel);

  root.position = new Vector3(0, 0, 3);
  root.animateWalk = (time: number, moving: boolean) => {
    const swing = moving ? Math.sin(time * 9) * 0.48 : 0;
    legPivots[0].rotation.x = swing;
    legPivots[1].rotation.x = -swing;
    armPivots[0].rotation.x = -swing * 0.65;
    armPivots[1].rotation.x = swing * 0.65;
    root.position.y = moving ? Math.abs(Math.sin(time * 9)) * 0.035 : 0;
  };
  return root;
}
