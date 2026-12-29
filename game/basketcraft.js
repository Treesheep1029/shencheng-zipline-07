import * as T from 'three';
import {Batch} from './scenery';
import {cyl,ellipse,halo} from './atelier';
import {brass,rods,finish,lamps} from './dingkit';
import {plumeLayer} from './plumfx';
import {freshHamper} from './basketweave';
import {balcony07} from './basketdock';
import {trace07,gap07,belt07} from './basketphysics';
import {arc07,handoff} from './basketlane';
const {PI,sin,cos,min,max,}=Math,turn=2*PI;
const sky=0x32ffe8,deep=0x007888,ink=0x142143,gold=0xffb51a,paper=0xfff7cf,red=0xff4842;
const cap=t=>min(1,max(0,t)),mix=(x,y,q)=>x+(y-x)*q;
function roller(){
   const b=new Batch(),l=new Batch(),golden=[gold,paper,0xf3893a,0x972b20];
   const maple=[0x128076,0x0b384d,0x065662];
   cyl(b,0,.546,0,1.284,.894,maple,13,.645);cyl(b,0,1.818,0,.389,.655,golden,12,.346);
   cyl(l,0,1.304,0,.278,.817,sky,13,.771);
   cyl(b,0,.587,0,.218,.968,golden,13);
   cyl(b,0,.472,0,.172,.625,red,10);
   for(let s of [-1,1]){
      const x=s*.683;
      rods(b,[x,.731,0],[x,-.241,0],.117,ink);
      b.rod(x,-.1,0,x*1.256,-.1,0,.283,.21,golden,8);
      for(let k=0;k<3;k++){
         let h=1.711-.346*k,w=3.726-k*.73;
         const pts=[[x,h,.012],[s*w,h+.488,0],[s*(w-.611),h-.021,.084],[x,h-.349,.11]];
         b.face(...pts,k%2?red:paper);
         b.face([x,h-.378,.117],[s*(w-.611),h-.048,.097],[s*(w-.854),h-.157,.077],[x,h-.489,.115],k%2?gold:deep)
      }
   }
   b.rod(-.561,0,0,.56,0,0,.452,.452,golden,18);
   l.rod(-.329,0,0,.33,0,0,.46,.46,paper,18);
   halo(l,0,1.348,0,1.715,.041,sky,24);
   const group=new T.Group();group.add(b.mesh(brass,false),l.mesh(lamps,false));return group
}
function ringset(){
   const b=new Batch(),l=new Batch();
   ellipse(b,0,2.148,0,.349,.437,.349,red,10,5);
   for(let s of [-1,1])cyl(b,0,2.103+.37*s,0,.092,.239,s>0?ink:gold,9);
   for(let i=0;i<8;i++){
      let t=i*turn/8;
      const p=(r,v)=>[r*cos(t+v),r*sin(t+v),0];
      b.face(p(1.82,-.233),p(1.82,.232),p(1.744,.277),p(1.744,-.191),i%2?gold:0xff8034);
      l.face(p(1.712,-.227),p(1.712,.224),p(1.658,.291),p(1.658,-.161),paper)
   }
   halo(l,0,0,0,1.61,.022,0xffd44e,42,'z');
   let group=new T.Group();group.add(b.mesh(finish,false),l.mesh(lamps,false));return group
}
function patch07(a,b,t,r,w){
    return [mix(a.x,b.x,t)+r.x*w,mix(a.y,b.y,t)+r.y*w,mix(a.z,b.z,t)+r.z*w]
}
export function basketCraft(g,s){
   const root=new T.Group(),v=s.v;
   root.name='一篮江风';g.scene.add(root);
   const hamper=freshHamper(v,s.load,s.trim),dock=balcony07(v);
   root.add(hamper.root,dock.root);
   const layer=plumeLayer(root,7104,7),ink07=layer.petal;
   const sway=roller(),aim=ringset(),rollers=[],circles=[];
   for(let i=0;i<v.legs;i++){
      let a=i?sway.clone():sway,b=i?aim.clone():aim;
      const coin=v.rings[i],q=arc07(v,coin.s,coin.goal);
      b.position.set(q.x,q.y+1.159,q.z);b.rotation.y=-q.a;
      b.scale.setScalar(coin.w/1.633);
      rollers.push(a);circles.push(b);root.add(a,b)
   }
   const v1=new T.Vector3(),v2=new T.Vector3(),v3=new T.Vector3(),v4=new T.Vector3(),eye=new T.Vector3(),east=new T.Vector3(),north=new T.Vector3();
   const trail=[];let last=-7,shot='';
   function ribbon(a,b,r,color,alpha=1,fade=alpha,f=1){
       v1.subVectors(b,a);v2.subVectors(eye,a);
       v3.crossVectors(v1,v2).normalize();
       ink07(patch07(a,b,0,v3,r),patch07(a,b,0,v3,-r),patch07(a,b,1,v3,-r*f),patch07(a,b,1,v3,r*f),color,alpha,fade)
   }
   function dot(p,r,col,alpha=1,squash=.91){
      const corner=(x,y)=>[p.x+r*(east.x*x+north.x*y),p.y+r*(east.y*x+north.y*y),p.z+r*(east.z*x+north.z*y)];
      ink07(corner(-squash,0),corner(0,1),corner(squash,0),corner(0,-1),col,alpha)
   }
   function ring(center,r,w,col,alpha,count=35,part=1,y=.08){
      const at=(a,side)=>[center.x+(r+w*side)*cos(a),center.y+y,center.z+(r+w*side)*sin(a)];
      for(let j=0;j<count;j++){
         const l=(j+.5*(1-part))*turn/count+s.t*.239,q=l+part*turn/count;
         ink07(at(l,-1),at(l,1),at(q,1),at(q,-1),col,alpha)
      }
   }
   function reel(t,goal){
      const {net}=s,p=net.pos;
      const tr=hamper.root;
      tr.position.copy(p);tr.rotation.set(net.pitch,-net.yaw,net.roll,'YXZ');
      tr.scale.setScalar(['throw','return'].includes(s.mode)?1.078:1);
      if(s.mode==='arrive')return;
      const eyelet=v4.set(0,.593,0).multiplyScalar(tr.scale.x).applyQuaternion(tr.quaternion).add(tr.position);
      const point=belt07(g.p);
      const width=min(.067,.0139+.000411*gap07(eye,p));
      if(s.mode!=='throw'&&s.mode!=='return'){
         ribbon(point,eyelet,width*1.8,ink,.891);ribbon(point,eyelet,width,sky,1);
         const at=q=>({x:mix(point.x,eyelet.x,q),y:mix(point.y,eyelet.y,q),z:mix(point.z,eyelet.z,q)});
         for(let i of [.069,.767,.87])ribbon(at(i),at(i+.067),width*1.761,gold,1)
      }else{
         const tail=s.mode==='return',d=gap07(point,p);
         let a=point;
         for(let j=1;j<=24;j++){
            let u=j/24,k=sin(PI*u);
            const b={x:mix(point.x,eyelet.x,u),z:mix(point.z,eyelet.z,u),y:mix(point.y,eyelet.y,u)+d*(tail?.084:.136)*k};
            ribbon(a,b,width*.664,sky,.448,.589);a=b
         }
      }
   }
   function path(t){
      const free=s.mode==='free',present=free||['ready','line','hover','gather'].includes(s.mode);
      for(let j=0;j<v.legs;j++){
         let m=rollers[j],b=circles[j],c=v.rings[j];
         const a=handoff(v,j,t);
         m.visible=gap07(eye,a)<164;
         if(m.visible){m.position.copy(a);m.rotation.set(.039*sin(t*4),-a.a,.095*cos(t*1.5+j*2.22),'YXZ')}
         let gap=gap07(b.position,eye);
         b.visible=present&&gap<193&&s.hits[j]===0&&(s.meters<c.s+4.36||free);
         if(!b.visible)continue;
         let scale=cap((gap-1.918)/5.756);
         b.scale.setScalar(c.w/1.633*(.982+.046*sin(3.947*t))*scale);
         let width=c.w*.127;
         let u=b.position;
         dot(u,width*1.364,red,.94);dot(u,width*.94,paper,.991,.73);
         for(let i=0;i<3;i++){
            let theta=t*1.86+i*turn/3,r=1.272*c.w;
            dot({x:u.x+r*cos(a.a)*sin(theta),y:u.y+r*cos(theta),z:u.z+r*sin(a.a)*sin(theta)},.177,gold,.9,.587)
         }
      }
      if(!present||s.mode==='hover')return;
      let start=max(s.meters+3.687,2.24),end=min(v.stop,start+138);
      if(free){start=max(0,s.meters-31);end=min(v.stop,start+190)}
      let a=arc07(v,start);a.y-=2.066;
      for(let x=start+1.512;x<end;x+=1.514){
         let b=arc07(v,x);b.y-=2.066;
         let w=.057+.00135*gap07(eye,b);
         let alpha=.133+.271*(.5+.5*cos(x*.63-t*6))**4;
         ribbon(a,b,w*1.496,sky,alpha);
         if((x-t*10.2)%13.609>9.482)ribbon(a,b,w*.844,paper,.857);
         a=b
      }
   }
   function guidance(t){
      const q=s.goal;
      if(s.goalGap>136)return;
      if(s.mode==='aim'||s.mode==='throw'){
         const plan=s.plan;
         const n=s.mode==='throw'?22:33;
         let k=plan.age;
         let tone=plan.hot?gold:plan.good?sky:red;
         for(let j=0;j<n;j++){
            const t0=j/n,t1=(j+1)/n;
            let x=trace07(plan,mix(k,plan.duration,t0)),y=trace07(plan,mix(k,plan.duration,t1));
            const width=.022+.00186*gap07(eye,y);
            const a=s.mode==='aim'?.791:.29;
            ribbon(x,y,width*1.998,ink,a*.46);
            ribbon(x,y,width,tone,a);
            if((j%2)===0)dot(x,width*2.051,paper,a)
         }
         ring(plan.end,.629,.087,tone,.954,16,1,-.133);
         ring(plan.end,1.166+.069*cos(t*8.41),.059,tone,.884,9,.69,-.153);
         dot(plan.end,.316,tone,.988,.744);
         if(v.tier)ring(plan.hit,plan.radius,.037,paper,.645,28,.654,.089)
      }
      const landed=s.mode==='arrive';
      let f=landed?s.arrival:0,tone=landed?sky:gold;
      let pulse=(1+sin(t*4.28))*.5;
      if(!landed||f<.689){
         ring(q,3.251+f*4.528,.082,tone,.914*cap(1-f*1.451),25,.883);
         ring(q,1.036+.08*pulse+f*5,.064,paper,.87*cap(1-f*1.87),20,1);
      }
      if(landed){
         if(!s.calm)for(let j=0;j<54;j++){
            let a=2.4*j,r=f*(.244+(j%8)*.581);
            let p={x:q.x+cos(a)*r,y:q.y+.23+f*(7.883+(j%7)*.525-7.689*f),z:q.z+sin(a)*r};
            dot(p,(.06+.059*(j%2))*cap((1.7-f)*2),[red,paper,sky,gold][j%4],cap((1.522-f)*2),.494)
         }
      }else if(s.goalGap>44){
         let k=cap((s.goalGap-44)/19);
         for(let i of [-1,1]){
            let a={x:q.x+i*3.661*cos(v.angle),y:q.y,z:q.z+i*3.661*sin(v.angle)};
            ribbon(a,{...a,y:a.y+19},.218,gold,.86*k,0)
         }
      }
   }
   function wake(t){
      if(s.calm||s.mode==='arrive'||s.mode==='ready'||s.mode==='aim'||s.mode==='hover'){
         trail.length=0;return
      }
      const target=s.net.pos;
      if(shot!==s.mode||t<last||t-last>.287){trail.length=0;shot=s.mode}
      if(!trail.length||gap07(trail[0],target)>.206){trail.unshift({...target,t});last=t}
      while(trail.length&&(trail.length>22||t-trail.at(-1).t>.649))trail.pop();
      let code=s.mode==='throw'?gold:sky;
      for(let i=1;i<trail.length;i++){
         const a=trail[i-1],b=trail[i],u=1-i/trail.length;
         ribbon(a,b,.249*u,code,.304*u,.332*u);
         ribbon(a,b,.046*u,paper,.819*u,.736*u);
         if(i%2===1)dot({x:b.x+.184*cos(t+4*i),y:b.y+.274*sin(3.4*t+i*7.617),z:b.z+.151*cos(i+t)},.064*u,paper,.904*u,.464)
      }
   }
   function frame(cam){
      let t=s.t+s.guide*.171;
      eye.copy(cam.position);east.set(1,0,0).applyQuaternion(cam.quaternion);north.set(0,1,0).applyQuaternion(cam.quaternion);
      dock.frame(s,t);
      reel(t,s.goal);path(s.t);guidance(t);wake(s.t);layer.done()
   }
   function dispose(){
      root.removeFromParent();layer.dispose();hamper.dispose();dock.dispose();
      for(let a of [sway,aim])a.traverse(m=>m.geometry?.dispose())
   }
   return {root,hamper,dock,frame,dispose,rollers,circles}
}
