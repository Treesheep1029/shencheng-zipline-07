// Folding outriggers, stern waterjets and anodized running boards. Models and
// the mechanical animation are shared by the garage, showroom and free drive.
import * as T from 'three';
import {Batch,flat,clamp} from './scenery';
import {enamel} from './lacquer';
import {style} from './look';
import {halo,ellipse,TAU} from './atelier';
const {cos,sin,abs,PI,pow,min,max}=Math;
const black=0x0f1323,carbon=0x22283c,brushed=0x5d6273,mast=0xd8d3c2,bronze=0xd28b45,ice=0x96ffff,cyan=0x31f6dc,lime=0xd9f964,cream=0xf9e6c4,lava=0xff6935;
const bright=style(flat.clone(),'carLight');
const cap=t=>clamp(t,0,1),lift=t=>{let a=cap(t);return a*a*(3-2*a)};
function link(b,p,q,r,col,n=7,rr=r){b.rod(...p,...q,r,rr,col,n)}
function shell(b,pts,c){
 for(let i=0;i<pts.length-1;i++){
   let row=pts[i],other=pts[i+1];
   for(let j=0;j<row.length;j++){
      let k=(j+1)%row.length;
      b.face(row[j],row[k],other[k],other[j],Array.isArray(c)?c[j%c.length]:c)
   }
 }
}
function plate(b,a,d,c){
  b.face(a[0],a[1],a[2],a[3],c);b.face(d[0],d[3],d[2],d[1],c);shell(b,[a,d],c)
}
function compress(g,x,y,z,r){
 g.scale.setScalar(r);g.position.set(x,y,z)
}
export function seaFold(root,color){
 const engine=new T.Group();
 const paint=new T.Color(color),pale=paint.clone().lerp(new T.Color(cream),.261),shade=paint.clone().multiplyScalar(.41);
 const body=new Batch(),lamp=new Batch(),blade=new Batch(),skin=new Batch(),beams=new Batch();
 const panels=()=>root.children[0].material;
 const mount=(group,b,lit=false)=>{
     let o=b.mesh(lit?bright:panels(),!lit);o.userData.privatePanel=true;group.add(o);return o
 };
 const E=(b,s,x,y,z,d,h,w,c)=>b.box(s*x,y,z,d,h,w,c);
 const line=(b,s,p,q,r,k,n=7)=>link(b,[s*p[0],p[1],p[2]],[s*q[0],q[1],q[2]],r,k,n);
 const fin=[[[.702,.962,.996],[.919,1.293,1.692],[1.021,1.285,2.388],[.931,.837,2.287]],
            [[.662,.952,.972],[.859,1.242,1.724],[.961,1.241,2.373],[.891,.847,2.279]]];
 for(let s of [-1,1]){
    const q=(x,y,z)=>[s*x,y,z];
    plate(body,...fin.map(arr=>arr.map(v=>q(...v))),paint);
    line(lamp,s,[.916,1.299,1.691],[1.014,1.291,2.39],.0148,ice);
    line(body,s,[.926,1.123,1.725],[1.031,1.124,2.327],.024,carbon);
    for(let j=0;j<3;j++)line(body,s,[.958+j*.018,1.144,1.851+j*.116],[.973+j*.018,1.255,1.927+j*.116],.0144,bronze,4);
    // Floating trailing edges with an illuminated inner ring.
    const wing=(u,v)=>[s*u*.973,1.039+u*u*.13+.036*sin(v*PI),2.081+v*.294+.066*u*u];
    for(let j=0;j<9;j++){
       let a=j/9,b=(j+1)/9,p=[wing(a,0),wing(b,0),wing(b,1),wing(a,1)];
       plate(body,p,p.map(([x,y,z])=>[x,y-.046,z]),j===8?paint:carbon);
       let z=(u)=>{let [x,y,z]=wing(u,1);return [x,y-.023,z+.006]};
       link(lamp,z(a),z(b),.012,j>5?lava:cyan)
    }
    for(let j=0;j<5;j++){
       let z=-1.343-j*.139;
       line(body,s,[.279,.858-j*.022,z],[.597,.839-j*.022,z-.072],.026,carbon,5);
       line(lamp,s,[.344,.879-j*.022,z],[.523,.871-j*.022,z-.072],.008,ice,5)
    }
    E(body,s,1.009,.287,.02,.103,.155,2.005,carbon);
    E(body,s,1.031,.348,.027,.089,.041,1.92,pale);
    E(lamp,s,1.079,.326,.019,.012,.018,1.916,ice);
    E(body,s,1.085,.293,-.526,.004,.201,.518,shade);
    for(let j=-2;j<=2;j++){
       let v=j*.081;
       line(body,s,[1.089,.217,v-.541],[1.09,.369,v-.452],.021,brushed,5)
    }
    // Cleats, bolted keel, stern radar stalks.
    for(let j of [-1,1]){
      E(body,s,.776,.202,1.842*j,.244,.142,.227,black);
      E(body,s,.776,.203,1.911*j,.214,.077,.108,brushed);
    }
    E(body,s,.747,1.042,1.757,.086,.062,.22,carbon);
    line(body,s,[.749,1.05,1.712],[.784,1.482,2.143],.016,bronze);
    line(lamp,s,[.784,1.482,2.143],[.787,1.527,2.184],.014,s===1?cyan:lava);
    // Concentric nozzle and movable impeller.
    const center=(z)=>q(.476,.418,z);
    for(let [r,w,z,col] of [[.178,.16,2.211,carbon],[.155,.124,2.325,brushed],[.14,.02,2.419,mast],[.119,.019,2.441,black]])
       link(body,center(z-w),center(z),r,col,22);
    halo(lamp,s*.476,.418,2.447,.124,.012,ice,22,'z');
    halo(body,s*.476,.418,2.451,.145,.011,bronze,22,'z');
    link(body,center(2.447),center(2.474),.043,brushed,12,.03);
    for(let j=0;j<12;j++){
       let a=j/12*TAU;
       let pt=(r,t)=>q(.476+r*cos(t),.418+r*sin(t),2.457);
       body.face(pt(.045,a),pt(.115,a+.126),pt(.115,a+.394),pt(.047,a+.28),j%2?brushed:carbon)
    }
    // Paired pop-up LED banks under smoked brows and a fine lower lip.
    E(body,s,.714,.674,-2.378,.367,.175,.079,carbon);
    for(let j=0;j<2;j++){
       let x=.642+j*.153;
       link(body,q(x,.693,-2.423),q(x,.693,-2.46),.072,bronze,16);
       link(lamp,q(x,.693,-2.46),q(x,.693,-2.476),.0565,ice,16)
    }
    line(lamp,s,[.532,.758,-2.439],[.903,.743,-2.408],.011,cream);
    line(body,s,[.31,.204,-2.407],[.915,.232,-2.405],.048,carbon);
    line(lamp,s,[.34,.222,-2.447],[.854,.251,-2.447],.01,cyan)
 }
 body.box(0,.192,0,1.283,.162,3.887,black);
 body.box(0,.196,2.123,.575,.136,.666,carbon);
 for(let i=-2;i<=2;i++)body.box(i*.101,.161,2.333,.033,.163,.316,bronze);
 body.box(0,.764,-2.408,.644,.108,.069,carbon);
 lamp.box(0,.765,-2.448,.564,.023,.018,cyan);
 body.box(0,1.044,1.791,1.342,.043,.923,carbon);
 for(let i=0;i<6;i++)body.box(0,1.084-i*.008,1.564+i*.113,1.305,.049,.041,i%3===0?bronze:brushed);
 mount(root,body);mount(root,lamp,true);
 // The side pontoon is an asymmetrical composite extrusion. In road mode
 // it stows under the sill. Two telescopic rails carry its weight in water.
 let stations=[[-2.672,.018,.037,.266],[-2.549,.082,.123,.213],[-2.369,.141,.166,.151],[-1.971,.201,.247,.044],[-1.18,.24,.257,0],[.172,.246,.277,-.01],[1.43,.257,.266,.04],[2.111,.219,.262,.103],[2.42,.183,.22,.151],[2.55,.118,.14,.172],[2.682,.019,.031,.176]];
 const slice=([z,w,h,y],offset=0)=>[[-.85,-.6],[-.25,-1],[.655,-1],[1,-.57],[1,.381],[.45,.88],[-.443,.949],[-.966,.592]].map(([a,b])=>[(w+offset)*a,(h+offset)*b+y,z]);
 shell(skin,stations.map(a=>slice(a)),[carbon,black,carbon,paint,pale,paint,shade,carbon]);
 for(let i=0;i<stations.length-1;i++){
    const a=stations[i],d=stations[i+1];
    link(beams,slice(a,.006)[4],slice(d,.006)[4],.022,ice);
    link(skin,slice(a,.006)[3],slice(d,.006)[3],.022,bronze);
    if(i===2||i===6||i===7){
       let p=slice(d,.011);
       for(let j=0;j<p.length;j++)link(skin,p[j],p[(j+1)%p.length],.027,carbon)
    }
 }
 for(let s of [-1,1]){
    skin.box(0,.24,s*.717,.311,.06,.401,carbon);
    skin.box(0,.285,s*.717,.226,.036,.144,steelTone());
    blade.box(.435,.04,s*.717,.873,.094,.234,brushed);
    blade.box(.54,.116,s*.717,.793,.052,.083,bronze);
    blade.box(.76,.041,s*.717,.181,.146,.29,carbon)
 }
 for(let i=0;i<4;i++){
    let z=1.38+i*.182;
    link(skin,[.158,.23,z],[-.12,.246,z+.066],.034,black,5)
 }
 let wings=[];
 for(let s of [-1,1]){
   let pod=new T.Group(),joint=new T.Group();
   let part=mount(pod,skin);mount(pod,beams,true);mount(joint,blade);
   engine.add(pod,joint);wings.push({s,pod,joint})
 }
 root.add(engine);
 let wheels=root.children.slice(5,9),shadow=root.children[4];
 const update=(amount=0,t=0,steer=0)=>{
   let v=lift(amount);
   engine.visible=v>.004;
   shadow.visible=v<.53;
   for(let {s,pod,joint} of wings){
     let h=lift(v/.58),d=lift((v-.27)/.73);
     pod.scale.set(s*(.255+.745*d),.297+.703*d,.351+.649*d);
     pod.position.set(s*(.953+.526*h+.185*d),.239+.124*h,.043);
     joint.scale.set(s*.938*h,.718+.282*h,.864+.136*h);joint.position.set(.734*s,.313,.004);
     pod.rotation.y=-.061*steer*v;
   }
   for(let wheel of wheels){
      wheel.position.y=.369+.247*v;
      wheel.rotation.z=Math.sign(wheel.scale.x)*v*1.47;
      wheel.position.x=Math.sign(wheel.scale.x)*(.937-.148*v);
      wheel.scale.y=wheel.scale.z=1.07-.211*v
   }
 };
 root.userData.amphibious=update;
 update(0)
}
function steelTone(){return 0x9ba7b9}
