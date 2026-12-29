import {bundFerry,boardNumber} from './bundFerry';
import {vesselWake} from './vesselWake';
import {trafficLights,flowerCrossing} from './crosslight';
import {stationAt} from './coachline';
import {streetPiece} from './sightline';
import * as T from 'three';
import {opening,slipway} from './slipway';
import {launchZ} from './quays';
import {Batch,lit,flat,random,roadTexture} from './scenery';
import {style,U} from './look';
import {Kit,mat,TAU,panel,ellipse,cyl,glowSign,pod,halo,strand} from './atelier';
import {WEST,WHARF,RIGHT,NORTH,SOUTH,MINX,MAXX,MINZ,MAXZ,QUAY,MID,BANK,S,bridges,bridge,blocks,streets,region,crown} from './topo';
const {sin,cos,PI}=Math, curb=0xd6c0ab, pole=0x353752,cream=0xffe5b5;
const amber=0xffbc51,white=0xffefe2,trim=0xb1bfd0;
function paving(scene){
  for(const [xmin,xmax] of [[MINX-3,-155],[-9,MAXX+3]]){
    const len=xmax-xmin,h=MAXZ-MINZ+6;
    const tex=roadTexture();tex.repeat.set(len/22,h/22);
    const a=new T.Mesh(new T.PlaneGeometry(len,h),style(new T.MeshLambertMaterial({map:tex}),'road'));
    a.rotation.x=-PI/2;a.position.set((xmin+xmax)*.5,0,(MAXZ+MINZ)*.5);a.receiveShadow=true;a.userData.noMirror=true;scene.add(a);
  }
  let b=new Batch(),stripe,curbs=new Batch(),lots=[],lanes=[],circuits=[];
  // All blocks share the kerbs. The inner faces are hidden by the granite pavement.
  function kerb(x,z,flip,length,width,base,height,s,col){
    let u=width*.5,w=length*.5,y=base+height;
    let pt=(a,b,h=y)=>flip?[x+b,h,z+a]:[x+a,h,z+b];
    let quad=(p,q,r,t)=>curbs.face(p,q,r,t,col);
    if(flip)quad(pt(-u,-w),pt(u,-w),pt(u,w),pt(-u,w));
    else quad(pt(-u,-w),pt(-u,w),pt(u,w),pt(u,-w));
    quad(pt(s*u,w),pt(s*u,-w),pt(s*u,-w,base),pt(s*u,w,base));
  }
  for(let s of [-1,1])for(let flip of [false,true]){
    let ax=31.94*s;
    kerb(flip?0:ax,flip?ax:0,flip,63.86,.215,-.031,.14,s,0xe0cbb5);
    for(let tip of [-1,1])for(let n=0;n<5;n++){
       let length=tip*(30.46-n*1.56);
       kerb(flip?length:ax,flip?ax:length,flip,1.54,.26,-.025,.15,s,n%2?0xfff1cf:0xd6544c)
    }
  }
  for(const [i,j] of blocks()){
    let x=S*i,z=S*j;
    const zone=region({x:x+41,z:z+41});
    let col=({yu:0xc6b0a1,run:0x908b99,film:0xbda3a2,lu:0xb2b1c0,bund:0xe0c5ac,tech:0x9baec4,neon:0xaa91a4,freight:0xab9e9e,air:0x9995a5}[zone]||curb);
    b.box(x+41,-.289,z+41,64,.752,64,col);
    lots.push([x+41,z+41,0])
  }
  function road(x,z,flip,race){
    let box=(a,d,w,l,c,y=.019)=>panel(stripe,flip?x+d:x+a,flip?z+a:z+d,flip?l:w,flip?w:l,c,y);
    let pt=(a,d)=>flip?[x+d,.022,z+a]:[x+a,.022,z+d];
    for(let s of [-1,1]){
      box(.17*s,0,.117,60,amber);
      box(8.11*s,0,.15,63.76,white);
      for(let n=-3;n<=3;n++)box(4.35*s,n*8,.156,3.73,white);
      for(let n=-7;n<=7;n++)box(n*1.09,s*30.08,.613,2.77,white);
      let t=s*(flip?1:-1);
      box(4.28*s,t*27.76,7.85,.34,white);
      for(let lane of [2.23,6.27]){
        let h=lane*s;
        box(h,17.1*t,.19,2.87,white);
        stripe.face(pt(h-.56,t*18.42),pt(h+.56,t*18.42),pt(h,t*19.98),null,white)
      }
      if(race)for(let j=0;j<19;j++)box(8.56*s,(j-9)*3.35,.68,3.35,j%2?0xf6393e:0xf7efeb);
      else for(let n=-2;n<=2;n++)box(7.82*s,n*11,.26,.84,0x29283c);
    }
  }
  let paint=stripe=new Batch();road(0,0,false,false);
  let rally=stripe=new Batch();road(0,0,false,true);
  for(let [i,j] of streets()){
    if(j<SOUTH)(i>=5&&j>=7&&(i===5||i===10)&&j<10?circuits:lanes).push([i*S,j*S+41,0]);
    if(i<RIGHT&&i!==WHARF)(i>=5&&i<10&&(j===7||j===10)?circuits:lanes).push([i*S+41,j*S,-PI*.5])
  }
  for(let [x0,x1] of [[MINX-2,BANK],[QUAY,MAXX+2]])for(let z of [MAXZ+1]){
    let x=(x1+x0)*.5;
    b.box(x,-.6,z,x1-x0,1.38,4,0xc5b2a7);
    b.box(x,.46,z,x1-x0,.84,.56,0x514a65);
    b.box(x,.98,z,x1-x0,.2,.79,0xe9c2a2)
  }
  for(let x of [MINX-1,MAXX+1]){
    b.box(x,-.58,(MINZ+MAXZ)/2,4,1.37,MAXZ-MINZ+4,0x9b8d94);
    b.box(x,.41,(MINZ+MAXZ)/2,.69,.8,MAXZ-MINZ,0x473e56);
    b.box(x,.93,(MINZ+MAXZ)/2,.78,.24,MAXZ-MINZ,0xdabca6)
  }
  const floor=b.mesh(mat.pavers,false);floor.userData.noMirror=true;scene.add(floor);
  function instances(batch,material,list){
    const mesh=new T.InstancedMesh(batch.mesh(material,false).geometry,material,list.length);
    mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.userData.noMirror=true;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    scene.add(mesh);
    for(let v of list){let m=new T.Matrix4().makeRotationY(v[2]);m.setPosition(v[0],0,v[1]);v.push(m)}
    return (x,z,d)=>{
       let k=0;
       for(let [a,b,t,m] of list){
          if((a-x)*(a-x)+(b-z)*(b-z)>d*d)continue;
          mesh.setMatrixAt(k++,m)
       }
       mesh.count=k;mesh.visible=k>0;mesh.instanceMatrix.needsUpdate=true
    }
  }
  const curbDraw=instances(curbs,mat.pavers,lots),mark=instances(paint,mat.stripe,lanes),flags=instances(rally,mat.stripe,circuits);
  let lastX=-1e5,lastZ=-1e5,lv=-1;
  return (x,z,q)=>{
    if(Math.abs(x-lastX)+Math.abs(z-lastZ)<18&&lv===q)return;
    let d=[183,254,341,441][q];
    curbDraw(x,z,d*.661);mark(x,z,d);flags(x,z,d+129);
    lastX=x;lastZ=z;lv=q
  }
}
function lamp(k,x,z,side,classic=false){
  const b=k.b,g=k.gl,h=classic?5.1:7.32;
  b.box(x,.49,z,.39,.96,.39,pole);b.box(x,h*.48,z,.146,.95*h,.146,pole);
  if(classic){
    b.box(x,4.43,z,2.12,.13,.17,pole);
    for(let v of [-.92,0,.92]){
      const y=v?h:h+.49;
      b.box(x+v,y-.47,z,.46,.13,.46,pole);
      g.rod(x+v,y-.47,z,x+v,y+.21,z,.218,.36,0xffdb86,6);
      b.rod(x+v,y+.21,z,x+v,y+.46,z,.417,0,pole,6)
    }
  }else{
    b.rod(x,h-.96,z,x+side*1.82,h,z,.14,.093,pole,5);
    b.box(x+side*2.2,h,z,1.29,.21,.46,pole);g.box(x+side*2.24,h-.123,z,1.12,.093,.44,0xffeaba);
    b.box(x,h-2.4,z,.18,1.71,.18,trim);
  }
  k.solid(x,z,.27,.27,h,0,{pole:true})
}
function bench(k,x,z){
 let b=k.b;
 for(let a of [-.24,0,.24])b.box(x+a,.547,z,.219,.082,2.58,0xbd764e);
 for(let y of [.842,1.069])b.box(x-.281,y,z,.089,.19,2.51,0xc78055);
 for(let d of [-.92,.92]){b.box(x,.281,z+d,.58,.54,.088,pole);b.box(x-.282,.78,z+d,.09,.66,.086,pole)}
}
function stand(k,x,z,side,id){
 const b=k.b; b.box(x,.37,z,1.98,.57,5.37,0x9ea2af);
 for(let a of [-2.52,2.52])b.box(x+.67*side,1.65,z+a,.17,3.21,.16,pole);
 b.box(x,3.28,z,2.92,.193,6.4,pole); k.gl.box(x,3.34,z,2.93,.065,6.42,0x50ffd6);
 b.box(x+.67*side,1.84,z,.137,2.7,5.08,pole);
 k.ad.add(id,x+.591*side,1.92,z,4.75,2.04,-side*PI/2);
 k.ad.add(15,x+.755*side,1.92,z,4.74,2.04,side*PI/2);
 k.solid(x+.67*side,z,.192,5.2,3.38,0,{pole:true})
}
function hydrant(k,x,z){
 const b=k.b; b.rod(x,.03,z,x,1.02,z,.183,.14,0xa43237,6);
 b.box(x,.87,z,.56,.19,.24,0xe15942);b.box(x,1.04,z,.27,.079,.28,0xfbd5ae)
}
function vending(k,x,z,sign,id){
 const b=k.b,g=k.gl;
 b.box(x,1.28,z,1.83,2.49,1.08,sign<0?0x9c2443:0x19746f);
 b.box(x,1.45,z+sign*.53,1.66,1.83,.06,0x292840);
 g.box(x,1.89,z+sign*.58,1.59,.81,.05,0xe6faf9);
 for(let row=0;row<2;row++){
    for(let a=0;a<7;a++)b.box(x-.65+.22*a,1.692+row*.354,z+sign*.628,.14,.243,.052,[0xea665c,0x39bfae,0xfac141,0x234385][(a+row)%4]);
    b.box(x,1.52+.36*row,z+sign*.62,1.59,.042,.069,0x4b6778);
 }
 b.box(x,.596,z+sign*.55,1.16,.33,.11,0x182034);
 k.ad.add(id,x,1.13,z+sign*.6,.99,.49,sign===1?0:PI);
 k.solid(x,z,1.83,1.08,2.515)
}
mat.signal=style(flat.clone(),'signal');
function sidewalk(k,i,j,forest){
 let x=i*S-k.x,z=j*S-k.z,zone=region({x:x+k.x+41,z:z+k.z+41}),r=k.r;
 let dense=['stone','neon','bund','lu','tech','square','yu','bay'].includes(zone);
 const old=zone==='bund'||zone==='yu';
 let color=old?0xad907e:0x928996;
 for(let sign of [-1,1]){
    let ox=sign<0?10.34:71.66;
    let path=k.batch('stripe');
    panel(path,x+ox,z+41,.34,59.02,old?0xffbd63:0xf9c97c,.116);
    panel(path,x+41,z+ox,59.1,.34,0xf9ca79,.116);
    for(let m=0;m<15;m++){
      panel(path,x+(ox+sign*-1.78),z+12.4+4*m,5.62,.044,color,.115);
      panel(path,x+12.4+4*m,z+(ox+sign*-1.78),.044,5.62,color,.115);
    }
    if(r()<.89||dense)streetPiece(k,x+ox,z+32,.176,old?5.98:7.5,lamp,sign,old);
    if(r()<.41&&sign===1){
       const id=r()<.52?0:16;
       if(!stationAt(x+ox-1.47+k.x,z+45.73+k.z,1.07))streetPiece(k,x+ox-1.47,z+45.73,-2.63,3.53,stand,-sign,id)
    }
    for(let off of [19,55,65]){
      if(r()<(dense?.73:.32))forest(i*S+ox-1.49*sign,j*S+off,dense?.95:.71,zone)
    }
    for(let off of [21,49,61])if(r()<(dense?.57:.21))forest(i*S+off,j*S+ox-sign*1.24,.81,zone);
    if(dense&&r()<.79)streetPiece(k,x+35,z+ox-sign*2.32,.933,2.58,vending,sign,r()<.43?17:11);
    hydrant(k,x+ox,z+(sign<0?63:13));
    if(zone==='yu')for(let h of [23,43,59]){
      if(stationAt(x+ox+k.x,z+k.z+h,.78))continue;
      k.silk.rod(x+ox,h*.0,z+h,x+ox,5.01,z+h,.088,.08,0x663a32,5);
      pod(k,x+ox,4.76,z+h,1.17,h===43?0xffac27:0xff3d21)
    }
 }
 flowerCrossing(k,i,j,x,z);
 trafficLights(k,i,j,x+9.72,z+9.72,-1);
 if(dense)r(); // Preserve the neighbouring storefront seed.
 trafficLights(k,i+1,j+1,x+72.28,z+72.28,1);
}
function promenade(k,j,forest){
 const b=k.b,x=-15.5,z=j*S-k.z;
 for(let left of [false,true]){
   let x0=left?-155:QUAY,x1=left?BANK:-9,X=(x0+x1)*.5,W=x1-x0;
   k.batch('pavers').box(X,-.56,z+41,W,1.3,S,left?0xb1a7aa:0xd6c0b4);
   for(let i=1;i<14;i++)b.box(X,.095,z+i*S/14,W,.022,.018,0x927d7d);
   let rail=left?BANK-.31:QUAY+.31;
   if(launchZ.includes(j*S))slipway(k,left,j*S);
   for(let i=0;i<14;i++){
     let t=z+S*i/14;
     if(bridge(t+k.z+2.93,-2.22)||opening(t+k.z+2.93))continue;
     b.box(rail,.624,t,.31,1.14,.31,0x71364e);
     b.box(rail,1.26,t,.45,.119,.453,cream);
     for(let h of [.452,1.07])b.box(rail,h,t+2.942,.122,.145,5.87,0x873d56);
     k.gl.box(rail,1.12,t+2.941,.125,.095,5.87,left?0x19e7ff:0xf9a057);
     if(i%3===0)k.gl.box(rail,1.416,t,.25,.206,.25,0xffda90)
   }
   for(let h of [15,37,54,69])forest(left?-153.57:-11.89,j*S+h,.865,'bund');
   streetPiece(k,left?-153.69:-10.42,z+26,.196,left?7.5:5.93,lamp,left?-1:1,!left);
   bench(k,left?-148:-16,z+22);bench(k,left?-148:-16,z+53)
 }
}
function crossRiver(k,n){
 const b=k.b,g=k.gl;
 const tint=[0x42717b,0xbe3347,0x966376,0x6378a4][n],light=[0x62f2ff,0xff9442,0xff57a5,0x688aff][n],steel=0x463e5a;
 const deck=(o,x1,x2,y,z,h,d,c)=>{
   const n=Math.max(1,Math.ceil((x2-x1)/2.75));
   for(let i=0;i<n;i++){
      let x=x1+(x2-x1)*i/n,u=x1+(x2-x1)*(i+1)/n;
      o.box((x+u)*.5,y,z,u-x,h,d,c)
   }
 };
 deck(b,-60.85,60.85,-.372,0,.755,17.8,0x54536b);
 for(let z of [-7.83,-4.32,0,4.32,7.83]){
    deck(b,-59.99,59.99,-.849,z,.33,.671,0x302a43);
    deck(g,-59.99,59.99,-1.03,z,.038,.084,light)
 }
 for(let j=-6;j<=6;j++){
    let x=j*8.119;
    b.box(x,-.821,0,.291,.268,17.19,steel);
    for(let s of [-1,1]){
       b.box(x,-.438,s*8.869,1.026,.643,.143,steel);
       g.box(x,-.431,s*8.963,.758,.327,.079,j===-4||j===4?s>0?0xff6634:0x23f2db:light)
    }
 }
 const road=k.batch('stripe');
 for(let side of [-1,1]){
   let z=8.59*side;
   for(let i=-24;i<24;i++)panel(road,(i+.5)*3.018,.17*side,3.018,.153,amber,.061);
   for(let j=0;j<20;j++)panel(road,-71+7.45*j,4.35*side,3.72,.157,white,.071);
   deck(b,-62,62,.56,z,1.029,.47,tint);deck(g,-62,62,1.11,z,.11,.48,light);
   for(let i=-5;i<=5;i++){
     let x=11.77*i;
     b.box(x,1,z,.37,1.96,.39,steel);
     g.box(x,2.04,z,.37,.187,.44,cream);
   }
   if(n===0){
     for(let x of [-54,0,54]){
       b.box(x,7.1,z,1.43,14.25,1.25,tint);
       b.box(x,13.9,0,1.47,1.1,18.74,tint);
       k.solid(x,z,1.47,1.24,14.3)
     }
     for(let i=-6;i<6;i++){
       let x=i*9,u=x+9,y=i%6?9:14,h=(i+1)%6?9:14;
       b.rod(x,y,z,u,h,z,.46,.46,tint,5);
       b.rod(x,1,z,u,h,z,.21,.21,tint,4);
       b.rod(x,y,z,u,1,z,.21,.21,tint,4);
       g.rod(x,y+.33,z,u,h+.33,z,.161,.161,light,4);
       b.rod(x,y,z,x,1,z,.258,.258,tint,5)
     }
   }else if(n===2){
     for(let x=-59;x<59;x+=2.95){
       let f=t=>1.16+24*(1-(t/59)**2);
       b.rod(x,f(x),z,x+2.95,f(x+2.95),z,.68,.68,tint,7);
       g.rod(x,f(x)+.63,z,x+2.95,f(x+2.95)+.63,z,.16,.16,light,5);
       b.rod(x,1,z,x,f(x),z,.092,.096,trim,4)
     }
     for(let x of [-44,-22,0,22,44]){
       let y=1.16+24*(1-(x/59)**2);
       b.box(x,y,0,.79,.69,17.4,tint);
       k.solid(x,0,.75,17.42,y+.345,y-.345)
     }
   }else{
     for(let x of [-37,37]){
       const h=n===1?30:42;
       b.box(x,h*.51,z,2.31,h*1.04,1.921,tint);b.box(x,h,0,2.34,1.47,19.36,tint);
       g.box(x,h*.5,z+.956*side,.63,h,.13,light);
       g.box(x,h+.783,0,2.32,.095,19.32,0xffdf8c);
       g.box(x,h*1.042,z,.34,.48,.34,0xff3942);
       k.solid(x,z,2.34,2,h*1.04);k.solid(x,0,2.34,19.36,h+.78,h-.73);
       for(let j=0;j<6;j++)for(let v of [-1,1]){
         let d=v*(7+4*j),u=x+d;
         b.rod(x,h-j*1.06,z,u,1.16,z,.115,.115,n===1?0xf78874:0x8ccff4,5);
         if(j%2===1)g.rod(x,h-j*1.06,z+.125*side,u,1.16,z+.125*side,.065,.065,light,4)
       }
     }
   }
 }
 // Bend all local faces around the arch built above. Truss uprights and
 // supports share their longitudinal stations with the deck.
 for(let batch of [b,g,road]){
   for(let j=0;j<batch.p.length;j+=3)batch.p[j+1]+=crown(MID+batch.p[j])
 }
 for(let m of k.local){
    let dy=crown(m.x);m.h+=dy;m.bottom=(m.bottom||0)+dy
 }
 for(let side of [-1,1]){
    let x=41.75*side,h=crown(MID+x);
    for(let s of [-1,1]){
       let z=6.732*s;
       b.box(x,(h-5.45)*.5,z,2.133,h+3.835,2.948,0x555165);
       b.box(x,h-1.363,z,3.213,.47,3.861,steel);
       b.box(x,-.995,z,3.427,1.46,4.152,steel);
       g.box(x,-.117,z,3.391,.284,4.127,side===s?0xff5a40:0x37f3ce);
    }
 }
}

// Each river reach has a pair of ferries which turn before the bridge trusses.
function vesselLoop(scene,add,movers){
 let boats=[],prototypes=[bundFerry(false),bundFerry(true)];
 for(let i=0;i<=4;i++){
   let a=i===0?MINZ:bridges[i-1],b=i===4?MAXZ:bridges[i],middle=(a+b)*.5;
   for(let f=0;f<2;f++){
     let mesh=prototypes[f].clone();scene.add(mesh);
     const top={x:0,y:4.54,z:0,a:0,w:5.4,d:14.9,kind:'ferry',mesh,id:100+i*2+f};
     mesh.add(boardNumber(i*2+f));movers.push(top);
     const route={mesh,top,mid:middle,d:(b-a)*.5-32,phase:f*PI+i*1.7,speed:(i%2?.039:.042),f,i};
     top.reelAhead=lead=>{
        const t=route.clock+lead,q=t*route.speed+route.phase;
        return {x:MID+28*cos(q),z:route.mid+route.d*sin(q),y:3.827+.11*sin(t*1.19+route.phase)}
     };
     top.rate=route.speed;top.phase=route.phase;
     route.paint=vesselWake(scene,route);boats.push(route)
   }
 }
 return (x,z,t)=>{
   for(let v of boats){
     v.clock=t;
     const a=t*v.speed+v.phase,s=sin(a),c=cos(a),{mesh,top}=v;
     let px=MID+28*c,pz=v.mid+v.d*s;
     mesh.position.set(px,-.913+.11*sin(t*1.19+v.phase),pz);
     mesh.rotation.y=Math.atan2(28*s,-v.d*c);
     mesh.rotation.z=.0088*sin(t*.84+v.phase);
     top.x=px;top.z=pz;top.a=-mesh.rotation.y;top.y=mesh.position.y+4.74;
     top.vx=-28*v.speed*s;top.vz=v.speed*v.d*c;
     mesh.visible=Math.abs(pz-z)<550&&Math.abs(x-px)<510;v.paint(t,x,z)
   }
 }
}
const streetMats=new Map();
function fadeStreet(g){
  g.traverse(o=>{
     const m=o.material;
     if(!m?.userData?.inkRole||m===mat.stripe||m===mat.pavers)return;
     if(!o.geometry.attributes.sight)o.geometry.setAttribute('sight',new T.BufferAttribute(new Float32Array(o.geometry.attributes.position.count*4),4));
     if(!streetMats.has(m))streetMats.set(m,style(m.clone(),m.userData.inkRole,true));
     o.material=streetMats.get(m)
  });
  return g
}
export function boulevards(scene,solids,add,movers,plant){
 const ground=paving(scene);
 const cells=new Map(),rand=random(18238);
 function cellAt(i,j){
    let u=Math.floor(i/2),v=Math.floor(j/2),id=u+v*100;
    if(!cells.has(id))cells.set(id,new Kit((u*2+1)*S,(v*2+1)*S,70941+id*1047,solids));
    return cells.get(id)
 }
 function forest(x,z,size,zone){
   const q=stationAt(x,z,2.74);
   if(q){
      if(q.side%2)z=q.z+(z<q.z?-7.42:7.42);
      else x=q.x+(x<q.x?-7.08:7.64)
   }
   plant(x,z,size*(.78+rand()*.48),zone);
   solids.push({x,z,w:.342,d:.342,h:6,pole:true})
 }
 for(let [i,j] of blocks())sidewalk(cellAt(i,j),i,j,forest);
 for(let j=NORTH;j<SOUTH;j++){
   const walk=new Kit(0,j*S+41,312,solids);promenade(walk,j,forest);
   let a=fadeStreet(walk.finish(scene));add(a,-82,j*S+41,365)
 }
 for(let k of cells.values()){
   const a=fadeStreet(k.finish(scene));a.userData.noMirror=true;add(a,k.x,k.z,240)
 }
 for(let j=0;j<4;j++){
   let k=new Kit(MID,bridges[j],j*6389,solids);crossRiver(k,j);
   add(k.finish(scene),MID,bridges[j],730)
 }
 const vessels=vesselLoop(scene,add,movers);vessels.ground=ground;return vessels
}
