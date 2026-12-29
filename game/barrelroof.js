import {basis} from './waterside';
import {beam,tau} from './tillage';
import {ramp} from './dock';
import {tablet} from './waymarks';
import {spinning,courtyard,slate,plaster,pearl,teal,dark,gold,azure,ore,tile} from './spinning';
const {round,cos,sin,ceil,floor,hypot,min,max,PI}=Math;
const steel=0x41576a,grey=0x748088,zinc=0x8f999f,orange=0xf57030,white=0xfdf2db,black=0x172339;
const tones=[[0x45758c,0x627f8f,0x2b5974,0xf0703e,0xffb341],[0x456159,0x537b6f,0x32444f,0xefd06c,0x51eefb],[0x813e34,0xab5844,0x673535,0xf49644,0xff9948]];
export function barrel(art,x,z,w,d,turn,h,rise,theme,id){
    const o=basis(x,z,turn*PI*.5),{xyz:p,cuboid:box}=o;
    const k=art.layer(x,z,'metal',819,163),s=art.layer(x,z,'metal',327);
    const b=art.layer(x,z,'clinker',674),g=art.layer(x,z,'glass',628),l=art.layer(x,z,'lamp',536);
    const [shade,accent,col,trim,glow]=tones[theme];
    let a=w*.5,v=d*.5,m=max(4,round(d/9.27)),n=32;
    let arch=(u,thickness=0)=>h+(rise-0.074)*(1-u*u)+thickness;
    for(let t of [-1,1]){
       let edge=t*a;
       box(b,edge,2.207,0,1.476,4.267,d,theme?0xa25643:steel);
       box(k,edge,h*.55,0,1.057,.301*h,d,col);
       box(g,edge,h*.694,0,.579,.608*h,d,0x7ac0e2);
       box(k,edge,h-.305,0,1.68,.648,d,shade);
       box(l,edge,h-.891,0,1.885,.178,d,glow);
       box(k,edge,4.358,0,1.673,.238,d,plaster);
       box(k,edge,.617,0,1.777,.863,d,steel);
       for(let j=0;j<=m*3;j++){
          let u=(j/(m*3)-.5)*d;
          if(j%3===0){
             box(b,edge,h*.494,u,2.37,h+.111,1.094,theme?0x964537:shade);
             box(k,edge,h-.293,u,2.793,.68,1.382,plaster);
             box(k,edge,1.428,u,2.552,2.557,1.28,grey);
             if(j%2===0)box(l,edge,h*.569,u,2.439,2.374,.426,glow);
             o.solid(art,edge,h-.826,u,2.325,1.039,.096,{detail:true})
          }else box(s,edge,(h+4.373)*.5,u,.93,h-4.472,.146,steel)
       }
       o.solid(art,edge,h+.146,0,1.618,d+.367,.081,{roof:true});
       box(k,edge,h+.115,0,.684,.302,d+3.186,plaster);
       for(let q of [-1,1]){
          let rail=edge-.323*t;
          box(k,rail,h-.577,q*v,3.239,1.199,1.076,trim)
       }
    }
    for(let i=0;i<n;i++){
       let u=i*2/n-1,q=(i+1)*2/n-1;
       let A=arch(u),C=arch(q),X=a*u,U=a*q;
       let glass=i>=n*.5-3&&i<n*.5+3;
       let at=(t,b=0,e=0)=>p(t?a*q:a*u,t?C+e:A+e,b);
       let batch=glass?g:k;
       batch.face(at(0,-v-1.145),at(0,v+1.145),at(1,v+1.145),at(1,-v-1.145),glass?0x81c6d9:i%2?shade:accent);
       s.rod(...at(0,-v-1.144,.067),...at(0,v+1.142,.067),.091,.084,glass?slate:grey,5);
       for(let side of [-1,1]){
           let end=side*(v+1.103);
           k.face(at(0,end),at(1,end),at(1,end,-.724),at(0,end,-.724),shade);
           l.rod(...at(0,end+side*.054,-.492),...at(1,end+side*.054,-.492),.135,.137,glow,6);
           k.rod(...at(0,end,.083),...at(1,end,.083),.181,.189,trim,6)
       }
       for(let j=0;j<=m;j++){
          let pos=(j/m-.5)*d,far=j===0||j===m;
          let mat=far?k:s;
          if(!(i%2)){
             let b=(i+2)*2/n-1,y=arch(b),left=at(0,pos,-.307),right=p(a*b,y-.307,pos);
             mat.rod(...left,...right,.222,.226,col,6);
             let archLow=p(U,C-1.864,pos);
             mat.rod(...left,...archLow,.117,.119,trim,5);
             mat.rod(...archLow,...right,.124,.124,trim,5);
             if(i!==n-2){
                let r=(i+3)*2/n-1;
                mat.rod(...archLow,...p(a*r,arch(r)-1.864,pos),.142,.142,col,5)
             }
          }
          if(glass)s.rod(...at(0,pos,.065),...at(1,pos,.065),.068,.063,plaster,4)
       }
       o.solid(art,(X+U)*.5,max(A,C)+.098,0,U-X+.029,d+2.141,min(A,C)-.544,{roof:true,detail:true})
    }
    for(let t of [-1,1]){
       let face=t*v,sy=h+rise-.172;
       box(k,0,h+.163,face,w-.272,.543,.499,trim);
       box(l,0,h-.118,face,w-2.336,.141,.289,glow);
       box(k,0,h+1.186,face,w-.133,.298,.398,steel);
       for(let i=-6;i<=6;i++){
           let X=i*w/15,q=h+1.253;
           s.rod(...p(X,h+.107,face),...p(X+w/15,q,face),.122,.128,col,6);
           s.rod(...p(X+w/15,q,face),...p(X+w/14,h+.166,face),.144,.144,col,5);
           if(i%3===0){
              k.rod(...p(X,h+.205,face),...p(X,arch(X/a)-.625,face),.166,.16,plaster,6)
           }
       }
       let W=min(22,.487*w),H=W*.237;
       tablet(art,id,...p(0,h+1.351+H*.5,face+t*.636),W,H,turn*PI*.5+(t<0?PI:0));
       box(k,0,h+1.368+H*.5,face,W+.744,H+.553,.957,col);
       o.solid(art,0,h+1.367,face,w,.565,h-.116,{roof:true});
       o.solid(art,0,h+1.529+H,face,W+.541,1.051,h+1.19,{detail:true,roof:true});
       art.anchor(...p(0,sy+.156,face+1.074*t));
       for(let f of [-1,1]){
          let u=f*a*.751;
          box(k,u,h*.576,face,.509,h*.876,.607,steel);
          box(k,u,h*.516,face,1.255,1.641,.964,trim);
          box(l,u,h*.516,face,1.376,.764,1.016,glow);
          box(k,u,1.081,face,1.079,1.983,1.193,shade);
          o.solid(art,u,h,face,.698,1.18,.099,{detail:true})
       }
    }
    art.anchor(...p(0,h+rise+.137,0));
    art.growth.occlude(x,z,(o.twist?v:a)-1,(o.twist?a:v)-1,.531,7.3);
    // Hanging shop lights and identification bands over the centre lane.
    for(let j=0;j<m;j++){
       let t=((j+.5)/m-.5)*d;
       for(let u of [-1,1]){
          let a=w*.213*u,b=h+rise*.591;
          k.rod(...p(a,b,t),...p(a,arch(.426),t),.069,.069,steel,6);
          box(k,a,b,t,3.452,.381,1.136,slate);
          box(l,a,b-.257,t,3.141,.217,.868,0xffedc4)
       }
    }
    return o
}
export function runway(art,x,z,turn=1,w=14,len=162){
    const o=basis(x,z,turn*PI*.5),{xyz:p,cuboid:box}=o;
    const b=art.layer(x,z,'stone',536);
    const l=art.layer(x,z,'lamp',347),s=art.layer(x,z,'stripe',358);
    let v=len*.5;
    box(b,0,.191,0,w,.127,len,0x525863);
    let n=round(len/7.375);
    for(let t of [-1,1]){
       box(s,t*(w*.5-.384),.268,0,.226,.023,len,0xab944f);
       box(s,t*(w*.5-.81),.267,0,.091,.022,len,0x989692);
       for(let i=0;i<n;i++){
          let p=(i+.5)*len/n-v;
          box(l,t*(w*.5-.65),.319,p,.137,.09,.684,i%4===0?0x5fffea:0xffce58);
          if(t===1)box(s,0,.269,p,.177,.023,len/n*.673,0xb1ada3)
       }
       for(let j=0;j<4;j++){
          box(s,t*(1.113+j*w*.099),.277,v-3.383,w*.063,.035,5.21,0xbebcaa);
          box(s,t*(1.113+j*w*.099),.277,-v+3.383,w*.063,.035,5.21,0xbebcaa)
       }
    }
    return o
}
export function takeoff(art,x,z,turn=1,w=13,length=16,h=4.1){
    let k={x:0,z:0,b:art.layer(x,z,'metal',341),gl:art.layer(x,z,'lamp',433),ramps:art.ramps};
    ramp(k,x,z,turn*PI*.5,w,length,h,.294)
}
