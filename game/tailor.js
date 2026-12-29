import * as T from 'three';
const {abs,sin,cos,PI,pow,max,min}=Math;
const signPow=(v,b)=>Math.sign(v)*pow(abs(v),b);
export const vec=(a,b)=>a.map((v,i)=>v-b[i]);
export const add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k);
export const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export const unit=a=>{let d=Math.hypot(...a)||1;return a.map(v=>v/d)};
export const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
export const tau=2*PI;
// The tailor works in millimetres. Every visible part shares one skinned draw call.
// Palette entries below zero can be changed at runtime in the workshop.
export function tailor(palette){
  const pos=[],col=[],uv=[],joints=[],indices=[],skin=[],weights=[],tints=[],brush=[],colors=new Map();
  let joint=0,material=0,paint=null;
  function bone(parent,x,y,z=0){
    joint=joints.length;joints.push([parent,x*.001,y*.001,z*.001]);return joint
  }
  function bind(index){joint=index}
  function feel(type){material=type}
  function weave(fn=null){paint=fn}
  const blank=[1000,970];
  function vertex(a,c,st=blank,link=joint){
    let i=pos.length/3;
    pos.push(.001*a[0],.001*a[1],.001*a[2]);
    if(!colors.has(c))colors.set(c,new T.Color(c<0?palette[-c-1]:c));
    let rgb=colors.get(c);
    col.push(rgb.r,rgb.g,rgb.b);tints.push(c<0?-c:0);brush.push(material);
    uv.push(st[0]/1024,1-st[1]/1024);
    let id=typeof link==='function'?link(a):link;
    if(typeof id==='number'){skin.push(id,0,0,0);weights.push(1,0,0,0)}
    else{skin.push(id[0],id[1],0,0);weights.push(id[2],1-id[2],0,0)}
    return i
  }
  function tri(a,b,c,k){indices.push(vertex(a,k),vertex(b,k),vertex(c,k))}
  function quad(a,b,c,d,k,tc){
    let i=vertex(a,k,tc?.[0]),j=vertex(b,k,tc?.[1]),l=vertex(c,k,tc?.[2]),m=vertex(d,k,tc?.[3]);
    indices.push(i,j,l,i,l,m)
  }
  function lattice(nx,ny,sample,c=0xffffff,mapping=null,link=joint,wrap=false,reverse=false){
    let last,nn=wrap?nx:nx+1;
    for(let i=0;i<=ny;i++){
      let row=[];
      for(let j=0;j<nn;j++){
        let a=sample(j/nx,i/ny,j,i);
        let tint=typeof c==='function'?c(a,j/nx,i/ny,j,i):c;
        row.push(vertex(a,tint,mapping?mapping(a,j/nx,i/ny,j,i):paint?paint(a):blank,link))
      }
      if(last)for(let j=0;j<nx;j++){
        let n=(j+1)%nn;
        if(reverse)indices.push(last[j],row[n],row[j],row[n],last[j],last[n]);
        else indices.push(last[j],row[j],row[n],row[n],last[n],last[j])
      }
      last=row
    }
  }
  // Levels are [height, horizontal radius, depth radius, fore/aft bias, lateral offset].
  function seam(levels,x=0,box=.87,fold=null){
    const sample=y=>{
      let i=1;while(i<levels.length-1&&y>levels[i][0])i++;
      let [l,a,b,c=0,d=0]=levels[i-1],[h,e,f,g=0,k=0]=levels[i],t=T.MathUtils.clamp((y-l)/(h-l||1),0,1);
      return [a+(e-a)*t,b+(f-b)*t,c+(g-c)*t,x+d+(k-d)*t]
    };
    function surface(y,theta,d=0){
      let [a,b,z,q]=sample(y),r=sin(theta),s=-cos(theta);
      let p=[q+(a+d)*signPow(r,box),y,z+(b+d)*signPow(s,box)];
      return fold?fold(p,theta):p
    }
    surface.xy=(l,y,back=false,d=0)=>{
      let [a,b,z,q]=sample(y),t=Math.asin(signPow(T.MathUtils.clamp((l-q)/(a+d),-.999999,.999999),1/box));
      return surface(y,back?PI-t:t,d)
    };
    surface.profile=sample;surface.levels=levels;
    return surface
  }
  function cloth(surface,k,n=20,caps=true,map=null){
    let r=surface.levels,ny=r.length-1;
    lattice(n,ny,(u,v,j,i)=>surface(r[i][0],u*tau),k,map,joint,true);
    if(caps){
      for(let i of [0,ny]){
        let y=r[i][0],a=surface(y,0),b=surface(y,PI);
        let c=typeof k==='function'?k(a,0,i/ny,0,i):k;
        for(let j=0;j<n;j++){
          let left=surface(y,j*tau/n),right=surface(y,(j+1)*tau/n);
          if(i)tri(left,right,mix(a,b,.5),c);else tri(right,left,mix(a,b,.5),c)
        }
      }
    }
    return surface
  }
  function form(x,k,levels,b=.84,n=16,fold=null,caps=true){
    return cloth(seam(levels,x,b,fold),k,n,caps)
  }
  function band(surface,k,y1,y2,d=2,n=20,twist=0){
    lattice(n,1,(u,v)=>surface(y1+(y2-y1)*v+twist*sin(u*tau),u*tau,d),k,null,joint,true)
  }
  function orb(x,y,z,w,h,d,c,n=12,m=8,fn=null){
    lattice(n,m,(u,v)=>{
      const r=PI*(v-.5),a=[x+w*cos(r)*sin(tau*u),y+h*sin(r),z-d*cos(r)*cos(tau*u)];
      return fn?fn(a):a
    },c,null,joint,true)
  }
  function bar(start,end,w,d,c,n=8,up=[0,0,1],box=1){
    let dy=unit(vec(end,start));
    if(abs(dy[2])>.993&&up[2]===1)up=[0,1,0];
    const dx=unit(cross(dy,up)),dz=cross(dx,dy);
    function corner(j,i){
       let point=i?end:start,wx=Array.isArray(w)?w[i]:w,wz=Array.isArray(d)?d[i]:d;
       let a=tau*j/n+(n===4?PI/4:0),scale=(n===4?pow(Math.SQRT2,box):1);
       return add(add(point,dx,scale*wx*signPow(sin(a),box)),dz,-scale*wz*signPow(cos(a),box))
    }
    if(n===4){
      for(let i=0;i<4;i++)quad(corner(i,0),corner(i,1),corner(i+1,1),corner(i+1,0),c)
    }else lattice(n,1,(u,v,j,i)=>corner(j,i),c,null,joint,true);
    for(let i=0;i<2;i++){
      let t=corner(0,i);
      for(let a=1;a<n-1;a++)tri(t,corner(a+i,i),corner(a+1-i,i),c);
    }
  }
  function box(x,y,z,rx,ry,rz,c,b=.38){
    form(x,c,[[y-ry,rx,rz,z],[y+ry,rx,rz,z]],b,8)
  }
  function line(curve,w,c,up=[0,0,1],n=6,h=w){
    // Variable-radius stroke with continuous joints.
    let frames=[];
    for(let i=0;i<curve.length;i++){
      let dir=unit(vec(curve[min(i+1,curve.length-1)],curve[max(0,i-1)]));
      let u=unit(cross(dir,up)),v=unit(cross(u,dir));
      frames.push([u,v])
    }
    lattice(n,curve.length-1,(u,v,j,i)=>{
      let [dx,dz]=frames[i],r=Array.isArray(w)?w[i]:w,z=Array.isArray(h)?h[i]:h;
      return add(add(curve[i],dx,r*sin(u*tau)),dz,z*cos(u*tau))
    },c,null,joint,true)
  }
  function patch(surf,points,c,depth=4,back=true,nu=8,nv=4,rect=null){
    let at=(u,v)=>{
      let a=mix(mix(points[0],points[1],u),mix(points[3],points[2],u),v);
      return surf.xy(a[0],a[1],back,a[2]??depth)
    };
    let st=rect?(a,u,v)=>[rect[0]+rect[2]*u,rect[1]+rect[3]*v]:null;
    lattice(nu,nv,at,c,st)
  }
  function finish(){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    let local=skin.every(i=>i>=0&&i<256&&Number.isInteger(i));
    geo.setAttribute('skinIndex',local?new T.Uint8BufferAttribute(skin,4):new T.Uint16BufferAttribute(skin,4));
    // Each point has at most two influences. Round the second as the exact
    // complement of the first so their sum stays 1 at all elbow angles.
    let mass=new Uint16Array(weights.length),valid=true;
    for(let i=0;i<weights.length;i+=4){
      let a=weights[i];
      if(!(a>=0&&a<=1)){valid=false;break}
      mass[i]=Math.round(a*65535);
      mass[i+1]=65535-mass[i]
    }
    geo.setAttribute('skinWeight',valid?new T.BufferAttribute(mass,4,true):new T.Float32BufferAttribute(weights,4));
    let discrete=brush.every(v=>Number.isInteger(v)&&v>=0&&v<256);
    geo.setAttribute('surface',discrete?new T.Uint8BufferAttribute(brush,1):new T.Float32BufferAttribute(brush,1));
    geo.setIndex(indices);geo.computeVertexNormals();
    return {geo,joints,tints:new Uint8Array(tints)}
  }
  return {bone,bind,feel,weave,vertex,indices,tri,quad,lattice,seam,cloth,form,band,orb,bar,box,line,patch,finish}
}
