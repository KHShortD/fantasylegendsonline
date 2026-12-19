import {
  Color3,
  Color4,
  HemisphericLight,
  MeshBuilder,
  PointLight,
  Scene,
  StandardMaterial,
  Vector3,
} from '@babylonjs/core';

function material(scene: Scene, name: string, color: Color3): StandardMaterial {
  const mat = new StandardMaterial(name, scene);
  mat.diffuseColor = color;
  mat.specularColor = new Color3(0.12, 0.12, 0.12);
  return mat;
}

export function createWorld(scene: Scene): void {
  scene.clearColor = new Color4(0.69, 0.79, 0.91, 1);
  scene.ambientColor = new Color3(0.35, 0.35, 0.35);
  scene.fogMode = Scene.FOGMODE_EXP2;
  scene.fogDensity = 0.008;
  scene.fogColor = new Color3(0.69, 0.77, 0.82);

  const sky = MeshBuilder.CreateSphere('sky-dome', { diameter: 260, segments: 16 }, scene);
  const skyMat = new StandardMaterial('sky-material', scene);
  skyMat.backFaceCulling = false;
  skyMat.disableLighting = true;
  skyMat.emissiveColor = new Color3(0.62, 0.72, 0.86);
  sky.material = skyMat;
  sky.isPickable = false;

  const ground = MeshBuilder.CreateGround('village-ground', { width: 100, height: 100, subdivisions: 12 }, scene);
  ground.material = material(scene, 'grass-material', new Color3(0.34, 0.43, 0.26));

  const path = MeshBuilder.CreateGround('stone-path', { width: 9, height: 70 }, scene);
  path.position.y = 0.025;
  path.material = material(scene, 'path-material', new Color3(0.48, 0.45, 0.40));

  const sun = new HemisphericLight('ambient-sun', new Vector3(0.2, 1, 0.15), scene);
  sun.intensity = 0.92;
  sun.groundColor = new Color3(0.35, 0.31, 0.28);
  const warm = new PointLight('warm-light', new Vector3(-12, 18, -8), scene);
  warm.diffuse = new Color3(1, 0.82, 0.61);
  warm.intensity = 0.55;

  const stone = material(scene, 'stone', new Color3(0.48, 0.48, 0.47));
  const timber = material(scene, 'timber', new Color3(0.28, 0.13, 0.08));
  const plaster = material(scene, 'plaster', new Color3(0.78, 0.66, 0.49));
  const roof = material(scene, 'roof', new Color3(0.36, 0.12, 0.09));
  const leaf = material(scene, 'leaf', new Color3(0.14, 0.31, 0.18));

  const makeHouse = (x: number, z: number, scale = 1): void => {
    const base = MeshBuilder.CreateBox(`house-base-${x}-${z}`, { width: 5 * scale, height: 3.1 * scale, depth: 4.5 * scale }, scene);
    base.position.set(x, 1.55 * scale, z);
    base.material = plaster;
    const roofMesh = MeshBuilder.CreateCylinder(`house-roof-${x}-${z}`, { diameterTop: 0, diameterBottom: 6.1 * scale, height: 2.3 * scale, tessellation: 4 }, scene);
    roofMesh.rotation.y = Math.PI / 4;
    roofMesh.position.set(x, 4.1 * scale, z);
    roofMesh.material = roof;
    const door = MeshBuilder.CreateBox(`door-${x}-${z}`, { width: 0.9 * scale, height: 1.8 * scale, depth: 0.12 }, scene);
    door.position.set(x, 0.9 * scale, z - 2.28 * scale);
    door.material = timber;
  };

  makeHouse(-10, 8, 1.15);
  makeHouse(11, 12, 1.05);
  makeHouse(-13, -9, 0.9);
  makeHouse(13, -8, 1.2);
  makeHouse(-21, 1, 0.85);
  makeHouse(22, 0, 0.9);

  for (let i = 0; i < 26; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const z = -27 + (i * 7.2) % 58;
    const x = side * (13 + (i % 4) * 4.5);
    const trunk = MeshBuilder.CreateCylinder(`tree-trunk-${i}`, { height: 2.2, diameter: 0.65 }, scene);
    trunk.position.set(x, 1.1, z);
    trunk.material = timber;
    const crown = MeshBuilder.CreateSphere(`tree-crown-${i}`, { diameter: 3.6, segments: 6 }, scene);
    crown.position.set(x, 3.4, z);
    crown.scaling.y = 1.2;
    crown.material = leaf;
  }

  for (let i = 0; i < 90; i++) {
    const x = (Math.random() - 0.5) * 32;
    const z = (Math.random() - 0.5) * 58;
    if (Math.abs(x) < 5.2) continue;
    const rock = MeshBuilder.CreatePolyhedron(`path-rock-${i}`, { type: 1, size: 0.18 + Math.random() * 0.28 }, scene);
    rock.position.set(x, 0.12, z);
    rock.scaling.y = 0.45;
    rock.material = stone;
  }
}
