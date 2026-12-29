import * as T from 'three';
import {Kit,mat,TAU,ellipse,cyl,halo,glowSign,panel,sin,cos} from './atelier';
import {tileDist,indexSolids,S,minmax} from './topo';
const ctrl=[
 [574,0,820],[491,0,820],[427,9.8,818],[378,15,785],[366,18,711],[394,21,645],
 [468,17,613],[567,13,614],[673,15,623],[746,20,670],[810,25,659],[855,23,699],
 [861,19,779],[807,13.4,818],[730,8.7,820],[656,0,820]
];
const C=new T.CatmullRomCurve3(ctrl.map(p=>new T.Vector3(...p)),true,'centripetal');C.arcLengthDivisions=1200;
const N=360,{PI,abs,hypot}=Math;
const dark=0x282a41,steel=0x53617b,cream=0xffe6bf,pink=0xf6386d,lava=0xff5931,foam=0x34faff;
export const HALF=9.25;
const verts=[],cuts=[],wrap=(a,n)=>((a%n)+n)%n;
function frame(t){
   let u=wrap(t,N)/N,p=C.getPointAt(u),d=C.getTangentAt(u);
   let q=Math.hypot(d.x,d.z);
   let y=Math.max(0,p.y);
   if(p.z>818&&p.x>=490&&p.x<=656)y=0;
   return {x:p.x,z:p.z,y:y+.115,slope:d.y/q,fx:d.x/q,fz:d.z/q,roll:0}
}
let lap=0;
for(let i=0;i<N;i++)verts.push(frame(i));
for(let i=0;i<N;i++){
   const a=verts[i],b=verts[(i+1)%N],c=verts[wrap(i-2,N)],d=verts[wrap(i+2,N)];
   const l=hypot(a.x-b.x,a.z-b.z);
   a.roll=minmax((c.fx*d.fz-c.fz*d.fx)*-.33,-.126,.126)*minmax((a.y-2)*.2,0,1);
   cuts.push({x:(a.x+b.x)/2,z:(a.z+b.z)/2,w:abs(a.x-b.x),d:abs(a.z-b.z),y:a.y,s:lap,a,b,l,i});
   lap+=l
}
const look=indexSolids(cuts,()=>true,19,25);
export const trackLength=lap;
export const arc=verts;
export const stripZones=[.175,.423,.706,.863];
export const finishPoint={x:568,z:820,y:.115,a:-PI/2};
function interpolate(c,f,lat=0){
 let {a,b}=c,t=(k)=>a[k]+(b[k]-a[k])*f,fx=t('fx'),fz=t('fz'),roll=t('roll');
 return {x:t('x')-lat*fz,z:t('z')+lat*fx,y:t('y')+roll*lat,a:Math.atan2(fx,-fz),fx,fz,
          slope:t('slope'),roll,i:c.i,s:c.s+f*c.l,lateral:lat}
}
export function sampleTrack(s,lane=0){
   let t=wrap(s,lap),i=Math.min(N-1,Math.floor(t*N/lap));
   while(i>0&&cuts[i].s>t)i--;
   while(i<N-1&&cuts[i+1].s<t)i++;
   const c=cuts[i];return interpolate(c,(t-c.s)/c.l,lane)
}
export function roadNear(x,z,max=17){
   let best=max*max,pick=null,k=0,lat=0;
   if(x<325||x>905||z<571||z>866)return null;
   for(let cut of (max<=19?look(x,z):cuts)){
     let a=cut.a,b=cut.b,u=b.x-a.x,v=b.z-a.z;
     let f=minmax(((x-a.x)*u+(z-a.z)*v)/(cut.l*cut.l),0,1);
     let dx=x-a.x-u*f,dz=z-a.z-v*f,d=dx*dx+dz*dz;
     if(d<best){best=d;k=f;pick=cut;lat=(u*dz-v*dx)/cut.l}
   }
   return pick?interpolate(pick,k,lat):null
}
export function laneDistance(s,target=0){
   return wrap(s-target+lap*.5,lap)-lap*.5
}
export function trackLevel(x,z,feet,car=false){
 const a=roadNear(x,z,car?HALF+1.91:HALF+.14);
 if(!a)return null;
 if(a.y<.7||feet+.55>=a.y)return a;
 return null
}
export function trackGround(c){
 const a=roadNear(c.x,c.z,HALF+2.9);
 if(!a||!c.deck&&a.y>1.03||c.deck&&a.y>(c.deck.y||0)+2.23)return null;
 const edge=HALF-1.47;
 if(abs(a.lateral)>edge){
    if(a.y<.5)return null;
    let push=a.lateral-minmax(a.lateral,-edge,edge);
    c.x+=push*a.fz;c.z-=push*a.fx;
    if(abs(c.speed)>4){
       let angDiff=Math.sin(c.a-a.a);
       c.speed*=1-.08*abs(angDiff);
       let dot=Math.cos(c.a-a.a);
       c.a-=minmax(angDiff*Math.sign(dot)*.22,-.26,.26)
    }
    if(c.slip)c.slip*=.57;
    a.hit=true
 }
 return a
}
function offset(v,r=0,y=0){return [v.x-v.fz*r,v.y+y+v.roll*r,v.z+v.fx*r]}
export function raceway(scene,solids,add){
 const triggers=[],piers=[];
 for(let block=0;block<12;block++){
   let k=new Kit(0,0,858+block*777,solids);
   let b=k.b,g=k.gl,paint=k.batch('stripe');
   for(let j=0;j<30;j++){
     let i=block*30+j,v=verts[i],q=verts[(i+1)%N],pct=cuts[i].s/lap;
     let a=(r,y=0)=>offset(v,r,y),e=(r,y=0)=>offset(q,r,y);
     let deck=(m,r,u,y,h,c)=>m.face(a(r,y),a(u,h),e(u,h),e(r,y),c);
     const end=v.y<.61&&q.y<.61,wide=HALF,violet=pct>.432&&pct<.736;
     let hue=violet?0xac65ff:pct>.145&&pct<.334?foam:lava;
     deck(b,-wide,wide,0,0,violet?0x494059:0x48465b);
     deck(b,-wide,wide,-.897,-.897,dark);
     deck(paint,-.14,.14,.033,.033,cream);
     for(let side of [-1,1]){
       let r=wide*side;
       deck(b,r,r,-.896,0,steel);
       deck(paint,r,r-1.14*side,.026,.026,i%2?0xfff3cf:0xfc3334);
       if(i%3!==0)deck(paint,4*side,4.17*side,.023,.023,cream);
       if(!end){
         deck(b,r,r,0,.86,steel);
         deck(b,r,r-side*.39,.895,.895,0x817c8d);
         deck(g,r+side*.098,r+side*.098,.58,.83,hue);
         deck(g,r-side*.17,r-side*.17,.62,.85,hue);
         if(i%3===0)b.rod(...a(r,-.54),...a(r,1.04),.12,.12,0xb6adc4,5)
       }
       if(i%11===0&&!end){
          b.rod(...a(r,.84),...a(r,6.71),.104,.088,steel,5);
          b.rod(...a(r,6.63),...a(r-2.67*side,7.43),.145,.116,dark,5);
          g.rod(...a(r-1.82*side,7),...a(r-3.41*side,7.37),.093,.08,cream,5)
       }
       if(stripZones.some(t=>Math.abs(t-pct)<.008)){
         // Three narrow acceleration chevrons, tangent to the surface.
         let l=r*.809;
         g.face(a(l,.043),a(l*.88,.043),e(0,.042),e(l*.16,.042),foam)
       }
     }
     if(v.y>3.61&&i%5===1&&tileDist(v.x)>12.68&&tileDist(v.z)>12.66){
         b.box(v.x,v.y*.5-.46,v.z,2.77,v.y-.76,2.77,0x82818f);
         b.rod(...a(0,-4.43),...a(-6.32,-.77),.57,.88,0x9994a0,6);
         b.rod(...a(0,-4.43),...a(6.32,-.77),.57,.88,0x9994a0,6);
         b.box(v.x,.61,v.z,3.24,1.24,3.24,0x393c5d);
         k.solid(v.x,v.z,2.93,2.93,v.y-.62,0,{support:true});
         piers.push([v.x,v.z])
     }
     if(i%4===0&&v.y>4.19){
        // Ignore these small grappling sockets for vehicle and walker collision.
        for(let s of [-1,1]){
           let [x,y,z]=a(s*9.27,.88);
           k.solid(x,z,.16,.16,y,y-1.11,{anchorOnly:true})
        }
     }
     if((pct>.325&&pct<.439)||(pct>.624&&pct<.713)){
       for(let side of [-1,1]){
         const r=9.46*side;
         b.rod(...a(r,0),...a(r,6.11),.284,.238,dark,6);
         b.rod(...a(r,6.11),...a(r*.62,8.49),.218,.221,steel,6);
         b.rod(...a(r*.62,8.49),...a(0,8.78),.226,.244,dark,6);
         if(i%2===0){
           g.rod(...a(r-.21*side,.93),...a(r-.21*side,6.25),.118,.116,side>0?pink:hue,4);
           g.rod(...a(r-.21*side,6.25),...a(r*.61,8.24),.115,.115,side>0?pink:hue,4);
           g.rod(...a(r*.61,8.24),...a(0,8.54),.119,.119,side>0?pink:hue,4)
         }
         deck(b,r*.64,.01*side,8.49,8.78,dark)
       }
     }
   }
   let tile=k.finish(scene),pos=verts[block*30+15];
   add(tile,pos.x,pos.z,507)
 }
 // Low start/finish section on street level, accessible from both directions.
 const start=new Kit(567,820,42,solids),b=start.b,g=start.gl;
 for(let s of [-1,1]){
   let z0=s*11.83;
   start.box(0,0,z0,1.84,10.22,1.73,dark);
   g.box(.93,5.14,z0,.14,9.88,1.15,pink);
   b.box(0,9.28,0,1.65,2.12,24.83,dark);
   g.box(0,8.23,0,1.838,.146,24.51,s<0?pink:foam);
   glowSign(start,8,s*.98,9.61,0,11.67,3.04,s*PI*.5);
   for(let j=0;j<4;j++){
     let z=s*(7.95+j*.781);
     g.box(.914,9.47,z,.176,.397,.49,j%2?lava:cream)
   }
 }
 for(let j=0;j<22;j++)for(let i=0;i<4;i++)panel(start.batch('stripe'),i*.76-1.28,j*.76-8.11,.761,.761,(i+j)%2?cream:0x2d244a,.181);
 start.solid(0,0,1.84,24.94,10.34,8.29,{detail:true});
 add(start.finish(scene),567,820,373)
}

