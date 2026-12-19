import {
  Color3, Mesh, MeshBuilder, Scene, StandardMaterial, TransformNode, Vector3,
} from '@babylonjs/core';

function mat(scene: Scene, name: string, color: Color3, metallic = 0, roughness = 0.7): StandardMaterial {
  const m = new StandardMaterial(name, scene);
  m.diffuseColor = color;
  m.specularColor = new Color3(0.32, 0.32, 0.32);
  m.specularPower = 48;
  m.ambientColor = color.scale(0.35);
  // StandardMaterial keeps this model compatible with mobile WebGL.
  return m;
}
function part(scene: Scene, parent: TransformNode, name: string, mesh: Mesh, pos: Vector3, material: StandardMaterial): Mesh {
  mesh.name = name; mesh.position.copyFrom(pos); mesh.material = material; mesh.parent = parent; mesh.isPickable = false;
  return mesh;
}
function sphere(scene: Scene, parent: TransformNode, name: string, diameter: number, pos: Vector3, material: StandardMaterial, scale?: Vector3): Mesh {
  const m = MeshBuilder.CreateSphere(name, { diameter, segments: 16 }, scene);
  if (scale) m.scaling.copyFrom(scale);
  return part(scene, parent, name, m, pos, material);
}
function box(scene: Scene, parent: TransformNode, name: string, size: {width:number;height:number;depth:number}, pos: Vector3, material: StandardMaterial): Mesh {
  return part(scene, parent, name, MeshBuilder.CreateBox(name, size, scene), pos, material);
}

export interface PlayerRig {
  root: TransformNode;
  leftArm: TransformNode; rightArm: TransformNode;
  leftLeg: TransformNode; rightLeg: TransformNode;
  weapon: TransformNode; cape: Mesh;
  attackTime: number;
}
export type HeroGender = 'male' | 'female';
export function createPlayer(scene: Scene, gender: HeroGender = 'male'): TransformNode {
  const root = new TransformNode('hero-root', scene);
  const rig: PlayerRig = {
    root,
    leftArm: new TransformNode('hero-left-arm-pivot', scene),
    rightArm: new TransformNode('hero-right-arm-pivot', scene),
    leftLeg: new TransformNode('hero-left-leg-pivot', scene),
    rightLeg: new TransformNode('hero-right-leg-pivot', scene),
    weapon: new TransformNode('hero-sword', scene),
    cape: null as unknown as Mesh,
    attackTime: 0,
  };
  const female = gender === 'female';
  const navy = mat(scene,'armor-midnight',female ? new Color3(.78,.84,.91) : new Color3(.075,.13,.24),.28,.38);
  const blue = mat(scene,'armor-sapphire',female ? new Color3(.20,.42,.68) : new Color3(.10,.30,.56),.32,.32);
  const gold = mat(scene,'armor-gold',new Color3(.92,.58,.12),.72,.26);
  const goldLight = mat(scene,'gold-highlight',new Color3(1,.78,.30),.65,.22);
  const leather = mat(scene,'warm-leather',new Color3(.25,.105,.055),.05,.8);
  const skin = mat(scene,'hero-skin',new Color3(.78,.48,.31),0,.8);
  const hair = mat(scene,'hero-hair',female ? new Color3(.72,.72,.82) : new Color3(.105,.045,.025),0,.8);
  const ivory = mat(scene,'ivory-cloth',new Color3(.88,.81,.65),0,.8);
  const steel = mat(scene,'sword-steel',new Color3(.55,.72,.82),.85,.2);
  const dark = mat(scene,'eye-dark',new Color3(.025,.018,.015),0,.3);
  const capeMat = mat(scene,'royal-cape',female ? new Color3(.10,.24,.46) : new Color3(.035,.10,.25),.08,.65);

  // Boots and articulated legs. Character's forward direction is local +Z.
  for (const [side,x,pivot] of [['L',-.19,rig.leftLeg],['R',.19,rig.rightLeg]] as const) {
    pivot.parent=root; pivot.position.set(x,.78,0);
    box(scene,pivot,`${side}-thigh`,{width:.29,height:.48,depth:.32},new Vector3(0,-.12,0),navy);
    box(scene,pivot,`${side}-greave`,{width:.32,height:.34,depth:.35},new Vector3(0,-.48,.015),blue);
    box(scene,pivot,`${side}-boot`,{width:.36,height:.20,depth:.48},new Vector3(0,-.70,.075),leather);
    box(scene,pivot,`${side}-boot-cap`,{width:.34,height:.09,depth:.25},new Vector3(0,-.65,.19),gold);
    box(scene,pivot,`${side}-knee-plate`,{width:.30,height:.16,depth:.09},new Vector3(0,-.30,.18),gold);
  }

  // Torso, layered tunic, chestplate and fine trim.
  sphere(scene,root,'waist-base',.72,new Vector3(0,1.02,0),navy,new Vector3(1,.65,.82));
  box(scene,root,'hero-torso',{width:.86,height:.94,depth:.48},new Vector3(0,1.55,0),blue);
  box(scene,root,'chest-front-plate',{width:.62,height:.52,depth:.12},new Vector3(0,1.67,.275),navy);
  box(scene,root,'chest-gold-inlay',{width:.42,height:.055,depth:.035},new Vector3(0,1.83,.345),goldLight);
  sphere(scene,root,'royal-emblem',.19,new Vector3(0,1.58,.35),gold);
  box(scene,root,'belt-leather',{width:.91,height:.13,depth:.54},new Vector3(0,1.12,0),leather);
  box(scene,root,'belt-buckle',{width:.20,height:.19,depth:.07},new Vector3(0,1.12,.30),goldLight);
  box(scene,root,'waist-skirt-front',{width:.76,height:.28,depth:.12},new Vector3(0,.91,.25),navy);
  for (let i=-1;i<=1;i++) box(scene,root,`tunic-hem-${i}`,{width:.035,height:.22,depth:.035},new Vector3(i*.25,.89,.32),gold);

  // Neck and expressive face.
  const neck=MeshBuilder.CreateCylinder('hero-neck',{height:.22,diameter:.28,tessellation:16},scene);
  part(scene,root,'hero-neck',neck,new Vector3(0,2.02,0),skin);
  sphere(scene,root,'hero-head',.72,new Vector3(0,2.39,.015),skin,new Vector3(.92,1.05,.88));
  sphere(scene,root,'hair-cap',.76,new Vector3(0,2.64,-.035),hair,new Vector3(1,.60,.92));
  sphere(scene,root,'hair-fringe',.50,new Vector3(0,2.65,.28),hair,new Vector3(1,.42,.48));
  for (const x of [-.16,.16]) {
    sphere(scene,root,`eye-${x}`,.075,new Vector3(x,2.40,.335),dark,new Vector3(.8,1,0.5));
    sphere(scene,root,`eye-glint-${x}`,.022,new Vector3(x-.012,2.42,.358),ivory);
  }
  for (const x of [-.39,.39]) sphere(scene,root,`ear-${x}`,.17,new Vector3(x,2.39,0),skin,new Vector3(.65,1,.65));

  // Shoulder pauldrons, arm pivots, forearm guards and gloves.
  for (const [side,x,pivot] of [['L',-.53,rig.leftArm],['R',.53,rig.rightArm]] as const) {
    pivot.parent=root; pivot.position.set(x,1.83,0);
    sphere(scene,pivot,`${side}-pauldron`,.48,new Vector3(0,0,0),gold,new Vector3(1,.78,1));
    sphere(scene,pivot,`${side}-pauldron-cap`,.25,new Vector3(0,.09,.10),goldLight);
    box(scene,pivot,`${side}-upper-arm`,{width:.27,height:.48,depth:.30},new Vector3(0,-.34,0),blue);
    box(scene,pivot,`${side}-forearm-bracer`,{width:.34,height:.32,depth:.34},new Vector3(0,-.68,.02),gold);
    sphere(scene,pivot,`${side}-glove`,.29,new Vector3(0,-.91,.04),leather,new Vector3(1,.8,1));
    box(scene,pivot,`${side}-bracer-line`,{width:.35,height:.045,depth:.36},new Vector3(0,-.58,.02),goldLight);
  }

  // Cape behind the hero, with shoulder clasps.
  rig.cape=box(scene,root,'royal-cape',{width:.92,height:1.22,depth:.10},new Vector3(0,1.35,-.34),capeMat);
  rig.cape.scaling.x=.92;
  for (const x of [-.39,.39]) sphere(scene,root,`cape-clasp-${x}`,.16,new Vector3(x,1.89,-.26),goldLight);

  // Sword: hilt, guard, grip and tapered blade, attached to right hand.
  rig.weapon.parent=rig.rightArm;
  rig.weapon.position.set(.05,-.90,.22);
  rig.weapon.rotation.x=-.22;
  box(scene,rig.weapon,'sword-grip',{width:.11,height:.38,depth:.11},new Vector3(0,-.12,0),leather);
  box(scene,rig.weapon,'sword-guard',{width:.46,height:.09,depth:.12},new Vector3(0,.10,0),gold);
  const blade=MeshBuilder.CreateBox('sword-blade',{width:.16,height:.86,depth:.055},scene);
  part(scene,rig.weapon,'sword-blade',blade,new Vector3(0,.57,0),steel);
  const tip=MeshBuilder.CreateCylinder('sword-tip',{height:.24,diameterTop:0,diameterBottom:.16,tessellation:4},scene);
  tip.rotation.x=Math.PI/2; part(scene,rig.weapon,'sword-tip',tip,new Vector3(0,1.10,0),steel);
  box(scene,rig.weapon,'sword-fuller',{width:.035,height:.66,depth:.012},new Vector3(0,.57,.034),goldLight);

  root.position.set(0,0,3);
  root.metadata={rig, gender};
  return root;
}
export function animatePlayer(root: TransformNode, moving: boolean, time: number, delta: number): void {
  const rig=root.metadata?.rig as PlayerRig|undefined;
  if (!rig) return;
  if (rig.attackTime>0) rig.attackTime=Math.max(0,rig.attackTime-delta);
  const swing=rig.attackTime>0 ? Math.sin((1-rig.attackTime/.48)*Math.PI) : 0;
  if (moving && rig.attackTime<=0) {
    const gait=Math.sin(time*9)*.62;
    rig.leftLeg.rotation.x=gait; rig.rightLeg.rotation.x=-gait;
    rig.leftArm.rotation.x=-gait*.55; rig.rightArm.rotation.x=gait*.55;
    root.position.y=Math.abs(Math.sin(time*9))*.045;
  } else if (rig.attackTime<=0) {
    rig.leftLeg.rotation.x*=.78; rig.rightLeg.rotation.x*=.78;
    rig.leftArm.rotation.x*=.78; rig.rightArm.rotation.x*=.78;
    root.position.y*=.8;
  }
  if (rig.attackTime>0) {
    rig.rightArm.rotation.x=-1.7*swing-.25;
    rig.rightArm.rotation.z=-.45*swing;
    rig.leftArm.rotation.x=-.25*swing;
  } else {
    rig.rightArm.rotation.z*=.8; rig.leftArm.rotation.z*=.8;
  }
}
export function attackPlayer(root: TransformNode): boolean {
  const rig=root.metadata?.rig as PlayerRig|undefined;
  if (!rig || rig.attackTime>0) return false;
  rig.attackTime=.48;
  return true;
}
