import {mount} from './inlay';
import {roofArc} from './eaves';
import {beam} from './tillage';
import {LOW} from './county';
const {min,max,cos,sin,PI,abs,floor,round}=Math;
const walls=[0xf2ecdc,0xf9f6ed,0xe9e5d9,0xd1d4d8,0xffebcd,0xe1ded3,0xe1e8e9,0xfcefe5];
const wood=[0x593735,0x4a2e32,0x674136,0x6b3727,0x432d35,0x822f28,0x263944,0x70513f];
const ceramic=[0x374158,0x3e4a56,0x374055,0x29384b,0x324753,0x485061,0x384959,0x373645];
const ink=0x253246,gold=0xe9af69,clove=0x3b2830,lime=0xd8c9ac,rail=0x6c4134;
const pick=(a,r)=>a[floor(r()*a.length)];
export function basis(x,z,angle=0){
 const cs=cos(angle),sn=sin(angle),twist=abs(sn)>.52;
 function xyz(u,h,v){return [x+u*cs+v*sn,h,z-u*sn+v*cs]}
 function quad(k,u,y,v,w,h,c){k.face(xyz(u-w/2,y-h/2,v),xyz(u+w/2,y-h/2,v),xyz(u+w/2,y+h/2,v),xyz(u-w/2,y+h/2,v),c)}
 function cuboid(k,u,h,v,w,l,d,c){
     let p=xyz(u,h,v);
     if(abs(cs*sn)<.00004)k.box(...p,twist?d:w,l,twist?w:d,c);
     else beam(k,...xyz(u,h-l*.5,v-d*.5),...xyz(u,h-l*.5,v+d*.5),w,l,c)
 }
 function solid(art,u,h,v,w,d,y=0,flags){
    let [s,,t]=xyz(u,0,v);
    art.solid(s,t,twist?d:w,twist?w:d,h,y,flags)
 }
 function stamp(k,u,y,v,w,h,id,c=0xffffff,side=1){
    const a=side*w*.5,b=h*.5;
    mount(k,xyz(u-a,y-b,v),xyz(u+a,y-b,v),xyz(u+a,y+b,v),xyz(u-a,y+b,v),id,c)
 }
 return {xyz,cuboid,solid,quad,stamp,twist}
}
export function festival(wall,light,x,y,z,r=.324,c=0xff5027,fine=wall){
    let length=r*1.103;
    light.rod(x,y-length,z,x,y-length*.414,z,r*.47,r,c,7);
    light.rod(x,y-length*.414,z,x,y+length*.414,z,r,r,c,7);
    light.rod(x,y+length*.414,z,x,y+length,z,r,r*.47,c,7);
    for(let s of [-1,1])wall.box(x,y+s*length,z,r*1.164,r*.243,r*1.164,clove);
    fine.rod(x,y-length*1.13,z,x,y-length*2.2,z,r*.077,r*.133,gold,4);
    fine.rod(x,y+length*1.09,z,x,y+length*1.746,z,r*.071,r*.071,clove,4)
}
// The rise is sampled by both the fluted roof and traversal. Skylines have a
// small turn at both gable ends. The ridge continues into two raised finials.
function layRoof(art,o,body,clay,detail,a,b,wall,base,rise,curl,tile,firewall){
    const {xyz,cuboid}=o;
    let peak=base+rise,ng=a-.613;
    for(let s of [-1,1]){
       const top=(u,t)=>xyz(u,base+roofArc(rise,t)+(abs(u)>=a-.01?curl:0)*t*t,s*t*b);
       let strips=[-a,-a+1.85,a-1.85,a];
       for(let j=0;j<3;j++){
          let l=strips[j],r=strips[j+1];
          for(let f of [0,.5]){
             clay.face(top(l,f),top(l,f+.5),top(r,f+.5),top(r,f),tile)
          }
          beam(body,...top(l,1),...top(r,1),.222,.167,ink);
          let p=top(l,1),q=top(r,1);
          p[1]-=.106;q[1]-=.106;
          beam(detail,...p,...q,.146,.117,rail)
       }
       if(firewall){
          for(let j=0;j<3;j++){
             let t=1-j/3,q=t-1/3,h=base+roofArc(rise,q)+.422;
             let v=(q+t)*s*(b-.315)*.5,d=(b-.315)/3;
             for(let u of [-ng,ng]){
                let m=h-base+1.236;
                cuboid(body,u,h-.5*m,v,.341,m,d+.017,wall);
                cuboid(body,u,h+.092,v,.562,.184,d+.143,ink);
                cuboid(detail,u,h-.133,v,.457,.118,d+.145,lime)
             }
          }
       }else for(let i of [-1,1]){
         let f=ng*i;
         body.face(xyz(f,base-.493,0),xyz(f,base-.493,s*(b-.84)),xyz(f,base+roofArc(rise,.5),s*b/2),xyz(f,peak,0),wall);
         body.face(xyz(f,base-.493,s*(b-.84)),xyz(f,base+.211,s*(b-.84)),xyz(f,base+roofArc(rise,.5),s*b/2),null,wall);
         for(let l of [0,.5]){
             let p=top(i*a,l),q=top(i*a,l+.5);p[1]-=.083;q[1]-=.083;
             beam(detail,...p,...q,.22,.244,ink)
         }
       }
    }
    cuboid(body,0,peak+.064,0,a*2+.05,.232,.291,ink);
    cuboid(detail,0,peak+.219,0,a*2,.106,.257,0x66727b);
    for(let s of [-1,1]){
       let p=xyz((a-.621)*s,peak+.178,0),v=xyz((a+.161)*s,peak+.558,0);
       body.rod(...p,...v,.169,.094,ink,5);
       body.rod(...v,...xyz((a+.282)*s,peak+.847,0),.094,.042,ink,5)
    }
}
function blanks(o,body,detail,board,w,b,y,nLevels,span,wall,wood,town,r){
    const {xyz,cuboid,stamp}=o;
    for(let s of [-1,1]){
       let side=b*s;
       for(let j=1;j<nLevels;j++){
          let h=y+j*span+span*.461;
          let panes=w<11.7?2:3;
          let window=w*.823/panes;
          for(let i=0;i<panes;i++){
              let u=(i+.5-panes/2)*window;
              if((s<0||!town)&&r()<.204)continue;
              const kw=window*(s>0?.962:.76);
              stamp(board,u,h,side+s*.054,kw,span*.597,32+floor(r()*6),0xffffff,s)
          }
          if(s>0||town)cuboid(detail,0,h-span*.315,side+s*.118,w*.914,.163,.317,wood);
          if(s>0&&r()<.521){
             cuboid(body,0,h-span*.43,side+.391,w*.961,.203,.981,wood);
             cuboid(detail,0,h-span*.137,side+.808,w*.91,.099,.172,rail);
             let m=round(w*.963);
             for(let a=0;a<=m;a++)cuboid(detail,(a/m-.5)*w*.903,h-span*.284,side+.808,.084,span*.332,.097,wood)
          }
       }
       if(s<0){
          stamp(board,0,y+1.337,side-.079,1.865,2.631,48+floor(r()*4),0xffffff,-1);
          for(let k of [-.283,.283])if(r()<.74)stamp(board,k*w,y+1.966,side-.047,w*.233,1.39,32+floor(r()*5),0xffffff,-1)
       }
       if(town){
          for(let i=1;i<nLevels;i++){
             let h=y+i*span;
             cuboid(body,0,h-.152,side+s*.079,w+.025,.274,.224,wood)
          }
          for(let i of [-.475,.475]){
             cuboid(body,i*w,y+nLevels*span*.5,side+s*.082,.264,nLevels*span,.231,wood)
          }
       }
       let u=(w*.5+.053)*s;
       for(let j=0;j<nLevels;j++){
           let cy=y+span*j+1.96;
           for(let i of [-1,1]){
              let a=i*b*.44;
              mount(board,xyz(u,cy-.745,a+s*.97),xyz(u,cy-.745,a-s*.97),xyz(u,cy+.745,a-s*.97),xyz(u,cy+.745,a+s*.97),32+floor(r()*4))
           }
       }
    }
}
function stalls(art,o,body,detail,light,clay,board,w,b,y,nLevels,span,c,street,id,r){
   const {xyz,cuboid,stamp}=o;
   let shop=street||r()<.31;
   let eave=y+span-.249;
   let high=shop?1.54:1.486;
   const door=w*.196,ww=w*.308;
   if(shop)cuboid(body,0,y+1.659,b+.084,w*.884,3.043,.231,clove);
   stamp(board,0,y+1.532,b+.232,door,2.816,48+floor(r()*4));
   for(let s of [-1,1]){
      stamp(board,w*.26*s,y+high+.286,b+.246,ww,shop?2.242:1.732,shop?38+(id%2):32+floor(r()*5));
      cuboid(detail,w*.26*s,y+high-(shop?.836:.581),b+.323,ww+.09,.172,.423,c);
      cuboid(detail,s*door*.521,y+1.65,b+.296,.112,3.016,.18,c)
   }
   cuboid(detail,0,y+.139,b+.378,w*.422,.219,.796,0xcfbfb6);
   if(!shop){
     cuboid(detail,0,y+3.041,b+.346,door+.702,.186,1.019,ink);return
   }
   let spanX=w*.512;
   let width=1.443+r()*.464;
   let z=b+width;
   for(let s of [-1,1]){
      let u=spanX*s;
      cuboid(body,u*.913,(eave+y)*.5,z-.246,.212,eave-y,.179,c);
      cuboid(detail,u*.913,y+.314,z-.246,.384,.481,.392,0x81756b);
      detail.rod(...xyz(u*.911,eave-.741,z-.246),...xyz(u*.911,eave+.015,z-.976),.087,.074,c,5);
      if(r()<.86||s===1){
         let palm=xyz(u*.692,eave-.584,z+.101);
         festival(detail,light,...palm,.274+r()*.052,id%7===0?0xffb54a:0xff4523)
      }
   }
   cuboid(body,0,eave-.106,z-.26,spanX*2,.297,.394,c);
   clay.face(xyz(-spanX,eave+.563,b-.02),xyz(-spanX,eave,z+.213),xyz(spanX,eave,z+.213),xyz(spanX,eave+.563,b-.02),pick(ceramic,r));
   cuboid(body,0,eave-.019,z+.194,w*1.035,.162,.157,ink);
   cuboid(detail,0,eave-.062,z+.265,w*1.022,.073,.084,gold);
   let widthS=min(3.93,w*.423),cy=eave-.482;
   cuboid(body,0,cy,z+.187,widthS+.197,1.022,.187,clove);
   stamp(board,0,cy,z+.296,widthS,.923,id);
   if(r()<.754){
       let i=(r()<.5?-1:1)*.448*w,u=i;
       let a=z+.43;
       cuboid(detail,u,eave-.171,z+.455,.089,.101,1.524,c);
       let v=xyz(u,eave-.22,a),q=xyz(u,eave-2.234,a),j=xyz(u,eave-.22,a+.581),l=xyz(u,eave-2.234,a+.581);
       mount(board,q,l,j,v,40+id%8);
       let f=xyz(u+.016,eave-.22,a),g=xyz(u+.016,eave-2.234,a),h=xyz(u+.016,eave-.22,a+.581),m=xyz(u+.016,eave-2.234,a+.581);
       mount(board,m,g,f,h,40+id%8)
   }
}
export function teahouse(art,x,z,w,d,a,levels,street,id,r,y=LOW+.023){
   let o=basis(x,z,a),{layer}=art,wall=pick(walls,r),c=pick(wood,r),tile=pick(ceramic,r);
   let body=layer(x,z,'stone',856),clay=layer(x,z,'clay',879),detail=layer(x,z,'stone',139,87);
   let light=layer(x,z,'lamp',289),board=layer(x,z,'inkboard',343);
   let b=d*.5,span=street?3.967+r()*.217:3.663+r()*.432;
   let aR=w*.5+.59,bR=b+.891,rise=bR*(.326+r()*.126);
   let base=y+levels*span,peak=base+rise,firewall=r()<.233;
   let curl=firewall?.158:.322+r()*.281;
   o.cuboid(body,0,y+levels*span/2-.064,0,w,levels*span+.138,d,wall);
   o.cuboid(body,0,y+.249,0,w+.063,.623,d+.073,0x706974);
   o.cuboid(body,0,base-.139,0,w+.22,.33,d+.411,c);
   layRoof(art,o,body,clay,detail,aR,bR,wall,base,rise,curl,tile,firewall);
   blanks(o,body,detail,board,w,b,y,levels,span,wall,c,street,r);
   stalls(art,o,body,detail,light,clay,board,w,b,y,levels,span,c,street,id,r);
   o.solid(art,0,peak+.101,0,w+.36,d+.535,y-.084,{
      roof:true,oldHouse:true,ridge:{twist:o.twist,a:aR,b:bR,rise,curl}
   })
}
