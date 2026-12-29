// Geometric, diegetic ribbons for the star circuit. No city geometry is
// reallocated as the gates advance. A new section is drawn under the player.
import * as T from 'three';
import {levelY} from './orbitbook';
const {sin,cos,PI,abs,min,max,hypot}=Math;
const weights=[0x69c6ff,0x53ffe4,0xff69c3],tau=PI*2;
const portal=()=>{
   let u={tick:{value:0},ink:{value:new T.Color()},fade:{value:1},special:{value:0}};
   const mat=new T.ShaderMaterial({
     side:T.DoubleSide,depthWrite:false,transparent:true,uniforms:u,
     vertexShader:`varying vec2 tex;void main(){tex=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
     fragmentShader:`varying vec2 tex;
     uniform float tick,fade,special;
     uniform vec3 ink;
     void main(){
       vec2 v=(tex-.5)*2.;
       float r=length(v);
       float angle=atan(v.y,v.x),sector=fract(angle*1.27324+.025*sin(tick*1.7));
       float dr=abs(r-.784),pix=max(fwidth(r),.0015);
       float ring=1.-smoothstep(.018,.018+pix,dr);
       float soft=exp2(-25.*dr);
       float sh=1.-smoothstep(.10,.10+pix,abs(sector-.5));
       float band=1.-smoothstep(.008,.008+pix,abs(r-.861));
       float di=(1.-smoothstep(.029,.03+pix,abs(r-.863)))*sh;
       float dash=1.-smoothstep(.018,.018+pix,abs(r-.712));
       float sparks=step(.84,fract(angle*1.909859-tick*.657));
       float glare=exp2(-11.*abs(r-.849));
       float q=(abs(v.x)+abs(v.y))+.88*sqrt(abs(v.x*v.y));
       float luster=1.-smoothstep(.23,.28,q+.025*sin(5.6*tick));
       float core=1.-smoothstep(.115,.128,q);
       luster*=1.-special;core*=1.-special;
       float alpha=max(max(ring,luster),max(.48*soft+.291*glare,max(di,band*.87)+sparks*dash));
       alpha+=max(.0,.16-r*r*.27)*(1.-special);
       alpha*=1.-smoothstep(.893,.988,r);
       if(alpha<.01)discard;
       vec3 rgb=mix(ink*(1.45+soft*.87),vec3(1.,.986,.91),max(core,max(di,ring*.459+dash*sparks*.83)));
       gl_FragColor=vec4(rgb,clamp(alpha,0.,1.)*fade);
     }`
   });
   mat.forceSinglePass=true;
   let plane=new T.Mesh(new T.PlaneGeometry(2,2),mat);
   plane.renderOrder=3;
   return {u,plane}
};
const smooth=t=>{let u=min(1,max(0,t));return u*u*(3-2*u)};
export function starpath(layer){
   const root=new T.Group();root.visible=false;layer.add(root);
   let hoops=Array.from({length:3},()=>{let a=portal();root.add(a.plane);return a});
   let home=portal();root.add(home.plane);
   let total=2280,n=0,color=new T.Color(),hot=new T.Color(0xffd44b),white=new T.Color(0xfffde7),blue=new T.Color(0x53ffe0);
   const road=new T.BufferGeometry();
   const points=new T.BufferAttribute(new Float32Array(total*3),3).setUsage(T.DynamicDrawUsage);
   const colors=new T.BufferAttribute(new Float32Array(total*4),4).setUsage(T.DynamicDrawUsage);
   road.setAttribute('position',points);road.setAttribute('color',colors);
   const tint=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,depthWrite:false,transparent:true});
   tint.forceSinglePass=true;
   const light=new T.Mesh(road,tint);
   light.frustumCulled=false;light.renderOrder=2;root.add(light);
   function corner(v,c,alpha){
     points.setXYZ(n,v.x,v.y,v.z);colors.setXYZW(n++,c.r,c.g,c.b,alpha)
   }
   function quad(a,b,c,d,k,l,r=l){
     corner(a,k,l);corner(b,k,l);corner(c,k,r);
     corner(a,k,l);corner(c,k,r);corner(d,k,r)
   }
   function tick(g,d){
     let o=d.step,s=o?.orbit,spot=g.fly.hint.lookout;
     if(!s&&!spot||s?.exit){root.visible=false;return}
     root.visible=true;
     let {p,time:t}=g,j=d.job||spot,m=j.target,dir=j.dir,angle=j.start+dir*(s?.turn||0)*PI/180;
     let wait=spot||o.ready;
     home.plane.visible=wait;
     if(wait){
       home.plane.position.set(p.x,p.y-.042,p.z);home.plane.rotation.x=-PI*.5;
       home.plane.scale.setScalar(2.12);
       home.u.tick.value=t;home.u.ink.value.copy(blue)
     }
     if(spot){
        for(let hoop of hoops)hoop.plane.visible=false;
        light.visible=false;return
     }
     for(let i=0;i<3;i++){
        let hoop=hoops[i],q=o.points[o.index+i];
        if(!q||q.q+s.skips*360-s.turn>(q.out?151:240)){hoop.plane.visible=false;continue}
        const {u,plane}=hoop;
        plane.visible=true;
        const dist=hypot(q.x-p.x,q.z-p.z);
        const c=q.out?hot:color.setHex(weights[q.key+1]);
        u.tick.value=t;u.ink.value.copy(c);u.special.value=+!!q.out;
        u.fade.value=(i?.342:.967)*smooth((dist-.334)/5.491);
        plane.position.set(q.x,q.y+.962,q.z);
        plane.rotation.y=-q.a;
        let scale=q.widen*(q.out?1.096:1.219);
        plane.scale.set(scale,q.out?scale:min(6.35,scale),1)
     }
     n=0;
     if(!s.cut){
        const length=max(0,s.gap)*PI/180,r0=p.swivel?.rad||m.radius,end=s.out?m.radius:s.ring.rho;
        let ink=s.out?hot:color.setHex(weights[s.reel+1]);
        const arc=min(2.687,length),steps=43;
        const point=(u,dx,lift=0)=>{
           let f=arc*u,theta=angle+dir*f;
           let r=r0+(end-r0)*smooth(f/max(.025,length));
           return {x:m.x+(r+dx)*sin(theta),y:levelY(m,r)-1.042+lift,z:m.z-(r+dx)*cos(theta)}
        };
        const section=(u,v,x,width,c,a,dy=0)=>{
           quad(point(u,x-width,dy),point(u,x+width,dy),point(v,x+width,dy),point(v,x-width,dy),c,a)
        };
        const start=wait?.041:.023;
        if(arc>.012)for(let i=0;i<steps;i++){
           let u=start+i*(1-start)/steps,v=start+(i+1)*(1-start)/steps,w=1-abs(u-.28);
           let alpha=(.557+.372*cos(t*6-i*.78))*smooth(u*8);
           section(u,v,0,.784,ink,.149*w);
           if(i%4<3){
              section(u,v,1.173,.0611,ink,.81*w,.081);
              section(u,v,-1.173,.0611,ink,.81*w,.081)
           }
           if(i%4===1&&arc>.32){
              for(let side of [-1,1])quad(point(u,.64*side,.04),point(v,0,.091),point(u+.012,0,.061),point(u-.009,.64*side,.014),white,alpha+.094)
           }
        }
        if(s.out&&s.gap<120){
           let h=j.stop,a=h+PI*.5*dir,x=m.x+m.radius*sin(h),z=m.z-m.radius*cos(h);
           let mark=(v,dx)=>({x:x+v*sin(a)+dx*cos(a),z:z-v*cos(a)+dx*sin(a),y:levelY(m,m.radius)-.83+v*.271-v*v*.004});
           for(let i=0;i<15;i++)for(let side of [-1,1]){
              let k=i*2.26,w=1.41+i*.094;
              quad(mark(k,side*(w+.17)),mark(k,w*side),mark(k+1.83,w*side),mark(k+1.83,side*(w+.17)),hot,.635+.364*cos(i-t*6))
           }
        }
     }
     points.needsUpdate=colors.needsUpdate=true;road.setDrawRange(0,n);
     light.visible=n>0
   }
   return {tick}
}
