import * as T from 'three';
import {ink,cream,ivory,oldGold,red,pine,metal,reed,light,oak,glass,shade,tau} from './setwork';
import {noiseGL,U} from './look';
const {sin,cos,PI,max,min,sqrt,exp,abs}=Math;
const iron=0x384153,wicker=0xd88d46,caramel=0xad4319;
const menuCache=new Map();
// The pinched cap folds in on itself. The bottom becomes a separate,
// toasted lacquer disc, so an overturned bun can really show its crust.
function pleats(kind,close){
 let key=kind*10+Number(close);
 if(menuCache.has(key))return menuCache.get(key);
 let xyz=[],index=[],toast=[];
 const round=kind===1,flat=kind===2;
 const rings=[[.002,-.005,0],[.822,-.001,0],[.921,.127,.014],[.995,.351,.5],[.982,.578,1],[.887,.736,1.2],
  [.77,.853,1.26],[.563,.946,1.4],[.406,1.023,1.79],[.297,1.112,1.81],[.3,1.165,1.4],[.213,1.18,1.25],[.112,1.1,.71],[.009,1.057,0]];
 let N=close?88:36;
 for(let j=0;j<rings.length;j++){
    let [rad,y,p]=rings[j];
    for(let i=0;i<N;i++){
       let q=i*tau/N,turn=11*q-y*4.86;
       let edge=sin(turn)*.5+.5;
       let r=rad*(1-p*.079*edge*edge+.014*sin(q*4-y*1.8)+.016*cos(q*5+y*1.74));
       if(round)r*=1+.039*cos(5*q);
       let h=y+p*.021*(.6*sin(turn+.92)+.339*cos(4*q));
       xyz.push(r*sin(q),h*(flat?.733:round?1.12:1),r*cos(q));
       let fold=1-min(.63,p*.252*edge**3);
       toast.push(fold*(.544+.456*min(1,h*2.27))*(j>=12?.65:1))
       if(j===0)continue;
       const a=(j-1)*N+i,b=(j-1)*N+(i+1)%N;
       index.push(a,b,a+N,b,b+N,a+N)
    }
 }
 let shape=new T.BufferGeometry();shape.setIndex(index);
 shape.setAttribute('position',new T.Float32BufferAttribute(xyz,3));shape.setAttribute('toast',new T.Float32BufferAttribute(toast,1));shape.computeVertexNormals();
 menuCache.set(key,shape);return shape
}
export function eats(k){
 const {bake,box,pad,cyl,rod,ring,at,egg,dark,glow,lamp,cable}=k;
 function scallion(dx,dy,dz,s,i){
    let a=i*3.13+dx;
    const leaf=i%2?0x66c34a:0x2ca86a;
    let c=i%3===2?0xc7e65a:leaf;
    box(dx,dy,dz,.246*s,.082*s,.115*s,c,0,a,.44*cos(i),.13);
    box(dx,dy+.039*s,dz,.24*s,.02*s,.026*s,0xb3d852,0,a,.44*cos(i))
 }
 function bao(x,y,z,s=.055,kind=0,seed=1,stage=2,close=false){
   const cols=[[0xfff7d1,0xffedcb,0xffdc9e],[0xffeacf,0xffcaab,0xffb885],[0xf4f2c3,0xcbe88b,0xb4ce7a]];
   let color=stage<0?0xfff9ed:stage>2?0x8c5437:cols[kind][stage];
   let bottom=stage<1?cream:stage>2?0x5f3220:stage===2?0xaf511a:0xe1a247;
   at(x,y,z,seed*1.91,()=>{
      let h=s*(kind===2?.733:kind===1?1.12:1);
      cyl(0,.002*s,0,.01*s,.97*s,.935*s,0x82401e,0,close?26:14);
      bake(pleats(kind,close),0,.055*s,0,s,s,s,color,11);
      cyl(0,.079*s,0,.15*s,s*.777,s*.928,bottom,12,close?44:15);
      if(close)for(let i=0;i<17;i++){
        let a=i*2.226+seed*.171,r=s*(.18+.65*(i*17%23)/24);
        egg(sin(a)*r,.009*s,cos(a)*r,s*.14,s*.052,s*.092,i%3?shade(bottom,1.46):shade(bottom,.62),12,a)
      }
      if(stage===2||stage===1&&close){
        let n=close?24:9;
        for(let i=0;i<n;i++){
           const a=i*2.4+seed*.613,r=.32+.543*((i*53+seed*11)%71)/70;
           const xx=sin(a)*r*s,zz=cos(a)*r*s;
           let yh=h*(1.178-r*r*.661)+.058*s;
           if(kind===1&&i<3)continue;
           if(i%3===0&&kind!==1)scallion(xx,yh+.019*s,zz,s,i*.38+seed);
           else{
             const rr=.036*s;
             if(close)egg(xx,yh,zz,rr*1.042,rr,rr*1.924,i%5===1?0xf9ecab:ink,0,a,.15,0);
             else box(xx,yh,zz,rr*1.47,rr*1.46,rr*3,ink,0,a)
           }
        }
        if(kind===1){
           // Tiger shrimp tail with pale bands
           egg(.09*s,1.249*h,0,.35*s,.18*s,.15*s,0xfa5337,0,.2,.18,.51);
           egg(.349*s,1.39*h,-.14*s,.204*s,.079*s,.084*s,red,0,.71,.4,.5);
           egg(.366*s,1.403*h,.11*s,.217*s,.086*s,.093*s,red,0,-.76,0,.5);
           for(let i=-1;i<=1;i++)box(i*.094*s,(1.357+.06*i)*h,0,.048*s,.041*s,.189*s,0xffb178,0,0,0,.44)
        }
      }
   });
 }
 function bamboo(x,y,z,s=.206,lid=false,kind=0){
    cyl(x,y+.041,z,.077,s*.974,s,0xe6ad61,reed,32);
    for(let i=0;i<2;i++)cyl(x,y+.005+.061*i,z,.012,s*1.017,s*1.017,wicker,oak,32);
    cyl(x,y+.085,z,.013,s*.92,s*.92,0xb97d4b,reed,26);
    ring(x,y+.086,z,s*.955,.012,0xffd47f,oak,0,PI*.5);
    if(lid){
       for(let i=-6;i<=6;i++){
          const w=s*1.73*sqrt(max(.03,1-i*i/41));
          box(x,y+.096,z+i*s*.136,w,.016,s*.117,i%2?wicker:0xe5b46b,reed)
       }
       ring(x,y+.106,z,s*.2,.013,0xbf7742,reed,0,0,PI)
    }else{
       for(let j=0;j<6;j++){
          let a=j*tau/6;
          bao(x+s*.59*sin(a),y+.094,z+s*.59*cos(a),s*.278,kind,j)
       }
       bao(x,y+.094,z,s*.279,kind,8)
    }
 }
 function plate(x,y,z,s=.153,c=0xfff1cf,stripe=0xe15d32){
    dark(x,z,s*1.36,s*1.17,.459,y+.002);
    const n=34;
    cyl(x,y+.009,z,.017,s*.691,s*.921,c,13,n);
    cyl(x,y+.021,z,.018,s*.915,s,c,13,n);
    ring(x,y+.031,z,s*.99,.005,c,13,0,PI*.5);
    ring(x,y+.032,z,s*.9,.0032,stripe,0,0,PI*.5)
 }
 function sauce(x,y,z,s=.071,food=0x712c1a,tea=false){
    cyl(x,y+.028,z,.052,s*.66,s,ivory,0,18);
    cyl(x,y+.055,z,.006,s*.96,s*.92,food,metal,18);
    ring(x,y+.058,z,s*.99,.003,tea?oldGold:pine,0,0,PI*.5);
    if(!tea)for(let i=0;i<3;i++)scallion(x+.3*s*sin(i*2.35),y+.062,z+.43*s*cos(i*2.35),s*.76,i*4)
 }
 function sticks(x,y,z,a=0,s=.305){
    at(x,y,z,a,()=>{
       box(.085,.012,0,.044,.025,.112,pine,0);
       for(let sign of [-1,1]){
          rod([s*-.58,.012,-sign*.007],[s*.54,.037,-sign*.023],.0036,.0066,0x662d24,oak,8);
          rod([s*.35,.033,-sign*.02],[s*.394,.035,-sign*.021],.0066,.0068,oldGold,metal,8)
       }
    })
 }
 function dinner(x,y,z,a,kind,small=false,dynamic=false){
    at(x,y,z,a,()=>{
       box(0,.004,0,.632,.007,.493,0x823d2b,oak);
       for(let s of [-1,1]){
          box(.314*s,.012,0,.016,.023,.503,0x582f20,oak);
          box(0,.011,.246*s,.628,.022,.014,0x573025,oak);
       }
       plate(-.049,.009,-.04,.173,0xfff3d6,kind===2?pine:0x224f8f);
       if(!dynamic)for(let s of [-1,1])for(let j of [-1,1])bao(-.049+s*.068,.041,-.041+j*.068,.062,kind,s*j+6);
       sauce(.196,.009,.061);
       if(!small){
          cyl(.206,.082,-.119,.142,.055,.067,0x246062,0,20);
          cyl(.206,.153,-.119,.004,.061,.061,0xa25e36,metal,20);
          ring(.206,.154,-.119,.064,.004,ivory,0,0,PI*.5)
       }
       if(!dynamic)sticks(-.023,.009,.161,.041)
    })
 }
 function teapot(x,y,z,r=.097,c=0x246566){
    egg(x,y+.081,z,r,.081,r,c,0);
    cyl(x,y+.154,z,.019,r*.65,r*.626,0xe0a552,metal,19);
    cyl(x,y+.162,z,.012,r*.735,r*.616,c,0,19);
    egg(x,y+.179,z,.018,.017,.018,ink);
    rod([x-.062,y+.087,z],[x-r*1.63,y+.15,z],.045,.019,c);
    ring(x+r*.86,y+.106,z,r*.571,.012,c)
 }
 return {bao,bamboo,plate,sauce,dinner,teapot,sticks,scallion}
}

// A smooth translucent plume with drifting curls. The billboard faces
// the viewer as the camera moves from the counter to the pan.
export function steam(k,x,y,z,w=.22,h=.59,amount=.52,phase=0){
  const mat=k.own(new T.ShaderMaterial({
    depthWrite:false,transparent:true,side:T.DoubleSide,
    uniforms:{clock:{value:phase},strength:{value:amount},span:{value:new T.Vector2(w,h)}},
    vertexShader:`
      varying vec2 q;
      uniform vec2 span;
      void main(){
        q=uv;
        vec4 eye=modelViewMatrix*vec4(.0,.0,.0,1.);
        eye.xy+=vec2(uv.x-.5,uv.y)*span;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader:noiseGL+`
      varying vec2 q;
      uniform float strength,clock;
      void main(){
         float y=q.y;
         float x=q.x-.5-.099*y*sin(clock*1.76+8.*y);
         vec2 v=vec2(x*4.21,y*3.17-clock*1.05);
         float haze=.063+.937*snoise(v+vec2(4.47,.61)*snoise(v*1.36));
         haze*=.38+.62*snoise(v*1.41);
         float a=smoothstep(.0,.279,y)*(1.-smoothstep(.224,1.,y))*(1.-smoothstep(.041,.237+y*.29,abs(x)));
         gl_FragColor=vec4(1.,.888,.72,a*haze*strength);
      }`
   }));
   const mesh=new T.Mesh(k.own(new T.PlaneGeometry(w,h)),mat);
   k.addMesh(mesh,x,y,z);mesh.renderOrder=4;mesh.frustumCulled=false;
   k.animate(t=>{mat.uniforms.clock.value=t+phase});
   return {mesh,amount:v=>mat.uniforms.strength.value=v}
}
export function baoLogo(p,w,h,ink='#ffebbf',bg='#ac3528'){
  p.fillStyle=bg;p.fillRect(0,0,w,h);
  p.lineWidth=7;p.strokeStyle=ink;
  let r=h*.39,s=w*.15;
  p.beginPath();p.arc(s,h*.5,r,0,tau);p.stroke();
  p.beginPath();p.moveTo(s-r*.75,h*.61);
  p.bezierCurveTo(s-r*.7,h*.279,s-r*.1,h*.451,s-r*.22,h*.284);
  p.lineTo(s+r*.19,h*.29);p.bezierCurveTo(s+r*.056,h*.426,s+r*.7,h*.39,s+r*.74,h*.61);p.closePath();p.fillStyle=ink;p.fill();
  p.beginPath();p.moveTo(s-r*.67,h*.685);p.lineTo(s+r*.67,h*.685);p.stroke();
  p.font='900 '+h*.538+'px "Songti SC","STSong","SimSun",serif';p.textBaseline='middle';p.textAlign='center';
  p.fillText('小 满 生 煎',w*.619,h*.437,w*.655);
  p.font='bold '+h*.093+'px Georgia,serif';p.fillText('K A N G L E   L A N E      /      N º  2 7',w*.63,h*.805,w*.622)
}
