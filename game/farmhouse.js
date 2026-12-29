import {basis,festival} from './waterside';
import {beam,tau} from './tillage';
import {roofArc} from './eaves';
import {disk,hoop} from './veranda';
import {tablet} from './waymarks';
import {hillside} from './estuary';
const {min,max,abs,cos,sin,PI,hypot,round}=Math;
const porcelain=0xffebc4,amber=0xffb752,metal=0x394864,drop=0x8adfe4,wood=0x6f3e34,maroon=0x982e20,iron=0x39404b;
const roofs=[0x344561,0xb84c32,0x3d6a77,0x3c776b,0x923d3d,0x354253];
const walls=[0xffebcc,0xf7c572,0xf2ead3,0xeae9df,0xffc4a5,0xffecb7];
const bands=[0xe45141,0x258e9c,0x348963,0xea9541,0xbc4249,0x354471];
export function level(art,x,z,w,d,extend=.151){
   let low=999,high=-99;
   for(let i of [-1,0,1])for(let j of [-1,0,1]){
      let v=hillside(x+i*w*.5,z+j*d*.5);
      low=min(low,v);high=max(high,v)
   }
   let y=high+extend,b=art.layer(x,z,'clinker',579);
   art.growth.mow(x,z,w*.5+.198,d*.5+.198);
   art.growth.occlude(x+.472,z+.331,w*.527,d*.547,.87,4.16);
   b.box(x,(low+y)*.5-.173,z,w,y-low+.346,d,0x908078);
   b.box(x,y-.1,z,w+.134,.191,d+.134,0xbebbb2);
   art.solid(x,z,w,d,y,low-.26,{stairs:true,detail:true});
   return y
}
export function countryHome(art,x,z,w,d,a,sign,style,floors=2){
   let o=basis(x,z,a),{cuboid:box,quad,xyz,twist}=o;
   let y=level(art,x,z,twist?d+1.32:w+2.06,twist?w+2.06:d+1.32);
   let k=art.layer(x,z,'stone',838),b=art.layer(x,z,'stone',214),r=art.layer(x,z,'clay',832);
   let l=art.layer(x,z,'lamp',478),f=art.layer(x,z,'glass',359);
   let rise=2.79+d*.072,h=3.887,e=y+floors*h,peak=e+rise,rx=w/2+.697,rz=d/2+.87;
   const main=walls[style],c=roofs[style],accent=bands[style];
   box(k,0,y+(e-y)*.5,0,w,e-y,d,main);
   box(k,0,y+.46,0,w+.17,.94,d+.19,0x978377);
   box(k,0,e-.212,0,w+.201,.428,d+.269,wood);
   if(floors===2)box(k,0,y+h-.015,0,w+.222,.164,d+.208,c);
   for(let v of [-1,1]){
      let top=(u,t)=>xyz(rx*u,e+roofArc(rise,t),v*rz*t);
      for(let i of [0,.5]){
         r.face(top(-1,i),top(-1,i+.5),top(1,i+.5),top(1,i),c);
         for(let u of [-1,1]){
            let g=t=>xyz(u*w/2,e+roofArc(rise,t),v*t*rz);
            k.face(xyz(u*w/2,e-.08,0),g(i),g(i+.5),xyz(u*w/2,e-.08,v*rz*(i+.5)),main);
            k.rod(...top(u,i),...top(u,i+.5),.145,.139,porcelain,5)
         }
      }
      box(k,0,e,v*rz,rx*2+.13,.212,.223,wood);
      box(l,0,e-.079,v*(rz+.112),rx*1.996,.056,.059,amber);
      let sz=d/2,sgn=v>0&&sign!==null;
      for(let u of [-1,1]){
         box(k,u*(w*.5-.135),(y+e)/2,v*sz,.331,e-y,.287,c);
         box(k,u*w*.5,e+.781,v*.59,.148,1.367,.074,c)
      }
      for(let j=0;j<floors;j++){
         let cnt=round(w/3.25);
         if(!(cnt%2))cnt++;
         let p=(cnt-1)/2;
         for(let i=-p;i<=p;i++){
            let u=i*(w-3.734)/(cnt-1),v0=sz+.038;
            const door=i===0&&j===0;
            if(door){
               box(k,u,y+1.317,v*v0,2.118,2.689,.199,wood);
               for(let dx of [-1,1]){
                  box(b,u+.46*dx,y+1.717,v*(v0+.115),.813,1.403,.042,0x344458);
                  box(b,u+.17*dx,y+1.173,v*(v0+.159),.07,.659,.089,amber);
                  box(b,u+1.234*dx,y+1.73,v*v0,.146,1.732,.116,maroon)
               }
               continue
            }
            let cy=y+h*j+1.917;
            box(k,u,cy,v*v0,1.854,1.819,.166,wood);
            let lit=((style+11*(i+9)+j*2+v)%5)<2;
            box(lit?l:f,u,cy,v*(v0+.085),1.659,1.611,.05,lit?0xffba60:0x729aaa);
            box(b,u,cy,v*(v0+.153),.079,1.641,.061,metal);
            box(b,u,cy+.214,v*(v0+.151),1.673,.095,.061,metal);
            box(b,u,cy-.91,v*(v0+.166),2.021,.141,.364,porcelain);
            if(j>0){
               box(b,u,cy-.739,v*(v0+.462),1.588,.339,.373,accent);
               for(let m=-2;m<=2;m++)box(b,u+m*.278,cy-.509,v*(v0+.48),.297,.213+sin(m+u)*.143,.32,m%2?0x6e962c:0x669955)
            }
         }
      }
      for(let j=0;j<floors;j++){
         let hy=y+h*j+2;
         for(let u of [-1,1]){
            box(k,u*(w/2+.039),hy,v*d*.237,.155,1.903,1.872,wood);
            box(f,u*(w/2+.135),hy,v*d*.237,.064,1.724,1.741,0x698998);
            box(b,u*(w/2+.165),hy,v*d*.237,.119,.083,1.738,wood)
         }
      }
      if(sgn){
         const awning=sz+2.58;
         let width=w-.651,top=y+3.261;
         for(let i=0;i<15;i++){
            let a=width*(i/15-.5),b=a+width/15;
            let tarp=i%2?porcelain:accent;
            k.face(xyz(a,top+.487,sz),xyz(a,top,awning),xyz(b,top,awning),xyz(b,top+.487,sz),tarp);
            quad(k,(a+b)*.5,top-.176,awning,width/15,.361,tarp)
         }
         o.solid(art,0,top+.212,(awning+sz)/2,width,awning-sz,top-.26,{roof:true,detail:true});
         for(let u of [-1,1]){
            let pin=u*(width/2-.241),off=awning-.218,[px,,pz]=xyz(pin,0,off);
            let h=hillside(px,pz);
            box(k,pin,(top+h)*.5-.123,off,.157,top-h+.31,.156,wood);
            box(b,pin,h+.083,off,.342,.47,.368,iron);
            festival(b,l,...xyz(u*(width/2-.783),top-.829,awning-.251),.31,0xff7751);
            box(b,u*(width/2-.134),top-.29,awning-.239,.124,.219,.549,maroon)
         }
         tablet(art,sign,...xyz(0,top+.117,awning+.184),5.347,1.318,a)
      }
   }
   box(k,0,peak,0,rx*2+.332,.357,.381,c);
   box(k,0,peak+.186,0,rx*2+.433,.176,.224,porcelain);
   let u=w*.31,v=-d*.21;
   box(k,u,peak-.21,v,1.218,2.194,1.139,0x90604a);
   box(k,u,peak+.859,v,1.442,.31,1.323,iron);
   box(b,u,peak+1.373,v,.126,.962,.126,metal);
   for(let i of [-1,1])box(b,u,peak+1.626,v+.167*i,.98,.05,.054,metal);
   o.solid(art,0,peak+.153,0,w+.487,d+.476,y-.16,{roof:true,ridge:{twist,a:rx,b:rz,rise,curl:.0}});
   return {x,y,z,o,peak}
}
// An enameled water tower and a family of corrugated granaries. The walkway
// and the roof lip are solid surfaces and can both be grabbed during a swing.
export function hopper(art,x,z,r,h,tank,sign=null,accent=0xd64238){
   const y=level(art,x,z,r*1.963,r*1.963),deck=y+h,foot=y+h*(tank?.632:.16);
   const k=art.layer(x,z,'metal',917),b=art.layer(x,z,'stone',334),l=art.layer(x,z,'lamp',624);
   const edge=art.layer(x,z,'metal',251);
   let c=tank?porcelain:0xc8d3db;
   const arc=(k,t,v=1)=>[x+r*v*cos(k),t,z+r*v*sin(k)];
   let n=tank?8:12;
   for(let i=0;i<n;i++){
      let a=i*tau/n,d=(i+1)*tau/n;
      k.rod(...arc(a,y,.953),...arc(a,foot,.893),tank?.237:.252,.227,metal,6);
      let m=tank?3:1;
      for(let j=0;j<m;j++){
         let s=y+(foot-y)*j/m,t=y+(foot-y)*(j+1)/m;
         let w=.95-.06*j/m;
         k.rod(...arc(a,s,w),...arc(d,t,w-.012),.098,.087,metal,4);
         k.rod(...arc(d,s,w),...arc(a,t,w-.012),.092,.087,metal,4);
         b.rod(...arc(a,t,w-.012),...arc(d,t,w-.012),.071,.077,accent,5)
      }
   }
   k.rod(x,foot-h*.079,z,x,foot,z,.11*r,r,metal,18);
   k.rod(x,foot,z,x,deck,z,r,r,c,24);
   for(let i=0;i<4;i++){
      let top=foot+(deck-foot)*i/3;
      k.rod(x,top-.146,z,x,top+.126,z,r+.047,r+.047,tank?metal:0x8d95a1,24)
   }
   let ySign=deck-min(h*.147,4.25);
   k.rod(x,ySign-.951,z,x,ySign+.923,z,r+.073,r+.073,accent,24);
   if(!tank)for(let i=1;i<17;i++){
      let v=foot+(deck-foot)*i/17;
      if(abs(v-ySign)<1)continue;
      edge.rod(x,v-.061,z,x,v+.044,z,r+.037,r+.036,0xa2aeb2,22)
   }
   if(sign!==null)for(let t of [0,PI])tablet(art,sign,x,ySign,z+(r+.197)*cos(t),5.913,1.525,t);
   let crown=deck+r*.522;
   k.rod(x,deck,z,x,crown,z,r+.169,r*.24,accent,24);
   k.rod(x,crown,z,x,crown+.598,z,r*.257,r*.257,metal,12);
   disk(k,x,crown+.599,z,r*.258,porcelain,12);
   k.rod(x,crown+.584,z,x,crown+2.157,z,.09,.079,iron,7);
   l.box(x,crown+2.286,z,.311,.274,.315,0xff4024);
   const walk=deck-.253;
   hoop(k,x,walk,z,r+.812,.286,.938,metal,24);
   hoop(l,x,walk-.074,z,r+.818,.118,.071,tank?amber:drop,24);
   for(let i=0;i<20;i++){
      let p=i*tau/20;
      const v=1+.69/r;
      b.rod(...arc(p,walk,v),...arc(p,walk+1.134,v),.051,.051,metal,4);
      b.rod(...arc(p,walk+1.126,v),...arc(p+tau/20,walk+1.126,v),.062,.062,porcelain,5)
   }
   for(let i of [-1,1])k.box(x+r+.291,(y+deck)*.5,z+i*.431,.091,h,.074,accent);
   for(let i=.31;i<h;i+=.414)b.box(x+r+.294,y+i,z,.092,.057,.876,metal);
   art.solid(x,z,r*1.784,r*1.784,crown+.23,foot-.079*h,{roof:true});
   art.solid(x,z,r*1.941,r*1.941,walk,walk-.345,{roof:true});
   art.pole(x,z,tank?1.214:1.918,foot+.174,y);
   art.anchor(x,crown+2.211,z);
   return {x,z,y,h,deck,crown}
}
export function catwalk(art,a,b){
    let y=min(a.deck,b.deck)-1.035;
    let k=art.layer(a.x,a.z,'metal',712),l=art.layer(a.x,a.z,'lamp',472);
    const d=hypot(a.x-b.x,a.z-b.z);
    let n=round(d/2.55),dx=(a.z-b.z)/d,dz=(b.x-a.x)/d;
    let pt=(t,v,u)=>[a.x+(b.x-a.x)*t+u*dx,y+v,a.z+(b.z-a.z)*t+u*dz];
    beam(k,...pt(0,-.38,0),...pt(1,-.38,0),2.458,.38,metal);
    for(let s of [-1,1]){
       for(let i=0;i<n;i++){
          let t=i/n,u=t+1/n;
          k.rod(...pt(t,0,s*1.124),...pt(t,1.381,s*1.124),.094,.081,metal,4);
          k.rod(...pt(t,i%2?1.39:0,s*1.129),...pt(u,i%2?0:1.39,s*1.129),.061,.061,amber,5)
       }
       k.rod(...pt(0,1.379,s*1.124),...pt(1,1.379,s*1.124),.091,.091,porcelain,5);
       l.rod(...pt(0,-.36,s*1.235),...pt(1,-.36,s*1.235),.069,.069,drop,4)
    }
    for(let j=.5;j<n;j+=1){
       let [x,,z]=pt(j/n,0,0);
       art.solid(x,z,abs(dx)*2.542+abs(a.x-b.x)/n,abs(dz)*2.542+abs(a.z-b.z)/n,y,y-.48,{roof:true,detail:true})
    }
}
