import * as T from 'three';
import {mechanicalSwallow} from './minutebird';
import {minutePunch} from './minuteticket';
import {plumeLayer} from './plumfx';
import {minuteWindow,goldBand} from './minuteflight';
import {movements} from './minutechart';
const {PI,max,min,sin,cos,hypot,abs}=Math,tau=2*PI;
const cap=x=>max(0,min(1,x));
function ease(f){f=cap(f);return f*f*(3-2*f)}
const gold=0xffb326,cream=0xffefae,mint=0x55fcf5,rose=0xff672e,red=0xfd2539;
export function clockwork(g,s){
   const root=new T.Group();g.scene.add(root);root.name='十七路 · 慢三分钟';
   const bird=mechanicalSwallow(root);
   const wake=plumeLayer(root,10248,6);
   const ink=wake.petal,gate=minutePunch(root,ink);
   const v=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3();
   const pops=[],dust=[],patches=[[],[]];
   let last=-1,tail=null,shots=0;
   const color=movements[s.v.m][4];
   function showBird(t,rich){
      const span=1-ease(s.t/.817),p=bird.root,age=s.t-s.lastRelease;
      if(s.note){
         const q=s.pivot;
         p.position.set(q.x,q.y,q.z);
         const slide=s.note.dir||((s.note.number%2)?1:-1);
         const wd=span?1-span*.434:1;
         const arm=.613+1.279*cap((s.pivot.y-g.p.y)/45);
         let scale=(.447*span*(1-.177*cap((1.18-g.cam.aspect)*1.513))+arm*(1-span))*(s.t<.82?1:.12+.88*ease(age/.31));
         p.scale.setScalar(scale);
         const yaw=s.pivot.a-.716*span+(1-span)*(.324*sin(t*1.763)+.165*slide);
         p.rotation.set(.137+.39*sin(span*PI)+.13*sin(t*2.16),-yaw,.165*sin(t*1.337),'YXZ');
         bird.pose(t,wd,.134*slide*sin(t*.785));
         tail={x:q.x,y:q.y,z:q.z,a:yaw,scale};p.visible=true
      }else if(tail&&age<1.473){
         const q=tail,d=age*(22.871+age*12);
         p.position.set(q.x+d*sin(q.a)-5*age*cos(q.a),q.y+age*14.96,q.z-d*cos(q.a)-5*age*sin(q.a));
         p.rotation.set(.391,-q.a-.41*age,.411,'YXZ');
         p.scale.setScalar(q.scale*(1-ease((age-.84)/.637)));
         bird.pose(t,.63,.171)
      }else{p.visible=false;return}
      p.updateMatrixWorld(true);
      for(const {tail,d} of bird.arms){
         let a=null,b=null;
         const n=rich?25:13;
         for(let j=0;j<=n;j++){
            const f=j/n,w=.127*(1.197-.52*f)*(j===0?.1:1)*(j===n?.11:1);
            const x=d*(1.414+1.63*f+.799*f*sin(f*5.2-t*3.16)),z=2.426+6.451*f;
            const phase=f*8.917-t*5.881;
            const y=.412-f*.417+.418*sin(phase)*min(1,f*3.24);
            const angle=f*5.72-t*3.117;
            const at=u=>v.set(x+w*u*cos(angle),y+w*u*sin(angle),z).applyMatrix4(tail.matrixWorld).toArray();
            const c=at(1),e=at(-1);
            if(a){
               ink(a,b,e,c,j===n-2?gold:d<0?red:0xe92627,.999);
               const stripe=j===n-2?red:cream;
               ink(a,a.map((x,i)=>x+(b[i]-x)*.136),c.map((x,i)=>x+(e[i]-x)*.136),c,stripe,.99)
            }
            a=c;b=e
         }
      }
   }
   function spark(n,q){
      let p=s.ring;
      if(!p)return;
      pops.push({t:s.t,x:p.x,y:p.y,z:p.z,spin:n.spin,good:q.result===2,col:q.result===2?gold:color});
      fling(p,q.result===2?29:16,q.result===2?gold:mint,1)
   }
   function flurry(flip){
      const o=flip?g.p:g.tram.deck;
      fling({x:o.x,y:o.y+.781,z:o.z},flip?19:27,flip?rose:color,flip?.647:.968)
   }
   function fling(p,count,tint,k){
      const soft=g.book.save.settings.soften;
      if(soft)count=Math.floor(count*.47);
      for(let j=0;j<count;j++){
         const f=shots++*2.39996323,spd=k*(3.411+4.34*(.5+.5*sin(f*3.71)));
         const u=sin(f)*spd,w=cos(f)*spd;
         dust.push({x:p.x,y:p.y,z:p.z,t:s.t,a:f,u,w,dy:1.334+.618*spd+cos(f*2.776)*4.35,
            f,span:.557+.257*sin(f*.63),tint:[cream,tint,0xfffefb,tint,0xf3432d][j%5]})
      }
   }
   function paper(cam,t){
      a.set(1,0,0).applyQuaternion(cam.quaternion);b.set(0,1,0).applyQuaternion(cam.quaternion);
      for(let j=dust.length-1;j>=0;j--){
         const q=dust[j],age=s.t-q.t,d=age/q.span;
         if(d>=1){dust.splice(j,1);continue}
         const r=(1-d*d)*.136;
         const x=q.x+age*q.u,y=q.y+age*(q.dy-7.631*age),z=q.z+age*q.w;
         let f=q.f+age*5.1;
         const point=(sx,sy)=>v.set(x,y,z).addScaledVector(a,r*(sx*cos(f)-sy*sin(f))).addScaledVector(b,r*(sy*cos(f)+sx*sin(f))).toArray();
         const stretch=.64+.45*cos(age*23.318+q.f);
         ink(point(-stretch,0),point(0,1.926),point(stretch,0),point(0,-1.926),q.tint,1-d*d)
      }
      for(let j=pops.length-1;j>=0;j--){
         const q=pops[j],d=(s.t-q.t)/.519;
         if(d>=1){pops.splice(j,1);continue}
         const pt=(f,r)=>v.set(q.x,q.y,q.z).addScaledVector(a,r*sin(f)).addScaledVector(b,r*cos(f)).toArray();
         for(let k=0;k<32;k++){
            const f=k*tau/32,t=(k+.956)*tau/32;
            const r=2.47+4.29*ease(d);
            ink(pt(f,r),pt(t,r),pt(t,r+.683),pt(f,r+.683),q.col,.471*(1-d),0);
            ink(pt(f,r),pt(t,r),pt(t,r-.073),pt(f,r-.073),cream,.886*(1-d));
            if(k%2===0)ink(pt(f,r+.653),pt(f-.051,r+.311),pt(f-.024,r+1.537),null,q.col,(1-d)*.816)
         }
      }
   }
   function landing(t){
      const {deck}=g.tram,dk=deck.a;
      const due=!s.note&&!s.landed,good=abs(minuteWindow(s))<goldBand(s);
      const f=due?ease((s.t-s.lastRelease)/.44):cap(1-(s.t-s.lastLand)*2.4);
      if(!f||s.cinema)return;
      const rot=t*1.664,r=s.reel?1.21:1.183+cap((s.y-5)/18)*.32;
      const col=good||s.reel?gold:mint;
      const at=(a,r,h)=>[deck.x+r*cos(a),deck.y+h,deck.z+r*sin(a)];
      for(let j=0;j<40;j++){
         let a=j*tau/40+rot,b=a+.144;
         ink(at(a,r+.019,.137),at(b,r+.019,.137),at(b,r+.015,1.327),at(a,r+.015,1.327),col,f*.36,0);
         ink(at(a,r,.154),at(b,r,.154),at(b,r+.12,.154),at(a,r+.12,.154),j%5?col:cream,.92*f);
         if(j%10===0){
            ink(at(a-.153,r+.162,.23),at(a+.153,r+.162,.23),at(a,r+.67,.24),null,cream,f)
         }
      }
      for(let i=0;i<3;i++){
         const h=1.773+i*.566+.121*sin(t*6);
         const at=(r,y)=>[deck.x+r*cos(dk),deck.y+y,deck.z+r*sin(dk)];
         for(const d of [-1,1])ink(at(0,h-.273),at(d*.697,h),at(d*.697,h+.266),at(0,h-.043),col,f*(1-.239*i))
      }
   }
   function brushwork(rich){
      const p=g.p;
      if(s.t-last>.017&&s.air){
         let f=sin(p.a),h=cos(p.a);
         for(let i=0;i<2;i++){
            let k=i?1:-1,d=k*(p.gliding?2.221:.295),x=p.x+d*h,z=p.z+d*f,y=p.y+(p.gliding?1.58:.539);
            patches[i].push({t:s.t,x,y,z,w:(s.reel||s.lit?.119:.067)*k,h,f})
         }
         last=s.t
      }
      const span=rich?.419:.277;
      for(const strip of patches){
         while(strip.length&&s.t-strip[0].t>span)strip.shift();
         for(let j=1;j<strip.length;j++){
            const q=strip[j-1],u=strip[j];
            if(u.t-q.t>.099||hypot(q.x-u.x,q.y-u.y,q.z-u.z)>4.96)continue;
            const pt=(p,v)=>[p.x+p.w*p.h*v,p.y+p.w*.44*v,p.z+p.w*p.f*v];
            const w=1-(s.t-q.t)/span;
            ink(pt(q,1),pt(u,1),pt(u,-1),pt(q,-1),s.lit?mint:s.reel?gold:color,w*.87);
            ink(pt(q,.38),pt(u,.38),pt(u,-.38),pt(q,-.38),cream,w)
         }
      }
      if(!s.lit)return;
      for(let j=0;j<32;j++){
         const a=j*tau/32+s.t*.819,t=a+.033,dx=.637*sin(a*4),r=1.46+.16*dx;
         const at=(w,h)=>[p.x+sin(w)*r,p.y+.737+h+dx,p.z+cos(w)*r];
         ink(at(a,0),at(t,0),at(t,j%4?.107:.212),at(a,j%4?.107:.212),j%4?mint:cream,.711)
      }
   }
   function reset(){
      last=-1;tail=null;dust.length=pops.length=0;patches.forEach(a=>a.length=0);wake.clear()
   }
   function draw(cam){
      const t=s.t+s.guide,rich=g.book.save.settings.quality>0;
      showBird(t,rich);gate.show(g,s,cam,t);paper(cam,t);brushwork(rich);landing(t);wake.done()
   }
   function dispose(){
      reset();gate.dispose();wake.dispose();root.removeFromParent();
      root.traverse(o=>{if(o.isMesh)o.geometry.dispose()})
   }
   return {root,bird,draw,spark,flurry,dispose,reset}
}
