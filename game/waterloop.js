// Commercial trips, private gondolas and the rider all use the same curves.
const {sin,cos,PI,atan2,hypot,max,min,abs}=Math;
const tau=2*PI;
function canal(l,h,n,s,r=9.82){
    let rect=[[l,-n],[h,-n],[h,-s],[l,-s]];
    let length=0,spans=[];
    function seg(w,fn){spans.push({d:length+w,s:length,fn});length+=w}
    for(let i=0;i<4;i++){
       const [x,z]=rect[i],[u,v]=rect[(i+1)%4],[q,m]=rect[(i+2)%4];
       const dx=Math.sign(u-x),dz=Math.sign(v-z),nx=Math.sign(q-u),nz=Math.sign(m-v);
       let a=atan2(dx,-dz);
       seg(abs(u-x+v-z)-2*r,(s,p)=>{
          p.x=x+dx*(s+r);p.z=z+dz*(s+r);p.a=a;p.w=0
       });
       seg(r*PI/2,(s,p)=>{
          let f=s/r,t=sin(f),g=cos(f);
          p.x=u+dx*r*(t-1)+nx*r*(1-g);
          p.z=v+dz*r*(t-1)+nz*r*(1-g);
          p.a=atan2(dx*g+nx*t,-dz*g-nz*t);
          p.w=(dx*nz-dz*nx)/r
       })
    }
    function at(d,p={}){
       d=((d%length)+length)%length;
       for(let span of spans)if(d<=span.d){span.fn(d-span.s,p);break}
       return p
    }
    return {length,at,l,h,n,s}
}
export const cruises=[
   {name:'一河灯影',loop:canal(172,341,823,914),speed:3.927,count:4,offset:22.2},
   {name:'古镇外环',loop:canal(85,445,640,1088,10.757),speed:4.513,count:7,offset:77},
   {name:'纸鸢桥',loop:canal(172,341,716.86,723.14,3.095),speed:3.114,count:2,offset:17},
   {name:'归月晚渡',loop:canal(172,341,996.9,1005,3.952),speed:3.614,count:2,offset:146}
];
export const skiffs=cruises.flatMap((e,k)=>Array.from({length:e.count},(_,i)=>({lane:k,car:i,loop:e.loop,speed:e.speed,name:e.name+'号',offset:e.offset+i*e.loop.length/e.count})));
export function drift(p,t,v={}){
   const {speed,offset,loop}=p;
   loop.at(t*speed+offset,v);
   let ux=sin(v.a),uz=-cos(v.a),theta=t*1.37+p.offset;
   v.y=.081+.039*sin(theta);
   v.vy=.039*1.37*cos(theta);
   v.bx=v.x;v.bz=v.z;
   v.x+=ux*2.343;v.z+=uz*2.343;
   v.vx=speed*(ux-uz*2.343*v.w);
   v.vz=speed*(uz+ux*2.343*v.w);
   v.speed=speed;return v
}
