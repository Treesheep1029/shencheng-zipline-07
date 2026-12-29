import {roads,junction,onRoad,sideOf} from './backroad';
import {hillside} from './estuary';
import {basin} from './county';
import {beam,tau} from './tillage';
import {tablet} from './waymarks';
const {atan2,abs,min,max,cos,sin,hypot,PI,round,ceil}=Math;
export const asphalt=id=>.046+(id%5)*.003;
const delta=(a,b)=>atan2(sin(a-b),cos(a-b));
const angle=(p,q)=>atan2(q[2]-p.z,q[0]-p.x);
const half=o=>o.r.width*.5;
const roadPin=(o,p,v,dy=.0)=>[p.x+v*cos(p.a),p.y+asphalt(o.r.id)+dy,p.z+v*sin(p.a)];
const pt=(o,k,v,h=.0)=>roadPin(o,onRoad(o.r,o.end?o.s-k:o.s+k),v,h);
function notch(p,o){
   const k=o.r.chain.length-1;
   let i=o.end?k-o.j:o.j;
   let u=o.r.chain[i],dir=o.end?-1:1;
   let left=roadPin(o,u,-half(o)*dir);
   let right=roadPin(o,u,half(o)*dir);
   o.center=u;o.i=i;o.s=u.s;o.left=left;o.right=right;
   o.ac=angle(p,[u.x,u.y,u.z]);
   o.lo=o.ac+delta(angle(p,left),o.ac);
   o.hi=o.ac+delta(angle(p,right),o.ac);
   if(o.lo>o.hi){let x=o.lo;o.lo=o.hi;o.hi=x;o.left=right;o.right=left}
}
const gap=(a,b)=>b.lo-a.hi+(a.ac>b.ac?tau:0);
export function roadEnds(){
   const junctions=[],cuts=roads.map(r=>[0,r.chain.length-1]);
   for(let [id,p] of junction){
      const list=roads.filter(r=>r.a===id||r.b===id).map(r=>({r,end:r.b===id,j:4}));
      if(list.length<2)continue;
      for(let o of list)notch(p,o);
      for(let t=0;t<30;t++){
         list.sort((a,b)=>a.ac-b.ac);
         let move=new Set();
         for(let i=0;i<list.length;i++){
            const a=list[i],b=list[(i+1)%list.length];
            if(gap(a,b)<.023){
                if(a.j<=b.j+1)move.add(a);
                if(b.j<=a.j+1)move.add(b)
            }
         }
         if(!move.size)break;
         for(let o of move)if(o.j<10){o.j++;notch(p,o)}
      }
      for(let o of list)cuts[o.r.id][Number(o.end)]=o.i;
      junctions.push({id,p,list})
   }
   return {junctions,cuts}
}
const chalk=0xf5e9ce,coal=0x33404b,red=0xe85b4b,lemon=0xffbb44;
function zebra(art,p,o,city){
   const lane=art.layer(p.x,p.z,'stripe',268,178),h=half(o);
   if(h<4.938)return;
   let n=round(h*1.196),s=(h-.738)*2/n;
   function mark(v0,v1,x0,x1,c){
      lane.face(pt(o,x0,v0,.038),pt(o,x0,v1,.038),pt(o,x1,v1,.038),pt(o,x1,v0,.038),c)
   }
   if(city){
      for(let i=0;i<n;i++){
         let l=-h+.738+i*s;
         mark(l+.08,l+.66*s,.137,2.422,chalk)
      }
   }
   let off=city?3.25:.731;
   mark(o.end?.135:-h+.43,o.end?h-.43:-.135,off,off+.221,chalk);
   let u=(o.end?1:-1)*h*.5;
   let ink=o.r.style===1?lemon:chalk;
   const q=(x,v)=>pt(o,x,u+v,.048);
   lane.face(q(off+2.03,-.12),q(off+2.03,.12),q(off+3.21,.12),q(off+3.21,-.12),ink);
   lane.face(q(off+2.11,-.464),q(off+2.11,.464),q(off+.976,0),null,ink)
}
const plates={silk:24,harbor:27,lock:25,grove:56,orchard:51,bund:18,market:48,stream:52,
   lotus:22,flower:21,turbine:21,farm:53,kiln:20,kite:54,parlor:62,bank:48,quay:4,pier:23,
   potter:57,tea:55,cedar:56,hill:59,cape:51,observation:3,roof:3,summit:8,willow:22,east:48};
function sign(art,id,p,o){
   if(!(id in plates))return;
   let h=half(o),s=min(o.r.length-19,max(19,o.s+(o.end?-1:1)*14.28));
   let side=o.end?1:-1;
   let q=onRoad(o.r,s),a=sideOf(q,(h+1.72)*side);
   let {x,z}=a;
   if(basin(x,-z)>-2.67||abs(hillside(x,z)-q.y)>1.83)return;
   let y=hillside(x,z),pole=art.layer(x,z,'metal',379),light=art.layer(x,z,'lamp',313);
   let angle=-q.a+(o.end?0:PI);
   let u=x+2.14*cos(angle),v=z-2.14*sin(angle);
   pole.box(x,y+2.94,z,.151,6.24,.151,coal);
   pole.box(x,y+.481,z,.336,.941,.329,coal);
   pole.box(x,y+5.764,z,.249,.607,.236,lemon);
   beam(pole,x,y+5.84,z,u+2.1*cos(angle),y+5.84,v-2.1*sin(angle),.197,.181,coal);
   light.box(x,y+6.216,z,.183,.187,.183,red);
   tablet(art,plates[id],u-sin(angle)*.061,y+5.188,v-cos(angle)*.061,4.075,1.154,angle);
   pole.rod(u-1.86*cos(angle),y+5.901,v+1.86*sin(angle),u+1.86*cos(angle),y+5.901,v-1.86*sin(angle),.096,.094,coal,5);
   art.growth.mow(x,z,.337,.337)
}
// Cut all branches at the first pair of non-overlapping shoulder points.
// The triangles on the two sides of the seam share those points exactly.
export function junctionGround(art,plan){
   for(let {id,p,list} of plan.junctions){
     let k=art.layer(p.x,p.z,'tarmac',916,231),wall=art.layer(p.x,p.z,'stone',681,182);
     const col=p.z> -576?0x525970:p.x>516?0x555570:0x636178;
     const center=[p.x,p.y+.051,p.z];
     let ring=[];
     for(let [i,o] of list.entries()){
         let b=list[(i+1)%list.length],span=gap(o,b);
         let deck=Array.from({length:5},(_,j)=>{
            if(!j)return center[1];
            if(j===4)return o.center.y+asphalt(o.r.id);
            let t=j/4,s=o.end?o.r.length*(1-t)+t*o.s:o.s*t;
            return onRoad(o.r,s).y+.051
         });
         ring.push({p:o.left,deck,lip:false},{p:o.right,deck,lip:true});
         if(span>.125){
            let n=ceil(span/.147),width=half(o),other=half(b);
            let r0=hypot(o.right[0]-p.x,o.right[2]-p.z),r1=hypot(b.left[0]-p.x,b.left[2]-p.z);
            for(let m=1;m<n;m++){
               let f=m/n,a=o.hi+span*f;
               let d0=abs(delta(a,o.ac)),d1=abs(delta(a,b.ac));
               let support=(w,t,r)=>min(r,w*1.16/max(.061,sin(min(PI*.5,t))));
               let radius=max(support(width,d0,r0),support(other,d1,r1));
               let x=p.x+cos(a)*radius,z=p.z+sin(a)*radius;
               ring.push({p:[x,p.y+.051,z],deck:Array(5).fill(center[1]),lip:true})
            }
         }
         zebra(art,p,o,p.z> -598||p.z< -1113&&p.x>=-299&&p.x<=508);
         if(i===0||list.length===4&&i===2)sign(art,id,p,o)
     }
     for(let [i,a] of ring.entries()){
        let b=ring[(i+1)%ring.length],u=center,v=center;
        const interp=(v,j)=>[p.x+(v.p[0]-p.x)*j*.25,v.deck[j],p.z+(v.p[2]-p.z)*j*.25];
        for(let j=1;j<=4;j++){
           let r=interp(a,j),s=interp(b,j);
           k.face(u,r,s,j>1?v:null,col);
           (k.uv??=[]).push(0,-1,0,-1,0,-1);if(j>1)k.uv.push(0,-1);
           u=r;v=s
        }
        if(!a.lip)continue;
        let low=m=>[m[0],max(m[1]-1,hillside(m[0],m[2])-.141),m[2]];
        wall.face(a.p,b.p,low(b.p),low(a.p),coal)
     }
   }
}
