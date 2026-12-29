import * as T from 'three';
import {Batch,flat,clamp} from './scenery';
const {sin,cos,abs,exp,min,max}=Math;
export function rearKeepsake(mount,g){
 const hanger=new T.Group();mount.add(hanger);
 const thread=new Batch(),crane=new Batch();
 hanger.position.set(.021,-.058,.009);
 thread.rod(0,0,0,0,-.052,0,.0012,.0012,0xfaad5b,7);
 thread.rod(0,-.038,0,0,-.047,0,.004,.003,0xff6041,8);
 thread.rod(0,-.045,0,0,-.054,0,.0026,.003,0xffd578,8);
 for(let s of [-1,1]){
    let wings=[[0,-.067,.006],[s*.047,-.049,-.003],[s*.029,-.072,.008],[0,-.081,.004]];
    crane.face(...wings,0xffda87);
    crane.face([s*.026,-.058,.003],[s*.047,-.049,-.003],[s*.029,-.072,.009],null,0xff812c);
    crane.face(wings[0],wings[1],[s*.024,-.054,-.009],null,0xffedc7);
    crane.face([0,-.05,.002],[s*.008,-.069,.011],[0,-.08,.015],null,s>0?0xfff8ce:0xfeaf45);
    crane.face([s*.026,-.058,.003],[0,-.067,.011],[s*.022,-.082,.004],null,0xffb568)
 }
 crane.face([0,-.055,.007],[.012,-.063,.023],[-.004,-.064,.009],null,0xff6041);
 const bird=crane.mesh(flat,false);
 const cv=document.createElement('canvas');cv.width=256;cv.height=136;
 const c=cv.getContext('2d'),texture=new T.CanvasTexture(cv);
 texture.colorSpace=T.SRGBColorSpace;
 c.fillStyle='#ffe2a1';c.fillRect(0,0,256,136);
 c.strokeStyle='#b34429';c.lineWidth=6;c.strokeRect(6,6,244,124);
 c.font='bold 38px sans-serif';c.fillStyle='#122b44';c.textAlign='center';
 c.fillText('外滩 → 浦东',128,54,215);
 c.font='900 48px Helvetica';c.fillText('19:07',125,108);
 c.lineWidth=6;c.strokeStyle='#de3f1de0';c.beginPath();c.arc(210,95,24,0,Math.PI*2);c.stroke();
 let ticket=new T.Mesh(new T.PlaneGeometry(.069,.037),new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}));
 ticket.position.y=-.072;ticket.rotation.z=-.134;
 hanger.add(ticket,bird,thread.mesh(flat,false));
 let clock=0,yaw=0,roll=0,vel=0,tip=0,speed=0;
 return (p,t)=>{
   let story=g.book.save.evenings[1].story;
   hanger.visible=story.length===3;
   if(!hanger.visible)return;
   ticket.visible=story[2]===0;bird.visible=!ticket.visible;
   let dt=clamp(t-clock,0,.069),throttle=dt>0?clamp((p.speed-speed)/dt,-27,27):0;
   if(abs(t-clock)>.5)throttle=0;
   clock=t;speed=p.speed;
   let turn=clamp(p.steer*p.speed*.026-p.tilt,-1,1);
   let soften=g.book.save.settings.soften;
   let target=soften?0:turn*.556+.019*sin(t*4.036);
   let fore=soften?0:clamp(-throttle*.014+.583*p.pitch,-.332,.332);
   vel+=(target-roll)*dt*96;vel*=exp(-dt*4.73);roll+=vel*dt;
   tip+=(fore-yaw)*dt*81;tip*=exp(-dt*5.33);yaw+=tip*dt;
   hanger.rotation.set(-yaw,soften?0:sin(t*1.73)*.247+turn*.243,-roll,'ZXY')
 }
}
