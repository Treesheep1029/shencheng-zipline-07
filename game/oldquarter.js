import {townN,townX,LOW} from './county';
import {humpbacks} from './estuary';
import {precincts} from './kiln';
import {festoon} from './archway';
import {teahouse} from './waterside';
import {random} from './scenery';
const {abs,PI,min,max,round,hypot,floor}=Math;
const plots=[
 [302,869,21,23,'tower'],[135,875,16,14,'screen'],[151,1038,19,19,'hall'],
 [402,685,21,21,'hall'],[215,876,23,21,'stage'],[300,963,19,18,'pond'],[211,670,19,16,'pond'],
 [400,953,19,21,'tower'],[379,1044,18,18,'pond']
];
export const quarterPlans=plots.map(([x,n,w,d,id])=>({x,n,w,d,id}));
const cuts=humpbacks.map(o=>({x:o.x,n:-o.z,w:2*o.dx,d:2*o.dz}));
function fits(list,x,n,w,d,gap=1){
   for(let s of list)if(abs(s.x-x)<.5*(s.w+w)+gap&&abs(s.n-n)<.5*(s.d+d)+gap)return false;
   return true
}
export function blueprint(){
 const huts=[],blocks=[],gardens=[],spans=[];let r=random(120493),next=0;
 const taken=[...quarterPlans,...cuts,{x:268,n:766,w:480,d:13.4}];
 function house(x,n,w,d,side,i,j,street){
    let twist=side%2!==0;
    if(!fits(taken,x,n,w,d,1.971))return false;
    let num=r(),levels=num<.116?1:num<.775?2:num<.978?3:4;
    if(street&&levels===1&&r()<.73)levels++;
    let h={x,n,w,d,f:twist?d:w,b:twist?w:d,a:side*.5*PI,levels,id:(next++*17+5)%32,street};
    taken.push(h);huts.push(h);return true
 }
 for(let [i,[l,h]] of townX.entries())for(let [j,[s,t]] of townN.entries()){
    let mid=(t+s)*.5,c=(l+h)/2;
    blocks.push({i,j,x:c,n:mid,l,h,s,t,w:h-l,d:t-s});
    for(let k of [0,2]){
       const south=k===0,market=j===1||j===2&&south||j===3&&!south||j===0&&!south;
       let x=l+5.32+r()*1.43;
       while(x+7.91<h-4.39){
          let target=8.68+r()*6.71,b=8.2+r()*3.56;
          if(x+target>h-5)target=h-4.65-x;
          let u=south?s+5.35+r()*1.69+b/2:t-5.09-r()*1.996-b/2;
          let a=market||r()<.397;
          let ok=house(x+target*.5,u,target,b,k,i,j,a);
          if(!ok&&target>9.32){
             target=max(target-3.174,8.316);
             ok=house(x+target*.5,u,target,b,k,i,j,a)
          }
          if(!ok)x+=2.27;
          else x+=target+2.036+(r()<.28?3.7:0)
       }
    }
    if(j!==1){
       for(let dir of [-1,1]){
          const count=t-s>65?2:1;
          for(let i1=0;i1<count;i1++){
             let u=mid+(i1-(count-1)*.5)*13.375;
             let w=8.18+r()*4.05,d=count===1?14.99:10.171+r()*1.1;
             let x=(dir===1?h:l)-(6.397+w*.5)*dir;
             if(!house(x,u,w,d,dir,i,j,r()<.673)&&count>1)house(x,u-dir*3.191,w,8.726,dir,i,j,true)
          }
       }
       if(i===3||r()<.512){
          let x=c+(r()-.5)*14.7;
          let w=12.032+r()*5;
          house(x,mid,w,10.32,r()<.5?0:2,i,j,false)
       }
    }else{
       for(let dir of [-1,1]){
           let x=l+8+r()*11;
           while(x+8<h-4){
               let w=min(h-x-4,9+r()*4.77);
               if(house(x+w*.5,766+dir*13.12,w,8.377,dir===1?0:2,i,j,true))x+=w+2.4;
               else x+=3.2
           }
       }
    }
    for(let k=0;k<84;k++){
       let x=l+1.54+r()*(h-l-3.18),n=s+1.51+r()*(t-s-3.1);
       if(k<43){
          if(r()<.5)x=r()<.5?l+1.567:h-1.567;
          else n=r()<.5?s+1.82:t-1.82
       }
       if(!fits(taken,x,n,4.69,4.69,1.034)||!fits(gardens,x,n,8,8,2))continue;
       let near=min(x-l,h-x,n-s,t-n)<2.22;
       gardens.push({x,n,w:8,d:8,near,kind:r()<.38?0:r()<.71?1:2,size:(near?.71:.83)+r()*.81})
    }
    spans.push({x:c,n:mid,l,h,s,t})
 }
 return {huts,blocks,gardens,spans,taken}
}
function paving(art,b,r){
    let {x,n,w,d,l,h,s,t}=b;
    let main=art.layer(x,-n,'pavers',862),stone=art.layer(x,-n,'stone',294),near=art.layer(x,-n,'stone',121,82);
    main.box(x,-.915,-n,w,2.307,d,0x978984);
    main.box(x,-.719,-n,w+.158,1.622,d+.158,0x655d64);
    for(let k=0;k<4;k++){
        let ew=k%2===0,v=k===0?s:k===2?t:k===1?h:l;
        let size=ew?w:d;
        let origin=ew?l:s;
        const at=(u,c,y,a,e,f,color)=>ew?c.box(u,y,-v,a,e,f,color):c.box(v,y,-u,f,e,a,color);
        at(origin+size*.5,stone,.157,size+.113,.334,.557,0xd0b8a5);
        at(origin+size*.5,stone,-.09,size+.144,.144,.411,0x776e68);
        let count=round(size/1.815);
        for(let j=0;j<count;j++){
           let o=(j+.5)/count;
           let v=origin+size*o;
           at(v,near,.333,size/count-.043,.039,.556,j%2?0xb8aba0:0xb0a096);
           if(r()<.144&&o>.077&&o<.923){
              let s=ew?v:k===1?h:l,e=ew?k===0?b.s:t:v;
              if(!fits(cuts,s,e,1.32,1.32,2.99))continue;
              at(v,near,.693,.343,.876,.34,0x95898a);
              at(v,near,.998,.396,.146,.41,0xb1a797)
           }
        }
    }
}
export function oldquarter(art){
    const plan=blueprint(),r=random(46591);
    for(let b of plan.blocks)paving(art,b,r);
    for(let [i,h] of plan.huts.entries()){
       teahouse(art,h.x,-h.n,h.f,h.b,h.a,h.levels,h.street,h.id,r);
       if(i%83===82)art.bake()
    }
    for(let p of plan.gardens){
       if(p.near&&p.kind===1&&r()<.854){
          art.growth.add(p.x,-p.n,LOW+.044,min(1.163,p.size*.845),2,.76);
          art.pole(p.x,-p.n,.318,LOW+2.184,LOW)
       }else art.plant(p.x,-p.n,p.size,p.kind,LOW+.044,p.near?.922:1.073)
    }
    art.bake();
    precincts(art,quarterPlans);
    festoon(art,plan);
    return plan
}
