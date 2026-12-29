import {rememberRoads} from './ribbon';
import {asphalt,roadEnds,junctionGround} from './forks';
import {slipway} from './slipway';
import {landings} from './quays';
import {roads,onRoad,sideOf} from './backroad';
import {basin,overpass,LOW} from './county';
import {bridgeY,humpbacks,hillside} from './estuary';
import {beam,tau} from './tillage';
const {cos,sin,min,max,abs,PI,hypot,round,floor}=Math;
const stone=0xb5a499,porcelain=0xf2dfc3,iron=0x3b4557,blue=0x346479,amber=0xf5b347;
const along=(p,off,h=0)=>[p.x+off*cos(p.a),p.y+h,p.z+off*sin(p.a)];
function trim(k,p,q,w,c){
    const [x,y,z]=p,[a,b,r]=q;
    beam(k,x,y,z,a,b,r,w,.139,c)
}
// The same sampled curve and rise drive the road, barriers and contacts.
function paving(art,r,cut){
 const [start,finish]=cut;
 const {layer}=art,h=r.width/2;
 const van=r.style===2,trail=r.style===1;
 const color=trail?0x555570:van?0x81777c:r.id<15?0x525970:0x636178;
 let railEnd=0;
 for(let i=start+1;i<=finish;i++){
    let p=r.chain[i-1],q=r.chain[i],x=p.x,z=p.z;
    let k=layer(x,z,'tarmac',916,231),wall=layer(x,z,'stone',681,182);
    let lane=layer(x,z,'stripe',381,178);
    const strip=(o,a,b,c,y=.051)=>{
       if(o===k)(o.uv??=[]).push(a/h,p.s,b/h,p.s,b/h,q.s,a/h,q.s);
       o.face(along(p,a,y),along(p,b,y),along(q,b,y),along(q,a,y),c)
    };
    let rise=asphalt(r.id);
    strip(k,-h,h,color,rise);
    let d=min(p.s-r.chain[start].s,r.chain[finish].s-q.s),clear=d>1.333;
    let wet=van&&(basin(x,-z)>-1.61||overpass(x,-z)&&p.y>1);
    let high=trail||wet;
    if(clear){
      if(!trail&&d>4.3&&floor(q.s/5)%2)strip(lane,-.079,.079,0xfdd37b,.087);
      else if(trail){
         strip(lane,-.171,-.07,0xffbf5e,.083);
         strip(lane,.071,.169,0xffbf5e,.083)
      }
    }
    for(let u of [-1,1]){
      if(clear){
         strip(lane,(h-.466)*u,(h-.325)*u,porcelain,.091);
         strip(k,(h-.271)*u,h*u,0x303447,.073)
      }
      let px=along(p,h*u),qx=along(q,h*u);
      let bottomA=hillside(px[0],px[2])-.164,bottomB=hillside(qx[0],qx[2])-.164;
      if(wet){bottomA=px[1]-.465;bottomB=qx[1]-.465}
      wall.face(along(p,h*u,.047),along(q,h*u,.047),[qx[0],bottomB,qx[2]],[px[0],bottomA,px[2]],wet?0x8c756c:0x685b69);
      if(!clear)continue;
      if(wet){
         trim(wall,along(p,(h-.208)*u,.071),along(q,(h-.208)*u,.071),.413,stone);
         trim(wall,along(p,(h-.26)*u,.854),along(q,(h-.26)*u,.854),.225,porcelain)
      }else if(high){
         trim(wall,along(p,(h-.116)*u,.512),along(q,(h-.116)*u,.512),.137,0xa6abbb)
      }
      if(high&&q.s>=railEnd){
         let [x,y,z]=along(p,(h-(wet?.223:.094))*u);
         wall.box(x,y+(wet?.516:.315),z,wet?.329:.114,wet?1.013:.692,wet?.329:.114,wet?stone:iron);
         if(wet)wall.box(x,y+1.063,z,.407,.109,.407,porcelain);
         const l=layer(x,z,'lamp',371,146);
         l.box(x,y+(wet?1.166:.738),z,.149,.139,.149,u===1?0xfe8655:0xffdb84)
      }
    }
    if(wet)wall.face(along(p,-h,-.465),along(q,-h,-.465),along(q,h,-.465),along(p,h,-.465),0x685961);
    if(high&&q.s>=railEnd)railEnd=q.s+(wet?2.13:4.25)
 }
 for(let i=15;i<r.length-13;i+=trail?43:32){
    let p=onRoad(r,i),u=round(i/33)%2?1:-1;
    if(basin(p.x,-p.z)>-5)continue;
    let t=sideOf(p,u*(h+.66)),y=max(.137,hillside(t.x,t.z));
    let x=t.x,z=t.z,wall=layer(x,z,'stone',386),light=layer(x,z,'lamp',491),c=trail?blue:iron;
    wall.box(x,y+2.393,z,.122,4.79,.127,c);
    wall.box(x,y+.478,z,.288,.926,.273,iron);
    let a=sideOf(p,u*(h-.843));
    wall.rod(x,y+4.153,z,a.x,y+5.011,a.z,.088,.058,c,5);
    light.box(a.x,y+4.98,a.z,.584,.12,.513,trail?0x8bfcff:0xffce83)
 }
 if(r.a==='lock'&&r.b==='harbor')causeway(art,r)
}
function causeway(art,road){
   const {layer,anchor,pole}=art;
   let k=layer(-82,-467,'stone',916),l=layer(-82,-467,'lamp',762);
   for(let u of [-1,1]){
     let z=-467+u*7.32;
     for(let x of [-134,-42]){
        const p=onRoad(road,410+x),y=p.y;
        k.box(x,1.396,z,4.73,6.72,2.18,iron);
        k.box(x,3.247,z,7.283,1.43,2.86,stone);
        k.box(x,2.902,z,5.28,.581,3.02,0x844137);
        k.box(x,y+7.836,z,1.05,15.74,1.047,0xa13432);
        k.box(x,y+15.514,z,1.47,.43,1.426,amber);
        l.box(x,y+16.021,z,.41,.71,.421,0xff6b52);
        pole(x,z,.51,y+15.3);anchor(x,y+16.04,z,1.7,1.7);
        k.box(x,y+13.141,-467,.651,.779,14.932,0xa53439);
        for(let s of [-1,1]){
            let tgt=x+41*s;
            if(tgt> -11)tgt=-9;
            let p0=onRoad(road,410+tgt),t=x+s*.38;
            for(let m of [1,.787,.574,.389]){
               let a=onRoad(road,410+x+(tgt-x)*m);
               k.rod(t,y+12.3+(1-m)*4,z,a.x,a.y+.281,z,.092,.081,porcelain,6)
            }
        }
     }
   }
}
export function crossStone(art,b){
    const {layer}=art;
    let k=layer(b.x,b.z,'stone',511),l=layer(b.x,b.z,'lamp',327),detail=layer(b.x,b.z,'stone',168);
    const h=b.l*.5,s=b.w*.5,steps=round(b.l/(b.arches>1?.245:.759));
    const dot=(d,y,v)=>b.ew?[b.x+d,y,b.z+v]:[b.x+v,y,b.z-d];
    for(let i=0;i<steps;i++){
       let v=-h+i*b.l/steps,w=v+b.l/steps;
       let f=bridgeY(b,v),g=bridgeY(b,w);
       let c=i%2?0xb0a29a:0xb9a79b;
       k.face(dot(v,f,-s),dot(v,f,s),dot(w,g,s),dot(w,g,-s),c);
       const lower=d=>{
          let s=abs(d)/h;
          let y=bridgeY(b,d)-.741-2.77*s**4.2;
          if(b.arches>1){
             if(s>.533&&s<.71)y=min(y,y-(max(0,s-.533)/.116)**2*3.389);
             if(s>=.71)y=min(y,-1.621+1.78*max(0,1-((s-.802)/.094)**2))
          }
          return max(-2.116,y)
       };
       // A navigable central arch. The dark inner ring remains visible from the water.
       k.face(dot(v,lower(v),s),dot(v,lower(v),-s),dot(w,lower(w),-s),dot(w,lower(w),s),0x493948);
       for(let u of [-1,1]){
         k.face(dot(v,f,s*u),dot(w,g,s*u),dot(w,lower(w),s*u),dot(v,lower(v),s*u),0x7b7978);
         let j=(s+.048)*u,lo=lower(v),hi=lower(w);
         const edge=b.arches>1?.211:.126;
         detail.face(dot(v,lo,j),dot(v,lo+edge,j),dot(w,hi+edge,j),dot(w,hi,j),i%2?0xc2b5a5:0xbda799);
         if(b.id===0||b.id===1)l.face(dot(v,lo+.094,j+.011*u),dot(v,lo+.155,j+.011*u),dot(w,hi+.155,j+.011*u),dot(w,hi+.094,j+.011*u),0xffac57);
         k.face(dot(v,f,(s+.044)*u),dot(v,f-.27,(s+.044)*u),dot(w,g-.27,(s+.044)*u),dot(w,g,(s+.044)*u),0xc2b29f);
         const a=dot(v,f+.87,(s-.164)*u),d=dot(w,g+.87,(s-.164)*u);
         trim(k,a,d,.174,b.id%3?0x927665:0xc0523c);
         if(i%(b.arches>1?12:4)===0){
            const [x,y,z]=a;k.box(x,y-.354,z,.244,1.26,.243,0xc3b4a5);
            k.box(x,y+.304,z,.316,.143,.318,0xe4c9a3);
            if(i%(b.arches>1?36:12)===0){
              l.box(x,y+.633,z,.386,.476,.378,b.id%2?0xffbf5c:0xff6241);
              k.box(x,y+.918,z,.49,.116,.48,iron);
              k.box(x,y+.39,z,.425,.127,.42,0x543934)
            }
         }
       }
       if(b.arches>1&&i%3!==0)continue;
       const a=dot(v,f+.036,-s+.23),d=dot(v,f+.036,s-.23);
       beam(detail,...a,...d,.037,.026,0x776869)
    }
}
export function carpetWays(art){
   for(let d of landings.slice(12)){
       const b=art.layer(d.x,d.z,'stone',331),gl=art.layer(d.x,d.z,'lamp',375);
       slipway({x:0,z:0,b,gl},d.side<0,d.z,d.bank);
       const link=d.side>0?d.z>-506?19:31:d.z>-506?18:40;
       b.box(d.bank+d.side*(link/2+7),-.29,d.z,link,.991,13.3,0x606074);
   }
   const plan=roadEnds(),batches=new Set();
   let surf={...art,layer:(x,z,key,r,w)=>{
      let b=art.layer(x,z,key,r,w);
      if(key==='tarmac')batches.add(b);
      return b
   }};
   junctionGround(surf,plan);
   for(let r of roads)paving(surf,r,plan.cuts[r.id]);
   rememberRoads(batches);
   for(let b of humpbacks)crossStone(art,b)
}
