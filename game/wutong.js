import * as T from 'three';
import {Batch,flat} from './scenery';
import {style} from './look';
import {person} from './people';
import {enamel} from './lacquer';
import {ellipse,halo} from './atelier';
import {axle,radius,hinge,hingeX,bands,lower,cabinShell,chairs,trim,curve,navy,rubber,cedar,chrome,signal,cream,ease} from './cabkit';
const {sin,cos,PI}=Math;
const ink=style(new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x474051,shininess:48}),'car');
const glow=style(flat.clone(),'carLight');
export const panes=new T.MeshBasicMaterial({transparent:true,opacity:.132,depthWrite:false,side:T.DoubleSide,vertexColors:true});
panes.forceSinglePass=true;
panes.onBeforeCompile=s=>{
   const vars='varying float sheen; varying vec3 ray;\n';
   s.vertexShader=vars+s.vertexShader.replace('#include <project_vertex>',`
     #include <project_vertex>
     vec3 n=normalize(normalMatrix*normal),eye=normalize(-mvPosition.xyz);
     sheen=pow(1.-abs(dot(n,eye)),3.);
     ray=reflect(-eye,n);
   `);
   s.fragmentShader=vars+s.fragmentShader.replace('#include <opaque_fragment>',`
     float stripe=smoothstep(.91,.962,cos(ray.z*3.+ray.y*8.+ray.x*2.));
     diffuseColor.a+=.36*sheen+.12*stripe;
     outgoingLight+=vec3(.41,.59,.78)*(.26+sheen+.44*stripe);
     #include <opaque_fragment>
   `)
};
const signLibrary=[];
function signs(busy){
   let n=+busy;if(signLibrary[n])return signLibrary[n];
   let canvas=document.createElement('canvas');canvas.width=512;canvas.height=512;
   let p=canvas.getContext('2d');
   const rect=(x,y,w,h,c)=>{p.fillStyle=c;p.fillRect(x,y,w,h)};
   const label=(s,x,y,k,c,w=466)=>{
      p.textAlign='center';p.textBaseline='middle';p.fillStyle=c;
      p.font='900 '+k+'px "PingFang SC", "Microsoft YaHei", sans-serif';p.fillText(s,x,y,w)
   };
   let paper='#fff6cf',amber='#ffc644',green='#0a4452',red='#e8522c',sun=busy?amber:'#9bffde';
   rect(0,0,512,128,sun);rect(5,5,502,118,green);rect(11,11,490,106,sun);
   label('TAXI',142,69,95,green,230);
   rect(264,20,221,88,busy?red:green);label(busy?'载 客':'空 车',374,67,72,paper,195);
   rect(0,128,512,132,green);rect(5,132,502,122,paper);rect(10,137,492,112,green);
   label('沪·WT 07',256,199,98,paper);
   p.beginPath();p.roundRect(5,268,502,226,71);p.fillStyle=paper;p.fill();
   p.strokeStyle=green;p.lineWidth=11;p.stroke();
   label('梧桐夜班',256,346,107,green,437);label('07   •   RADIO     TAXI',256,447,45,red,434);
   for(let i=0;i<15;i++)rect(46+i*28,407,18,6,i%2?red:green);
   let tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
   return signLibrary[n]=tex
}
function lettering(parent,side){
   let b=new Batch(),uv=[];
   const plane=(x,y,z,w,h,a,top,bottom)=>{
      const q=(u,v)=>[x+cos(a)*w*u,y+v*h,z-sin(a)*w*u];
      b.face(q(-.5,-.5),q(.5,-.5),q(.5,.5),q(-.5,.5),0xffffff);
      uv.push(.002,1-bottom,.998,1-bottom,.998,1-top,.002,1-top)
   };
   for(let d of [-1,1]){
      const front=d<0,a=front?PI:0;
      if(!side){
         plane(0,1.789,-.046+.153*d,.653,.153,a,.003,.246);
         plane(0,front?.361:.692,d*2.505,.478,.133,a,.257,.494)
      }else plane(d*.957,.544,-.646,.534,.26,d*PI/2,.509,.99)
   }
   let m=b.mesh(new T.MeshBasicMaterial({map:signs(false),alphaTest:.31}),false);
   m.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));parent.add(m);return m
}
function steering(parent){
   const b=new Batch(),base=new T.Group();
   base.position.set(-.409,.914,-.621);base.rotation.x=-.471;parent.add(base);
   const arc=(theta,r=.178,z=0)=>[r*cos(theta),r*sin(theta),z];
   curve(b,Array.from({length:33},(_,i)=>arc(PI*i/16)),.016,cedar,8);
   halo(b,0,0,.016,.178,.003,chrome,32,'z');
   for(let i=0;i<3;i++){
      let a=.52+i*PI*2/3;
      b.rod(...arc(a,.046,-.017),...arc(a),.029,.011,navy,7);
      b.rod(...arc(a,.046,.006),...arc(a,.17,.012),.008,.007,chrome,7)
   }
   ellipse(b,0,0,-.007,.069,.067,.038,rubber,12,7);
   halo(b,0,0,.029,.031,.005,signal,19,'z');
   for(let d of [-1,1])b.rod(0,0,.032,.034*d,.02,.028,.007,.004,cream,6);
   let m=b.mesh(ink);base.add(m);return m
}

// Seated elbow pole in the chest frame. The wheel rotates in a tilted plane.
const d=new T.Vector3(),el=new T.Vector3(),pole=new T.Vector3(),down=new T.Vector3(0,-1,0),inv=new T.Quaternion();
function grip(bones,arm,spine,s,turn,scale){
   const a=bones[arm[0]],b=bones[arm[1]],chest=bones[spine];
   const az=(s>0?.389:PI-.389)+turn,y=.178*sin(az);
   d.set(.025+.178*cos(az),.307+.891*y,-.431-.454*y).divideScalar(scale).sub(chest.position);
   d.applyQuaternion(inv.copy(chest.quaternion).invert()).sub(a.position);
   const l=T.MathUtils.clamp(d.length(),.1,.623),al=.303,bl=.336,x=(al*al-bl*bl+l*l)/(2*l);
   d.normalize();pole.set(.48*s,-1,.26);pole.addScaledVector(d,-pole.dot(d)).normalize();
   el.copy(d).multiplyScalar(x).addScaledVector(pole,Math.sqrt(Math.max(0,al*al-x*x)));
   d.multiplyScalar(l).sub(el).normalize();
   a.quaternion.setFromUnitVectors(down,el.normalize());
   b.quaternion.setFromUnitVectors(down,d).premultiply(inv.copy(a.quaternion).invert())
}
export function sitInCab(r,t,driver,steer=0,s=1,v=1){
   let u=r.userData,{bones,hip,spine,head,legs,arms}=u.joints;
   u.walk(0,0,t);u.stow?.();if(u.shade)u.shade.visible=false;
   let scale=(driver?.905:.876)/r.children[0].scale.y,curve=ease(v),tuck=Math.sin(v*PI);
   r.scale.setScalar(1+(scale-1)*curve);
   let h=.607+.004*sin(3*t),other=1-curve;
   r.position.set(driver?-.434:s*(.429+1.321*other),h*curve+.91*other-.088*tuck,driver?-.19:.774+.117*other);
   r.rotation.set(0,s*other*1.517,0);
   bones[hip].position.set(0,0,0);bones[hip].rotation.set(0,-s*tuck*.31,0);
   bones[spine].rotation.set((driver?-.109:.074)*curve-.45*tuck+.017*sin(t*2),-.066*steer-.295*tuck*s,.055*steer-.125*tuck*s);
   let look=sin(t*.77)+.41*sin(t*1.37);
   bones[head].rotation.set((driver?.118:-.045)+.043*sin(1.95*t)-.24*tuck,driver?-.328*steer+.037*look:(.441*look-.18*s),.042*sin(t*1.78));
   for(let i=0;i<2;i++){
      const [thigh,shin,foot]=legs[i],sign=i?1:-1;
      let lean=curve*1.542+tuck*(sign===s?.235:.493);
      bones[thigh].rotation.set(lean,.034*sign,.081*sign);
      bones[shin].rotation.set(-.924*lean-.382*tuck,0,0);
      bones[foot].rotation.set(-.018*curve,0,-.053*sign);
      if(driver)grip(bones,arms[i],spine,sign,-steer*.865,scale);
      else{
         let [a,b]=arms[i];
         bones[a].rotation.set(.419*curve+.302*tuck,.23*sign*curve,.163*sign);
         bones[b].rotation.set(1.094*curve+.432*tuck,0,-.241*sign*curve)
      }
   }
   u.scarf?.(t)
}
export function wutong(color,wrap,ground,geometry){
   const root=new T.Group(),frame=bands(),doors=[],decals=[],wheels=[];
   const paint=enamel(color,10,wrap),stop=style(flat.clone(),'carLight');
   const mats={hull:paint,ink,glass:panes,lamps:glow,red:stop,decal:ink};
   const join=(parent,parts)=>{
      for(let [k,b] of Object.entries(parts)){
         if(!b.p.length)continue;
         let m=b.mesh(mats[k],k==='hull'||k==='ink');parent.add(m);
         if(k==='glass')m.renderOrder=3;
         if(k==='decal')decals.push(m)
      }
   };
   for(let s of [-1,1]){
      let door=bands(),pivot=new T.Group(),panel=new T.Group();
      lower(frame,door,s,color);cabinShell(frame,door,s,color);
      pivot.position.set(s*hingeX,0,hinge);
      panel.position.copy(pivot.position).negate();pivot.add(panel);
      join(panel,door);doors.push(pivot);root.add(pivot);
      for(let z of [-axle,axle]){
         let wheel=new T.Mesh(geometry,ink);
         wheel.rotation.order='YXZ';wheel.castShadow=true;
         wheel.position.set(.815*s,radius,z);wheel.scale.set(s,1,1);wheels.push(wheel);root.add(wheel)
      }
   }
   trim(frame,color);chairs(frame);join(root,frame);
   root.add(ground(.815,axle,axle,2.25));
   const wheel=steering(root),sign=lettering(root,false),logo=lettering(root,true);
   decals.push(logo);
   const player=person(0);root.add(player);
   let spin=0,passenger=null,side=1;
   const u=root.userData;
   u.cab={
      get actor(){return passenger},
      door(s,v){doors[s>0?1:0].rotation.y=s*1.161*ease(v)},
      reset(){this.door(-1,0);this.door(1,0);this.board(null)},
      board(r,s=1){
         if(passenger)passenger.removeFromParent();
         passenger=r;side=s;
         if(r){root.add(r);sitInCab(r,0,false,0,side)}
         sign.material.map=signs(!!r)
      }
   };
   u.rider=player;
   u.dress=i=>{paint.userData.dress(i);for(let m of decals)m.visible=!i};
   u.update=(distance,steer,brake,t,driver)=>{
      spin=(spin-distance/radius)%(2*PI);
      for(let m of wheels){
         m.rotation.x=spin;if(m.position.z<0)m.rotation.y=-steer*.417
      }
      stop.color.setScalar(brake?2.82:.83);wheel.rotation.z=-steer*.865;
      player.visible=!!driver;
      if(driver)sitInCab(player,t,true,steer);
      if(passenger)sitInCab(passenger,t,false,steer,side)
   };
   u.dress(wrap);u.update(0,0,false,0,false);return root
}
