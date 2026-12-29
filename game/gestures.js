import * as T from 'three';
import {Batch,clamp} from './scenery';
import {TAU,mat} from './atelier';
import {contactShadow} from './wardrobe';
import {tone,ivory,graphite,gold} from './salon';
const {sin,cos,PI,abs,hypot,min,max}=Math;
const colors=[0xef7233,0x22698d,0x497ee0,0xcc3f65,0x76cfb1,0x773a96,0xd94945,0x554ab5,0xc39672];
const metal=0xa2aece;
function makeParasol(index){
   const b=new Batch(),c=colors[index],stripe=tone(c,ivory,index%3?.19:.68),ink=tone(c,graphite,.65);
   const h=.895,R=index%2?.643:.683,n=10;
   b.rod(0,-.113,0,0,h+.065,0,.008,.007,metal,6);
   b.rod(0,-.117,0,0,.08,0,.017,.016,ink,7);
   b.rod(0,.056,0,0,.076,0,.018,.017,gold,7);
   for(let j=0;j<7;j++){
      let q=a=>[0,-.113-.047*sin(a),.047*(1-cos(a))];b.rod(...q(j*.496),...q((j+1)*.496),.016,.015,ink,5)
   }
   b.rod(0,h-.327,0,0,h-.286,0,.021,.021,gold,6);
   let p=(j,k,a=0)=>[R*k*sin(j*TAU/n),h-.238*k*k-.007*k+a,R*k*cos(j*TAU/n)];
   for(let j=0;j<n;j++){
      let petal=j%2?c:stripe;
      for(let [from,to,d] of [[.001,.328,petal],[.328,.739,petal],[.739,.811,index%3===2?ivory:petal],[.811,.952,petal],[.952,1,index%2?ink:ivory]]){
        b.face(p(j,from),p(j,to),p(j+1,to),p(j+1,from),d)
      }
      b.rod(0,h-.31,0,...p(j,.543,-.017),.004,.004,metal,4);
      b.rod(...p(j,0,-.006),...p(j,.37,-.009),.005,.005,ink,4);
      b.rod(...p(j,.37,-.009),...p(j,.744,-.007),.005,.005,ink,4);
      b.rod(...p(j,.744,-.007),...p(j,1.018,-.005),.005,.007,ink,4);
      b.rod(...p(j,.996,-.003),...p(j,1.026,-.003),.01,.009,gold,5)
   }
   b.rod(0,h-.013,0,0,h+.064,0,.024,.009,ink,7);
   let m=b.mesh(mat.stone,true);m.visible=false;return m
}
function screen(){
   let b=new Batch();
   b.box(0,0,0,.079,.155,.013,0x263659);
   b.box(0,.002,.008,.07,.14,.005,0xb3ecff);
   b.box(0,.031,.012,.064,.064,.005,0x759dda);
   b.box(-.014,.051,-.008,.037,.037,.007,graphite);
   b.rod(-.022,.058,-.012,-.022,.058,-.016,.007,.007,metal,7);
   for(let i=0;i<3;i++)b.box(-.004,-.014-.015*i,.012,.053-.008*i,.008,.004,0x5589c0);
   let m=b.mesh(mat.lamp,false);m.visible=false;return m
}
export function shadows(scene,n){
   let template=contactShadow();
   const mat=template.material,geo=template.geometry;
   mat.vertexShader=mat.vertexShader.replace('modelViewMatrix*','modelViewMatrix*instanceMatrix*');
   const m=new T.InstancedMesh(geo,mat,n),dummy=new T.Object3D();
   m.renderOrder=2;m.frustumCulled=false;m.userData.noMirror=true;m.instanceMatrix.setUsage(T.DynamicDrawUsage);
   scene.add(m);
   return {
     mesh:m,clear(){m.count=0},
     draw(x,y,z,a,k=1){
         dummy.position.set(x,y+.011,z);dummy.rotation.y=a;dummy.scale.setScalar(k);dummy.updateMatrix();
         m.setMatrixAt(m.count++,dummy.matrix)
     },
     flush(){m.instanceMatrix.needsUpdate=true;m.visible=!!m.count}
   }
}
let phoneModel=null,umbrellas=null;
export function addProps(me,i){
   if(!umbrellas){umbrellas=colors.map((_,i)=>makeParasol(i));phoneModel=screen()}
   const parasol=umbrellas[(i*7+Math.floor(i/9))%9].clone(),phone=phoneModel.clone();
   me.add(parasol,phone);
   return {parasol,phone,wave:0,time:0,look:0,mobile:0,last:0,yaw:0,pitch:0}
}
const {smoothstep}=T.MathUtils;
function pose(bone,k,x,y,z=0){
  bone.rotation.x+=(x-bone.rotation.x)*k;bone.rotation.y+=(y-bone.rotation.y)*k;bone.rotation.z+=(z-bone.rotation.z)*k
}
const wp=new T.Vector3();
function locate(me){
   let node=me.userData.hand;
   wp.set(0,0,0);
   while(node&&node!==me){
     wp.multiply(node.scale).applyQuaternion(node.quaternion).add(node.position);node=node.parent
   }
   return wp
}
export function attend(me,t,dt,player,props,rain,id,dist,manual){
 const {bones,arms,head,spine}=me.userData.joints,{parasol,phone}=props;
 const phase=t+id*11.363,blend=1-Math.exp(-dt*6.29);
 const near=dist<8.32&&player&&abs(player.y||0)<7.5;
 const gaze=bones[head].rotation;
 const x=near?player.x-me.position.x:0,z=near?player.z-me.position.z:-1;
 const yaw=Math.atan2(-x,-z)-me.rotation.y,angle=Math.atan2(sin(yaw),cos(yaw));
 const look=near&&abs(angle)<1.37;
 const wants=manual==='wave'||(look&&dist<6.25&&id%3===1);
 if(wants&&t>=props.last&&!props.time){props.time=2.17;props.last=t+13+id%4}
 props.time=Math.max(0,props.time-dt);
 const wave=manual==='wave'?1:props.time>0?smoothstep(min(props.time,2.17-props.time),0,.408):0;
 const mobile=manual==='phone'||(!manual&&!rain&&!wants&&phase%17<6.71&&id%3!==2);
 props.mobile+=((mobile?1:0)-props.mobile)*blend;
 props.look+=((look?1:0)-props.look)*blend;
 props.yaw+=((look?clamp(angle,-.93,.93):0)-props.yaw)*blend;
 props.pitch+=((look?clamp(Math.atan2(player.y||0,dist+.1),-.3,.68):0)-props.pitch)*blend;
 const a=props.mobile;
 gaze.y+=(props.yaw+.13*sin(phase*.93)*(1-props.look)-.28*a);
 gaze.x+=props.pitch+.04*sin(phase*1.192)-.51*a+.078*wave*sin(t*5.6);
 gaze.z+=.064*wave-.02*sin(t*1.42);
 bones[spine].rotation.y+=.163*props.yaw;
 bones[spine].rotation.z+=wave*.063;
 const up=bones[arms[1][0]],fore=bones[arms[1][1]];
 for(let pair of arms){let f=bones[pair[1]];f.rotation.y=f.rotation.z=0}
 if(wave>.001){
   pose(bones[arms[0][0]],wave,.867,-.158,-.887);
   pose(bones[arms[0][1]],wave,2.03,.037,.08+.627*sin(t*11))
 }
 phone.visible=!rain&&a>.58;parasol.visible=rain;
 if(rain){
    pose(up,1,-.071+.022*sin(2*t),.146,.12);
    pose(fore,1,2.135+.027*sin(2*t),.116,-.08);
    parasol.position.copy(locate(me));parasol.rotation.set(-.049+.013*sin(phase),phase*.073,.14+.018*cos(phase));
    parasol.scale.setScalar(me.userData.style.scale);
 }else if(a>.001){
    pose(up,a,.37+.029*sin(2.6*phase),.18,.06);
    pose(fore,a,1.926+.028*cos(phase),.24,-.072);
    if(phone.visible){
      phone.position.copy(locate(me));phone.position.y+=.044;phone.position.z-=.024;
      phone.rotation.set(-.412,-.15,.152)
    }
 }
 if(manual==='explain'){
    pose(bones[arms[0][0]],1,.317,-.168,-.33-.092*cos(3*phase));
    pose(bones[arms[0][1]],1,1.32+.284*sin(4.5*phase),-.21,.174);
    gaze.x+=.089*sin(4.31*phase)
 }
}
