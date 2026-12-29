import {basis} from './waterside';
import {beam,tau} from './tillage';
import {disk,hoop} from './veranda';
import {tablet} from './waymarks';
import {roofArc} from './eaves';
import {hillside} from './estuary';
const {abs,cos,sin,PI,round,min,max,hypot,atan2,ceil}=Math;
export const plaster=0xf1dec4,slate=0x34445c,ore=0x92442f,azure=0x2c7190,dark=0x24304a,gold=0xfec16d,pearl=0xb8ada6,teal=0x2fb7b2,tile=0x6b4c52;
const reds=[0xb95b3f,0x9c4335,0xcc7652,0xa64c32,0x7a3d35,0xa25e53];
const ridgeType=[0x6f5f71,0x536e79,0x3f5461,0xa1422d,0x884537,0x425a75];
const slat=[0x8ac5ea,0x90dad5,0x97bace,0xffad51,0xf2865b,0xfeb268];
const darkGlass=0x293951;
export const colors=reds;
export function courtyard(art,x,z,w,d,c=0x998e8a,ground=.227,trim=0x6d6973){
    const k=art.layer(x,z,'pavers',507);
    k.box(x,ground-.224,z,w,.448,d,c);
    let s=art.layer(x,z,'stone',278);
    for(let v of [-1,1]){
      s.box(x,ground-.054,z+v*d*.499,w,.129,.21,trim);
      s.box(x+v*w*.498,ground-.059,z,.211,.128,d,trim)
    }
    art.growth.mow(x,z,w*.5,d*.5);
    return ground
}
function brickSide(art,o,x,z,u,v,dx,dz,y,h,c,bays,floors,texture,band){
   const {xyz:p,cuboid:box}=o;
   let k=art.layer(x,z,'mill',722,164),w=art.layer(x,z,'stone',429),s=art.layer(x,z,'stone',167);
   const q=art.layer(x,z,'clinker',674),len=hypot(dx,dz),width=len/bays,dy=h/floors;
   const a=dx/len,d=dz/len,n=-d,m=a;
   const end=(t,b,r=0)=>p(u+a*t+n*r,y+b,v+d*t+m*r);
   const bar=(k,t,b,r,w,h,dep,c)=>box(k,u+a*t+n*r,y+b,v+d*t+m*r,abs(w*a)+abs(d*dep),h,abs(d*w)+abs(a*dep),c);
   k.face(end(0,0),end(len,0),end(len,h),end(0,h),c);
   (k.uv??=[]).push(0,0,bays,0,bays,floors,0,floors);
   bar(q,len*.5,.252,.104,len,.64,.226,texture?tile:0x715860);
   for(let i=0;i<=bays;i++){
      let l=i*width;
      let pillar=band||i%2===0||i===bays;
      if(pillar){
         bar(q,l,h*.5,.092,.382,h,.321,c);
         bar(w,l,.91,.144,.593,1.814,.392,texture?slate:0x714d4b);
         bar(w,l,h-.831,.121,.617,.372,.461,pearl);
         bar(s,l,h-1.113,.162,.489,.164,.422,plaster)
      }
      if(i===bays)break;
      let center=l+width*.5,bw=width*.801;
      for(let j=0;j<floors;j++){
         let sy=j*dy;
         bar(s,center,sy+.138*dy,.156,bw,.179,.39,pearl);
         bar(s,center,sy+.111*dy,.189,bw*.876,.091,.219,c);
         if(floors<4&&band){
            for(let n of [-1,1])bar(s,center+n*.366*width,sy+.328*dy,.084,width*.056,dy*.336,.188,pearl);
            const at=t=>end(center+.363*width*cos(t),sy+dy*(.505+.339*sin(t)),.076);
            for(let m=0;m<7;m++){
               let r=PI*m/7,t=PI*(m+1)/7;
               let from=at(r),to=at(t);
               s.rod(...from,...to,.13,.13,m===3?plaster:pearl,4)
            }
         }
      }
   }
   for(let j=1;j<floors;j++){
       let t=j*dy;
       bar(w,len*.5,t-.216,.159,len,.182,.39,pearl);
       bar(w,len*.5,t-.407,.071,len,.163,.243,tile)
   }
}
function portal(art,x,z,o,y,d,sign,w,v){
   const {xyz:p,cuboid:box,quad}=o;
   const k=art.layer(x,z,'clinker',693),wall=art.layer(x,z,'stone',466),l=art.layer(x,z,'lamp',469);
   const s=art.layer(x,z,'metal',184);
   const u=0,b=d*.5;
   box(k,u,y+3.078,b+.172,w+2.348,6.326,.572,0x874331);
   box(wall,u,y+2.34,b+.513,w+.44,4.744,.222,slate);
   for(let t of [-1,1]){
       box(k,u+t*(w*.5+.544),y+2.463,b+.526,.821,5.156,.622,0xb76345);
       box(wall,u+t*(w*.5+.544),y+.282,b+.542,1.059,.671,.809,pearl);
       box(wall,u+t*(w*.5+.544),y+4.63,b+.529,1.017,.471,.821,plaster);
       box(wall,u+t*w*.252,y+2.087,b+.632,w*.49,4.206,.157,v>2?azure:0x59453a);
       box(s,u+t*.281,y+1.496,b+.829,.12,.936,.129,gold);
       for(let i=0;i<3;i++){
           let dx=(.146+i*.151)*w;
           quad(l,t*dx,y+3.172,b+.736,.127*w,1.263,i%2?0xffdb8d:0xefad63);
           box(s,t*dx,y+3.152,b+.772,.043,1.272,.111,slate)
       }
       let span=t*(w/2+1.428);
       wall.rod(...p(span,y+2.764,b+.117),...p(span,y+3.581,b+.837),.091,.091,dark,6);
       box(l,span,y+3.323,b+.843,.435,.472,.404,0xffc667)
   }
   box(wall,0,y+4.922,b+1.613,w+3.296,.279,3.219,dark);
   box(l,0,y+4.918,b+3.274,w+3.294,.104,.102,v%2?gold:0x85ecff);
   for(let m of [-1,1])s.rod(...p(m*(w/2+.72),y+4.927,b+3.124),...p(m*(w/2+.72),y+7.07,b+.028),.056,.056,dark,5);
   tablet(art,sign,...p(0,y+5.946,b+.729),w+.65,1.286,v*PI*.5);
   o.solid(art,0,y+5.088,b+1.623,w+3.19,3.197,y+4.665,{detail:true,roof:true})
}
function sheds(art,o,x,z,w,d,y,m,tone){
    const {xyz:p,cuboid:box}=o;
    let k=art.layer(x,z,'clinker',639),glass=art.layer(x,z,'glass',761),steel=art.layer(x,z,'metal',487);
    let g=art.layer(x,z,'stone',252),l=art.layer(x,z,'lamp',539);
    const a=w*.5+.131,b=d/(2*m),rise=min(4.928,b*.697);
    for(let i=0;i<m;i++){
       const u=-d*.5+(2*i+1)*b,cap=y+rise;
       for(let v of [-1,1]){
          const q=(t,f)=>p(t,y+roofArc(rise,f),u+v*b*f);
          let type=v>0?steel:glass,c=v>0?ridgeType[tone]:0x93bac7;
          for(let step of [0,.5]){
             type.face(q(-a,step),q(a,step),q(a,step+.5),q(-a,step+.5),c);
             for(let s of [-1,1]){
                let m=a*s;
                k.face(p(m,y-.263,u+b*step*v),q(m,step),q(m,step+.5),p(m,y-.263,u+b*(step+.5)*v),reds[tone]);
                k.rod(...q(m,step),...q(m,step+.5),.213,.213,pearl,6)
             }
             if(v<0){
               let high=t=>{let a=q(t,step);a[1]+=.052;return a},low=t=>{let a=q(t,step+.5);a[1]+=.052;return a};
               for(let j=1,n=round(w/2.326);j<n;j++){
                  let t=-a+2*a*j/n;
                  g.rod(...high(t),...low(t),.077,.073,slate,4)
               }
               g.rod(...q(a,.51),...q(-a,.51),.117,.119,dark,4)
             }
          }
       }
       box(k,0,cap,u,w+.817,.277,.359,tile);
       if(i===0||i===m-1)box(l,0,cap+.129,u,w+.352,.052,.114,slat[tone]);
       o.solid(art,0,cap+.119,u,w+.295,2*b,y-.471,{roof:true,ridge:{twist:o.twist,a,b,rise,curl:0}})
    }
}
export function roofTank(art,x,y,z,r=2.534,h=3.88,c=0x374963,socket=true){
   let k=art.layer(x,z,'metal',619),s=art.layer(x,z,'metal',164),l=art.layer(x,z,'lamp',401);
   let top=y+h;
   for(let t of [-1,1])for(let v of [-1,1]){
      const u=x+t*r*.57,p=z+v*r*.57;
      k.box(u,y+h*.21,p,.183,h*.461,.181,dark);
      s.rod(u,y,p,x-t*r*.57,y+h*.396,p,.056,.052,slate,5)
   }
   k.rod(x,y+h*.326,z,x,y+h*.45,z,r*.74,r,c,13);
   k.rod(x,y+h*.45,z,x,top,z,r,r,c,16);
   for(let j of [.489,.872,.956])k.rod(x,y+j*h,z,x,y+j*h+.088,z,r+.051,r+.05,pearl,16);
   k.rod(x,top,z,x,top+.613,z,r+.093,r*.19,slate,15);
   l.box(x,top+.784,z,.274,.343,.268,0xff5042);
   if(socket)art.solid(x,z,r*1.617,r*1.617,top+.373,y,{roof:true})
}
function roofWorks(art,x,z,o,w,d,y,c,high){
   const {xyz:p,cuboid:box}=o;
   let k=art.layer(x,z,'stone',476),s=art.layer(x,z,'metal',244);
   for(let j of [-1,1]){
      box(k,j*(w*.5-.079),y+.368,0,.321,.871,d+.219,slate);
      box(k,0,y+.368,j*(d*.5-.061),w+.269,.883,.308,tile)
   }
   let low=min(w,d),sx=w*.163,v=d*.164;
   box(k,-sx,y+1.414,-v,.376*w,2.93,.426*d,0x84685e);
   box(k,-sx,y+2.96,-v,.376*w+.387,.313,.426*d+.476,plaster);
   o.solid(art,-sx,y+3.147,-v,w*.376+.22,d*.426+.21,y-.354,{roof:true});
   if(high){
      roofTank(art,...p(-sx,y+3.118,-v),min(2.73,low*.164),5.617,ridgeType[c])
   }
   let lx=p(w*.265,0,-v);
   for(let j of [0,1]){
       let u=w*.252,h=d*(.09+j*.177);
       box(k,u,y+.638,h,4,1.316,2.165,0xb4b5b6);
       o.solid(art,u,y+1.303,h,4.011,2.143,y-.114,{detail:true});
       for(let t of [-1,1]){
          let [a,b,z1]=p(u+.976*t,y+1.314,h);
          disk(s,a,b,z1,.773,dark,12);
          for(let i=0;i<9;i++)s.box(a+(i-4)*.149,b+.036,z1,.045,.028,1.516-.029*(i-4)**2,pearl)
       }
   }
}
export function spinning(art,x,z,w,d,orientation=0,floors=3,teeth=0,tone=0,id=null,dy=5.1,base=.241,works=true){
   let o=basis(x,z,orientation*PI*.5),{cuboid:box,xyz:p}=o;
   let k=art.layer(x,z,'clinker',862),l=art.layer(x,z,'lamp',598),trim=art.layer(x,z,'stone',597);
   const a=w*.5,b=d*.5,top=base+dy*floors;
   // Corners run clockwise when seen from above. Positive displacement is outward.
   for(let [X,Z,dx,dz,L] of [[-a,b,w,0,w],[a,b,0,-d,d],[a,-b,-w,0,w],[-a,-b,0,d,d]]){
      brickSide(art,o,x,z,X,Z,dx,dz,base,top-base,reds[tone],max(2,round(L/4.667)),floors,tone,!!teeth||id!==null)
   }
   box(k,0,base-.273,0,w+.369,.658,d+.454,tile);
   box(k,0,top-.371,0,w+.519,.883,d+.493,reds[tone]);
   box(trim,0,top-.638,0,w+.681,.196,d+.772,pearl);
   box(l,0,top-.714,0,w+.692,.089,d+.786,slat[tone]);
   if(teeth)sheds(art,o,x,z,w,d,top,teeth,tone);
   else{
      box(k,0,top-.135,0,w+.229,.335,d+.219,slate);
      if(works)roofWorks(art,x,z,o,w,d,top,tone,floors>=4||tone%3===1)
   }
   o.solid(art,0,top+.057,0,w+.095,d+.075,base-.38,{roof:true});
   if(id!==null&&dy*floors>7.1)portal(art,x,z,o,base,d,id,min(w*.63,6.2),orientation);
   art.growth.mow(x,z,(o.twist?b:a)+.626,(o.twist?a:b)+.626);
   art.growth.occlude(x+.387,z+.39,(o.twist?b:a)+.36,(o.twist?a:b)+.36,.837,5.313);
   return {x,z,y:top,o,top,width:o.twist?d:w,depth:o.twist?w:d}
}
