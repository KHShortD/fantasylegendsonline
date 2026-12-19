import {
  Color3,
  Mesh,
  MeshBuilder,
  Scene,
  StandardMaterial,
  TransformNode,
  Vector3,
} from '@babylonjs/core';

export function createPlayer(scene: Scene): TransformNode {
  const root = new TransformNode('player-root', scene);
  const red = new StandardMaterial('player-red', scene);
  red.diffuseColor = new Color3(0.78, 0.08, 0.12);
  const dark = new StandardMaterial('player-dark', scene);
  dark.diffuseColor = new Color3(0.12, 0.08, 0.13);
  const gold = new StandardMaterial('player-gold', scene);
  gold.diffuseColor = new Color3(0.95, 0.66, 0.12);
  const skin = new StandardMaterial('player-skin', scene);
  skin.diffuseColor = new Color3(0.95, 0.72, 0.52);

  const body = MeshBuilder.CreateCapsule('player-body', { height: 1.45, radius: 0.42, tessellation: 8 }, scene);
  body.position.y = 1.12;
  body.material = dark;
  body.parent = root;

  const head = MeshBuilder.CreateSphere('player-head', { diameter: 0.78, segments: 8 }, scene);
  head.position.y = 2.05;
  head.material = skin;
  head.parent = root;

  const hair = MeshBuilder.CreateSphere('player-hair', { diameter: 0.83, segments: 7 }, scene);
  hair.position.set(0, 2.31, -0.04);
  hair.scaling.y = 0.7;
  hair.material = red;
  hair.parent = root;

  const cape = MeshBuilder.CreateBox('player-cape', { width: 0.88, height: 1.1, depth: 0.12 }, scene);
  cape.position.set(0, 1.22, 0.38);
  cape.material = red;
  cape.parent = root;

  const shoulderLeft = MeshBuilder.CreateSphere('gold-shoulder-left', { diameter: 0.38, segments: 6 }, scene);
  shoulderLeft.position.set(-0.47, 1.65, 0);
  shoulderLeft.material = gold;
  shoulderLeft.parent = root;
  const shoulderRight = shoulderLeft.clone('gold-shoulder-right') as Mesh;
  shoulderRight.position.x = 0.47;
  shoulderRight.parent = root;

  const leftLeg = MeshBuilder.CreateBox('player-left-leg', { width: 0.25, height: 0.48, depth: 0.3 }, scene);
  leftLeg.position.set(-0.2, 0.35, 0);
  leftLeg.material = dark;
  leftLeg.parent = root;
  const rightLeg = leftLeg.clone('player-right-leg') as Mesh;
  rightLeg.position.x = 0.2;
  rightLeg.parent = root;

  root.position = new Vector3(0, 0, 3);
  return root;
}
