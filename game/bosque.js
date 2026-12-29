import * as T from 'three';
import {random} from './scenery';
import {canopyMaterial} from './leaves';
import {accents} from './petals';
const {sin,cos,PI,pow,max,min,floor,hypot}=Math,tau=PI*2;
const vec=(x,y,z)=>new T.Vector3(x,y,z);
const up=vec(0,1,0);
export function sprig(full){
 const pos=[],indices=[],norm=[],uv=[],props=[],align=[],r=random(36140);
 function add(p,n,l,b,w,f,s,t,tile=0,axis=null){
    if(axis)align.push(axis.x,axis.y,axis.z);else align.push(0,0,0);
    pos.push(p.x,p.y,p.z);norm.push(n.x,n.y,n.z);props.push(l,b,w,f);
    uv.push(((tile%2)+s*.962+.019)*.5,1-(floor(tile/2)+(1-t)*.962+.019)*.5)
 }
 function limb(a,b,r1,r2,n=4,white=0){
    let d=b.clone().sub(a).normalize(),j=vec(1,0,0);
    if(Math.abs(d.x)>.91)j.set(0,0,1);
    let u=d.clone().cross(j).normalize(),v=d.clone().cross(u);
    let count=pos.length/3;
    for(let i=0;i<=n;i++){
       let angle=i*tau/n;
       let q=u.clone().multiplyScalar(cos(angle)).addScaledVector(v,sin(angle));
       for(let k=0;k<=1;k++){
          let p=(k?b:a).clone().addScaledVector(q,k?r2:r1);
          let height=p.y;
          add(p,q,.271+.167*min(1,height*.73),1,white,max(0,(height-2)*.178),i/n,k,3)
       }
       let t=count+2*i;
       if(i)indices.push(t-2,t,t-1,t-1,t,t+1)
    }
 }
 // Triangulated branches and irregular intersecting sprays, never camera
 // facing. All distant versions retain the major silhouette and forks.
 function spray(center,angle,slant,w,h,variation,tile,yaw=0){
    let n=vec(sin(angle)*sin(slant),cos(slant),cos(angle)*sin(slant));
    let u=vec(cos(angle),0,-sin(angle)),v=n.clone().cross(u);
    if(yaw){u.applyAxisAngle(n,yaw);v.applyAxisAngle(n,yaw)}
    let m=pos.length/3,rad=vec(center.x,1.12*(center.y-3.55),center.z).normalize();
    for(let [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
       let p=center.clone().addScaledVector(u,x*w).addScaledVector(v,y*h);
       let normal=rad.clone().multiplyScalar(.743).addScaledVector(u,x*.867).addScaledVector(v,y*.969).normalize();
       normal.y+=.22;normal.normalize();
       let tone=.104+.058*p.y+.023*normal.y+variation;
       add(p,normal,tone,0,0,max(.1,p.y*.183+.091*x),.5+.5*x,.5+.5*y,tile,n)
    }
    indices.push(m,m+1,m+2,m,m+2,m+3)
 }
 function crown(center,angle,w,h,no){
    let n=r(),delta=.081*(n-.46);
    let q=center.clone();
    spray(q,angle,.322+(no%3)*.235,w*1.26,h*1.418,delta,no%2);
    spray(center.clone().add(vec(.131,.354,.031)),angle+1.773,1.208,w*1.21,h,delta+.031,1);
    spray(center.clone().add(vec(-.21,-.084,.174)),angle-.088,1.389,w*1.096,h*1.02,delta-.104,0);
    spray(center.clone().add(vec(.118,.739,0)),angle-1.392,.765,w*1.07,h*.881,delta+.112,0,.35);
    if(full){
       let detail=random(16745+no*898);
       for(let i=0;i<7;i++){
          let a=angle+2.41*i;
          let y=(i%3===0?-.64:i%3===1?.446:.034)+.44*detail();
          let x=cos(a)*w*.74,z=sin(a)*w*.638;
          let f=vec(center.x+x,center.y+y,center.z+z);
          let width=.46+detail()*.293;
          spray(f,.5*PI-a,.74+.932*detail(),w*width,h*width,.086*detail()+delta,i%2?1:2,detail()-.51);
          if(i%3!==2)spray(f,.356-a,.562+.491*detail(),w*.61,h*.69,delta+.026,2,detail()-.19)
       }
    }
 }
 const base=vec(.062,1.15,.083),neck=vec(-.05,2.19,-.098);
 let knee=full?8:4;
 limb(vec(0,-.13,0),base,.258,.179,knee,1);
 limb(base,neck,.182,.146,knee);
 limb(neck,vec(-.22,3.89,-.142),.15,.093,knee);
 if(full)for(let i=0;i<5;i++){
   let a=tau*i/5;
   limb(vec(0,.38,.038),vec(.456*sin(a),.025,.485*cos(a)),.127,.041,4,1)
 }
 for(let j=0;j<8;j++){
    let a=j*2.416+.221*r();
    let main=vec(sin(a),0,cos(a)),side=vec(main.z,0,-main.x);
    let height=j===7?6.363:j<5?4.28+r()*1.091:5.34+r()*.831;
    let len=j===7?.183:j<5?1.54+.529*r():.814+.377*r();
    let end=main.clone().multiplyScalar(len);end.y=height;
    let start=neck.clone().addScaledVector(up,.134*j);
    let bend=start.clone().lerp(end,.53).addScaledVector(side,-.14);
    bend.y-=.113;
    let width=1.383+.347*r(),depth=1.024+.301*r();
    if(full){
       let fork=bend.clone().addScaledVector(side,.64).addScaledVector(main,.662);
       fork.y+=.173;
       let tip=fork.clone().addScaledVector(side,.323).addScaledVector(main,.317);tip.y+=.903;
       limb(start,bend,.112,.079,4);limb(bend,end,.081,.022,4);
       limb(bend,fork,.053,.036,3);limb(fork,tip,.035,.009,3);
       let outer=end.clone().addScaledVector(main,width*.72);
       outer.y+=.23;limb(bend,outer,.046,.016,3);
       let mid=bend.clone().lerp(end,.681);
       let q=end.clone().addScaledVector(side,-.796);q.y-=.192;
       limb(mid,q,.042,.013,3)
    }else limb(start,end,.124,.046,3);
    crown(end,a,width,depth,j)
 }
 let g=new T.BufferGeometry();
 for(let [a,v,n] of [['position',pos,3],['normal',norm,3],['axis',align,3],['uv',uv,2],['leaf',props,4]])g.setAttribute(a,new T.Float32BufferAttribute(v,n));
 g.setIndex(indices);g.computeBoundingSphere();return g
}
const palette=[
 [0xff91bc,0xffa0b9,0xffb5cc,0xf78eb2,0xf786a6,0xffbdc5],
 [0x50a57b,0x4c9d6e,0x7db467,0x4aaa92,0x5c9b54,0x318a75],
 [0xffbf49,0xf7ad57,0xffcd54,0xf6bd68,0xf6986b],
 [0x427b81,0x287b6c,0x3a936e,0x468569,0x46a183]
];
function cultivar(zone,n){
 if(Number.isInteger(zone))return zone;
 if(zone==='bund'||zone==='yu')return 0;
 if(zone==='bay'||zone==='film')return n<.651?0:1;
 if(zone==='stone'||zone==='square')return n<.56?2:1;
 if(zone==='run'||zone==='lu'||zone==='neon')return n<.181?2:3;
 return n<.22?0:1
}
export function groves(scene){
 let groups=new Map(),trees=[],slots=[],rand=random(81882);
 const cell=112;
 function plant(x,z,size,zone,y=.104,width=1){
    let i=floor(x/cell),j=floor(z/cell),id=i+1024*j;
    if(!groups.has(id))groups.set(id,{i,j,list:[]});
    let type=cultivar(zone,rand());
    let colors=palette[type],tone=colors[floor(rand()*colors.length)];
    let entry={x,z,y,size,tone,type,width:width*(.924+.164*rand()),a:tau*rand(),n:trees.length};
    trees.push(entry);groups.get(id).list.push(entry)
 }
 function bake(){
    let tall=sprig(true),low=sprig(false),mat=canopyMaterial(),obj=new T.Object3D(),col=new T.Color();
    for(let {i,j,list} of groups.values()){
       let m=new T.InstancedMesh(low,mat,list.length);
       for(let k=0;k<list.length;k++){
          let {x,y,z,size,tone,type,a,width}=list[k];
          obj.position.set(x,y,z);obj.rotation.y=a;
          obj.scale.set(size*width,size*(type===2?1.114:type===0?.964:1),size*width);
          obj.updateMatrix();m.setMatrixAt(k,obj.matrix);m.setColorAt(k,col.setHex(tone))
       }
       m.userData.noMirror=true;
       m.computeBoundingSphere();m.boundingSphere.radius+=1.04;
       scene.add(m);slots.push({x:(i+.5)*cell,z:(j+.5)*cell,m,list})
    }
    let ground=accents(scene,trees);
    return function draw(x,z,level,cam){
       let far=[186,241,326,401][level],near=[47,76,103,162][level];
       for(let o of slots){
          let d=(o.x-x)**2+(o.z-z)**2;
          o.m.visible=d<far*far;
          if(!o.m.visible)continue;
          o.m.geometry=d<near*near?tall:low;
          o.m.castShadow=level>0&&d<146*146
       }
       ground(x,z,level,cam,slots)
    }
 }
 return {plant,trees,bake,slots}
}
