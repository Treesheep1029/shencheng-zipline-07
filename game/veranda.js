import {hillside} from './estuary';
import {tablet} from './waymarks';
import {basis,festival} from './waterside';
import {beam,tau} from './tillage';
const {cos,sin,PI,ceil,round,abs,max,min,hypot}=Math;
const wood=0x783328,white=0xfbe5c1,cream=0xd4c3a4,deep=0x394454,brass=0xdd9d49,paint=0xb13126;
export function disk(k,x,y,z,r,c,m=28,initial=0){
   let a=[x+r*cos(initial),y,z+r*sin(initial)];
   for(let i=1;i<=m;i++){
      let b=[x+r*cos(initial+i*tau/m),y,z+r*sin(initial+i*tau/m)];
      k.face([x,y,z],b,a,null,c);a=b
   }
}
export function hoop(k,x,y,z,r,h,w,c,m=28){
   let pt=(i,d)=>[x+d*cos(i*tau/m),y,z+d*sin(i*tau/m)];
   for(let i=0;i<m;i++)k.face(pt(i,r),pt(i,r-w),pt(i+1,r-w),pt(i+1,r),c);
   if(h>0)k.rod(x,y-h,z,x,y,z,r,r,c,m)
}
export function post(art,x,y,z,k=1){
   const b=art.layer(x,z,'stone',312),l=art.layer(x,z,'lamp',469),g=art.layer(x,z,'stone',179);
   b.box(x,y+.219*k,z,.52*k,.62*k,.52*k,deep);
   b.box(x,y+.736*k,z,.315*k,.884*k,.315*k,cream);
   b.box(x,y+1.238*k,z,.78*k,.167*k,.78*k,deep);
   l.box(x,y+1.563*k,z,.515*k,.663*k,.514*k,0xffc266);
   for(let i of [-1,1])for(let j of [-1,1])g.box(x+i*.266*k,y+1.641*k,z+j*.262*k,.054*k,.666*k,.054*k,wood);
   b.box(x,y+1.924*k,z,.831*k,.144*k,.831*k,deep);
   b.rod(x,y+1.994*k,z,x,y+2.332*k,z,.548*k,.067*k,deep,6);
   g.box(x,y+2.44*k,z,.121*k,.213*k,.121*k,brass)
}
export function gardenGate(art,x,y,z,a=0,id=9,w=8){
   const k=art.layer(x,z,'stone',559),e=art.layer(x,z,'stone',247),l=art.layer(x,z,'lamp',376);
   let o=basis(x,z,a),{cuboid:bar}=o;
   for(let s of [-1,1]){
      let [u,,v]=o.xyz(s*w*.5,0,0);
      k.rod(u,y-.19,v,u,y+6.269,v,.311,.267,paint,10);
      for(let j=0;j<4;j++)bar(k,s*w*.5,y+.141+.282*j,0,1.075-j*.138,.298,1.075-j*.138,j%2?cream:deep);
      art.pole(u,v,.332,y+6.13,y-.327);
      for(let j of [1.677,4.221,5.116])k.rod(u,y+j,v,u,y+j+.132,v,.343,.341,brass,10);
      for(let j=0;j<4;j++){
         bar(e,s*w*.5,y+4.813+.222*j,0,j%2?.611:1.37+j*.438,.174,j%2?1.385+j*.297:.55,j%2?white:wood)
      }
      for(let t of [-1,1])festival(e,l,...o.xyz(s*(w*.5-.987),y+3.78,t*.348),.424,0xff4d21)
   }
   bar(k,0,y+4.71,0,w+2.16,.762,.597,wood);
   bar(k,0,y+5.291,0,w+2.75,.476,.838,deep);
   for(let v of [-1,1]){
      for(let j=-5;j<=5;j++)bar(e,j*w*.102,y+5.248,v*.429,.229,.192,.096,brass);
      tablet(art,id,...o.xyz(0,y+4.936,.585*v),4.286,1.188,a+(v<0?PI:0));
      let pt=(u,d)=>o.xyz(u*(w/2+1.744),y+5.571+1.264*(1-d)+.747*u**4,d*v*1.429);
      let clay=art.layer(x,z,'clay',591);
      for(let i=0;i<12;i++){
         let p=i/6-1,q=p+1/6;
         clay.face(pt(p,0),pt(p,1),pt(q,1),pt(q,0),0x2c4555);
         k.rod(...pt(p,0),...pt(q,0),.159,.159,deep,5);
         k.rod(...pt(p,1),...pt(q,1),.144,.144,deep,5);
         l.rod(...pt(p,1.088),...pt(q,1.088),.047,.047,0xffbc70,4)
      }
   }
   o.solid(art,0,y+6.9,0,w+3.053,2.973,y+4.226,{roof:true})
}
export function stairRun(art,x,z,u,v,y,h,w=3.157,c=0x998174,edge=cream){
    let length=hypot(u-x,v-z);
    if(length<.2)return;
    let segments=max(1,ceil((h-y)/.285)),a=(u-x)/length,b=(v-z)/length;
    let k=art.layer(x,z,'stone',386);
    for(let i=0;i<segments;i++){
       let l=i/segments,r=(i+1)/segments,y1=y+(h-y)*r;
       let p=x+(u-x)*l,q=z+(v-z)*l,g=x+(u-x)*r,d=z+(v-z)*r;
       beam(k,p,y1-.396,q,g,y1-.396,d,w,.391,c);
       beam(k,p,y1-.035,q,p+.087*a,y1-.035,q+.087*b,w+.017,.04,edge);
       // Individual narrow contacts keep the boundary of diagonal flights fair.
       let nx=Math.ceil(w/.747);
       for(let s=0;s<nx;s++){
          let offset=w*((s+.5)/nx-.5);
          art.solid((p+g)*.5+b*offset,(q+d)*.5-a*offset,.081+w/nx*abs(b)+length/segments*abs(a),.081+w/nx*abs(a)+length/segments*abs(b),y1,y1-.431,{detail:true,stairs:true})
       }
    }
    for(let dir of [-1,1]){
       let rx=dir*w*.474*b,rz=-dir*w*.474*a;
       beam(k,x+rx,y-.428,z+rz,u+rx,h-.428,v+rz,.256,.713,deep);
       beam(k,x+rx,y+1,z+rz,u+rx,h+1,v+rz,.142,.159,edge);
       let m=ceil(length/1.57);
       for(let i=0;i<=m;i++){
          let t=i/m;
          k.box(x+(u-x)*t+rx,y+(h-y)*t+.62,z+(v-z)*t+rz,.123,.926,.119,deep)
       }
    }
}
export function laneSlabs(art,x,z,u,v,width=4.69,c=0xb3a391,trim=0x736760,offset=.036){
   let dist=hypot(x-u,z-v),dx=(u-x)/dist,dz=(v-z)/dist;
   let segments=max(1,ceil(dist/1.96));
   let k=art.layer(x,z,'pavers',495);
   function pt(i,lat,add=0){
      let s=x+(u-x)*i/segments+dz*lat,t=z+(v-z)*i/segments-dx*lat;
      return [s,hillside(s,t)+offset+add,t]
   }
   for(let i=0;i<segments;i++){
      for(let j=0;j<4;j++){
         let list=[-.5,-.441,0,.441,.5],a=list[j]*width,b=list[j+1]*width;
         let margin=j===0||j===3;
         k.face(pt(i,a),pt(i+1,a),pt(i+1,b),pt(i,b),margin?trim:c)
      }
   }
}
