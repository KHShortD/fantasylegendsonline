import { Engine, Scene, ArcRotateCamera, Vector3, HemisphericLight, DirectionalLight, MeshBuilder, StandardMaterial, Color3, TransformNode, ShadowGenerator } from "@babylonjs/core";
import { Client } from "colyseus.js";
import type { Room } from "colyseus.js";
import "./style.css";

type PlayerData = { id:string; name:string; gender:string; x:number; z:number; rotation:number };
const canvas = document.getElementById("renderCanvas") as HTMLCanvasElement;
const engine = new Engine(canvas, true, { preserveDrawingBuffer:false, stencil:true, antialias:true });
const scene = new Scene(engine);
scene.clearColor = new Color3(0.055,0.09,0.13).toColor4(1);
const camera = new ArcRotateCamera("camera",-Math.PI/2,1.12,13,new Vector3(0,1,0),scene);
camera.lowerRadiusLimit=8; camera.upperRadiusLimit=18; camera.lowerBetaLimit=.75; camera.upperBetaLimit=1.4; camera.attachControl(canvas,true);
const hemi = new HemisphericLight("ambient",new Vector3(0,1,0),scene); hemi.intensity=.78;
const sun = new DirectionalLight("sun",new Vector3(-.5,-1,.4),scene); sun.position=new Vector3(20,35,-20); sun.intensity=1.1;
const shadows = new ShadowGenerator(1024,sun); shadows.useBlurExponentialShadowMap=true; shadows.blurKernel=16;
function mat(name:string,color:Color3,rough=.8){const m=new StandardMaterial(name,scene);m.diffuseColor=color;m.specularColor=new Color3(.18,.18,.18);m.roughness=rough;return m}
const grass=mat("grass",new Color3(.16,.29,.22)), stone=mat("stone",new Color3(.34,.37,.4)), wood=mat("wood",new Color3(.24,.13,.08)), leaf=mat("leaf",new Color3(.12,.3,.19)), gold=mat("gold",new Color3(.8,.56,.19)), skin=mat("skin",new Color3(.75,.53,.39)), blue=mat("blue",new Color3(.12,.25,.5)), violet=mat("violet",new Color3(.35,.2,.53));
const ground=MeshBuilder.CreateGround("ground",{width:100,height:100,subdivisions:2},scene);ground.material=grass;ground.receiveShadows=true;
const plaza=MeshBuilder.CreateCylinder("plaza",{diameter:17,height:.22,tessellation:12},scene);plaza.position.y=.05;plaza.material=stone;plaza.receiveShadows=true;
function tree(x:number,z:number){const trunk=MeshBuilder.CreateCylinder("trunk",{height:2.2,diameter:.38},scene);trunk.position.set(x,1.1,z);trunk.material=wood;const crown=MeshBuilder.CreateSphere("crown",{diameter:2.7,segments:7},scene);crown.position.set(x,2.7,z);crown.material=leaf;shadows.addShadowCaster(crown)}
for(let i=0;i<26;i++){const a=i*Math.PI*2/26;tree(Math.cos(a)*22,Math.sin(a)*22)}
for(let i=0;i<8;i++){const x=(i%4-1.5)*8,z=-18-Math.floor(i/4)*7;const house=MeshBuilder.CreateBox("house",{width:4,height:3,depth:4},scene);house.position.set(x,1.5,z);house.material=wood;const roof=MeshBuilder.CreateCylinder("roof",{diameter:5.2,height:2,tessellation:4},scene);roof.rotation.y=Math.PI/4;roof.position.set(x,3.8,z);roof.material=violet}
function makeAvatar(gender:string){const root=new TransformNode("avatar",scene);const body=MeshBuilder.CreateCapsule("body",{height:1.55,radius:.36},scene);body.parent=root;body.position.y=1.05;body.material=gender==="female"?violet:blue;const head=MeshBuilder.CreateSphere("head",{diameter:.58,segments:12},scene);head.parent=root;head.position.y=2.02;head.material=skin;const hair=MeshBuilder.CreateSphere("hair",{diameter:.64,segments:10},scene);hair.parent=root;hair.position.set(0,2.22,-.04);hair.scaling.y=.55;hair.material=gender==="female"?violet:wood;const cape=MeshBuilder.CreateBox("cape",{width:.78,height:1.1,depth:.12},scene);cape.parent=root;cape.position.set(0,1.12,-.37);cape.material=gender==="female"?blue:violet;const belt=MeshBuilder.CreateBox("belt",{width:.74,height:.12,depth:.4},scene);belt.parent=root;belt.position.y=.78;belt.material=gold;return root}
const avatars=new Map<string,TransformNode>();
function addAvatar(p:PlayerData){const avatar=makeAvatar(p.gender);avatar.position.set(p.x,0,p.z);avatar.rotation.y=p.rotation;avatars.set(p.id,avatar);shadows.addShadowCaster(avatar.getChildMeshes()[0]);return avatar}
function removeAvatar(id:string){avatars.get(id)?.dispose();avatars.delete(id)}
let room:Room|null=null, myId="", gender="male", lastMove=0;
const keys=new Set<string>(), touchDirs=new Set<string>();
window.addEventListener("keydown",e=>{if(["w","a","s","d","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.key)){keys.add(e.key.toLowerCase());e.preventDefault()}});
window.addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()));
document.querySelectorAll<HTMLButtonElement>("[data-dir]").forEach(b=>{const d=b.dataset.dir!;b.addEventListener("pointerdown",e=>{e.preventDefault();touchDirs.add(d)});for(const ev of ["pointerup","pointercancel","pointerleave"])b.addEventListener(ev,()=>touchDirs.delete(d))});
function direction(){let x=0,z=0;if(keys.has("a")||keys.has("arrowleft")||touchDirs.has("left"))x--;if(keys.has("d")||keys.has("arrowright")||touchDirs.has("right"))x++;if(keys.has("w")||keys.has("arrowup")||touchDirs.has("up"))z--;if(keys.has("s")||keys.has("arrowdown")||touchDirs.has("down"))z++;const len=Math.hypot(x,z)||1;return{x:x/len,z:z/len}}
const status=document.getElementById("statusText")!, dot=document.querySelector(".status")!, pop=document.getElementById("population")!, log=document.getElementById("chatLog")!;
function toast(msg:string){const el=document.getElementById("toast")!;el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200)}
function chatLine(text:string,system=false){const p=document.createElement("p");if(system)p.className="system";p.textContent=text;log.append(p);log.scrollTop=log.scrollHeight;while(log.children.length>40)log.firstElementChild?.remove()}
function setOnline(ok:boolean){status.textContent=ok?"Terhubung":"Terputus";dot.classList.toggle("online",ok)}
const baseUrl=import.meta.env.VITE_SERVER_URL||"ws://localhost:2567";
async function join(){const name=(document.getElementById("nameInput") as HTMLInputElement).value.trim().slice(0,18)||"Petualang";const button=document.getElementById("playButton") as HTMLButtonElement;button.disabled=true;button.textContent="MENGHUBUNGKAN...";
 try{const client=new Client(baseUrl);room=await client.joinOrCreate("greenhaven",{name,gender});myId=room.sessionId;document.getElementById("joinOverlay")!.classList.add("hidden");setOnline(true);chatLine("Kamu memasuki Greenhaven.",true);
 const syncPlayers=(players:PlayerData[])=>{
   const seen=new Set<string>();
   for(const p of players){seen.add(p.id);let avatar=avatars.get(p.id);if(!avatar)avatar=addAvatar(p);else{avatar.position.x=p.x;avatar.position.z=p.z;avatar.rotation.y=p.rotation;}}
   for(const id of [...avatars.keys()])if(!seen.has(id))removeAvatar(id);
   pop.textContent=`${players.length} pemain`;
 };
 room.onMessage("world",(players:PlayerData[])=>syncPlayers(players));
 room.onMessage("snapshot",(p:PlayerData)=>{const a=avatars.get(p.id);if(a){a.position.x=p.x;a.position.z=p.z;a.rotation.y=p.rotation;}});
 room.onMessage("remove",(id:string)=>{removeAvatar(id);pop.textContent=`${avatars.size} pemain`});
 room.onMessage("chat",(m:{name:string,text:string})=>chatLine(`${m.name}: ${m.text}`));
 room.onMessage("system",(m:string)=>chatLine(m,true));
 room.onLeave(()=>{setOnline(false);toast("Koneksi terputus. Muat ulang untuk mencoba lagi.")});
 }catch(err){console.error(err);button.disabled=false;button.textContent="COBA LAGI";toast("Server belum aktif atau alamat server salah.")}}
document.getElementById("playButton")!.addEventListener("click",()=>void join());
document.querySelectorAll<HTMLButtonElement>(".gender").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".gender").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");gender=b.dataset.gender||"male"}));
document.getElementById("chatForm")!.addEventListener("submit",e=>{e.preventDefault();const input=document.getElementById("chatInput") as HTMLInputElement;const text=input.value.trim();if(text&&room){room.send("chat",{text});input.value=""}});
engine.runRenderLoop(()=>{const dt=Math.min(engine.getDeltaTime()/1000,.05);if(room){const d=direction();if(d.x||d.z){const now=performance.now();if(now-lastMove>50){room.send("move",d);lastMove=now}}const me=avatars.get(myId);if(me){camera.target.x+=(me.position.x-camera.target.x)*Math.min(dt*4,1);camera.target.z+=(me.position.z-camera.target.z)*Math.min(dt*4,1)}}scene.render()});
window.addEventListener("resize",()=>engine.resize());
