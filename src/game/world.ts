import {
  Color3,
  Color4,
  HemisphericLight,
  DirectionalLight,
  Mesh,
  MeshBuilder,
  Scene,
  ShadowGenerator,
  StandardMaterial,
  Vector3,
} from '@babylonjs/core';

function material(scene: Scene, name: string, color: Color3, rough = 0.85): StandardMaterial {
  const m = new StandardMaterial(name, scene);
  m.diffuseColor = color;
  m.specularColor = new Color3(0.12, 0.12, 0.12);
  m.roughness = rough;
  return m;
}

export function createWorld(scene: Scene): void {
  scene.clearColor = new Color4(0.58, 0.73, 0.86, 1);
  scene.ambientColor = new Color3(0.38, 0.38, 0.38);
  scene.fogMode = Scene.FOGMODE_EXP2;
  scene.fogDensity = 0.0045;
  scene.fogColor = new Color3(0.58, 0.70, 0.75);

  const sky = MeshBuilder.CreateSphere('sky-dome', { diameter: 260, segments: 24 }, scene);
  const skyMat = new StandardMaterial('sky-material', scene);
  skyMat.backFaceCulling = false;
  skyMat.disableLighting = true;
  skyMat.emissiveColor = new Color3(0.58, 0.72, 0.86);
  sky.material = skyMat;
  sky.isPickable = false;

  const grass = material(scene, 'lush-grass', new Color3(0.28, 0.48, 0.30));
  const pathMat = material(scene, 'warm-cobblestone', new Color3(0.58, 0.48, 0.36));
  const stone = material(scene, 'stone', new Color3(0.43, 0.47, 0.48));
  const wood = material(scene, 'dark-oak', new Color3(0.25, 0.12, 0.075));
  const plaster = material(scene, 'warm-plaster', new Color3(0.82, 0.68, 0.48));
  const roof = material(scene, 'terracotta-roof', new Color3(0.48, 0.16, 0.12));
  const leaf1 = material(scene, 'tree-leaf-light', new Color3(0.19, 0.43, 0.25));
  const leaf2 = material(scene, 'tree-leaf-dark', new Color3(0.11, 0.31, 0.19));
  const gold = material(scene, 'village-gold', new Color3(0.91, 0.66, 0.25));
  const windowMat = material(scene, 'window-glass', new Color3(0.26, 0.48, 0.58), 0.35);

  const ground = MeshBuilder.CreateGround('village-ground', { width: 110, height: 110, subdivisions: 16 }, scene);
  ground.material = grass;

  // Winding-looking broad village road with smaller cobble accents
  const path = MeshBuilder.CreateGround('stone-path', { width: 10, height: 76 }, scene);
  path.position.y = 0.035;
  path.material = pathMat;

  const hemi = new HemisphericLight('soft-sky-light', new Vector3(0.1, 1, 0.2), scene);
  hemi.intensity = 0.88;
  hemi.groundColor = new Color3(0.34, 0.29, 0.24);
  const sun = new DirectionalLight('warm-sun', new Vector3(-0.45, -1, 0.35), scene);
  sun.position = new Vector3(-25, 38, -20);
  sun.intensity = 1.05;

  const shadows = new ShadowGenerator(1024, sun);
  shadows.useBlurExponentialShadowMap = true;
  shadows.blurKernel = 16;

  const add = (mesh: Mesh, mat: StandardMaterial, x: number, y: number, z: number) => {
    mesh.material = mat;
    mesh.position.set(x, y, z);
    mesh.receiveShadows = true;
    shadows.addShadowCaster(mesh);
    return mesh;
  };

  const house = (x: number, z: number, scale = 1, variant = 0) => {
    const w = 5.2 * scale, d = 4.6 * scale, h = 3.2 * scale;
    add(MeshBuilder.CreateBox(`cottage-${x}-${z}`, { width: w, height: h, depth: d }, scene),
      variant ? material(scene, `plaster-${variant}`, new Color3(0.78, 0.59, 0.40)) : plaster,
      x, h / 2, z);

    const roofMesh = MeshBuilder.CreateCylinder(`cottage-roof-${x}-${z}`, {
      diameterTop: 0, diameterBottom: 7.1 * scale, height: 2.5 * scale, tessellation: 4
    }, scene);
    roofMesh.rotation.y = Math.PI / 4;
    add(roofMesh, roof, x, h + 1.15 * scale, z);

    add(MeshBuilder.CreateBox(`cottage-door-${x}-${z}`, { width: 0.92 * scale, height: 1.85 * scale, depth: 0.16 }, scene),
      wood, x, 0.92 * scale, z - d / 2 - 0.055);
    add(MeshBuilder.CreateBox(`cottage-door-frame-${x}-${z}`, { width: 1.12 * scale, height: 2.02 * scale, depth: 0.12 }, scene),
      gold, x, 1.01 * scale, z - d / 2 - 0.12);

    for (const s of [-1, 1]) {
      add(MeshBuilder.CreateBox(`cottage-window-${x}-${z}-${s}`, { width: 0.72 * scale, height: 0.82 * scale, depth: 0.12 }, scene),
        windowMat, x + s * 1.45 * scale, 1.85 * scale, z - d / 2 - 0.07);
      add(MeshBuilder.CreateBox(`cottage-window-sill-${x}-${z}-${s}`, { width: 0.95 * scale, height: 0.12 * scale, depth: 0.22 }, scene),
        wood, x + s * 1.45 * scale, 1.38 * scale, z - d / 2 - 0.11);
    }
    // Exposed timber beams add a more handcrafted village look.
    for (const s of [-1, 1]) {
      add(MeshBuilder.CreateBox(`cottage-beam-${x}-${z}-${s}`, { width: 0.14 * scale, height: h, depth: 0.14 * scale }, scene),
        wood, x + s * (w / 2 - 0.12), h / 2, z - d / 2 - 0.09);
    }
  };

  house(-11, 10, 1.05);
  house(12, 13, 1.12, 1);
  house(-15, -10, 0.92, 1);
  house(15, -9, 1.18);
  house(-25, 2, 0.82, 1);
  house(25, 1, 0.88);

  // Trees with layered crowns and visible roots
  for (let i = 0; i < 30; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const z = -34 + (i * 8.1) % 68;
    const x = side * (15 + (i % 4) * 4.2);
    const trunk = add(MeshBuilder.CreateCylinder(`tree-trunk-${i}`, {
      height: 2.7, diameterTop: 0.45, diameterBottom: 0.75, tessellation: 8
    }, scene), wood, x, 1.35, z);
    trunk.rotation.z = ((i % 3) - 1) * 0.06;
    for (let j = 0; j < 3; j++) {
      const crown = add(MeshBuilder.CreateSphere(`tree-crown-${i}-${j}`, {
        diameter: 3.2 - j * 0.18, segments: 10
      }, scene), j === 1 ? leaf2 : leaf1,
      x + (j - 1) * 0.52, 3.1 + (j % 2) * 0.52, z + (j - 1) * 0.28);
      crown.scaling.y = 1.08;
    }
  }

  // Lantern posts, flower patches and stepping stones
  for (let i = 0; i < 8; i++) {
    const z = -25 + i * 7;
    for (const side of [-1, 1]) {
      const x = side * 6.3;
      add(MeshBuilder.CreateCylinder(`lantern-post-${i}-${side}`, { height: 2.25, diameter: 0.13 }, scene),
        wood, x, 1.12, z);
      add(MeshBuilder.CreateBox(`lantern-frame-${i}-${side}`, { width: 0.48, height: 0.55, depth: 0.48 }, scene),
        gold, x, 2.42, z);
      const glow = new StandardMaterial(`lantern-glow-${i}-${side}`, scene);
      glow.emissiveColor = new Color3(1, 0.63, 0.20);
      add(MeshBuilder.CreateSphere(`lantern-light-${i}-${side}`, { diameter: 0.26, segments: 8 }, scene),
        glow, x, 2.42, z);
    }
  }

  for (let i = 0; i < 48; i++) {
    const x = (Math.random() - 0.5) * 38;
    const z = (Math.random() - 0.5) * 65;
    if (Math.abs(x) < 5.8) continue;
    const rock = MeshBuilder.CreatePolyhedron(`village-stone-${i}`, { type: 1, size: 0.18 + Math.random() * 0.25 }, scene);
    add(rock, stone, x, 0.12, z);
    rock.scaling.y = 0.45;
  }

  for (let i = 0; i < 36; i++) {
    const x = (Math.random() - 0.5) * 34;
    const z = (Math.random() - 0.5) * 60;
    if (Math.abs(x) < 5.5) continue;
    const flower = add(MeshBuilder.CreateSphere(`flower-${i}`, { diameter: 0.13, segments: 6 }, scene),
      i % 3 === 0 ? gold : leaf1, x, 0.09, z);
    flower.scaling.y = 0.65;
  }
}
