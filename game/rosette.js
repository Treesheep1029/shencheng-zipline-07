import * as T from 'three';
import {craft,paperFace} from './pageant';
import {floatPoint,spacing} from './snatcher';
import {mascots} from './lanecourse';
import {metal,light,paper} from './setwork';
const {sin,cos,PI,min,max,abs,pow,atan2}=Math;
const gold=0xffb634,peach=0xff7458,mint=0x45ecbd,red=0xff392e;
let spindle=new T.CylinderGeometry(1,1,1,8,1,false),tor=new T.TorusGeometry(1,.031,6,60);
const UP=new T.Vector3(0,1,0);
const key=new T.Vector3();
function cord(root,ink,width){
   const part=new T.Mesh(spindle,new T.MeshBasicMaterial({color:ink}));
   root.add(part);
   return {part,set(a,b,r=width){
       key.copy(b).sub(a);let h=key.length();
       part.scale.set(r,h,r);part.position.copy(a).addScaledVector(key,.5);
       part.quaternion.setFromUnitVectors(UP,key.normalize())
   }}
}
function ring(parent,color,size){
   let v=new T.Mesh(tor,new T.MeshBasicMaterial({color}));
   v.scale.setScalar(size);parent.add(v);
   return v
}
export function lanternWing(i){
   let root=new T.Group(),pivot=new T.Group();
   let c=mascots[i];
   root.add(pivot);
   let face=paperFace(i);face.scale.setScalar(.44);face.rotation.y=PI;
   let wings=[],trim=craft('lamp-bead'+i,k=>{
      k.ring(0,0,-.11,.533,.032,gold,metal);
      k.rod([0,-.49,0],[0,-.838,0],.026,.028,0x952532,paper,8);
      k.egg(0,-.628,0,.109,.109,.086,gold,metal);
      k.cyl(0,-.92,0,.27,.069,.105,c.main,14);
      for(let s of [-1,1]){
         k.rod([s*.268,-.46,0],[s*.29,-.64,-.12],.019,.016,gold,metal,8);
         k.egg(s*.29,-.68,-.12,.044,.07,.061,c.accent,light)
      }
   });
   pivot.add(face,trim);
   for(let side of [-1,1]){
     const b=craft('gold-fin'+i+'-'+side,k=>{
        for(let j=0;j<4;j++){
           let f=j*.366-.477;
           k.egg(.373*side*cos(f),.375*sin(f),-.076,.444-.076*abs(j-2),.129,.042,j%2?0xfff5d4:c.accent,paper,0,0,side*f);
           k.egg(.241*side*cos(f),.252*sin(f),-.012,.232,.068,.023,c.light,light,0,0,side*f)
        }
        k.egg(0,0,.017,.132,.141,.168,gold,metal)
     });root.add(b);b.position.set(side*.434,0,-.15);
     wings.push(b)
   }
   function flutter(t,roll=0){
     let tilt=.512*sin(t*9.26)+.06;
     for(let j=0;j<2;j++){
        let side=j===1?1:-1;
        wings[j].rotation.set(-.373,side*.26,side*tilt)
     }
     pivot.rotation.set(.095*sin(t*3.55)+.051,.21*sin(t*1.772),roll-.116*sin(t*1.32))
   }
   return {root,flutter}
}
function hazard(parent,mode){
    let root=new T.Group();
    parent.add(root);
    const y=mode===1?.37:1.419,k=mode===1?red:0xca46ff;
    let beam=craft('spark'+mode,b=>{
       b.box(0,0,0,4.04,.084,.064,k,light,0,0,0,2.095);
       b.box(0,.013,.021,4.13,.031,.036,0xffffde,light,0,0,0,2.84);
       for(let s of [-1,1]){
          b.egg(2.071*s,0,0,.164,.164,.164,k,light);
          b.ring(2.071*s,0,0,.21,.036,gold,metal)
       }
       for(let j=0;j<36;j++){
         const p=.122*j-2.196,q=p+.122;
         b.rod([p,.083*sin(p*23),.022],[q,.083*sin(q*23),.022],.011,.012,k,light,6);
       }
    });
    root.add(beam);
    const post=new T.Mesh(new T.BoxGeometry(4.1,.425,.626),new T.MeshBasicMaterial({color:k,transparent:true,opacity:.212,depthWrite:false,blending:T.AdditiveBlending}));
    root.add(post);
    const mark=new T.Mesh(new T.PlaneGeometry(4.138,.21),new T.MeshBasicMaterial({color:k,transparent:true,opacity:.64,depthWrite:false}));
    mark.rotation.x=-PI/2;mark.position.y=.026-y;root.add(mark);
    function move(w,t){
       let n=w.left/w.span;
       root.position.set(0,y,1.08-n*5.16);
       beam.scale.y=1.15+sin(t*36)*.493;
       post.material.opacity=.17+.083*sin(22*t)
    }
    return {root,move}
}
function lightning(parent){
    let root=new T.Group();
    parent.add(root);
    let gate=ring(root,0xff6067,.564);gate.rotation.x=PI/2;gate.position.y=.067;
    let slash=craft('zap-ribbon',k=>{
      let a=[0,0,0],b;
      for(let j=0;j<16;j++){
        b=[.28*sin(j*2.74),a[1]+.56,.22*cos(j*1.957)];
        k.rod(a,b,.048,.069,0xfff495,light,6,3);
        k.rod(a,b,.022,.032,0xff402d,light,6,1.7);a=b
      }
    });root.add(slash);
    let pad=new T.Mesh(new T.BoxGeometry(1.096,.022,6.967),new T.MeshBasicMaterial({color:0xfa3a5a,transparent:true,opacity:.436,depthWrite:false}));
    root.add(pad);pad.position.set(0,.036,-1.04);
    function move(w,t){
       root.position.set(spacing*w.slot,0,1.08);
       gate.scale.setScalar(max(.23,.34+.81*(w.left/w.span)));
       pad.material.opacity=.405+.22*cos(t*19.63);
       pad.scale.y=w.left<.133?83:1;
       slash.visible=w.left<.144;slash.rotation.y=t*5.42
    }
    return {root,move}
}
export function stageFX(g){
    const root=new T.Group(),cords=new T.Group(),hop=new T.Group(),tiles=new T.Group();root.add(cords,hop,tiles);
    const lights=mascots.map((m,i)=>{let c=lanternWing(i);root.add(c.root);return c});
    const alive=new T.Group();root.add(alive);
    const halo=ring(alive,gold,.872),halo2=ring(alive,mint,.966);
    const arrows=craft('lanternMarkers',k=>{
       for(let i=0;i<4;i++){
          let a=i*PI/2;
          for(let s of [-1,1])k.box(1.061*cos(a)-.043*s*sin(a),1.061*sin(a)+.043*s*cos(a),0,.035,.156,.027,0xffda59,light,0,0,a+.732*s,1.47)
       }
    });alive.add(arrows);
    let steps=[],traces=[];
    for(let j=-1;j<=1;j++){
       let b=new T.Mesh(new T.BoxGeometry(.998,.022,4.93),new T.MeshBasicMaterial({color:0xffcb5f,transparent:true,opacity:.13,depthWrite:false}));
       tiles.add(b);b.position.set(spacing*j,.018,.072);
       let p=ring(tiles,0xffcb5f,.482);p.rotation.x=PI/2;p.position.set(spacing*j,.046,1.08);
       steps.push(b);traces.push(p)
    }
    let core=cord(cords,0xffefb7,.018),twine=cord(cords,0x12ffe1,.019);
    let lower=new T.Vector3(),upper=new T.Vector3(),h=new T.Vector3();
    let ellipses=Array.from({length:7},()=>ring(cords,0xffffb4,.084));
    let signal=[null,hazard(root,1),lightning(root),hazard(root,3)];
    const catapult=craft('launchRuby',k=>{
       for(let j=0;j<3;j++)for(let s of [-1,1]){
          k.box(s*.61,.037,-j*.961,1.481,.033,.221,0xe3ff8e,light,-.598*s,0,0,1.86)
       }
    });
    hop.add(catapult);
    function tick(s,t){
       let {phase,ring:r,target:o}=s;
       root.visible=r!=null;
       if(!root.visible)return;
       root.position.set(o.x,o.y,o.z);root.rotation.set(0,-o.a,0,'YXZ');
       let deck=phase==='deck';
       let w=deck?r.wave:null;
       let a=deck?o.index:-1;
       for(let j=0;j<lights.length;j++)lights[j].root.visible=j===a;
       for(let j=1;j<signal.length;j++){
          let obj=signal[j];obj.root.visible=w?.kind===j;if(obj.root.visible)obj.move(w,t);
       }
       alive.visible=tiles.visible=deck;
       hop.visible=phase==='launch';
       if(hop.visible)catapult.position.z=-.621-((t*1.78)%1);
       cords.visible=deck&&!!r.rope;
       if(!deck)return;
       let h=lights[a],b=floatPoint(r,t),hot=abs(r.force-r.gold)<r.hi;
       h.root.position.set(b.x,b.y,b.z);h.root.scale.setScalar(b.scale*.918);
       h.flutter(t,r.spin);
       alive.position.copy(h.root.position);alive.scale.setScalar(b.scale);
       halo.material.color.setHex(r.anchor||r.rope?hot?gold:mint:peach);
       halo2.visible=r.anchor||!!r.rope;
       halo2.scale.setScalar(.91+.067*sin(t*4.12));
       arrows.rotation.z=t*.932;
       for(let j=0;j<3;j++){
          let pick=r.aim===j-1,lock=r.side===j-1;
          let color=pick?lock?mint:gold:0xefe8ce;
          steps[j].material.color.setHex(color);steps[j].material.opacity=pick?.239+.066*sin(t*7.9):.041;
          traces[j].material.color.setHex(color);traces[j].visible=pick||lock
       }
       if(cords.visible){
          g.ped.userData.hand.getWorldPosition(lower);root.worldToLocal(lower);
          upper.copy(h.root.position);upper.z+=.227;
          core.set(lower,upper,hot?.029:.019);core.part.material.color.setHex(hot?0xffe741:0xd1ffff);
          let off=key.copy(lower);off.x+=.053;
          twine.set(off.clone(),upper,.011);
          for(let j=0;j<7;j++){
             let q=(j*.144-t*.826+100000)%1,m=ellipses[j];
             m.position.lerpVectors(lower,upper,q);
             m.rotation.set(.41,0,0);
             m.material.color.setHex(hot?0xffdd42:0x75ffd5);
             m.scale.setScalar((hot?.16:.078)*pow(sin(q*PI),.65))
          }
       }
    }
    return {root,tick}
}
