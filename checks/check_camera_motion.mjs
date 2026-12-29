// Lens and socket geometry only. check_tps_controls also drives the actual
// swing, projection and collisions, comparing assisted and standard views.
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {PerspectiveCamera,Vector3} from 'three';
const root=new URL(existsSync(new URL('../engine.js',import.meta.url))?'../':'../game/',import.meta.url);
const source=readFileSync(new URL('cameraMotion.js',root));
const {cameraMotion,focused}=await import('data:text/javascript;base64,'+source.toString('base64'));

let checks=0;
for(const aspect of [16/9,1,9/16]){
   const cam=new PerspectiveCamera(72,aspect,.08,600);
   cam.position.set(37,52,-183);
   for(let i=0;i<24;i++){
      cam.rotation.set(.86*Math.sin(i),Math.PI*i/12,.13*Math.cos(i),'YXZ');
      cam.updateMatrixWorld();
      for(const [x,y] of [[0,0],[.13,0],[.16,0],[0,.16],[.17,.1],[.8,.5]]){
         // Express distances in fractions of the viewport's shorter side.
         const point=new Vector3(x*2*Math.min(1,1/aspect),y*2*Math.min(1,aspect),.9).unproject(cam);
         for(const active of [false,true]){
            assert.equal(focused(cam,point,active),Math.hypot(x,y)<(active?.18:.14));
            checks++
         }
      }
      for(const z of [1,-.045,-709]){
         const point=new Vector3(0,0,z).applyMatrix4(cam.matrixWorld);
         assert(!focused(cam,point,true));checks++
      }
   }
}
console.log('挂点准星投影、近远裁剪、镜后排除与亮度滞回',checks,'组通过。');

for(const hz of [20,30,60,120,144]){
   const dt=1/hz,lens=cameraMotion();
   const rest=Object.freeze({speed:0,vy:0,air:false});
   const flight=Object.freeze({speed:37,vy:23,air:true,hooked:true});
   const falling=Object.freeze({air:true,vy:-42,speed:24});
   const wall=Object.freeze({air:true,wallGrip:{},speed:0,vy:0});
   const kick=Object.freeze({air:true,vy:19,speed:17,burst:.22});
   let delta=0,peak=0,dip=0,bounce=0;
   function advance(p,soft=false,shake=true,shift=false){
      lens.step(p,dt,soft,shake,shift);
      assert(lens.degrees>=0&&lens.degrees<=6.4);
      assert(Math.abs(lens.rise)<.08);
      if(soft)assert(!lens.degrees&&!lens.rise);
      if(!shake)assert(!lens.rise);
      delta+=(lens.degrees-delta)*(1-Math.exp(-dt*5));
      peak=Math.max(peak,delta)
   }
   for(let i=0;i<hz;i++)advance(flight);
   assert(delta>5&&delta<=5.2);
   for(let i=0;i*dt<.55;i++)advance({...flight,swingLaunch:.55-i*dt,burst:.43-i*dt});
   assert(peak>6&&peak<=6.4);
   advance(falling);
   for(let i=0;i<hz;i++){advance(rest);dip=Math.min(dip,lens.rise)}
   assert(dip<-.07&&lens.rise===0&&delta<.05);
   advance(wall);
   for(let i=0;i<hz;i++){advance(kick);bounce=Math.min(bounce,lens.rise)}
   assert(bounce<-.048&&lens.rise===0);
   advance(wall);advance(kick,false,false);
   advance(falling);advance(rest,false,false);
   advance({air:true,vy:8,speed:22,airKick:.44});assert(lens.degrees>2&&lens.degrees<3);
   advance({air:true,vy:8,speed:44,dashCD:.6,burst:.32});assert(lens.degrees>5);
   advance(rest);advance({air:true,vy:4,speed:13},false,true,true);assert(lens.degrees>5);
   for(let i=0;i<hz;i++)advance({air:true,vy:1,speed:13},false,true,true);
   assert(!lens.degrees,'no persistent boost from holding Shift');
   for(const p of [flight,falling,rest,wall,kick])advance(p,true);
   advance(falling);lens.reset();advance(rest);assert(!lens.rise&&!lens.degrees);
   console.log(hz+' Hz，上摆至弹射附加 FOV 峰值 '+peak.toFixed(2)+'°，落地 / 蹬墙最大压缩 '+
      (-100*dip).toFixed(2)+' / '+(-100*bounce).toFixed(2)+' cm');
}
