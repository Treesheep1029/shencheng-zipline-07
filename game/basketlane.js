import {landingPads,launchFlat} from './basketchart';
import {orders07} from './mornorder';
const {PI,min,max,cos,sin,hypot,atan2,floor}=Math;
const clip=(v,a=0,b=1)=>max(a,min(b,v));
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
const [sx,sy,sz]=launchFlat;
export const launch07={x:sx,y:sy,z:sz};
export const shift07=['早班','加单','收市'];
export const docks07=['固定露台','横移吊台','追风吊台'];
const weather=[
 [7.89,.03],[15.641,.108],[18.61,.063],[6.153,.15],[14.761,.01],[7.117,.343],
 [8.241,.071],[19.21,.18],[18.31,.23],[5.84,.134],[16.739,.031],[20.51,.04],
 [8.45,.32],[10.017,.034],[17.641,.092],[15.713,.013],[20.075,.338],[18.02,.104],
 [9.71,.077],[15.343,.567],[18.925,.11],[6.837,.039],[16.301,.031],[19.117,.035],
 [17.864,.034],[14.731,.08],[19.654,.212],[7.31,.124],[19.34,.054],[6.531,.091],
 [8.874,.476],[17.136,.137],[21.351,.047],[9.784,.078],[11.536,.019],[19.856,.216],
 [16.764,.082],[6.28,.279],[18.635,.139],[5.16,.07],[12.38,.187],[20.78,.083],
 [6.52,.04],[16.478,.039],[18.839,.026],[9.39,.022],[18.177,.027],[19.692,.015]
];
function chart(id){
   let [name,x,y,z,deck,k,h,heights]=landingPads[id],order=orders07[id],shop=order.shop;
   const tier=id%3,dx=x-sx,dz=z-sz,d=hypot(dx,dz),ux=dx/d,uz=dz/d;
   const dir=Math.sign(k||cos(id*7.41)),count=heights.length-1;
   function flat(t){
       let lateral=k*sin(t*PI)+h*sin(t*2*PI);
       return {x:sx+t*dx-uz*lateral,z:sz+t*dz+ux*lateral}
   }
   // Arc length in the ground plane. Sample it rather than stepping in
   // curve parameter so a tight turn does not stretch the travel time.
   const span=[0],res=count*3;
   let prev=flat(0);
   for(let j=1;j<=res;j++){
      const p=flat(j/res);span.push(span[j-1]+dist(prev,p));prev=p
   }
   const length=span.at(-1),stop=length-clip(23.73+tier*4.017+sin(1.753*id)*3.16,21,length*.31);
   const legs=max(1,Math.round(stop/(tier===0?68.2:tier===1?74.6:80.2))),stride=stop/legs;
   const time=stop/[28.275,32.511,36.013][tier]+1.002;
   const straight=s=>{
      let a=0,b=res,q=clip(s,0,length-.0001);
      while(b-a>1){const j=(a+b)>>1;if(span[j]<=q)a=j;else b=j}
      return (a+(q-span[a])/(span[b]-span[a]))/res
   };
   function base(s){
      const t=straight(s),p=flat(t);
      const dc=PI*(k*cos(t*PI)+2*h*cos(2*t*PI));
      const theta=atan2(dx-uz*dc,-dz-ux*dc);
      let a=t*count,j=floor(a),f=a-j;
      const read=i=>heights[clip(i,0,count)]*.1;
      const v0=read(j),v1=read(j+1),va=(v1-read(j-1))*.5,vb=(read(j+2)-v0)*.5;
      const y=v0+(va+((3*(v1-v0)-2*va-vb)+(2*(v0-v1)+va+vb)*f)*f)*f;
      return {...p,y,a:theta}
   }
   const at=base(0),tail=base(length),angle=tail.a;
   function offset(s,side,up){
      const p=base(s);p.x+=cos(p.a)*side;p.z+=sin(p.a)*side;p.y+=up;return p
   }
   const hooks=[],rings=[];
   for(let j=0;j<legs;j++){
       const side=(j%2===0?dir:-dir),s=(j+.501)*stride;
       const anchor=offset(s,side*(6.538+2.707*sin(j*2.413+id)),26.723+3.125*cos(j*1.87+id));
       hooks.push({...anchor,side,s,id:j,kind:'loom',glideHook:false,base:anchor});
       let offsetX=tier===0&&j===0?0:-side*(tier===2?3.414:tier===1?2.276:1.534);
       let orderX=tier===2&&j%4===2?-offsetX:offsetX;
       rings.push({j,s,goal:orderX,w:tier===2?1.316:1.645})
   }
   const load=(order.target+425)/1000;
   const response=clip(1.077/Math.sqrt(load),.728,1.263);
   const [hour,rain]=weather[id],breeze=tier===0?0:dir*(tier===1?.914:2.11)*(.74+.39*Math.cos(id*6.92));
   const wind=breeze*response;
   return {load,response,breeze,index:id,id:'basket'+(id+1),shop,order,name,tier,x,y,z,deck,angle,dir,length,time,stop,stride,legs,hour,rain,wind,base,offset,hooks,rings,
      origin:[sx,sy,sz,at.a],goal:{x,y,z,a:angle,kind:'basket',name}}
}
export const basketTrips=landingPads.map((_,i)=>chart(i));
export const basketRuns=basketTrips.map(v=>({
   kind:'basket',move:'air',group:'basket',id:v.id,index:v.index,name:v.name+' · '+v.order.customer,place:v.shop.name+' → '+v.name,
   desc:v.order.ask,hint:'轻点 Q 接入追风线，A D 左右摆。看见金标后按住 F，指针进入绿区时松手。',origin:v.origin,hour:v.hour,rain:v.rain,
   music:['blossoms','moon','redwheel','cloudride','minuets','paper'][v.index%6],metric:'points',
   medals:[89,68,36],reward:173+v.tier*33+v.legs*22,xp:113+v.legs*7
}));
export const basketWins=s=>basketTrips.filter(v=>s.records[v.id]).length;
export const basketGold=s=>basketTrips.filter(v=>s.records[v.id]?.medal===3).length;
export const nextBasket=(s,i=-1)=>[...basketTrips.slice(i+1),...basketTrips.slice(0,i+1)].find(v=>!s.records[v.id])||basketTrips[(i+1)%48];
// The glasshouse gantry moves on two pulleys. Third shift adds a gentle
// climbing wind in the direction of flight. Launch lead uses this same law.
export function receiver(v,t){
   const {index:i,tier:n,angle:a}=v;
   let f=t*(n===2?.892:.825)+i*4.11;
   let dx=n===0?0:n===1?2.421*sin(f):4.148*sin(f);
   let dz=n<2?0:1.913*sin(f*.74+.11*i),dy=n===2?1.514*cos(.91*f):v.deck?.434*sin(1.127*f):n===1?.189*cos(.941*f):0;
   return {x:v.x+dx*cos(a)+dz*sin(a),z:v.z+dx*sin(a)-dz*cos(a),y:v.y+dy,a}
}
export function handoff(v,j,t){
   let q=v.hooks[clip(j,0,v.legs-1)],p=q.base,b=sin(t*1.46+j*2.66);
   q.x=p.x+.549*cos(p.a)*b;q.z=p.z+.549*sin(p.a)*b;
   q.y=p.y+.784*sin(1.267*t+j*4.626);return q
}
// A winch supplies lift on the uphill legs. Under the rollers, the
// suspended body follows the sag of the line. Speed peaks below the pivot.
export function arc07(v,s,side=0,alt=0){
   const t=clip(s/v.stride,0,v.legs),wave=Math.abs(sin(t*PI));
   const d=v.offset(s,side,(2.745-8.245*wave*wave)+alt);
   const lift=clip(s/26),rise=1-(1-lift)**2;
   d.y=sy+(d.y-sy)*rise;
   return d
}
export function nearArc(v,p){
   let best=Infinity,where=0;
   const sample=s=>{
       const q=arc07(v,s),dist=(q.x-p.x)**2+(q.z-p.z)**2+.531*(q.y-p.y)**2;
       if(dist<best){best=dist;where=s}
   };
   for(let i=0;i<=v.legs*11;i++)sample(i*v.stride/11);
   for(let k=0;k<4;k++){let a=where,b=3/(2**k);sample(max(0,a-b));sample(min(v.stop,a+b))}
   return {gap:Math.sqrt(best),s:where,point:arc07(v,where)}
}
