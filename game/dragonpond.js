// Seven independent kite fish orbit the canals at two to four storeys above
// the roofline. Actual platforms report the analytic velocity of each loop.
const {sin,cos,PI,atan2,hypot,min,max,exp}=Math;
const tau=2*PI;
const loops=[
 ['照夜',268,868,208,246,43,96,1.751,0, 0xf24928,0xffd162,0x9b1c39],
 ['青衣',258,834,147,141,31,-72,.913091,1, 0x1cb6b1,0xf3ffb7,0x1b4772],
 ['胭脂',204,714,82,55,28,48,5.528101,2, 0xff7388,0xffdfaf,0xc42e63],
 ['冬月',342,995,92,63,41,-48,4.906814,3, 0x97a7f5,0xffefc5,0x613ca9],
 ['碎金',248,858,62,60,27,-36,5.773670,4, 0xff9b28,0xffefb4,0xca3b21],
 ['雨亭',137,954,66,76,26,48,3.426228,5, 0x6ab9ef,0xf8efb9,0x264999],
 ['夕红',381,752,71,101,34,-48,1.106474,6,0xe82e39,0xffdf7d,0x8b2342]
];
export const riverLights=loops.map(([name,x,n,rx,rz,h,secs,phase,index,main,gold,shade])=>({
 name:name+'鱼灯',x,z:-n,rx,rz,h,period:Math.abs(secs),phase,main,gold,shade,speed:tau/secs,index
}));
export function lanternPath(r,t,o={}){
    let v=r.speed,a=r.phase+v*t;
    let x=r.x+r.rx*cos(a),z=r.z+r.rz*sin(a),vx=-r.rx*v*sin(a),vz=r.rz*v*cos(a);
    let omega=r.index+.2;
    let y=r.h+4.4*sin(3*a+omega)+1.1*sin(8*a),vy=v*(13.2*cos(3*a+omega)+8.8*cos(8*a));
    // The two tall eaves are cleared on a gentle climb with a level spot
    // for a transfer to the spire. Slope is analytic for moving zips.
    function rise(X,Z,H,R){
       let d=x-X,e=z-Z,f=max(0,1-(d*d+e*e)/(R*R));
       y+=f*f*H;vy-=H*4*f*(d*vx+e*vz)/(R*R)
    }
    rise(302,-869,43,84);
    rise(400,-953,25,74);
    o.x=x;o.z=z;o.y=y;o.vx=vx;o.vz=vz;o.vy=vy;
    o.a=atan2(vx,-vz);o.speed=hypot(vx,vz);
    return o
}
