// Parametric 28 inch roadster. The bicycle and rider agree on crank angle,
// pedal centres and headset pivot, all expressed in metres, facing local -Z.
import * as T from 'three';
import {style} from './look';
const {PI,sin,cos,max,min}=Math,TW=2*PI;
const up=new T.Vector3(0,1,0);
const green=0x12635d,jade=0x238579,deep=0x102f34,gold=0xeeb45b,brass=0xb47736,red=0xee472a,
 ebony=0x21202d,leather=0x7b3223,rouge=0xb55f31,silver=0xb8c5c6,milk=0xffebbd,beige=0xd19050;
let model;
function design(){
 const mat=styleMat();
 const stock=new Map();
 const primitive=(key,create)=>{if(!stock.has(key))stock.set(key,create());return stock.get(key)};
 function assemble(fn){
   let p=[],n=[],rgb=[],idx=[];
   let m=new T.Matrix4(),nm=new T.Matrix3(),v=new T.Vector3(),u=new T.Vector3(),q=new T.Quaternion(),co=new T.Color(),e=new T.Euler(),unit=new T.Vector3();
   const add=(geometry,x,y,z,w,h,d,tint,a,b,c,aim)=>{
      if(!aim)q.setFromEuler(e.set(a||0,b||0,c||0,'YXZ'));
      m.compose(u.set(x,y,z),q,unit.set(w,h,d));nm.getNormalMatrix(m);
      const pos=geometry.attributes.position,norm=geometry.attributes.normal,off=p.length/3;
      co.set(tint);
      for(let j=0;j<pos.count;j++){
         v.fromBufferAttribute(pos,j).applyMatrix4(m);p.push(v.x,v.y,v.z);
         v.fromBufferAttribute(norm,j).applyMatrix3(nm).normalize();n.push(v.x,v.y,v.z);
         rgb.push(co.r,co.g,co.b)
      }
      for(let i of geometry.index.array)idx.push(off+i)
   };
   const box=(...v)=>add(primitive('box',()=>new T.BoxGeometry(1,1,1)),...v);
   const ball=(...v)=>add(primitive('round',()=>new T.SphereGeometry(1,12,8)),...v);
   const rod=(a,b,r,color,sides=8,r2=r)=>{
     let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],h=Math.hypot(x,y,z);if(!h)return;
     q.setFromUnitVectors(up,u.set(x,y,z).normalize());
     add(primitive('rod'+sides+':'+r2/r,()=>new T.CylinderGeometry(r2/r,1,1,sides)),a[0]+x/2,a[1]+y/2,a[2]+z/2,r,h,r,color,0,0,0,true)
   };
   const tube=(points,r,c,sides)=>{for(let i=1;i<points.length;i++)rod(points[i-1],points[i],r,c,sides)};
   // XY ring turned so its axis is X.
   const ring=(x,y,z,r,t,c,w=t,a=0,b=PI/2,segments=36)=>add(primitive('wheel'+r+':'+t+':'+segments,()=>new T.TorusGeometry(r,t,8,segments)),x,y,z,1,1,w/t,c,a,b);
   fn({rod,ball,box,tube,ring});
   let geo=new T.BufferGeometry();
   for(let [id,val] of [['position',p],['normal',n],['color',rgb]])geo.setAttribute(id,new T.Float32BufferAttribute(val,3));
   geo.setIndex(idx);geo.computeBoundingSphere();return geo
 }
 const rim=assemble(({rod,ball,box,ring})=>{
   ring(0,0,0,.326,.026,ebony,.024,0,PI/2,54);
   ring(0,0,0,.315,.0115,milk,.0246,0,PI/2,52);
   ring(0,0,0,.297,.011,silver,.018,0,PI/2,52);
   ring(0,0,0,.288,.0038,deep,.008);
   rod([-.052,0,0],[.052,0,0],.025,silver,12);
   for(let i=0;i<32;i++){
      let a=i*TW/32,b=a+(i%4<2?1:-1)*.89;
      rod([i%2?.037:-.037,.022*sin(b),.022*cos(b)],[0,.294*sin(a),.294*cos(a)],.00165,0x909798,4)
   }
   box(0,.207,0,.018,.027,.073,0xff8a23);
   box(0,-.207,0,.018,.027,.073,0xff8a23);
   rod([0,0,.260],[0,0,.3],.005,ebony);
 });
 const guard=(f,z,front)=>{
   const {tube,rod}=f;
   for(let i=-2;i<=2;i++){
     let p=[];
     for(let j=0;j<30;j++){
        let r=.389-.003*i*i,a=front?-1.173+j*.088:-1.242+j*.105;
        p.push([i*.017,.352+r*cos(a),z+r*sin(a)])
     }
     tube(p,.0091,!i?gold:Math.abs(i)===1?green:deep,5)
   }
   for(let h of [-1,1])for(let k of front?[1.11]:[-.73,.655,1.596])rod([h*.052,.352,z],[h*.038,.352+.382*cos(k),z+.382*sin(k)],.0046,silver)
 };
 const body=assemble(f=>{
   const {rod,tube,ball,box,ring}=f;
   let bottom=[0,.325,.094],saddle=[0,.845,.239],head=[0,.861,-.421],tail=[0,.352,.56];
   guard(f,.56,false);
   for(let [a,b,r] of [[bottom,saddle,.022],[saddle,head,.019],[bottom,[0,.731,-.459],.023],[head,[0,.691,-.469],.029]]){
      rod(a,b,r,green,12);
      for(let [lo,hi,rad,col] of [[0,.052,1.18,deep],[.052,.067,1.1,gold],[.086,.094,1.06,gold],[.885,.897,1.07,gold],[.926,.94,1.12,gold],[.94,1,1.17,jade]]){
          const pt=u=>a.map((n,i)=>n+u*(b[i]-n));rod(pt(lo),pt(hi),r*rad,col,10)
      }
   }
   for(let i=0;i<5;i++)rod([0,.845+i*.0007,.102-i*.031],[0,.845+i*.0007,.082-i*.031],.0198,i===2?red:milk);
   for(let s of [-1,1]){
      let u=s*.051;
      rod([s*.019,.812,.232],[u,.353,.56],.0125,green);rod([s*.028,.326,.094],[u,.353,.56],.014,deep);
      rod([u,.352,.56],[u*1.48,.772,.472],.009,silver);rod([u,.352,.56],[u*1.48,.772,.779],.008,silver);
      rod([u,.35,.56],[s*.068,.35,.56],.019,brass);
      for(let h of [.858,.904])ring(u,h,.327,.022,.005,brass,.005,PI*.5,0,12);
      rod([u,.861,.327],[u,.91,.327],.011,deep)
   }
   rod([0,.831,.235],[0,.918,.26],.019,silver);
   ball(0,.924,.302,.113,.041,.105,leather);
   ball(0,.929,.23,.061,.033,.137,rouge);
   ball(0,.918,.168,.041,.03,.074,leather);
   for(let j=-2;j<=2;j++)ball(j*.036,.928,.408-.008*j*j,.007,.007,.007,gold);
   // Chain case and chain, corner bead, rack with spring clamp and tail lamp.
   box(.059,.357,.329,.026,.103,.466,green,-.046);
   rod([.037,.325,.094],[.079,.325,.094],.129,green,25);
   rod([.041,.352,.56],[.077,.352,.56],.059,green,20);
   ring(.081,.325,.094,.113,.006,gold);
   ring(.081,.325,.094,.054,.008,jade);
   rod([.076,.4,.19],[.076,.383,.566],.004,milk);
   rod([.061,.215,.094],[.061,.303,.563],.005,ebony);
   for(let i=0;i<4;i++)rod([-.081+.054*i,.786,.38],[-.081+.054*i,.786,.87],.0083,silver);
   for(let j=0;j<6;j++)rod([-.088,.786,.38+.098*j],[.088,.786,.38+.098*j],.009,deep);
   box(0,.737,.87,.145,.081,.032,ebony);ball(0,.745,.888,.061,.032,.019,red);
   box(0,.642,.893,.147,.104,.013,milk,-.19);
   box(0,.643,.903,.133,.088,.01,green,-.19);
   ring(-.026,.641,.911,.027,.0055,milk,.005,0,0,14);
   box(.03,.674,.91,.049,.012,.014,milk);
   rod([.051,.674,.91],[.018,.609,.917],.007,milk);
   for(let s of [-1,1])for(let i=0;i<2;i++){
      let u=s*.052;rod([u,.746,.49+i*.183],[u,.58,.409+i*.31],.013,leather)
   }
   box(-.098,.596,.595,.133,.241,.312,leather);
   box(-.104,.667,.597,.144,.133,.33,rouge);
   for(let z of [.497,.7]){
      box(-.181,.615,z,.016,.19,.029,leather);box(-.19,.604,z,.009,.028,.031,gold)
   }
 });


 // Front assembly is built in chassis coordinates, then recentered at the headset.
 const fork=assemble(f=>{
    const {box,rod,tube,ring,ball}=f;
    guard(f,-.56,true);
    rod([0,.852,-.425],[0,1.109,-.354],.0206,silver,12);
    rod([0,1.096,-.358],[0,1.096,-.434],.023,deep,10);
    rod([-.129,1.099,-.415],[.129,1.099,-.415],.014,silver);
    for(let s of [-1,1]){
       let x=s*.046;
       tube([[0,.71,-.461],[x,.682,-.477],[x,.419,-.539],[x,.352,-.56]],.016,green,10);
       rod([x,.657,-.483],[x,.617,-.494],.0167,gold);
       rod([x,.352,-.56],[s*.066,.352,-.56],.018,silver);
       rod([x,.352,-.56],[s*.149,.805,-.704],.006,deep);
       tube([[s*.117,1.1,-.415],[s*.181,1.102,-.379],[s*.241,1.12,-.26],[s*.356,1.111,-.218]],.014,silver);
       rod([s*.24,1.12,-.263],[s*.362,1.111,-.214],.023,rouge,10);
       rod([s*.345,1.112,-.218],[s*.36,1.111,-.212],.024,gold);
       tube([[s*.26,1.09,-.27],[s*.29,1.088,-.311],[s*.363,1.084,-.3]],.007,silver,6);
       let wire=[];
       for(let i=0;i<=12;i++){let t=i/12;wire.push([s*(.274*(1-t)+.033),1.092-.463*t-.071*sin(t*PI),-.31-.23*t-.173*sin(t*PI)])}
       tube(wire,.004,ebony,5);
    }
    // Bell and headlamp.
    ball(.224,1.144,-.309,.045,.038,.045,gold);ring(.224,1.138,-.309,.044,.004,ebony,.004,PI/2,0,14);
    rod([.22,1.142,-.313],[.254,1.122,-.249],.008,deep);
    ball(.257,1.128,-.247,.017,.007,.015,gold);
    rod([0,.693,-.661],[0,.817,-.771],.012,ebony);
    ball(0,.712,-.74,.064,.065,.103,green);ring(0,.713,-.816,.053,.009,gold,.009,0,0,20);
    ball(0,.712,-.822,.052,.052,.014,0xffffd7);
    // Tapered, hand-woven front basket with a leather rim.
    box(0,.797,-.693,.343,.022,.235,brass);
    for(let j=0;j<=10;j++){
       let h=.807+j*.019,w=.167+j*.0032,d=.116+j*.0023;
       tube([[-w,h,-.693+d],[-w,h,-.693-d],[w,h,-.693-d],[w,h,-.693+d],[-w,h,-.693+d]],j===10?.014:.006,j===10?rouge:j%2?beige:gold,6)
    }
    for(let s of [-1,1])for(let j=-4;j<=4;j++){
       rod([s*.169,.805,-.693+.029*j],[s*.204,.992,-.693+.035*j],.0052,brass,5);
       rod([.042*j,.805,-.693+s*.117],[.05*j,.992,-.693+s*.141],.0052,brass,5)
    }
    box(0,.89,-.838,.161,.08,.014,red);
    ring(0,.89,-.848,.031,.004,milk,.005,0,0,16)
 }).translate(0,0,.425);
 const cargo=assemble(({rod,box,tube,ball})=>{
     for(let i=-1;i<=1;i++){
        let x=.109*i,z=-.28+i*.024;
        box(x,.962,z,.106,.247,.157,i===0?0xffca81:0xffe0a4,-.06,0,-i*.12);
        box(x+.008*i,1.084,z,.119,.046,.152,0xcf8647,-.06);
        box(x,1.026,z+.081,.065,.059,.005,0xd6502c);
        box(x,1.026,z-.081,.065,.059,.005,0xd6502c);
        tube([[x-.036,1.103,z],[x-.034,1.142,z],[x+.034,1.142,z],[x+.036,1.103,z]],.005,0xffecb9)
     }
 });
 const crank=assemble(({rod,ball})=>{
    rod([-.087,0,0],[.087,0,0],.028,silver,10);
    for(let s of [-1,1]){
       rod([s*.085,0,0],[s*.095,s*.161,0],.016,silver,8,.012);
       rod([s*.095,s*.161,0],[s*.184,s*.161,0],.008,brass);
       ball(.085*s,0,0,.014,.014,.014,deep)
    }
 });
 const pedal=assemble(({box})=>{
    box(0,0,0,.099,.024,.083,ebony);box(0,0,.041,.079,.015,.007,0xff9b23)
 });
 return {body,rim,fork,cargo,crank,pedal,mat}
}
function styleMat(){
 let m=new T.MeshPhongMaterial({vertexColors:true,specular:0x363746,shininess:27});
 style(m,'car');return m
}
export function bicycle(parent){
 let M=model??=design(),root=new T.Group();parent.add(root);
 function piece(id,x=0,y=0,z=0,par=root){
    let o=new T.Mesh(M[id],M.mat);o.position.set(x,y,z);o.castShadow=true;par.add(o);return o
 }
 piece('body');
 const rear=piece('rim',0,.352,.56),fork=piece('fork',0,0,-.425),front=piece('rim',0,.352,-.135,fork);
 const bags=piece('cargo',0,0,0,fork),crank=piece('crank',0,.325,.094);
 const steps=[piece('pedal',-.14),piece('pedal',.14)];
 function update(theta=0,spin=0,steer=0,order=false){
    rear.rotation.x=front.rotation.x=-spin;
    fork.rotation.y=-steer;bags.visible=order;
    crank.rotation.x=-theta;
    for(let i=0;i<2;i++){
      let k=(i?1:-1)*.161;
      steps[i].position.set(.14*(i?1:-1),.325+k*cos(theta),.094-k*sin(theta))
    }
 }
 update(.95,.38,.15);
 return {root,fork,bags,steps,update}
}
