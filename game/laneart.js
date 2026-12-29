import * as T from 'three';
import {U} from './look';
import {windCurtain} from './sightline';

// Painted nameplates, lintels, spring couplets and little porcelain house
// numbers are drawn once. The inscriptions stay readable in photo mode.
export const laneNames=[
  '景云里','南雁坊','丹桂里','广福新村','槐荫坊','白露里',
  '小东门里','燕子弄','兰馨坊','瑞芳里','南风巷','石桥里',
  '永平新里','玉兰坊','星辰里','海棠新村','永安里','向阳弄'
];
const verses=[
 ['春风入巷唤新燕','晓日临窗照旧书'],['窗前月满人长聚','弄口花开客自来'],
 ['寻常日子皆成画','细碎光阴总是诗'],['燕子初归衔细雨','梧桐又绿到晴窗'],
 ['一声车铃穿花市','半碗清茶候故人'],['好梦随风过浦江','春潮带雨进人家']
];
let enamel;
const ivory='#ffeab1',wine='#89132a',navy='#143955';
const ink='"Kaiti SC",STKaiti,"Songti SC","Noto Serif CJK SC",serif';
const font='"PingFang SC","Microsoft Yahei",sans-serif';
function atlas(){
   if(enamel)return enamel;
   const map=document.createElement('canvas'),c=map.getContext('2d'),S=2048;
   map.width=map.height=S;
   const fill=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)};
   const text=(x,y,s,t,h,w,type=ink)=>{
      c.fillStyle=t;c.font='900 '+h+'px '+type;c.textAlign='center';c.textBaseline='middle';
      c.fillText(s,x,y,w)
   };
   const border=(q,x,y,w,h,t,l)=>{
      c.strokeStyle=t;c.lineWidth=l;
      c.strokeRect(x+q,y+q,w-2*q,h-2*q)
   };
   for(let i=0;i<18;i++){
      let a=i%4*512,b=Math.floor(i/4)*160;
      fill(a,b,512,160,['#2a3835',navy,'#46353b'][i%3]);
      for(let q of [8,18])border(q,a,b,512,160,'#d4a25c',q===8?6:3);
      for(let t of [-1,1]){
          for(let j of [-1,1]){
             const x=a+256+t*224,y=b+80+j*47;
             fill(x-12,y-11,23,22,'#edb560');fill(x-6,y-6,12,12,'#463139')
          }
      }
      text(a+256,b+86,laneNames[i].split('').join(' '),'#9f6231',103,383);
      text(a+256,b+81,laneNames[i].split('').join(' '),ivory,103,383)
   }
   for(let i=0;i<6;i++)for(let j=0;j<2;j++){
      let x=(i*2+j)*112,b=800;
      fill(x,b,112,768,wine);
      border(7,x,b,112,768,'#dc924c',4);
      fill(x+11,b+10,90,748,['#cc2935','#b7202d','#db3930'][i%3]);
      for(let q=0;q<7;q++){
          let y=b+81+q*101;
          for(let t of [-1,1])fill(x+55+t*41,y-2,3,6,'#ffa55b');
          text(x+57,y+3,verses[i][j][q],'#8e1025',77,83);
          text(x+56,y,verses[i][j][q],'#ffd574',77,83)
      }
   }
   for(let i=0;i<72;i++){
      let a=i%12*168,b=1568+Math.floor(i/12)*80;
      fill(a,b,168,80,i%4===1?'#174760':'#165D76');
      border(5,a,b,168,80,'#d7e7da',3);
      text(a+84,b+44,String(12+i),'#f1f5e1',67,128,font);
      for(let d of [-1,1])fill(a+82+d*71,b+38,5,5,'#96beba')
   }
   // Paper-cut on the two door leaves and a square medallion for the ridge.
   for(let i=0;i<3;i++){
      const x=1344+224*i,b=800;
      fill(x,b,224,224,['#c0232c','#bf1422','#ce1f29'][i]);border(8,x,b,224,224,'#ffb25e',4);
      text(x+112,b+119,['福','春','吉'][i],ivory,171,198)
   }
   // Ventilated compressor grille. It is used only on the shaded rear returns.
   const X=1344,B=1024;
   fill(X,B,704,512,'#c9ced0');
   fill(X+27,B+27,453,453,'#5e646b');
   c.save();c.translate(X+253,B+253);
   const disk=(r,fill)=>{c.fillStyle=fill;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill()};
   disk(215,'#293640');
   for(let j=0;j<4;j++){
      c.fillStyle='#495461';c.beginPath();c.moveTo(0,0);
      c.bezierCurveTo(-83,-32,-127,-151,-25,-185);c.bezierCurveTo(61,-202,64,-157,0,0);c.fill();
      c.rotate(Math.PI*.5)
   }
   for(let i=1;i<12;i++){
      c.beginPath();c.arc(0,0,18.87*i,0,Math.PI*2);c.strokeStyle='#95a4a7';c.lineWidth=5;c.stroke();
      c.save();c.rotate(i*1.571/3);fill(-3,-214,6,428,'#98a4a1');c.restore()
   }
   disk(44,'#b5b9b2');c.restore();
   for(let i=0;i<7;i++)fill(X+504,B+225+i*21,161,9,'#576370');
   fill(X+502,B+91,168,74,'#294e62');text(X+584,B+129,'申江','#ffe9be',54,139,font);
   let tex=new T.CanvasTexture(map);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
   const mat=new T.MeshBasicMaterial({map:tex,side:T.FrontSide,vertexColors:false});
   mat.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,U);
      shader.fragmentShader='uniform float fNight,fSunset;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
         outgoingLight*=vec3(.956,.925,.918)-fNight*vec3(.027,.116,.14);
         outgoingLight+=fSunset*.041*vec3(1.,.291,.041);
         #include <opaque_fragment>
      `)
   };
   return enamel=mat
}
export function laneSigns(){
   let pos=[],uv=[],idx=[];
   function panel(s,x,y,z,w,h,a,b,width,height,rotate=0){
      const c=Math.cos(rotate),d=Math.sin(rotate),k=pos.length/3;
      for(let [i,j] of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]){
          pos.push(...s.pt(x+w*i*c-h*j*d,y+h*j*c+w*i*d,z));
          uv.push((a+width*.5+i*(width-3.91))/2048,1-(b+height*.5-j*(height-3.91))/2048)
      }
      idx.push(k,k+1,k+2,k,k+2,k+3)
   }
   function door(s,x,index,id,way){
      panel(s,x,3.603,.981,1.748,.548,(index%4)*512,Math.floor(index/4)*160,512,160);
      const verse=(index*3+way+id)%6;
      for(let j=0;j<2;j++){
         panel(s,x+(2*j-1)*1.377,1.907,.544,.339,2.465,(verse*2+(1-j))*112,800,112,768)
      }
      const key=index*4+2*id+way;
      panel(s,x+.778,2.911,.706,.507,.242,key%12*168,1568+Math.floor(key/12)*80,168,80);
      if((index+way+id)%3!==1)panel(s,x-.612,2.19,.716,.53,.53,1344+224*((index+id)%3),800,224,224,Math.PI*.25)
   }
   function coil(s,x,y,z,w,h){panel(s,x,y,z,w,h,1344,1024,704,512)}
   function finish(group){
      if(!idx.length)return;
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
      geo.setIndex(idx);geo.computeBoundingSphere();
      let mesh=new T.Mesh(geo,atlas());mesh.name='石库门 · 楣书';group.add(mesh)
   }
   return {door,coil,finish}
}

// A pinned edge or two pegs hold each garment to the sagging wire.
// Wind is applied in the cloth's plane and across it from the same field.
const cotton=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
cotton.onBeforeCompile=s=>{
  Object.assign(s.uniforms,U);
  s.vertexShader='uniform float fTime,fRain,fCalm;attribute vec4 flutter; varying vec3 seam; varying float sunFold;\n'+s.vertexShader.replace('#include <project_vertex>',`
    float u=flutter.x,v=flutter.y;
    seam=vec3(u,v,flutter.w);
    float phase=flutter.z;
    vec2 outDir=uv;
    float time=fTime*(1.-.787*fCalm);
    float gust=(.648+.222*cos(time*1.11+phase*.741))*(1.+.318*fRain);
    float fluttering=sin(4.376*u+time*4.911-v*4.977+phase);
    float a=gust*(.341*sin(time*3.395+phase-v*2.911)+.117*fluttering);
    float fold=sin(16.753*u+v*.697+phase+.942*a);
    sunFold=1.+.139*fold+.114*fluttering*gust;
    transformed.xz+=outDir*((a+.13)*v+fold*.043*(.4+.6*v));
    transformed.xz+=outDir.yx*vec2(1.,-1.)*v*(a*.225);
    transformed.y+=a*a*v*.694+.027*fluttering*v;
    #include <project_vertex>
  `);
  s.fragmentShader='uniform float fNight,fSunset;varying vec3 seam; varying float sunFold;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 tint=diffuseColor.rgb;float u=seam.x,v=seam.y;float mark=seam.z;
    float rim=max(1.-smoothstep(.014,.047,min(abs(.5-abs(u)),abs(.926-v))),.0);
    float design=0.;
    vec2 grid=vec2(u,v)*vec2(5.,6.);
    float aa=1.-smoothstep(.071,.686,max(fwidth(grid.x),fwidth(grid.y)));
    if(mark>.5&&mark<1.5){
       vec2 q=fract(grid);
       design=.221*step(.5,q.y)+.251*step(.5,q.x);
    }else if(mark>1.5&&mark<2.5){
       design=.49*(1.-smoothstep(.049,.093,abs(v-.282)))+.239*(1.-smoothstep(.018,.041,abs(v-.403)));
    }else if(mark>2.5){
       vec2 disk=fract(grid)-.5;
       design=.672*(1.-smoothstep(.139,.195,length(disk)));
    }
    tint=mix(tint,tint*.687,.533*rim);
    tint=mix(tint,vec3(1.,.892,.711),design*aa);
    outgoingLight=tint*sunFold*mix(vec3(.955,.885,.904),vec3(.283,.213,.22),fNight);
    outgoingLight+=vec3(.012,.018,.041)*fNight+vec3(.071,.021,.014)*fSunset;
    #include <opaque_fragment>
  `);
  windCurtain(s)
};
export function laneWind(){
   const pos=[],idx=[],uv=[],fl=[],col=[];
   const colours=[0xffede1,0xff874e,0x4f8b9a,0x246562,0xeecc9f,0xec7869,0xf7bc52,0x2d4c77,0xedf2ce,0x3c99aa];
   function line(t,k,x,y,w){
      const {box,pt,b}=t;
      const base=pt(0,0,0),normal=pt(0,0,1);
      const dx=normal[0]-base[0],dz=normal[2]-base[2];
      const rope=u=>[x+u*w,y-.211*(1.-u*u*4),1.311+.139*u];
      const clip=0xd3a45f;
      for(let s of [-1,1]){
         const [a,h,p]=rope(s*.5);
         box(a,h-.13,p*.492,.077,.109,p+.19,0x90613a,true);
         box(a,h-.389,.131,.16,.522,.192,0x595050,true);
         box(a,h-.162,p,.111,.232,.134,clip,true)
      }
      for(let i=0;i<12;i++){
         let [l,u,n]=rope(i/12-.5),[r,v,w]=rope((i+1)/12-.5);
         b.face(pt(l,u-.036,n),pt(r,v-.036,w),pt(r,v+.025,w),pt(l,u+.025,n),0x59453a);
         b.face(pt(l,u-.036,n),pt(l,u+.025,n),pt(r,v+.025,w),pt(r,v-.036,w),0x59453a)
      }
      const count=w<5?5:6;
      for(let i=0;i<count;i++){
         const seed=113*k+39*i+Math.round(y*16);
         if((k+i)%11===5)continue;
         const [a,h,p]=rope((i+.5)/count-.5);
         const panel=seed%5===1,shirt=!panel&&seed%3!==0;
         const width=w/count*(panel?.904:shirt?.578:.664),height=panel?1.201:.507+(seed%7)*.064;
         const base=colours[seed%10];
         const paint=new T.Color(base);
         const mark=panel?seed%3===2?1:3:shirt?seed%7>2?2:0:0;
         const phase=x*.71+i*.812+p;
         for(let j of [-1,1])box(a+j*width*.367,h-.071,p,.045,.113,.073,clip,true);
         function point(u,v,c=paint){
            let n=pos.length/3;
            pos.push(...pt(a+u*width,h-v*height-.031,p+.031*v));
            col.push(c.r,c.g,c.b);uv.push(dx,dz);fl.push(u,v,phase,mark);return n
         }
         const W=panel?7:4,H=5;
         for(let i=0;i<=W;i++)for(let j=0;j<=H;j++){
            let u=i/W-.5,v=j/H;
            let q=point(u,v+(shirt?Math.max(0,.081*(1.-v*5))*(1.-2*Math.abs(u)):0));
            if(i<W&&j<H)idx.push(q,q+1,q+H+2,q,q+H+2,q+H+1)
         }
         if(shirt){
            for(let s of [-1,1]){
               let q=point(s*.499,.001);point(s*.823,.093);point(s*.741,.433);point(s*.498,.33);
               idx.push(q,q+1,q+2,q,q+2,q+3)
            }
         }
      }
   }
   function finish(g){
      if(!idx.length)return;
      const geo=new T.BufferGeometry();
      geo.setIndex(idx);
      for(let [name,values,size] of [['position',pos,3],['uv',uv,2],['flutter',fl,4],['color',col,3]])geo.setAttribute(name,new T.Float32BufferAttribute(values,size));
      geo.computeBoundingSphere();geo.boundingSphere.radius+=.875;
      const mesh=new T.Mesh(geo,cotton);mesh.name='里弄 · 晒衣竹';g.add(mesh)
   }
   return {line,finish}
}
