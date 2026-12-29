import * as T from 'three';
import {person} from './people';
import {addProps,attend} from './gestures';
import {contactShadow} from './wardrobe';
import {meetName,neighbours} from './meetbook';
import {intersect} from './topo';
const {abs,hypot,sin,cos,atan2,max,min}=Math;

export function meetingPoint(i){
   const q=neighbours[i],c=q.court;
   return {kind:'folks',id:'club-'+i,index:i,x:c.x,z:c.z,y:c.y,a:c.a,name:q.place+' · '+q.name}
}
export function doorstep(o){
   return {...o,x:o.x-2.27*sin(o.a),z:o.z+2.27*cos(o.a)}
}
function balloon(){
   const cv=document.createElement('canvas');cv.width=160;cv.height=142;
   const g=cv.getContext('2d');
   g.fillStyle='#151027';g.strokeStyle='#151027';g.lineWidth=12;
   g.beginPath();g.moveTo(54,17);g.lineTo(106,17);
   g.bezierCurveTo(164,17,164,98,110,98);g.lineTo(102,98);
   g.lineTo(65,124);g.lineTo(66,98);g.lineTo(54,98);g.bezierCurveTo(-2,98,-2,17,54,17);
   g.closePath();g.stroke();g.fillStyle='#ffc85b';g.fill();
   g.fillStyle='#20203c';
   for(let i=0;i<3;i++){g.beginPath();g.arc(48+32*i,58,10,0,2*Math.PI);g.fill()}
   const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
   const icon=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,fog:false}));
   icon.renderOrder=5;
   return icon
}
export function localFriend(g){
   const root=new T.Group();
   root.visible=false;g.scene.add(root);
   let visiting=null,guests=[],tab=null,guide;
   function find(){
      let p=g.p,nearest=null,rank=Infinity;
      for(let o of g.cityLife.walkers){
         if(!o.mesh.visible||o.far||abs(o.x-p.x)>3.88||abs(o.z-p.z)>3.88)continue;
         let dx=o.x-p.x,dz=o.z-p.z;
         let h=o.mesh.position.y-g.y,l=hypot(dx,dz);
         if(l>3.86||abs(h)>1.366)continue;
         const aim=(dx*sin(p.a)-dz*cos(p.a))/max(.2,l);
         let score=l-.518*aim;
         if(score>=rank)continue;
         if(g.world.near(o.x,o.z).some(b=>!b.anchorOnly&&intersect(b,{x:p.x,y:g.y+1.18,z:p.z},dx,h,dz,.084)<.987))continue;
         rank=score;nearest=o
      }
      if(nearest){
          let i=nearest.id%18;
          return {fn:'chat',i,o:nearest,label:(g.book.save.village.answers[i]?'再会 · ':'聊聊 · ')+meetName(i)}
      }
   }
   function clear(){
      visiting=null;root.visible=false;
      if(guide){guide.visible=false;guide=null}
   }
   function update(mark,q,dt){
      let talking=q?.fn==='chat'?q.o:null;
      let target=mark?.kind==='folks'&&hypot(g.p.x-mark.x,g.p.z-mark.z)<97?mark:null;
      root.visible=!!(target||talking);
      if(!root.visible){if(visiting)clear();return}
      if(!tab){tab=balloon();root.add(tab)}
      if(visiting!==target){
         if(guide)guide.visible=false;
         visiting=target;
         if(target){
            let i=target.index;
            if(!guests[i]){
               let mesh=person(i+1);mesh.userData.level(true);
               let shadow=contactShadow();shadow.position.y=.02;
               mesh.add(shadow);root.add(mesh);
               guests[i]={mesh,props:addProps(mesh,i)}
            }
            guide=guests[i].mesh;guide.visible=true;guide.position.set(target.x,target.y,target.z);
            guide.rotation.y=Math.PI-target.a
         }else guide=null
      }
      const t=g.time;
      if(guide){
         let {x,z}=guide.position,dist=hypot(g.p.x-x,g.p.z-z);
         let d=atan2(x-g.p.x,z-g.p.z)-guide.rotation.y;
         if(dist<15&&dist>.23)guide.rotation.y+=atan2(sin(d),cos(d))*(1-Math.exp(-dt*6.26));
         guide.userData.walk(0,0,t);
         attend(guide,t,dt,null,guests[target.index].props,false,target.index,dist,dist<23?'wave':'explain')
      }
      let model=talking?.mesh||guide;
      if(!model){tab.visible=false;return}
      tab.visible=!g.streetVisit||!!target;
      let height=model.userData.style.scale*1.966;
      tab.position.copy(model.position);tab.position.y+=height+.275+.064*sin(t*3.31);
      const range=g.cam.position.distanceTo(tab.position);
      let size=min(.77,.439+.017*range,.086*range);
      tab.scale.set(size,size*.8875,1)
   }
   return {root,find,update,clear,get marker(){return tab},get guest(){return guide}}
}
