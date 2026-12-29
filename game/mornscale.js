import * as T from 'three';
import {Batch,random} from './scenery';
import {cyl,halo} from './atelier';
import {finish,brass} from './dingkit';
import {pos07} from './mornbook';
import {portion07} from './mornfood';

const {sin,cos,exp,PI,min,max}=Math;
const goods=[];
function sample(i){
   if(!goods[i]){
      let b=new Batch();
      portion07(b,i,random(185641+i*243));goods[i]=b.mesh(finish,false)
   }
   return goods[i].clone(false)
}
function instrument(){
   let p=new Batch();
   cyl(p,0,-.04,0,.069,.288,0xb87f39,24,.339);
   cyl(p,0,.025,0,.017,.341,0xffdb90,24);
   cyl(p,0,.043,0,.005,.325,0xbc8240,24);
   halo(p,0,.048,0,.285,.011,0xe5a457,24);
   let tray=p.mesh(brass,false);
   let b=new Batch();
   b.face([-.013,-.043,0],[.013,-.043,0],[.004,.141,0],[-.004,.141,0],0xd12518);
   b.rod(0,0,0,0,0,.008,.017,.018,0x1a2135,9);
   let needle=b.mesh(finish,false);
   needle.position.set(0,1.242,2.289);
   return {tray,needle}
}
const points=[[.017,.108],[-.132,-.063],[.134,-.057],[-.124,.114],[.132,.108],[.002,-.191],[.018,.077],[-.087,-.041],[.108,-.041]];
const fit=[.301,.248,.344,.393,.422,.411,.381,.32,.379,.291,.298,.301,.42,.352,.423,.384,.611,.574,.578,.556,.567,.536,.517,.503,.368,.352,.286,.573,.493,.528,.565,.534,.576,.442,.458,.457,.554,.547,.551,.564,.579,.575,.546,.518,.519,.373,.373,.431];
export function scaleStage(g,shop){
   const group=new T.Group();group.name='永安台秤';
   const center=-shop.left*1.092,p=pos07(shop,center,0);
   group.position.set(p.x,0,p.z);group.rotation.y=shop.a;g.scene.add(group);
   const {tray,needle}=instrument();group.add(needle,tray);
   const {cam}=g,orig=cam.clone(),slots=[];
   g.hidePeople(true);g.morning.focus(shop.id);
   let speed=0,value=0,mode=false,time=0,burst=.15,age=0,power=0,dt0=1;
   const calm=g.book.save.settings.soften;
   function fill(table){
      let stack=table.stack;
      for(let i=0;i<slots.length;i++){
         let part=slots[i];
         if(i>=stack.length||part.key!==stack[i]){
            part.mesh.removeFromParent();slots.splice(i--,1)
         }
      }
      for(let j=slots.length;j<stack.length;j++){
         let key=stack[j],id=shop.id*3+key;
         let mesh=sample(id);
         mesh.scale.setScalar(fit[id]);
         let n=j*67.547;mesh.rotation.y=.639*sin(n)+.727*cos(n*.327);
         tray.add(mesh);
         mesh.geometry.boundingBox||mesh.geometry.computeBoundingBox();
         const low=mesh.geometry.boundingBox.min.y;
         slots.push({mesh,key,low,base:fit[id],age:calm?.7:0})
      }
      power=table.mass()/table.order.target;burst=.84;
      dt0=1
   }
   function step(dt,win){
      const target=min(1.379,power);
      for(let t=0;t<dt-1e-7;){
         let d=min(dt-t,1/111);t+=d;
         speed+=((target-value)*343-speed*15.37)*d;
         value+=speed*d
      }
      if(calm)value=target;
      for(let j=0;j<slots.length;j++){
         const v=slots[j],u=v.age=min(1,v.age+dt),w=min(1,u/.19);
         let x=points[j][0],z=points[j][1];
         if(slots.length===1){x=0;z=0}
         else if(slots.length===2){x=j?.115:-.115;z=.013}
         let scale=v.base*(slots.length<=2?1.452:slots.length<=4?1.247:1.107);
         v.mesh.scale.setScalar(scale);
         let y=.049-v.low*scale+(j>5?.171:j>2?.081:0)+.272*(1-w*w);
         if(w===1&&u<.312)y+=.031*sin((u-.19)/.122*PI);
         v.mesh.position.set(x,y,z);
         v.mesh.rotation.z=.35*(1-w)*cos(2.774*j)+.036*sin(2.33*j)
      }
      needle.rotation.z=2.392-3.54*max(-.028,min(1.404,value));
      tray.position.set(.002,1.564-.049*value,1.923);
      if(win!==mode){mode=win;age=0;burst=.61}
      age+=dt
   }
   function paint(dt,win,box){
      time+=dt;dt0+=dt;burst-=dt;
      const tall=window.innerHeight>innerWidth*1.056&&innerWidth<881;
      step(dt,win);
      if(shop.id===1)g.morning.feed(slots.length,win);
      if(dt0<(calm?.041:burst>0?.008:.031))return;
      const h=innerHeight,w=innerWidth,cw=box.clientWidth,ch=box.clientHeight;
      const rect=box.getBoundingClientRect();
      const sign=shop.left,low=w/h>2.023;
      let rise=win&&!calm?1-exp(-age*5.82):0;
      const eye=pos07(shop,center+sign*(.392+.171*rise+.044*sin(time*.794)*(!calm)),4.527-.19*rise,1.969+.122*rise);
      const aim=pos07(shop,center,1.985,1.596+.123*rise);
      let lens=2*Math.atan(.731*(low?.91:1)*h/max(103,min(ch,cw*1.302))/2.522)*180/PI;
      cam.position.set(eye.x,eye.y,eye.z);
      cam.lookAt(aim.x,aim.y,aim.z);
      cam.fov=lens;cam.near=.063;
      cam.setViewOffset(w,h,(w-cw)*.5-rect.left,(h-ch)*.5-rect.top+(tall?-3:0),w,h);
      cam.updateProjectionMatrix();cam.updateMatrixWorld();
      g.playback(g.time+(calm?.823:time),cam.position);
      dt0=0
   }
   function dispose(){
      g.morning.focus(-1);g.hidePeople(false);
      group.removeFromParent();
      needle.geometry.dispose();tray.geometry.dispose();
      cam.copy(orig);cam.updateProjectionMatrix();
      if(g.active)g.snap()
   }
   return {paint,dispose,fill,get move(){return value},get slots(){return slots},tray,needle}
}
