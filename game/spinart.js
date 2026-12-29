// One dynamic sheet of light. Its hot end always coincides with the actual
// hook runner, even at the corners of a rectangular parapet.
import * as T from 'three';
import {rimDistance} from './towers';
const {sin,cos,PI,max,pow}=Math;
export function tracer(root){
   const geo=new T.BufferGeometry(),count=3*960;
   const material=new T.MeshBasicMaterial({transparent:true,vertexColors:true,depthWrite:false,side:T.DoubleSide,fog:true});
   material.forceSinglePass=true;
   const dots=new T.BufferAttribute(new Float32Array(count),3).setUsage(T.DynamicDrawUsage);
   const glow=new T.BufferAttribute(new Float32Array(count/3*4),4).setUsage(T.DynamicDrawUsage);
   const ink=new T.Color(),ivory=new T.Color(0xfff6ca),gold=new T.Color(0xffb427),mint=new T.Color(0x76ffef);
   geo.setAttribute('position',dots);geo.setAttribute('color',glow);
   const sheet=new T.Mesh(geo,material);
   sheet.frustumCulled=false;sheet.visible=false;sheet.renderOrder=2;
   root.add(sheet);
   let n=0;
   function vertex(p,c,a){
      dots.setXYZ(n,p[0],p[1],p[2]);glow.setXYZW(n++,c.r,c.g,c.b,a)
   }
   function strip(a,b,c,d,k,l,r=l){
      vertex(a,k,l);vertex(b,k,l);vertex(c,k,r);
      vertex(a,k,l);vertex(c,k,r);vertex(d,k,r)
   }
   function hide(){sheet.visible=false}
   function update(p,t){
      let h=p.swivel;
      if(!h)return hide();
      n=0;
      let {target:m,dir,sweet,aim}=h;
      let k=sweet?gold:mint;
      if(m){
         ink.setHex(sweet?0xffba24:m.tint);
         let edge=(a,up,out)=>{
            let u=sin(a),v=-cos(a);
            const r=rimDistance(m,u,v,h.rad);
            return [m.x+(r+out)*u,h.y+up,m.z+(r+out)*v]
         };
         const start=h.angle,spots=m.w?36:55,step=PI*2/spots*dir;
         // A moving stroke, and a thinner string of alternating dashes.
         for(let j=0;j<spots;j++){
             let a=start-j*step,b=a-.99*step,u=1-j/spots;
             let f=pow(u,6),l=sweet?.223:.15;
             let r=l*(.43+f),w=.05+r;
             strip(edge(a,r,.02),edge(a,-r,.132),edge(b,-r,.132),edge(b,r,.02),j<3?ivory:ink,.292+.69*f);
             if(j%2===0)strip(edge(a,w+.028,.235),edge(a,w+.082,.32),edge(a-step*.72,w+.082,.32),edge(a-step*.72,w+.028,.235),j<5?ink:ivory,.29+.46*u);
             if(j<14)strip(edge(a,w*2.16,.19),edge(a,-w*2,.523),edge(b,-w*2,.523),edge(b,w*2.16,.19),ink,.247*f)
         }
         for(let i=0;i<4;i++){
            let a=h.origin+PI*.5*i,pulse=.51+.38*cos(t*6+i);
            strip(edge(a,.11,.23),edge(a-.038,.633,.26),edge(a,.85+pulse*.354,.346),edge(a+.038,.633,.26),gold,.97)
         }
      }
      // Direction of the actual release. No screen-space arrow: a row of
      // chevrons in the tangent plane bends instantly with the steering input.
      const sx=sin(aim),cz=cos(aim),v=sweet?15.67:6.61,sp=max(23,(h.speed||p.speed)+(sweet?21:7));
      function mark(d,w,dy){
         let q=d/sp;
         return [p.x+d*sx+w*cz,p.y+.724+(v-12*q)*q+dy,p.z-d*cz+w*sx]
      }
      for(let i=0;i<5;i++){
         let u=i*.2,x=4.36+(i+1)*2.193,s=.407+u*.338,alpha=.466+.35*sin(t*12-i*1.154);
         for(let side of [-1,1]){
            strip(mark(x,-side*.025,.09),mark(x+.27,0,.15),mark(x-.38,s*side,.015),mark(x-.77,s*side,-.067),i===0?ivory:k,alpha+.135,.071+alpha*.66)
         }
      }
      geo.setDrawRange(0,n);
      dots.needsUpdate=glow.needsUpdate=true;sheet.visible=true
   }
   return {hide,update}
}
