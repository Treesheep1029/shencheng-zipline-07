import * as T from 'three';
import {Batch} from './scenery';
import {birdAt} from './finder';
const {sin,cos,PI,tan,sqrt,abs,min,max,atan2}=Math;
const pigments=[
  [0xe43464,0xff8790,0xfdb7b6,0x671744,0xffc560],
  [0x008888,0x25ddbe,0x91ffed,0x124466,0xffca61],
  [0xd85320,0xffad21,0xffdf8a,0x6b2341,0x8efcff],
  [0x194fac,0x209ae6,0x85efff,0x171c50,0xffab44]
];
// An articulated folded-paper swallow. Local x is forward; z runs along
// the fold between a pair of separately hinged wings.
export function paperbird(scene,plate){
 const root=new T.Group(),swallow=new T.Group(),wings=[],tail=[],smears=[];
 const [a,b,c,d,gold]=pigments[plate.season],cream=0xfff5d8,shade=0xe9d6bf;
 const base=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});
 const draw=(parent,k)=>{
   let m=k.mesh(base,false);m.castShadow=m.receiveShadow=false;
   parent.add(m);return m
 };
 function body(){
    let hull=new Batch();
    for(let side of [-1,1]){
       let n=[.928,.215,0],jaw=[.51,.112,.094*side],crown=[.5,.30,0];
       let cheek=[.30,.025,.145*side],throat=[.3,-.159,0];
       let chest=[-.106,-.256,0],back=[-.642,-.077,0],hip=[-.327,-.04,.124*side];
       let top=[-.251,.054,0];
       hull.face(n,crown,jaw,null,gold);
       hull.face(crown,jaw,cheek,null,a);hull.face(crown,cheek,top,null,b);
       hull.face(jaw,throat,cheek,null,d);
       hull.face(jaw,throat,n,null,d);
       hull.face(cheek,top,hip,null,a);hull.face(back,top,hip,null,d);
       hull.face(hip,chest,cheek,null,side>0?cream:shade);
       hull.face(hip,back,chest,null,c);hull.face(cheek,chest,throat,null,c);
       hull.face([.413,.194,side*.094],[.574,.196,side*.078],[.418,.128,side*.126],null,d);
       hull.face([.424,.184,side*.111],[.473,.184,side*.111],[.455,.161,side*.111],null,cream);
       const wing=new Batch();
       let L=[.428,.0,0],B=[-.534,.0,0],K=[-.492,.073,.927*side];
       let tip=[-.784,.0,1.253*side],elbow=[.106,.164,.531*side];
       let center=[-.061,.045,.33*side],fold=[-.48,.16,.51*side];
       wing.face(L,B,center,null,b);wing.face(L,center,elbow,null,cream);
       wing.face(center,fold,B,null,d);
       wing.face(center,elbow,fold,null,a);
       wing.face(elbow,fold,tip,null,c);
       wing.face(fold,B,tip,null,b);
       wing.face(elbow,[-.057,.14,.416*side],[-.323,.128,.711*side],null,gold);
       wing.face([-.24,.151,.693*side],[-.512,.107,.938*side],[-.364,.125,.799*side],null,cream);
       let m=draw(swallow,wing);m.position.set(.014,.024,0);wings.push({m,side});
       let fork=new Batch();
       fork.face([0,0,0],[-.76,.03,.331*side],[-.366,.013,.193*side],null,cream);
       fork.face([0,0,0],[-.366,.013,.193*side],[-.159,.012,.018*side],null,b);
       fork.face([0,0,.012*side],[-.71,.048,.321*side],[-.38,-.031,.14*side],null,c);
       let t=draw(swallow,fork);t.position.set(-.416,-.099,.049*side);tail.push({m:t,side})
    }
    draw(swallow,hull)
 }
 body();root.add(swallow);scene.add(root);root.visible=false;root.userData.noMirror=true;
 let fleck=new Batch();
 fleck.face([-.064,.0,.0],[0,.172,.0],[.074,.0,.0],[0,-.146,.0],gold);
 fleck.face([-.151,0,.001],[.0,.045,.001],[.131,0,.001],[.0,-.046,.001],cream);
 let dust=draw(root,fleck);
 for(let i=0;i<17;i++){let p=i?dust.clone():dust;smears.push(p);if(i)root.add(p)}
 let strip=new T.BufferGeometry(),coords=new Float32Array(150),indices=[];
 let cols=new Float32Array(150);
 const accent=new T.Color(b),white=new T.Color(cream);
 for(let i=0;i<25;i++){
    let j=i*2;
    if(i>0)indices.push(j-2,j-1,j,j,j-1,j+1);
    accent.toArray(cols,j*3);white.toArray(cols,(j+1)*3)
 }
 const attr=new T.BufferAttribute(coords,3).setUsage(T.DynamicDrawUsage);
 strip.setAttribute('position',attr);strip.setAttribute('color',new T.BufferAttribute(cols,3));strip.setIndex(indices);
 const ribbon=new T.Mesh(strip,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.863,fog:false,depthWrite:false}));
 ribbon.frustumCulled=false;root.add(ribbon);
 function fly(cam,s,time,amount=1){
   let p=birdAt(s,time),last=birdAt(s,time-.005);
   let h=2*tan(cam.fov*PI/360)*1.24,w=h*cam.aspect;
   const dx=(p.u-last.u)*w,dy=(last.v-p.v)*h;
   root.visible=true;root.quaternion.copy(cam.quaternion);
   root.position.set(0,0,-1.24).applyQuaternion(cam.quaternion).add(cam.position);
   root.scale.setScalar(h);
   swallow.position.set((p.u-.5)*cam.aspect,.5-p.v,.012);
   let tilt=atan2(dy,abs(dx));
   let flaps=10.66*PI*time-.47+.19*plate.season;
   swallow.rotation.set(1.037+.379*cos((time-.5)*11.64),p.dir<0?PI-.269:-.269,tilt*.743,'YZX');
   swallow.scale.setScalar(amount*(.085+.005*sin(flaps*.392)));
   for(let {m,side} of wings)m.rotation.x=-side*(.46+.419*cos(flaps)+.152*sin(flaps*.71));
   for(let {m,side} of tail)m.rotation.x=-side*(.119+.373*cos(flaps-.51));
   let trail=min(.298,.093+.152*time);
   for(let j=0;j<25;j++){
      let f=j/24,point=birdAt(s,time-trail*f);
      let e=(1-f)*(.009+.003*cos(f*21.-time*71.));
      let y=.5-point.v-.016+f*.014*sin(f*13.-time*52.);
      let x=(point.u-.5)*cam.aspect;
      attr.setXYZ(2*j,x,y+e,-.013);attr.setXYZ(2*j+1,x,y-e,-.013)
   }
   attr.needsUpdate=true;
   for(let i=0;i<smears.length;i++){
      let f=(i+1)/smears.length,pnt=birdAt(s,time-trail*f),obj=smears[i],phase=(time*7.56-i*.61);
      obj.position.set((pnt.u-.5)*cam.aspect+.017*cos(i*7.49+phase),.5-pnt.v+.098*f*sin(i*.739+phase),-.018);
      obj.rotation.z=phase;
      obj.scale.setScalar(.028+(.057-.035*f)*(.61+.387*cos(i*14.32+phase)))
   }
   return p
 }
 function dispose(){
    scene.remove(root);
    const geos=new Set();root.traverse(o=>{if(o.geometry)geos.add(o.geometry)});
    for(let geo of geos)geo.dispose();
    ribbon.material.dispose();base.dispose()
 }
 return {root,fly,dispose}
}
