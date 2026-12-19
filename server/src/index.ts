import { Server, Room, Client } from "colyseus";
import { WebSocketTransport } from "@colyseus/ws-transport";
import { createServer } from "http";

type Player = { id:string; name:string; gender:string; x:number; z:number; rotation:number };
class GreenhavenRoom extends Room {
  maxClients = 80;
  players = new Map<string,Player>();
  onCreate() {
    this.onMessage("move",(client:Client,input:{x:number;z:number})=>{
      const p=this.players.get(client.sessionId); if(!p||!input)return;
      const x=Number(input.x),z=Number(input.z);
      if(!Number.isFinite(x)||!Number.isFinite(z))return;
      const len=Math.hypot(x,z)||1;
      const nx=Math.max(-1,Math.min(1,x/len)),nz=Math.max(-1,Math.min(1,z/len));
      const speed=0.24;
      p.x=Math.max(-45,Math.min(45,p.x+nx*speed));
      p.z=Math.max(-45,Math.min(45,p.z+nz*speed));
      p.rotation=Math.atan2(nx,-nz);
      this.broadcast("snapshot",p);
    });
    this.onMessage("chat",(client:Client,msg:{text:string})=>{
      const p=this.players.get(client.sessionId);if(!p||typeof msg?.text!=="string")return;
      const text=msg.text.trim().replace(/[<>]/g,"").slice(0,120);if(!text)return;
      this.broadcast("chat",{name:p.name,text});
    });
    this.setSimulationInterval(()=>{this.broadcast("world",Array.from(this.players.values()))},100);
  }
  onJoin(client:Client,options:{name?:string;gender?:string}) {
    const name=String(options?.name||"Petualang").replace(/[<>]/g,"").trim().slice(0,18)||"Petualang";
    const gender=options?.gender==="female"?"female":"male";
    const p:Player={id:client.sessionId,name,gender,x:(Math.random()-.5)*6,z:(Math.random()-.5)*6,rotation:0};
    this.players.set(client.sessionId,p);
    client.send("welcome",p);
    this.broadcast("system",`${name} bergabung ke Greenhaven.`);
    this.broadcast("snapshot",p);
  }
  onLeave(client:Client) {
    const p=this.players.get(client.sessionId);this.players.delete(client.sessionId);
    if(p)this.broadcast("system",`${p.name} meninggalkan Greenhaven.`);
    this.broadcast("remove",client.sessionId);
  }
}
const httpServer=createServer();
const gameServer=new Server({transport:new WebSocketTransport({server:httpServer})});
gameServer.define("greenhaven",GreenhavenRoom);
const port=Number(process.env.PORT||2567);
gameServer.listen(port).then(()=>console.log(`Fantasy Legends Online server listening on ${port}`));
