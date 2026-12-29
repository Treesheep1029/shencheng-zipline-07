import * as T from 'three';
import {clamp} from './scenery';
const {sin,cos,max,min,hypot,PI}=Math;
const TAU=PI*2;
// Transient strokes are batched in one mesh. Give thin lines a screen-space
// minimum, preserving depth where a cable passes a parapet.
export function ribbons(root){
   const cap=5600,F=new Float32Array(cap*3),C=new Float32Array(cap*4);
   const geom=new T.BufferGeometry(),pos=new T.BufferAttribute(F,3),rgba=new T.BufferAttribute(C,4);
   pos.setUsage(T.DynamicDrawUsage);rgba.setUsage(T.DynamicDrawUsage);
   geom.setAttribute('position',pos);geom.setAttribute('color',rgba);
   const mesh=new T.Mesh(geom,new T.MeshBasicMaterial({transparent:true,vertexColors:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,toneMapped:false}));
   root.add(mesh);mesh.renderOrder=5;mesh.frustumCulled=false;
   let n=0,eye=null;
   const v=new T.Vector3(),normal=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),d=new T.Vector3();
   function add(p,k,f){
      pos.setXYZ(n,p.x,p.y,p.z);rgba.setXYZW(n++,k.r,k.g,k.b,f)
   }
   function quad(p,q,r,s,k,f,g=f){
      add(p,k,f);add(q,k,f);add(r,k,g);add(p,k,f);add(r,k,g);add(s,k,g)
   }
   function line(start,end,size,color,alpha=1,fade=alpha,scale=1){
      v.subVectors(end,start);normal.subVectors(eye,start).cross(v).normalize();
      a.copy(start).addScaledVector(normal,-size);b.copy(start).addScaledVector(normal,size);
      c.copy(end).addScaledVector(normal,size*scale);d.copy(end).addScaledVector(normal,-size*scale);
      quad(a,b,c,d,color,alpha,fade)
   }
   return {line,quad,begin(cam){n=0;eye=cam.position},end(){
      geom.setDrawRange(0,n);pos.needsUpdate=rgba.needsUpdate=true;mesh.visible=!!n
   }}
}
const col=c=>new T.Color(c),milk=col(0xfffcea),honey=col(0xffc51d),peach=col(0xff5243),pink=col(0xff467b),ice=col(0x42f6ff),navy=col(0x322145);
const point=()=>new T.Vector3();
function wingPin(r,o,right,up,fwd,scale,t,k){
  let pt=(dx,dy,dz)=>point().copy(o).addScaledVector(right,dx*scale).addScaledVector(up,dy*scale).addScaledVector(fwd,dz*scale);
  for(let s of [-1,1]){
    const high=pt(0,1.08,0),tip=pt(1.38*s,.55+.22*sin(t*14),.37),vent=pt(.56*s,-.33,-.05),mid=pt(0,-.72,-.47),z=pt(0,.11,-.67);
    const end=pt(.22*s,-1.01,-.17),wing=pt(1.02*s,.71+.19*sin(t*14),.316);
    r.quad(high,wing,vent,z,k,1);r.quad(wing,tip,vent,vent,milk,1);
    r.quad(vent,z,mid,end,navy,1);r.line(high,mid,.066*scale,milk);
    r.line(z,vent,.056*scale,honey);r.line(end,tip,.03*scale,k);
    let corner=end;
    for(let j=1;j<=7;j++){
      let v=pt(s*(.24+.11*j)+.25*sin(t*14-j),-1-.29*j,-.22+cos(j-t*12)*.26);
      r.line(corner,v,.074*scale,j===5||j===6?milk:k,1,1,j<7?1:.03);corner=v
    }
  }
}
export function twoLines(root,p){
   const r=ribbons(root),hand=point(),tip=point(),a=point(),b=point(),x=point(),y=point(),z=point(),q=point(),w=point();
   const worldY=new T.Vector3(0,1,0),cx=point(),cy=point(),cz=point();
   let active=false;
   function tick(cam,t,eye=null){
      let h=p.fork,burst=p.launchFlash||0;
      if(!h&&burst<=0&&!active)return;
      active=!!h||burst>0;r.begin(cam);
      cx.set(1,0,0).applyQuaternion(cam.quaternion);cy.set(0,1,0).applyQuaternion(cam.quaternion);
      cz.set(0,0,-1).applyQuaternion(cam.quaternion);
      if(h){
        const power=h.power,white=h.sweet?honey:ice;
        for(let side=0;side<2;side++){
           let target=h.anchors[side],k=h.sweet?honey:side?ice:pink;
           if(eye)eye.socket(side,hand);
           else (side?p.mesh.userData.hand:p.mesh.userData.offHand).getWorldPosition(hand);
           let snap=min(1,h.age*14+.12);
           tip.set(target.x,target.y,target.z).lerp(hand,1-snap);
           z.subVectors(tip,hand).normalize();x.crossVectors(z,worldY).normalize();y.crossVectors(x,z).normalize();
           let d=hand.distanceTo(tip),scale=max(.32,d*.0145);
           a.copy(hand);q.copy(hand);
           for(let i=1;i<=31;i++){
              let f=i/31,l=sin(f*PI),phase=t*17-f*TAU*3;
              const slack=(1-snap)*1.07+(1-power)*.52+.04;
              const twist=l*(.068+.38*(1-power)+.105*sin(t*19)**2);
              b.lerpVectors(hand,tip,f).addScaledVector(x,l*slack*sin(phase)).addScaledVector(worldY,-1.15*l*slack);
              w.copy(b).addScaledVector(x,twist*cos(phase)).addScaledVector(y,twist*sin(phase));
              let wide=(.086+f*d*.002)*(eye?.176+.824*min(1,f*d*.159):1);
              r.line(a,b,wide*1.38,k,.215);
              r.line(a,b,wide*.574,k,1);r.line(a,b,wide*.186,milk,.93);
              r.line(q,w,wide*.22,k,.886);
              a.copy(b);q.copy(w)
           }
           if(snap>=1){
             if(target.kite)wingPin(r,tip,cx,cy,cz,max(.68,scale*1.316),t,k);
             for(let i=0;i<24;i++){
                if(i%6===0)continue;
                let f=i*TAU/24+.92*t,A=f+TAU/24+.015;
                const rad=scale*(1.31-.24*power)*(target.kite?1.68:1.09);
                a.copy(tip).addScaledVector(cx,rad*sin(f)).addScaledVector(cy,rad*cos(f));
                b.copy(tip).addScaledVector(cx,rad*sin(A)).addScaledVector(cy,rad*cos(A));
                r.line(a,b,scale*.108,i%6===1?milk:k,1)
             }
             let f=(h.age*3.79+.23*side)%1;
             for(let j=0;j<6;j++){
                let phase=j*Math.PI/3+t*17;
                a.lerpVectors(tip,hand,f).addScaledVector(x,cos(phase)*.193).addScaledVector(y,sin(phase)*.193);
                b.copy(a).addScaledVector(z,(1-f)*1.21+.37);
                r.line(a,b,.068,milk,1,.02,.13)
             }
           }
        }
        let path=h.trace;
        for(let i=0;i<path.length;i++){
           let target=path[i],f=(i/path.length),size=.072+f*.338;
           let s=1+.36*cos(f*15-h.age*30);
           let k=h.warning&&i===path.length-1?peach:white;
           a.set(target.x,target.y,target.z);
           if(i>0){
              b.copy(a).lerp(path[i-1],.51);
              r.line(a,b,size*.162,k,.768,.15)
           }
           if(i%5===3||i===path.length-1){
             let width=size*s*2.89;
             b.copy(a).addScaledVector(cy,width*.61);q.copy(a).addScaledVector(cx,width).addScaledVector(cy,-width*.29);
             w.copy(a).addScaledVector(cx,-width).addScaledVector(cy,-width*.29);
             r.line(b,q,size*.67,k,.93,.84,.08);r.line(b,w,size*.67,k,.93,.84,.08)
           }else{
             b.copy(a).addScaledVector(cy,size*s);q.copy(a).addScaledVector(cy,-size*s);
             r.line(a,b,size*s,k,.972,1,.0);r.line(a,q,size*s,k,.972,1,.0)
           }
        }
      }else if(burst>0&&p.air&&!p.dive&&!p.hooked){
        let f=clamp(1-burst/.455,0,1);
        z.set(p.vx,p.vy,p.vz).normalize();x.crossVectors(z,worldY).normalize();y.crossVectors(x,z).normalize();
        tip.set(p.x,p.y+1,p.z).addScaledVector(z,-.74-f*2.5);
        for(let j=0;j<2;j++){
           let rad=(j?.64:1.18)+f*(j?2.39:6.07);
           for(let i=0;i<48;i++){
              let phi=i*PI/24+t*1.55,g=phi+.137;
              let k=p.forkPeak?honey:i<24?ice:pink;
              a.copy(tip).addScaledVector(x,rad*cos(phi)).addScaledVector(y,rad*sin(phi));
              b.copy(tip).addScaledVector(x,rad*cos(g)).addScaledVector(y,rad*sin(g));
              if(i%6>0)r.line(a,b,(j?.054:.117)*(1-f*.5),i%6===1?milk:k,.868*(1-f));
              if(i%2===0){
                 b.copy(a).addScaledVector(z,-1.453-(i%7)*.44);
                 r.line(a,b,.058,k,.83*(1-f),0,.067)
              }
           }
           tip.addScaledVector(z,.718)
        }
      }
      r.end()
   }
   function reset(){if(active){active=false;r.begin({position:hand});r.end()}}
   return {tick,reset}
}
