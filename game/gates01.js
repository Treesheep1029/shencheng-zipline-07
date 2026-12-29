import * as T from 'three';
import {Batch} from './scenery';
import {cold,warm} from './stream01';
import {sampleTrack,trackLength} from './raceway';
import {tau,sides,point,pipe,ink,coal,day,steel,motorLight,motorMetal} from './fairing';
const {sin,cos,atan}=Math;
const n=36;
function ring(b,x,y,z,r,w,col,m=n,a=0,arc=tau){
   const p=(v,r)=>[x+r*cos(v),y+r*sin(v),z];
   for(let j=0;j<m;j++){
      const q=a+arc*j/m,t=a+arc*(j+1)/m;
      b.face(p(q,r),p(q,r-w),p(t,r-w),p(t,r),col)
   }
}
function emblem(b,x,y,z,r,pink,c){
   if(pink){
       ring(b,x,y,z,r*.638,r*.638,c,22);
       for(let i=0;i<10;i++){
          let a=i*tau/10;
          point(b,[x+.742*r*cos(a),y+.742*r*sin(a),z],[x+r*cos(a),y+r*sin(a),z],r*.048,c,5)
       }
   }else{
       // Two circular arcs meet at the tips, leaving the negative space open.
       const outer=t=>[x+r*cos(.863+t*(tau-2.137)),y+r*sin(.863+t*(tau-2.137)),z];
       const [a,d]=outer(0),[u,v]=outer(1);
       const q=t=>[(1-t)*a+u*t-1.963*r*t*(1-t),d*(1-t)+v*t-.427*r*t*(1-t),z];
       for(let j=0;j<28;j++)b.face(outer(j/28),outer((j+1)/28),q((j+1)/28),q(j/28),c);
       const P=(a,r)=>[x+.478*r0+r*cos(a),y+.229*r0+r*sin(a),z];
       const r0=r;
       for(let i=0;i<4;i++)b.face(P(i*tau/4,r*.263),P((i+.5)*tau/4,r*.11),P((i+1)*tau/4,r*.263),P(0,0),c)
   }
}
function arch(pink){
   const frame=new T.Group(),b=new Batch(),l=new Batch();
   const c=pink?warm:cold,deep=pink?0x861339:0x004e75;
   for(let s of sides){
      const pt=(x,y,z=0)=>[s*x,y,z];
      const rail=[pt(2.224,.025),pt(2.226,2.59),pt(1.832,3.177),pt(.817,3.417),pt(0,3.417)];
      pipe(b,rail,.183,ink,6);
      pipe(l,rail.map(([x,y])=>[x*.974,y*.983,.147]),.078,c,6);
      pipe(l,rail.map(([x,y])=>[x*1.059,y*1.035,.073]),.025,c,5);
      b.box(s*2.26,.226,0,.486,.492,.511,coal);
      for(let j=0;j<7;j++){
         const y=.317*j+.597;
         point(l,pt(2.202,y,.194),pt(2.347,y+.071,.194),.043,j%3?c:day,4)
      }
      for(let i=0;i<3;i++){
         const j=i*.411;
         pipe(l,[pt(2.633+j,1.894),pt(2.316+j,1.53),pt(2.633+j,1.161)],.054,i===0?day:c,4)
      }
      for(let j=0;j<4;j++){
         const z=.563+1.427*j;
         l.face(pt(.048,.062,z),pt(1.72,.062,z+.783),pt(1.72,.062,z+.496),pt(.048,.062,z-.226),j===0?day:c)
      }
      l.box(1.967*s,.057,2.127,.063,.024,4.279,c);
      b.box(1.193*s,3.463,.016,.696,.193,.211,steel);
      l.box(1.193*s,3.468,.133,.62,.097,.017,deep)
   }
   ring(b,0,3.527,.172,.963,.963,ink);
   ring(l,0,3.527,.185,.926,.07,c);
   ring(l,0,3.527,.187,.814,.026,deep);
   emblem(l,0,3.527,.206,.656,pink,c);
   frame.add(b.mesh(motorMetal,false),l.mesh(motorLight,false));
   return frame
}
function pose(o,v){
   o.position.set(v.x,v.y+.031,v.z);
   o.rotation.order='YXZ';o.rotation.set(atan(v.slope),-v.a,atan(v.roll))
}
function ribbon(){
    const b=new Batch(),u=510;
    const dot=(d,x)=>{
        const v=sampleTrack(d,x);
        return [v.x,v.y+.075,v.z]
    };
    for(let side of sides)for(let j=0;j<u;j++){
        if(j%3===2)continue;
        const d=j/u*trackLength,z=d+trackLength/u;
        for(let i of [0,1]){
           const x=side*(i?7.779:2.615),w=i?.091:.051;
           b.face(dot(d,x-w),dot(z,x-w),dot(z,x+w),dot(d,x+w),j%9===3?day:i?0x6bacfd:0x94c8ff)
        }
    }
    return b.mesh(motorLight,false)
}
function spark(){
    const b=new Batch();
    for(let j=0;j<48;j++){
       const a=tau*j/48,w=.669+(j%7)*.143;
       const P=(u,v)=>[u*cos(a),u*sin(a),v];
       const p=P(1.373,.043),q=P(1.453+w,-.28-w*.189);
       point(b,p,q,.032,j%3?day:0xffb53f,4,.008)
    }
    return b.mesh(motorLight,false)
}
export function gates01(scene){
   const group=new T.Group(),bodies=[arch(false),arch(true)],nodes=[],flash=spark();
   group.add(ribbon(),flash);scene.add(group);
   const rack=[[],[]];
   let f=0;
   function start(s){
       group.visible=true;flash.visible=false;f=0;
       for(let obj of nodes)obj.visible=false;
       nodes.length=0;
       const tally=[0,0];
       for(let e of s.nodes){
          const k=e.pink?1:0,j=tally[k]++;
          let obj=rack[k][j];
          if(!obj){
              obj=bodies[k].clone();rack[k].push(obj);group.add(obj)
          }
          pose(obj,e.place);obj.visible=e.d<210;nodes.push(obj)
       }
   }
   function hit(n,s){
       nodes[n.i].visible=false;
       flash.visible=!!n.hit;
       if(flash.visible){
          f=s.time;pose(flash,n.place);flash.position.y+=1.217;
          flash.scale.setScalar(1)
       }
   }
   function tick(s,t,soft){
       for(let j=s.index;j<nodes.length;j++){
          const d=s.nodes[j].d-s.dist;
          nodes[j].visible=d<218;
          if(d<215){
             const q=nodes[j].children[1];
             const v=soft?1:1+.018*sin(t*3.33+j);
             q.scale.y=v
          }
       }
       if(flash.visible){
           const u=(s.time-f)/.313;flash.visible=!soft&&u<1;
           flash.scale.setScalar(.867+u*2.411)
       }
   }
   return {start,tick,hit,off(){group.visible=false}}
}
