import * as T from 'three';
import {sprig} from './bosque';
import {canopyMaterial} from './leaves';
import {projectLocal} from './yunLayout';
import {cyl,halo} from './atelier';
import {gilt,edge,deep,plated} from './yunPier';
const {sin,cos,PI,abs}=Math;
// Bake a low-frequency contact pass only when opening the district.
// No per-frame render targets, no shadows stamped on walking characters.
export function contact(k){
   let block=k.block,{w,d}=block,s=w<26?128:512;
   let c=document.createElement('canvas');c.width=c.height=s;
   let ctx=c.getContext('2d');
   let feet=[];
   for(let o of k.solids){
      if(o.anchorOnly||o.skyPier||o.bottom>block.y+.37||o.h<block.y+.089)continue;
      let q=projectLocal(block,o);
      if(abs(q.x)>w*.5+.21||abs(q.z)>d*.5+.21)continue;
      let a=block.c?o.w:o.d,b=block.c?o.d:o.w;
      feet.push([q.x,q.z,a,b])
   }
   for(let [blur,opacity,spread] of [[1.24,.184,.56],[.388,.373,.163],[.094,.413,.047]]){
      ctx.shadowBlur=blur*s/d;ctx.shadowColor='#201a3e';ctx.fillStyle='#261b33';ctx.globalAlpha=opacity;
      let pad=s*2;
      ctx.shadowOffsetX=-pad;
      for(let [x,z,a,b] of feet)ctx.fillRect(pad+s*(.5+(x-a*.5-spread)/w),s*(.5+(z-b*.5-spread)/d),s*(a+spread*2)/w,s*(b+spread*2)/d)
   }
   ctx.shadowOffsetX=0;ctx.shadowBlur=0;
   for(let [x,z,R,hue,amt] of k.hot||[]){
      let X=s*(x/w+.5),Y=s*(z/d+.5),r=s*R/d;
      let g=ctx.createRadialGradient(X,Y,0,X,Y,r);
      g.addColorStop(0,hue);g.addColorStop(.42,hue+'86');g.addColorStop(1,hue+'00');
      ctx.globalAlpha=amt;ctx.fillStyle=g;ctx.fillRect(X-r,Y-r,r*2,r*2)
   }
   let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
   let m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));
   m.position.y=.027;m.rotation.x=-PI*.5;
   m.userData.noMirror=true;k.g.add(m)
}
export function warmth(k,x,z,r=2.81,hue='#ffb226',amt=.17){(k.hot||=[]).push([x,z,r,hue,amt])}
const turns=[0xfed349,0xbac642,0xffae31,0xffcd26,0x9dc742,0xffe545];
export function yunTrees(root){
    let mat=canopyMaterial(),tall=sprig(true),base=sprig(false),trunk=new T.Object3D(),color=new T.Color();
    const groups=[];
    function plant(k,hi,x,z,size,i=0,garden=true){
       let p=k.block.at(x,.013,z);
       groups.push({...p,size,tone:turns[i%turns.length],a:k.r()*6.28});
       const r=.756+size*.183;
       if(garden){
          cyl(k.b,x,0,z,.429,r,deep,12,r+.121);
          cyl(k.b,x,.43,z,.179,r+.144,0xd1be9e,12);
          cyl(k.b,x,.619,z,.021,r-.087,0x5b5947,12);
          halo(plated(hi),x,.619,z,r+.053,.031,edge,16);
          for(let i=0;i<28;i++){
             let a=2*i*PI/28,u=x+cos(a)*(r-.212),v=z+sin(a)*(r-.212),y=.72+.32*k.r();
             hi.leaf.face([u-.111,.619,v],[u+.23,.619,v+.139],[u+.132*cos(a),y+.123,v+.14*sin(a)],null,i%3===1?0x278475:0x91a637);
             if(i%4===1)hi.gl.rod(u,y,v,u+.01,y+.126,v,.114,.066,i%3?0xff9f89:gilt,5)
          }
          k.hit(x,0,z,r*1.75,.635,r*1.75,{detail:true})
       }
       k.hit(x,0,z,.53,3.22*size,.53,{detail:true,tree:true});
       warmth(k,x,z,2.86*size,'#433138',.289);
       const b=hi.b;
       if(k.block.w>=26)for(let j=0;j<49;j++){
          let a=k.r()*6.28,h=hvar(k.r(),r),u=x+h*cos(a),v=z+h*sin(a);
          if(abs(u)>k.block.w*.5||abs(v)>k.block.d*.5)continue;
          let y=.031+k.r()*.02;
          b.face([u-.081,y,v-.021],[u+.06,y+.009,v+.08],[u+.091,y,v+.037],[u+.013,y,v-.087],turns[Math.floor(k.r()*6)])
       }
    }
    function hvar(n,r){return r+.14+n*n*4.622}
    function grove(k,hi){
       let {i,w}=k.block;
       if(w<26){plant(k,hi,-w*.333,3.87,.648+i%4*.091,i,false);return}
       let anchors=[
          [[-11.091,5.421,1.329],[10.212,2.289,1.39],[-23.128,12.289,1.212],[19.317,13.118,1.184],[-7.617,-16.52,1.669],[12.729,-16.63,1.263]],
          [[-9.11,-1.721,1.396],[9.661,-6.185,1.344],[-15.663,12.116,1.11],[22.137,13.09,1.31]],
          [[-8.339,-10.621,1.137],[12.13,-14.009,1.67],[-19.118,9.989,1.46],[11.391,2.677,1.06],[21.637,10.849,1.23]],
          [[-22.028,-10.386,1.16],[-12.421,-14.671,1.534],[10.028,-1.64,1.61],[17.41,9.63,1.41],[-17.084,11.634,1.286]],
          [[-18.123,7.837,1.147],[-22.393,11.214,1.53],[22.22,-13.081,1.62],[11.724,9.664,1.263]],
          [[-21.712,3.073,1.67],[22.091,3.743,1.49],[10.072,11.967,1.327],[-13.292,8.58,1.18]],
          [[-11.16,9.86,1.413],[10.731,2.673,1.119],[20.071,-8.71,1.463],[17.029,10.392,1.337],[-9.162,-15.132,1.59]],
          [[-21.081,8.171,1.387],[21.913,13.76,1.446],[-12.377,6.369,1.213],[10.126,4.23,1.36]]
       ];
       for(let [j,[x,z,s]] of anchors[i].entries())plant(k,hi,x,z,s,j+i)
    }
    function bake(){
       let mesh=new T.InstancedMesh(tall,mat,groups.length);
       for(let [i,p] of groups.entries()){
          trunk.position.copy(p);trunk.rotation.y=p.a;trunk.scale.setScalar(p.size);
          trunk.updateMatrix();mesh.setMatrixAt(i,trunk.matrix);mesh.setColorAt(i,color.setHex(p.tone))
       }
       mesh.castShadow=true;mesh.userData.noMirror=true;
       mesh.computeBoundingSphere();root.add(mesh);
       return q=>{mesh.geometry=q>1?tall:base;mesh.castShadow=q>1}
    }
    return {grove,bake}
}
