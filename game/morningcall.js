import * as T from 'three';
import {kitten} from './whiskers';
import {morningStalls,pos07} from './mornbook';
import {U} from './look';
const {cos,sin,hypot,min,max,exp,PI}=Math;
// Hand-torn wisps: the double fringe stays sharp at a distance and the
// flow is driven by the replay clock, not by the number of rendered frames.
export function dumplings07(root){
   const indices=[],point=[],uv=[],seed=[];
   function wisp(id,x,h,n){
      const v=morningStalls[id];
      for(let j=0;j<n;j++){
         let a=2.395*j+x,p=pos07(v,x+.207*cos(a),1.902+.169*sin(a),h);
         let i=point.length/3;
         for(let [u,w] of [[-1,0],[1,0],[1,1],[-1,1]]){
            point.push(p.x,p.y,p.z);uv.push(u,w);
            seed.push((j+.271*sin(j*4.95))/n,a)
         }
         indices.push(i,i+1,i+2,i,i+2,i+3)
      }
   }
   wisp(4,-2.741,1.556,5);wisp(4,1.675,1.556,5);
   wisp(5,-.503,1.416,3);
   for(let id of [6,7]){
      const side=morningStalls[id].left;
      for(let j=0;j<3;j++){
        const q=id*3+j,maxH=1.19+.211*((q+1)%2);
        let x=(j-1)*2.184;
        for(let u of [-1,1]){
            let shift=j===1||j===1-side,y=maxH;
            if(q===21&&u===1)y=1.867;
            wisp(id,x+(shift?.116*(j===1?side:-side):0)+u*.485*(shift?.851:1),y,id===7?4:2)
        }
      }
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(point,3));
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   geo.setAttribute('phase',new T.Float32BufferAttribute(seed,2));geo.setIndex(indices);
   geo.computeBoundingSphere();geo.boundingSphere.radius+=1.51;
   const mat=new T.ShaderMaterial({
      uniforms:U,transparent:true,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,
      vertexShader:`uniform float fTime,fCalm;
      attribute vec2 phase;
      varying vec4 flow;varying float mist;
      void main(){
        float t=mix(fTime,1.973,fCalm);
        float u=fract(phase.x+t*(.437+.06*sin(phase.y*2.)));
        float a=phase.y;
        vec3 p=position;
        p.x+=.183*u*u+u*.067*cos(a+3.*u);
        p.z+=.137*u*sin(a*3.7+2.*u);
        p.y+=u*.709;
        vec4 eye=modelViewMatrix*vec4(p,1.);
        eye.x+=uv.x*(.128+.193*u);
        eye.y+=(uv.y-.2)*(.436+.222*u);
        flow=vec4(uv,u,a);
        mist=1.-smoothstep(11.,27.,-eye.z);
        gl_Position=projectionMatrix*eye;
      }`,
      fragmentShader:`varying vec4 flow;varying float mist;
      uniform float fTime,fNight;
      void main(){
          float s=flow.z,t=flow.y,q=flow.x;
          float bend=.242*sin(t*7.5+flow.w+s*3.)+.114*sin(13.*t+flow.w*2.-s);
          float u=abs(q-bend)*1.131;
          vec2 p=vec2(u,(t-.5)*1.81);
          float a=dot(p,p);
          float steam=(1.-smoothstep(.036,.884,a))*.144+
             (1.-smoothstep(.459,.631,a))*.056;
          steam*=smoothstep(0.,.27,s)*(1.-smoothstep(.38,.997,s));
          gl_FragColor=vec4(mix(vec3(1.,.944,.81),vec3(1.,.83,.619),fNight),steam*mist);
          #include <colorspace_fragment>
      }`
   });
   const mesh=new T.Mesh(geo,mat);mesh.renderOrder=3;root.add(mesh);mesh.name='一笼春 · 趁热吃';
   return mesh
}
// 阿珠把挑果子的木凳留给了早市里的猫。放下橘子时会抬爪。
export function orangeCat(parent){
    const cat=kitten(3,2),v=morningStalls[1],p=pos07(v,-1.819,2.021,1.443);
    cat.root.name='阿珠的三花';parent.add(cat.root);
    cat.root.position.set(p.x,p.y,p.z);cat.root.scale.setScalar(.82);cat.root.rotation.y=v.a+.435;
    let lean=0,prev=-2,paw=2,turn=0;
    function frame(t,eye,visitor,active,qty,win){
       if(!(cat.root.visible=(active<0||active===v.id)&&eye.distanceToSquared(cat.root.position)<683))return;
       let dt=min(.091,max(0,t-prev));prev=t;
       if(qty>turn&&active===v.id)paw=0;
       turn=qty;paw+=dt;
       const curious=active===v.id,reach=curious&&paw<1?Math.sin(paw*PI)**2:0;
       const viewer=curious?eye:visitor;
       const dx=viewer.x-p.x,dz=viewer.z-p.z,ang=Math.atan2(dx,dz)-cat.root.rotation.y;
       const glance=max(-.67,min(.73,Math.atan2(sin(ang),cos(ang))));
       const napping=!curious&&hypot(dx,dz)>4.529;
       lean+=(Number(napping)-lean)*(1-exp(-dt*3.142));
       const attend=curious&&(paw<1.95||qty&&sin(t*1.849)>.45);
       cat.pose(t,{rest:.927,nap:lean,look:attend?-.346:win?.285:.081+.108*sin(t*1.374),turn:attend?.672:glance,
          swat:.89*reach,tilt:win?.251*cos(1.43*t):-.133+.115*sin(1.74*t),lean:.238*reach})
    }
    return {cat,frame}
}
