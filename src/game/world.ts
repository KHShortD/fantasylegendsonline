import {
  Color3, Color4, DirectionalLight, HemisphericLight, Mesh, MeshBuilder,
  Scene, ShadowGenerator, StandardMaterial, Vector3,
} from '@babylonjs/core';

const c=(r:number,g:number,b:number)=>new Color3(r,g,b);
function material(
  scene: Scene,
  name: string,
  color: Color3,
  metallic = 0,
  roughness = 0.8
): StandardMaterial {
  const m = new StandardMaterial(name, scene);
  m.diffuseColor = color;
  m.ambientColor = color.scale(0.38);
  m.specularColor = new Color3(0.22, 0.22, 0.22);
  m.specularPower = 32;
  return m;
}
function box(scene:Scene,name:string,w:number,h:number,d:number,x:number,y:number,z:number,m:StandardMaterial):Mesh{
  const o=MeshBuilder.CreateBox(name,{width:w,height:h,depth:d},scene);o.position.set(x,y,z);o.material=m;return o;
}
function tree(scene:Scene,x:number,z:number,s:number,wood:StandardMaterial,leafA:StandardMaterial,leafB:StandardMaterial,leafC:StandardMaterial):void{
  const trunk=MeshBuilder.CreateCylinder('tree-trunk',{height:2.5*s,diameterTop:.34*s,diameterBottom:.58*s,tessellation:10},scene);
  trunk.position.set(x,1.25*s,z);trunk.material=wood;
  for(let i=0;i<4;i++){
    const branch=MeshBuilder.CreateCylinder('tree-branch',{height:1.05*s,diameterTop:.12*s,diameterBottom:.22*s,tessellation:7},scene);
    branch.position.set(x+(i%2?1:-1)*.42*s,2.0*s,z+(i<2?-.15:.22)*s);branch.rotation.z=(i%2?-.75:.75);branch.material=wood;
  }
  const crown=MeshBuilder.CreateSphere('tree-crown',{diameter:2.65*s,segments:14},scene);
  crown.position.set(x,3.15*s,z);crown.scaling.y=1.05;crown.material=leafA;
  for(let i=0;i<5;i++){
    const l=MeshBuilder.CreateSphere('leaf-cluster',{diameter:(1.2+((i*7)%4)*.12)*s,segments:12},scene);
    const a=i*Math.PI*2/5;l.position.set(x+Math.cos(a)*.85*s,3.0*s+(i%2)*.55*s,z+Math.sin(a)*.72*s);
    l.material=i%3===0?leafB:i%3===1?leafC:leafA;
  }
}
function house(scene:Scene,x:number,z:number,s:number,wall:StandardMaterial,roof:StandardMaterial,wood:StandardMaterial,stone:StandardMaterial,glass:StandardMaterial):void{
  const w=5.4*s,d=4.6*s,h=3.15*s;
  box(scene,'cottage-plaster-walls',w,h,d,x,h/2,z,wall);
  // Stone foundation and timber frame.
  box(scene,'cottage-foundation',w+.18*s,.38*s,d+.18*s,x,.19*s,z,stone);
  for(const xx of [-w/2+.18*s,w/2-.18*s]) box(scene,'corner-timber',.18*s,h,.18*s,x+xx,h/2,z-d/2-.03*s,wood);
  box(scene,'front-beam',w,.18*s,.18*s,x,h-.18*s,z-d/2-.04*s,wood);
  // Two pitched roof planes with ridge beam.
  const roofL=box(scene,'roof-plane-left',w*.72,.22*s,d+1.0*s,x-w*.20*s,h+.78*s,z,roof);roofL.rotation.z=-.52;
  const roofR=box(scene,'roof-plane-right',w*.72,.22*s,d+1.0*s,x+w*.20*s,h+.78*s,z,roof);roofR.rotation.z=.52;
  box(scene,'roof-ridge',.22*s,.22*s,d+1.15*s,x,h+1.23*s,z,wood);
  for(const side of [-1,1]) box(scene,'eave-trim',.14*s,.20*s,d+1.0*s,x+side*w*.48*s,h+.35*s,z,wood);
  // Door, transom and windows on the front (toward -Z).
  box(scene,'front-door',1.05*s,2.0*s,.16*s,x,.99*s,z-d/2-.11*s,wood);
  box(scene,'door-inset',.70*s,1.58*s,.035*s,x,.99*s,z-d/2-.205*s,roof);
  const knob=MeshBuilder.CreateSphere('door-knob',{diameter:.10*s,segments:8},scene);knob.position.set(x+.32*s,1.0*s,z-d/2-.25*s);knob.material=material(scene,'brass-knob',c(.95,.67,.2),.7,.25);
  for(const dx of [-1.65,1.65]){
    box(scene,'window-frame',.95*s,1.12*s,.15*s,x+dx*s,1.95*s,z-d/2-.10*s,wood);
    box(scene,'window-glass',.69*s,.84*s,.04*s,x+dx*s,1.95*s,z-d/2-.19*s,glass);
    box(scene,'window-mullion-v',.07*s,.9*s,.06*s,x+dx*s,1.95*s,z-d/2-.23*s,wood);
    box(scene,'window-mullion-h',.82*s,.07*s,.06*s,x+dx*s,1.95*s,z-d/2-.23*s,wood);
  }
  // Chimney.
  box(scene,'chimney',.58*s,1.65*s,.62*s,x+1.55*s,h+1.55*s,z+.7*s,stone);
  // Porch awning and posts.
  box(scene,'porch-awning',2.1*s,.16*s,1.05*s,x,.0+h+.05*s,z-d/2-.48*s,roof);
  for(const dx of [-.9,.9]) box(scene,'porch-post',.13*s,1.55*s,.13*s,x+dx*s,.78*s,z-d/2-.85*s,wood);
}
export function createWorld(scene:Scene):void{
  scene.clearColor=new Color4(.56,.70,.82,1);scene.ambientColor=c(.28,.30,.32);
  scene.fogMode=Scene.FOGMODE_EXP2;scene.fogDensity=.0038;scene.fogColor=c(.56,.68,.73);
  const hemi=new HemisphericLight('sky-fill',new Vector3(0,1,0),scene);hemi.intensity=.82;hemi.diffuse=c(.80,.88,1);hemi.groundColor=c(.30,.27,.24);
  const sun=new DirectionalLight('late-afternoon-sun',new Vector3(-.48,-1,.32),scene);sun.position=new Vector3(-25,38,-18);sun.intensity=2.15;sun.diffuse=c(1,.79,.58);
  const shadow=new ShadowGenerator(1024,sun);shadow.useBlurExponentialShadowMap=true;shadow.blurKernel=24;shadow.setDarkness(.28);

  const grass=material(scene,'meadow-grass',c(.20,.39,.25));
  const grassLight=material(scene,'sunlit-grass',c(.28,.48,.28));
  const pathMat=material(scene,'cobblestone-warm',c(.48,.43,.35));
  const stone=material(scene,'foundation-stone',c(.38,.38,.35));
  const wood=material(scene,'aged-oak',c(.20,.085,.045));
  const wall1=material(scene,'warm-lime-plaster',c(.77,.61,.42));
  const wall2=material(scene,'cream-plaster',c(.83,.73,.56));
  const roof=material(scene,'terracotta-roof',c(.35,.075,.045));
  const leafA=material(scene,'deep-leaf',c(.075,.24,.12));
  const leafB=material(scene,'sunlit-leaf',c(.16,.36,.16));
  const leafC=material(scene,'forest-leaf',c(.055,.18,.105));
  const glass=material(scene,'blue-window-glass',c(.15,.37,.48),.25,.22);
  const ground=MeshBuilder.CreateGround('meadow-terrain',{width:120,height:120,subdivisions:32},scene);ground.material=grass;
  // Gentle raised meadow patches create more visual depth.
  for(let i=0;i<34;i++){
    const patch=MeshBuilder.CreateDisc('meadow-mound',{radius:1.6+Math.random()*2.8,tessellation:12},scene);
    patch.rotation.x=Math.PI/2;patch.position.set((Math.random()-.5)*80,.015,(Math.random()-.5)*80);patch.scaling.y=.55;patch.material=i%3?grass:grassLight;
  }
  const road=MeshBuilder.CreateGround('village-cobblestone-road',{width:10,height:76,subdivisions:2},scene);
  road.position.y=.045;road.material=pathMat;
  // Individually placed irregular cobbles along the main road.
  const cobble=material(scene,'cobble-edge',c(.56,.51,.43));
  for(let i=0;i<150;i++){
    const x=(Math.random()-.5)*9.2,z=-35+Math.random()*70;
    const stoneTile=MeshBuilder.CreateBox('road-cobble',{width:.48+Math.random()*.45,height:.07,depth:.40+Math.random()*.36},scene);
    stoneTile.position.set(x,.09,z);stoneTile.rotation.y=Math.random()*Math.PI;stoneTile.material=i%4?pathMat:cobble;
  }
  house(scene,-12,9,1.08,wall1,roof,wood,stone,glass);
  house(scene,12,13,1.12,wall2,roof,wood,stone,glass);
  house(scene,-15,-11,.88,wall2,roof,wood,stone,glass);
  house(scene,15,-10,.96,wall1,roof,wood,stone,glass);
  house(scene,-25,2,.78,wall1,roof,wood,stone,glass);
  // Forest border with variation in scale and spacing.
  for(let i=0;i<46;i++){
    const side=i%2===0?-1:1;const x=side*(17+Math.random()*22);const z=-34+Math.random()*68;
    tree(scene,x,z,.78+Math.random()*.65,wood,leafA,leafB,leafC);
  }
  // Lantern posts with warm glowing glass.
  const lanternMat=material(scene,'lantern-glow',c(1,.62,.20),0,.25);lanternMat.emissiveColor=c(.95,.40,.08);
  for(const z of [-24,-12,0,12,24]){
    for(const side of [-1,1]){
      const x=side*7.2;
      const post=MeshBuilder.CreateCylinder('lantern-post',{height:3.1,diameter:.13,tessellation:8},scene);post.position.set(x,1.55,z);post.material=wood;
      box(scene,'lantern-bracket',.68,.10,.10,x+side*.28,2.95,z,wood);
      const lamp=MeshBuilder.CreateBox('lantern-body',{width:.42,height:.48,depth:.42},scene);lamp.position.set(x+side*.55,2.70,z);lamp.material=lanternMat;
      const cap=MeshBuilder.CreateCylinder('lantern-cap',{height:.20,diameter:.58,tessellation:4},scene);cap.position.set(x+side*.55,3.04,z);cap.material=wood;
    }
  }
  // Flowers and small rocks around the path, kept low-poly for mobile.
  const flowerMats=[material(scene,'flower-gold',c(.95,.68,.18)),material(scene,'flower-lilac',c(.62,.42,.78)),material(scene,'flower-cream',c(.92,.85,.62))];
  const rockMat=material(scene,'mossy-rock',c(.34,.37,.34));
  for(let i=0;i<160;i++){
    const x=(Math.random()<.5?-1:1)*(6+Math.random()*22),z=-34+Math.random()*68;
    if(Math.abs(x)<6.5)continue;
    const f=MeshBuilder.CreateSphere('meadow-flower',{diameter:.16+Math.random()*.10,segments:6},scene);
    f.position.set(x,.12,z);f.material=flowerMats[i%3];
    if(i%4===0){const r=MeshBuilder.CreatePolyhedron('meadow-rock',{type:1,size:.22+Math.random()*.32},scene);r.position.set(x+.4,.14,z+.3);r.scaling.y=.5;r.material=rockMat;}
  }
  // Soft sun glow and atmospheric sky.
  const sky=MeshBuilder.CreateSphere('sky-dome',{diameter:260,segments:24},scene);const skyMat=new StandardMaterial('sky-gradient',scene);
  skyMat.backFaceCulling=false;skyMat.disableLighting=true;skyMat.emissiveColor=c(.50,.66,.80);sky.material=skyMat;sky.isPickable=false;
  scene.meshes.forEach(m=>{if(m.name!=='sky-dome'&&m.name!=='meadow-terrain'&&m.name!=='village-cobblestone-road')shadow.addShadowCaster(m);});
  ground.receiveShadows=true;road.receiveShadows=true;
}
