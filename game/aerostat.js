import * as T from 'three';
import {Batch,lit} from './scenery';
import {mat,ellipse} from './atelier';
import {style} from './look';
import {envelopes,airSeat,alignAir} from './lanternair';
const {sin,cos,PI,pow,sqrt,abs,max,min}=Math,tau=2*PI;
const print=[
 ['#ff982d','#ff6235','#ffcf48','#ffedc7','#513848','#359e99'],
 ['#ffd9d5','#ed5875','#ff8b9e','#fff5df','#4f2f54','#75bdac'],
 ['#fff0ce','#e59e2e','#f4ba48','#fff8d9','#80502b','#9fc76b'],
 ['#fff8e6','#266290','#48abcf','#cdf6ef','#2e4679','#e6ad5a'],
 ['#f9432a','#b22741','#ff9432','#fff4ca','#632436','#27c1bc'],
 ['#404470','#2e2459','#829fee','#fff3d6','#ffc96f','#ff8499']
];
function artwork(id){
    const page=document.createElement('canvas');page.width=896;page.height=768;
    let c=page.getContext('2d'),[base,border,second,white,ink,accent]=print[id];
    c.scale(.875,.75);
    const dot=(x,y,w,h,color,a=0)=>{
       c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fillStyle=color;c.fill()
    };
    const shape=(color,...pts)=>{
       c.beginPath();for(let [x,y] of pts)c.lineTo(x,y);
       c.closePath();c.fillStyle=color;c.fill()
    };
    const wave=(x,y,x1,y1,x2,y2,color,w)=>{
       c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x1,y1,x2,y2);
       c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.stroke()
    };
    const diamond=(x,y,r,tint)=>{
       shape(tint,[x,y-r],[x+.17*r,y-.19*r],[x+.731*r,y],[x+.19*r,y+.2*r],[x,y+r],[x-.156*r,y+.187*r],[x-.736*r,y],[x-.167*r,y-.174*r])
    };
    const bud=(x,y,b)=>{
       for(let j=0;j<5;j++){
          let a=j*PI*.4;
          dot(x+b*.61*sin(a),y-b*.62*cos(a),.364*b,.595*b,white,a)
       }
       dot(x,y,.316*b,.316*b,second)
    };
    c.fillStyle=base;c.fillRect(0,0,1024,1024);
    for(let j=0;j<12;j++){
       let x=j*1024/12,w=1024/12;
       let h=[208,157,315,211,171,158][id];
       c.fillStyle=[border,second,base][j%3];
       c.fillRect(x-.51,0,w+1,h);dot(x+w/2,h,w*.5,h*.28,c.fillStyle);
       if(id===2){
          let u=x+w*.5;
          shape(j%2?second:accent,[x,h],[u,h+123],[x+w,h],[u,h-122]);
          if(j%2===0)bud(u,309,23)
       }
    }
    for(let j=0;j<6;j++){
       let x=512/3*j;
       if(id===0||id===1)bud(x,293+31*cos(j*PI),26);
       if(id===5){diamond(x,272+33*sin(j*1.36),32,ink);diamond(x+76,181,23,white)}
       if(id===3||id===4)for(let f=0;f<5;f++){
          const q=x+(f%2)*85.333,b=256+f*36;
          for(let m=0;m<4;m++)dot(q,b,87-m*11,69-m*12,m%2?base:second);
          if(j===0&&f%2===0)for(let m=0;m<4;m++)dot(1024,b,87-m*11,69-m*12,m%2?base:second)
       }
    }
    if(id===3){
       for(let j=0;j<4;j++)for(let k=0;k<2;k++)bud(128+j*256-k*118,471+k*192,32);
       for(let i=-2;i<=2;i++){
          let x=512+i*256,y=565;
          for(let s of [-1,1]){
             wave(x+s*19,y+18,x+s*63,y+54,x+s*105,y-28,border,17);
             wave(x,y,x+s*42,y-84,x+s*83,y-55,second,21)
          }
          shape(accent,[x,y+36],[x+21,y+33],[x,y+85],[x-21,y+33]);
          dot(x,y,32,38,border);dot(x,y,14,24,white)
       }
    }else if(id===2){
       for(let i=-3;i<=3;i++){
          const x=512+i*171,ty=512+(i%2)*25;
          wave(x-31,ty+173,x-8,ty+17,x+31,ty-55,accent,9);
          for(let k=0;k<5;k++){
             let y=ty+k*27;
             for(let t of [-1,1])dot(x+17-10*k+t*21,y,12,32,(k+t)%3?border:second,t*.81)
          }
          dot(x+30,ty-36,12,32,second,.3)
       }
    }else{
       let rabbit=id===1,koi=id===4,night=id===5,y=koi?572:506;
       if(!night&&!koi){
          dot(512,718,325,263,white);
          dot(512,602,228,189,white)
       }
       let pupil=night?white:ink;
       for(let side of [-1,1]){
          let x=512+side*164;
          let b=x+side*32;
          if(koi){
             dot(x,y-38,66,76,white);dot(x,y-36,42,49,ink);dot(x-14,y-51,13,16,white);
             wave(b+23*side,y+73,b+117*side,y+111,b+177*side,y+5,white,12)
          }else{
             if(night)dot(x,y,52,74,ink);
             dot(x,y,rabbit?27:34,rabbit?52:51,night?border:pupil);
             dot(x-7,y-18,10,16,white);
             dot(b+12*side,y+89,53,25,night?accent:'#fc886c',side*.08);
             if(!rabbit)for(let k=0;k<3;k++){
                let q=night?white:ink;
                wave(512+side*261,y+38+k*36,512+side*310,y+33+k*37,512+side*359,y+k*52+14,q,8)
             }
          }
       }
       if(koi){
          dot(512,y+49,67,57,second);dot(512,y+49,42,32,ink)
       }else{
          let a=night?ink:pupil;
          for(let s of [-1,1])wave(512,y+65,512+s*31,y+126,512+s*74,y+76,a,11);
          shape(night?accent:border,[486,y+36],[539,y+36],[512,y+66]);
          if(night)for(let s of [-1,1])diamond(512+s*361,399,43,ink)
       }
       for(let j=0;j<5;j++)diamond(512+(j-2)*103,349+7*(j-2)**2,j===2?45:19,night?ink:accent)
    }
    for(let i=0;i<12;i++){
       let x=i*1024/12,w=1024/12,q=i%2?border:second;
       c.fillStyle=q;c.fillRect(x-.51,819,w+1,212);
       shape(q,[x,820],[x+w*.5,718],[x+w,820]);
       shape(i%2?accent:white,[x+4,821],[x+w*.5,764],[x+w-4,821],[x+w*.5,881]);
       dot(x+w*.5,819,8,14,border)
    }
    for(let [y,h,c0] of [[0,41,border],[93,12,white],[918,17,white],[956,33,border]]){
       c.fillStyle=c0;c.fillRect(0,y,1024,h)
    }
    c.lineWidth=3;
    for(let j=0;j<=12;j++){
        c.strokeStyle='rgba(43,22,66,.14)';
        c.beginPath();c.moveTo(j*1024/12,0);c.lineTo(j*1024/12,1024);c.stroke()
    }
    const map=new T.CanvasTexture(page);map.colorSpace=T.SRGBColorSpace;
    map.wrapS=T.RepeatWrapping;map.anisotropy=4;
    return map
}
const curve=[[5.86,1.68],[6.72,1.83],[8.884,3.42],[11.93,6.46],[15.03,8.982],[17.62,10.47],
   [20.21,11.39],[22.832,11.66],[25.268,11.393],[27.894,10.15],[30.21,8.461],[32.139,6.221],[33.266,3.761],[33.74,1.349]];
function fabric(id){
   const g=new T.BufferGeometry(),p=[],uv=[],idx=[],cl=[];
   for(let [j,[y,r]] of curve.entries()){
      for(let i=0;i<=96;i++){
         let a=tau*i/96,t=(1-cos(a*24))*.5;
         let b=r*(.978+.022*t);
         p.push(b*sin(a),y,b*cos(a));
         uv.push(.5+i/48,(y-5.86)/27.88);
         let v=.789+.207*t;
         cl.push(v,v,v);
         if(i&&j){
            let q=j*97+i;
            idx.push(q-98,q-97,q-1,q-1,q-97,q)
         }
      }
   }
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(cl,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.setIndex(idx);g.computeVertexNormals();
   let m=lit.clone();m.map=artwork(id);m=style(m,'linen');
   let cloth=new T.Mesh(g,m);cloth.receiveShadow=true;
   return cloth
}
const brass=0xe5a654,walnut=0x703a38,ebony=0x252a41,canvas=0xffeac4;
function plume(b,u,v,w,h,spread,c,d){
   let pt=(s,t,r)=>[u+spread*t+w*s,v+h*t,r*(1.-.771*t)];
   for(let q of [-1,1]){
      b.face(pt(-1,0,q*1.782),pt(0,.987,0),pt(1,0,q*1.782),null,c);
      b.face(pt(-.56,.167,q*1.646),pt(0,.743,.6*q),pt(.56,.167,1.646*q),null,d);
      b.face(pt(q,0,1.782),pt(0,.987,0),pt(q,0,-1.782),null,c)
   }
}
function ornament(b,l,id){
    let pal=print[id].map(c=>Number.parseInt(c.substring(1),16));
    const [c,deep,light,cream,dark]=pal;
    ellipse(b,0,33.711,0,1.419,.321,1.419,dark,16,4);
    if(id===0||id===5)for(let s of [-1,1])plume(b,s*5.617,30.048,3.779,6.412,2.533*s,c,id===0?cream:pal[5]);
    if(id===0){
       b.rod(0,33.413,0,0,34.81,0,2.74,4.883,0xfff2d9,24);
       b.rod(0,34.779,0,0,34.962,0,4.883,4.876,deep,24);
       ellipse(b,0,34.94,0,4.86,1.347,4.86,cream,24,6,0,PI/2);
       b.rod(0,33.353,0,0,33.94,0,3.366,3.41,ebony,24);
       for(let s of [-1,1])ellipse(l,0,34.526,s*4.326,.462,.46,.203,0xffcf5a,9,6)
    }
    if(id===1)for(let s of [-1,1]){
        for(let k=0;k<12;k++){
          let f=(a,j,r=1)=>[s*(4.652+4*j+cos(a)*r*2.454*sin(PI*j)),30.144+j*12.11,sin(a)*r*1.574*sin(PI*j)];
          let a=k*tau/12,d=(k+1)*tau/12,m=k%6;
          for(let i=0;i<10;i++){
             let j=i/10,q=j+.1;
             b.face(f(a,j),f(d,j),f(d,q),f(a,q),i>=2&&i<9&&(m===2||m===3)?light:c)
          }
        }
    }
    if(id===4)for(let u of [-1,1]){
       const wing=(x,y,z)=>[u*x,y,z];
       for(let i=0;i<6;i++){
         let a=(i/6-.5)*1.61,h=a+.267;
         let tip=t=>wing(11.1+5.44*cos(t),20.86+8.127*sin(t),2.648*cos(t));
         b.face(wing(10.313,22.14,0),tip(a),tip(h),null,i%2?light:deep);
         b.rod(...wing(10.467,22.11,.0),...tip(a),.198,.083,cream,6)
       }
    }
    const n=id===2||id===3?16:9;
    for(let i=0;i<n;i++){
       let a=i*tau/n,s=(r,y,t=0)=>[r*sin(a+t),y,r*cos(a+t)];
       
       for(let h=7;h<curve.length-1;h++){
          let g=curve[h],u=curve[h+1];
          b.rod(...s(g[1]+.064,g[0]),...s(u[1]+.064,u[0]),.029,.033,cream,4)
       }
       let pt=(m,f=0)=>[sin(a+m*tau/n)*(5.779+.419*f),10.851-1.081*sin(PI*m)-f,cos(a+m*tau/n)*(5.779+.419*f)];
       for(let j=0;j<4;j++){
           let s=j/4,t=s+.25;
           b.rod(...pt(s),...pt(t),.038,.036,walnut,4);
           b.face(pt(s+.021),pt(t-.021),pt((s+t)/2,.991),null,[deep,cream,light,pal[5]][j]);
           l.box(...pt(s),.193,.21,.191,brass)
       }
    }
}
function wicker(id){
   const b=new Batch(),l=new Batch(),f=new Batch(),o=new Batch(),cl=print[id].map(c=>Number.parseInt(c.slice(1),16));
   const colors=[0x9b6538,0xb88042,0xae7436,0xd59454];
   b.box(0,-.572,0,3.689,1.118,3.192,0xad6626);
   b.box(0,.011,0,3.797,.084,3.241,0x97614b);
   b.box(0,-1.011,0,3.779,.138,3.377,ebony);
   for(let i=0;i<16;i++)f.box((i-7.5)*.221,.062,0,.217,.038,3.084,i%2?0xab6443:0xb97848);
   for(let v of [-1,1]){
      const r=1.944*v,t=1.597*v;
      for(let j=0;j<17;j++){
         let y=j*.106-.881;
         f.box(0,y,t,3.742,.106,.112,colors[j%4]);
         f.box(r,y,0,.116,.106,3.247,colors[(j+1)%4])
      }
      b.box(0,.933,t,3.978,.173,.151,walnut);b.box(r,.933,0,.153,.177,3.421,walnut);
      b.box(0,.648,t,3.698,.381,.086,cl[2]);b.box(r,.648,0,.081,.381,3.193,cl[2]);
      for(let i=-4;i<=4;i++)f.box(.398*i,-.069,t+.063*v,.057,1.881,.041,walnut);
      for(let i=-3;i<=3;i++)f.box(r+.073*v,-.069,.397*i,.045,1.891,.076,walnut);
      for(let u of [-1,1]){
         let s=1.857*u;
         b.box(s,-.035,t,.213,2.156,.221,ebony);
         let p=[s,.938,t];
         b.rod(...p,.951*u,4.082,.917*v,.088,.083,ebony,7);
         b.rod(...p,.951*u,1.72,.917*v,.147,.144,walnut,7);
         for(let y of [1.576,1.711])f.rod(1.637*u,y,1.415*v,1.619*u,y+.08,1.406*v,.141,.134,brass,6);
         for(let h of [.876,1.156,1.336])b.rod(s,.978,t,1.192*u*h,6.396,1.072*v,.029,.024,0x412434,4);
         ellipse(f,1.167*u,-.032,1.867*v,.342,.614,.29,colors[3],10,6);
         f.rod(1.167*u,.441,1.865*v,1.183*u,.861,t,.084,.061,0x61402a,5);
         l.box(s,.973,t,.186,.18,.163,0xffc073)
      }
      b.box(0,4.071,.926*v,2.104,.188,.199,ebony);
      b.box(.943*v,4.071,0,.212,.213,1.946,ebony)
   }
   for(let i of [-1,1]){
      let x=i*.38;
      b.rod(x,3.848,0,x,4.401,0,.232,.359,ebony,9);
      b.rod(x,4.41,0,x,4.506,0,.369,.367,brass,9);
      o.rod(x,0,0,x*.78,.724,0,.301,.257,0xff7422,9);
      o.rod(x*.78,.719,0,x*.714,1.526,0,.26,.023,0xffdf64,8);
      o.rod(x,0,0,x*.91,.477,0,.369,.289,0xffeab7,9)
   }
   let flame=o.mesh(mat.lamp,false);
   flame.position.y=4.446;
   let basket=b.mesh(mat.stone),rim=l.mesh(mat.lamp,false),detail=f.mesh(mat.stone);
   return {basket,flame,rim,detail}
}
export function thermals(art){
   const list=envelopes.map(line=>{
      const air=airSeat(line),id=line.coat;
      air.glideHook=true;air.scopeRide=true;
      let root=new T.Group(),ball=new T.Group(),s=new Batch(),e=new Batch();
      ornament(s,e,id);
      let cloth=fabric(id),tassels=s.mesh(mat.silk),gold=e.mesh(mat.lamp,false);
      const {basket,flame,rim,detail}=wicker(id);
      ball.add(cloth,tassels,gold);
      root.add(ball,basket,flame,rim,detail);
      art.scene.add(root);art.movers.push(air);
      art.runtime.push({x:line.x,z:line.z,fn:t=>alignAir(air,t)});
      return {root,ball,air,cloth,tassels,gold,detail,flame,basket}
   });
   art.dynamic((x,z,t,q,chart)=>{
      for(let {root,ball,air,cloth,tassels,gold,detail,flame,basket} of list){
         if(abs(t-air.t)>.0001)alignAir(air,t);
         let d=(air.x-x)**2+(air.z-z)**2;
         root.visible=d<(chart>555?1822:q?986:612)**2;
         if(!root.visible)continue;
         root.position.set(air.x,air.y-.051,air.z);root.rotation.y=-air.a;
         ball.rotation.z=air.tilt;
         const heat=air.heat*(1+.13*sin(t*25.89+air.index));
         cloth.material.userData.burner.value=heat;
         detail.visible=d<(q?158:103)**2;
         basket.castShadow=cloth.castShadow=!!q&&d<166**2;
         flame.scale.y=.214+heat*1.127;flame.visible=gold.visible=d<529*529
      }
   })
}
