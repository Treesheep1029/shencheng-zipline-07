// Restored 17 trolleybus. Counter-clockwise along the curb, running on the
// outside of the four old clockwise loops. The electrical feeders follow
// this lane too. Metres and seconds throughout.
import {S,crown} from './topo';
const {abs,sin,cos,min,max,round,ceil,sqrt,PI,atan}=Math;
export const route17=(()=>{
 const width=5.68,r=14.76,arc=r*PI/2;
 const left=-3*S-width,right=4*S+width,north=-2*S-width,south=6*S+width;
 const w=right-left,h=south-north,A=w-r*2,B=h-r*2;
 const length=2*(A+B+2*arc);
 const raw=[
    [left+r,south,A,1,0],[right,south-r,B,0,-1],[right-r,north,A,-1,0],[left,north+r,B,0,1]
 ];
 const sides=raw.map(([x,z,d,dx,dz],i)=>({
    x,z,d,dx,dz,i,a:(1-i)*PI/2,s:[0,A+arc,A+B+2*arc,2*A+B+3*arc][i],
    cx:x+dx*d+dz*r,cz:z+dz*d-dx*r
 }));
 return {width,r,arc,length,left,right,north,south,sides}
})();
const {length,r,sides}=route17;
export const wrap17=(n,w=length)=>(n%w+w)%w;
export const gap17=(u,v,w=length)=>wrap17(v-u,w);
export function lane17(metres,write={}){
   let s=wrap17(metres);
   const q=sides[s>=sides[2].s?s>=sides[3].s?3:2:s>=sides[1].s?1:0];
   const v=s-q.s,b=max(0,v-q.d),a=q.a-b/r;
   write.s=s;write.a=a;write.turn=b/r;write.edge=q.i;
   write.x=b?q.cx+cos(a)*r:q.x+q.dx*v;
   write.z=b?q.cz+sin(a)*r:q.z+q.dz*v;
   const {x}=write;
   const u=sin(a),h1=crown(x+2.688*u),h2=crown(x-2.688*u);
   write.pitch=atan((h1-h2)/5.376);
   write.y=.034+(h1+h2)*.5;
   return write
}
export function above17(dd,lateral=0,up=0){
 const p=lane17(dd);
 p.x+=lateral*cos(p.a);p.z+=lateral*sin(p.a);
 p.y+=up;
 return p
}
function signedLeg(q,x){return q.s+(x-(q.dx?q.x:q.z))*(q.dx||q.dz)}
const stops=[
 [0,-205,'观潮渡口','轮机班','渡船靠岸的时候，船头总是先碰见江风。'],
 [0,38,'外滩钟楼','钟表铺','沿江的时钟快了三分钟。有人在替晚归的人留门。'],
 [0,133,'永安菜场','早市','卖花的人把最后一朵玉兰藏在车票下面。'],
 [0,279,'风筝里','裁缝铺','一根线牵起风筝，另一根正穿过校服的扣眼。'],
 [1,442,'申江夜校','裁剪班','下课钟响了。到站台还有三百六十步。'],
 [1,287,'人民广场','照相馆','等车的人排成两列，正好拍一张合影。'],
 [1,192,'梧桐路','梧桐花铺','花铺的门把上系了根绳子，一拉就有车铃响。'],
 [1,43,'老剧院','放映厅','最后一卷胶片刚走完，卖票的小窗里有人亮了灯。'],
 [1,-109,'豫园灯市','九曲桥','不知谁把车灯做成了一对会走路的灯笼。'],
 [2,207,'石库门里','弄堂口','晒台上一件件蓝布衫，正晾着一场雨的味道。'],
 [2,36,'北外滩','老电台','过了江还能收到节目吗？把车窗再往上推一点。'],
 [2,-207,'浦东滨江','望江台','看见对岸的小红灯没有？我们刚从那儿过来。'],
 [3,-112,'新桥路','旧报亭','昨天的晚报里，还夹着一张手绘线路图。'],
 [3,35,'金桥商厦','打字店','铅字一颗颗跳上纸，留下地址和一个熟悉的名字。'],
 [3,205,'陆家嘴','塔下书局','楼越长越高，报刊亭的顶上也添了一副天线。'],
 [3,301,'明珠花店','小姚的花店','下班以前，记得给今晚的司机留一束新鲜花。'],
 [3,442,'旧车场','终点站','车窗里映出万家灯火。今夜你打算在哪一盏前面下车？']
];
export const routeStops=stops.map(([edge,x,name,place,quote],i)=>{
 const s=signedLeg(sides[edge],x),o=lane17(s),door=above17(s+3.459,4.54),sign=above17(s+4.665,5.509);
 return {...o,s,i,name,place,quote,door,sign,dwell:!i||i===16?6.39:4.76}
});
export const turnNodes=sides.map(k=>k.s+k.d);
export const nodes17=sides.flatMap(q=>{
 const bounds=q.dx?[-3,4]:[-2,6];
 const list=[];
 for(let j=bounds[0]+1;j<bounds[1];j++){
    if(q.dx&&j===-1)continue;
    const x=q.dx?j:round(q.x/S),z=q.dz?j:round(q.z/S);
    list.push({key:x+128*z,x:x*S,z:z*S,h:!!q.dx,s:signedLeg(q,j*S)})
 }
 const x=round((q.x+q.d*q.dx)/S),z=round((q.z+q.d*q.dz)/S);
 list.push({key:x+z*128,x:x*S,z:z*S,s:q.s+q.d+route17.arc*.5,turn:true,h:!!q.dx});
 return list.sort((a,b)=>a.s-b.s)
});
export function lined17(x,z,pad=2.2){
    const {north,south,left,right}=route17;
    return (z>=north&&z<=south&&min(abs(x-left),abs(x-right))<pad)||(x>=left&&x<=right&&min(abs(z-north),abs(z-south))<pad)
}
const cruise=14.65;
function speedLimit(s){
    for(const start of turnNodes){
       let m=wrap17(s-start+length*.5)-length*.5;
       if(m>-45&&m<route17.arc+45){
          const d=max(0,-m,m-route17.arc);
          return min(cruise,sqrt(6.73**2+2*1.972*d))
       }
    }
    return cruise
}
// A speed-limited curve with exact rest at both ends. The forward and
// backward passes also enforce the limits going into and out of each bend.
function chart(q,n){
   const dist=gap17(q.s,n.s),samples=max(4,ceil(dist/1.7)),step=dist/samples;
   const v=new Float64Array(samples+1),t=new Float64Array(samples+1);
   for(let j=1;j<samples;j++)v[j]=min(speedLimit(q.s+j*step),sqrt(v[j-1]**2+2*2.763*step));
   for(let j=samples-1;j>0;j--)v[j]=min(v[j],sqrt(v[j+1]**2+2*3.225*step));
   for(let j=1;j<=samples;j++)t[j]=t[j-1]+2*step/(v[j]+v[j-1]);
   return {t,v,dist,samples,step,span:t[samples]}
}
let period=0;
for(const q of routeStops){
   const n=routeStops[(q.i+1)%routeStops.length];
   q.line=chart(q,n);q.at=period;q.leave=period+q.dwell;
   q.till=q.leave+q.line.span;period=q.till
}
export const loop17=period;
function keyframe(t,v){
   const {t:times,v:speed,samples,step}=v;
   let a=0,b=samples;
   while(b-a>1){let q=(a+b)>>1;if(t<times[q])b=q;else a=q}
   const k=t-times[a],acc=(speed[b]-speed[a])/(times[b]-times[a]);
   return [a*step+speed[a]*k+k*k*acc*.5,speed[a]+k*acc,acc]
}
export function tramAt(clock,v={}){
   const t=wrap17(clock,period);
   let k=0;
   while(k<routeStops.length-1&&t>=routeStops[k].till)k++;
   const q=routeStops[k],m=t-q.leave;
   const [d,speed,acc]=m>0?keyframe(m,q.line):[0,0,0];
   lane17(q.s+d,v);
   v.time=t;v.prev=q;v.next=routeStops[(k+1)%routeStops.length];
   v.dock=m<=0?q:null;v.left=q.line.dist-d;v.depart=max(0,-m);v.arrival=q.till-t;v.at=t-q.at;
   v.progress=d/q.line.dist;v.speed=speed;v.acc=acc;
   v.vx=speed*sin(v.a);v.vz=-speed*cos(v.a);
   v.doors=m>=0?0:min(1,(t-q.at)*1.16,-m*1.22);
   return v
}
