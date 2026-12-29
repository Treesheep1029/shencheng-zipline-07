import * as T from 'three';
import {Batch} from './scenery';
import {cyl,ellipse,halo,TAU,mat} from './atelier';
import {bodyAlloy,flower,trim} from './cruiser';
import {colorsS as C} from './skydeck';
import {ribbons} from './drawkite';
import {tones,alongWake} from './belltrip';
const {PI,cos,sin,min,max,abs,hypot}=Math;
const {ink,brass,glint,rose,red,peach,cream,bronze,light,cyan,white,sun}=C;
const color=i=>new T.Color(i),jade=color(0x56fffd),gold=color(0xffd960),ivory=color(0xfff4d3),flame=color(0xff6956);
const gem=tones.map(color);
// Spun brass bells held aloft by two folded silk wings.
function chime(i,m){
   const b=new Batch(),g=new Batch(),root=new T.Group();
   let paint=tones[i];
   halo(b,0,0,0,1.029,.188,brass,26,'z');
   halo(g,0,0,.041,1.052,.099,light,26,'z');
   ellipse(b,0,1.386,0,.632,.734,.655,red);
   trim(b,[0,1.661,0],[0,3.411,0],.165,bronze);
   const levels=[
     [1.899,.146,0,ink],[2.056,.422,0,glint],[2.469,.251,1,brass],[2.324,.268,1.2,paint],
     [2.012,.46,1,paint],[1.746,1.36,0,paint],[1.606,.161,0,light],[1.679,.26,0,brass],
     [1.643,.123,0,cream],[1.819,.193,0,glint],[1.661,.56,0,paint],[1.165,.325,0,cream],
     [.976,.294,0,ink],[.919,.193,0,brass]
   ];
   let y=2.286;
   for(let j=0;j<levels.length;j++){
      let [r,h,,c]=levels[j];
      cyl(c===light?g:b,0,y,0,h,r,c,24,levels[j+1]?.[0]||.66,false);y+=h
   }
   ellipse(b,0,y+.157,0,.683,.681,.683,brass,16,8);
   ellipse(g,0,y+.276,0,.413,.797,.421,light,14,8);
   for(let s of [-1,1]){
      flower(g,0,4.348,s*1.864,.891,white,light,'z');
      for(let j=0;j<3;j++){
         let w=8.374-j*1.124,h=4.761-j*.863;
         const a=(x,y,z=0)=>[x*s,y,z+j*.379-.31];
         b.face(a(1.11,h,.271),a(4.611,h-.347,.41),a(w,h+2.018-j*.623,.317),a(3.15,h+1.228,.22),paint);
         b.face(a(2.543,h+.36,.427),a(4.454,h-.044,.425),a(w-.971,h+1.511-j*.623,.408),a(3.274,h+.914,.424),j===1?glint:cream);
         trim(g,a(1.606,h+.379,.44),a(w,h+2.014-j*.623,.311),.081,j===1?cyan:light);
         trim(b,a(1.649,h+.373,.167),a(4.698,h-.377,.466),.078,brass)
      }
      for(let a of [-1,1]){
         trim(b,[s*1.429,5,.947*a],[s*2.827,3.222,a*1.74],.09,brass);
         trim(g,[s*2.827,3.222,a*1.74],[s*2.829,2.322,a*1.75],.116,light);
         ellipse(b,s*2.824,2.031,a*1.764,.296,.371,.32,red)
      }
   }
   root.add(b.mesh(m,false),g.mesh(mat.lamp,false));
   return root
}
function origin(m){
   let b=new Batch(),g=new Batch(),r=new T.Group();
   cyl(b,0,-1.116,0,.813,1.616,red,28,3.192);
   cyl(b,0,-.321,0,.321,3.193,brass,28,3.414);
   cyl(b,0,-.039,0,.053,3.36,ink,28);
   for(let i=0;i<6;i++)halo(g,0,.019,0,1.81+i*.293,.051,i%2?glint:cyan,28);
   flower(g,0,.022,0,1.61,red,peach);
   for(let s of [-1,1])for(let j of [0,1]){
      let pt=(x,z,h=0)=>[s*x,h,z+.641*j];
      b.face(pt(2.57,-.29),pt(4.16,-.46),pt(6.02-j*.53,2.42,.51),pt(2.62,1.41),j?peach:rose);
      trim(g,pt(2.37,-.266,.03),pt(6.032-j*.53,2.432,.527),.101,light)
   }
   r.add(b.mesh(m,false),g.mesh(mat.lamp,false));return r
}

function imprint(m){
   let b=new Batch(),g=new Batch(),r=new T.Group();
   for(let j of [-1,1]){
      let z=.11*j;
      flower(g,0,0,z,1.671,sun,white,'z');
      halo(b,0,0,z,1.986,.144,red,24,'z');
      halo(g,0,0,z,2.139,.049,glint,24,'z')
   }
   for(let i=0;i<10;i++){
      let a=TAU*i/10,r=2.146,x=cos(a)*r,y=sin(a)*r;
      ellipse(g,x,y,.099,.141,.141,.141,i%2?light:cyan,6,4)
   }
   ellipse(b,0,0,0,.524,.524,.228,red,9,4);
   r.add(b.mesh(m,false),g.mesh(mat.lamp,false));return r
}
export function bellScene(scene,layer,gate){
   const root=new T.Group();root.visible=false;scene.add(root);
   const obj=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),d=new T.Vector3(),n=new T.Vector3(),mid=new T.Vector3();
   const temp={};
   let library,cord,base,marker;
   const pool=[];
   function init(){
      const m=bodyAlloy();
      base=origin(m);root.add(base);cord=ribbons(root);marker=imprint(m);
      library=tones.map((_,i)=>chime(i,m));
      for(let i=0;i<7;i++){
         const mark=marker.clone(),aim=gate();
         root.add(mark);layer.add(aim);
         let bells=library.map(o=>o.clone());root.add(...bells);
         pool.push({mark,aim,bells})
      }
   }
   function flag(anchor,k,t,active){
      const at=anchor.position,theta=-anchor.rotation.y;
      const s=sin(theta),l=cos(theta);
      for(let i of [-1,1]){
         let x=at.x+3.18*l*i,z=at.z+3.18*s*i;
         for(let j=0;j<=14;j++){
            const u=j/14,ang=.67*k.i+u*6.8-t*4.817;
            const width=(.362-.167*u),side=i*(.526+2.148*u+.863*sin(ang)*u);
            const v=13.62*u;
            n.set(x+side*l-s*v,at.y+4.24+sin(ang*.936)*u*1.274-u*1.42,z+side*s+l*v);
            c.copy(n);d.copy(n);
            c.y+=width;d.y-=width;
            if(j){
               const band=j===1||j===11||j===13;
               cord.quad(a,b,d,c,band?ivory:gem[k.brass],active?.96:.764);
               cord.line(a,c,.063,gold,1)
            }
            a.copy(c);b.copy(d)
         }
      }
   }
   function draw(g,s,photo){
      if(!s){
         if(root.visible)for(let cell of pool)cell.aim.visible=false;
         root.visible=false;return
      }
      if(!library)init();
      let ship=g.rose.boat,cam=g.cam,calm=g.book.save.settings.soften;
      let t=calm?0:g.time;
      root.visible=true;cord.begin(cam);
      const place=(o,f,h,x)=>{
         const q=alongWake(s,ship,f,h,x,temp);
         o.position.set(q.x,q.y,q.z);o.rotation.set(0,-q.a,0,'YXZ')
      };
      const start=s.mark?.d||0;
      base.visible=s.d-start<79&&s.phase!=='reel';
      if(base.visible)place(base,start,4.687,0);
      let visual=g.book.save.settings.guidance&&!photo;
      for(let i=0;i<pool.length;i++){
         const knot=s.route.knots[s.i+i-1],{mark,aim,bells}=pool[i];
         for(let o of bells)o.visible=false;
         aim.visible=mark.visible=false;
         if(!knot||s.d-knot.d>72)continue;
         let o=bells[knot.brass];
         let current=s.i===knot.i,future=knot.i>s.i,selected=current&&s.phase!=='set'||knot.i===s.i+1&&s.phase==='set';
         o.visible=true;place(o,knot.d,knot.y+1.46,0);
         o.rotation.z=.053*sin(t*2.541+knot.i);o.rotation.x=.043*sin(t*1.732+knot.i);
         flag(o,knot,t,selected);
         if(!future&&(!current||s.pickTurn&&s.phase!=='swing'&&s.phase!=='hold'))continue;
         place(mark,knot.ring,.74,knot.flower);
         const near=hypot(mark.position.x-g.p.x,mark.position.z-g.p.z);
         mark.visible=near>3.8;
         mark.rotation.z+=t*.617+knot.i*.629;
         mark.rotation.y+=.347*sin(1.839*t);
         mark.scale.setScalar(min(1,max(0,(near-2)/18))*(1+.084*sin(3.849*t)));
         if(!visual)continue;
         aim.visible=near>2.32;aim.position.copy(mark.position);
         aim.rotation.set(0,-temp.a,0);
         aim.scale.setScalar([7.1,6.146,5.96,5.454][s.route.tier]);
         aim.material.uniforms.ink.value.copy(current?gold:jade);
         aim.material.uniforms.alpha.value=current?.918:.442;
         if(knot.i===s.i&&s.phase==='swing'&&s.theta>-.4){
            const r=mark.position;
            obj.set(g.p.x,g.p.y+1.31,g.p.z);
            for(let j=2;j<12;j+=2){
               a.lerpVectors(obj,r,j/12);b.lerpVectors(obj,r,(j+.794)/12);
               cord.line(a,b,.048,s.sweet?gold:ivory,.608)
            }
         }
         if(!selected||i===0||s.phase==='reel')continue;
         const hook=o.position;
         // Animated knot markers near the clapper, outside the cable.
         for(let j=0;j<4;j++){
           let r=.93+2.427+(1+sin(t*4.514))*.434;
           let start=j*PI/2+t*.571;
           mid.copy(hook);
           for(let u=0;u<5;u++){
              a.set(r*cos(start+u*.213),r*sin(start+u*.213),0).applyQuaternion(cam.quaternion).add(mid);
              b.set(r*cos(start+(u+1)*.213),r*sin(start+(u+1)*.213),0).applyQuaternion(cam.quaternion).add(mid);
              cord.line(a,b,.109,s.sweet?gold:jade,.837)
           }
         }
      }
      cord.end()
   }
   return {draw,root}
}
