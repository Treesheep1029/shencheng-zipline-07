import * as T from 'three';
const {PI,sin,cos,max,min,abs,atan2}=Math;
const vec=(x,y,z)=>new T.Vector3(x,y,z);
const rot=new T.Euler();
// Lightweight rigid props. Fold the various bevels, display ribs and lamps
// into one static mesh, keeping their individual base and emission colours.
export function kit(){
 const p=[],c=[],idx=[];
 let m=new T.Matrix4(),q=new T.Quaternion(),v=vec(),n=vec(),tone=new T.Color(),white=new T.Color(1,1,1);
 function solid(geo,color,x,y,z,rx=0,ry=0,rz=0,glow=1,lit=.54){
    let i0=p.length/3;
    m.makeRotationFromEuler(rot.set(rx,ry,rz,'YXZ')).setPosition(x,y,z);
    q.setFromEuler(rot);
    tone.set(color).multiplyScalar(glow);
    let {position,normal}=geo.attributes;
    for(let i=0;i<position.count;i++){
       n.fromBufferAttribute(normal,i).applyQuaternion(q);
       v.fromBufferAttribute(position,i).applyMatrix4(m);
       let k=1-lit*(.42-.39*n.y-.09*n.z+.18*n.x);
       p.push(v.x,v.y,v.z);
       c.push(tone.r*k,tone.g*k,tone.b*k)
    }
    if(geo.index)for(let j of geo.index.array)idx.push(i0+j);
    else for(let j=0;j<position.count;j++)idx.push(i0+j);
    geo.dispose()
 }
 function box(color,x,y,z,w,h,d,rx=0,ry=0,rz=0,k=1,lit=.54){
   solid(new T.BoxGeometry(w,h,d),color,x,y,z,rx,ry,rz,k,lit)
 }
 function beam(col,a,b,w,d,k=1){
   let [x,y,z]=a,[u,v,j]=b;
   box(col,(x+u)*.5,(y+v)*.5,(z+j)*.5,Math.hypot(u-x,v-y),w,d,0,0,atan2(v-y,u-x),k)
 }
 function ring(col,x,y,z,r,w,start=0,span=2*PI,l=1){
   solid(new T.TorusGeometry(r,w,6,max(6,Math.ceil(8*span)),span),col,x,y,z,0,0,start,l,.36)
 }
 function bake(){
   let b=new T.BufferGeometry();
   b.setAttribute('position',new T.Float32BufferAttribute(p,3));
   b.setAttribute('color',new T.Float32BufferAttribute(c,3));
   b.setIndex(idx);b.computeBoundingSphere();
   return b
 }
 function oval(col,x,y,z,w,h,d,g=1,rx=0,ry=0,rz=0,lit=.71){
    solid(new T.SphereGeometry(1,14,9).scale(w,h,d),col,x,y,z,rx,ry,rz,g,lit)
 }
 function rod(col,a,b,ra,rb=ra,glow=1,sides=8){
    let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],length=Math.hypot(x,y,z);
    if(length<1e-6)return;
    let geom=new T.CylinderGeometry(rb,ra,length,sides);
    geom.applyQuaternion(new T.Quaternion().setFromUnitVectors(vec(0,1,0),vec(x,y,z).normalize()));
    solid(geom,col,a[0]+x/2,a[1]+y/2,a[2]+z/2,0,0,0,glow,.71)
 }
 function patch(col,points,glow=1,lit=.31){
    let data=[],s=points[0];
    for(let i=1;i+1<points.length;i++)data.push(...s,...points[i],...points[i+1]);
    let geo=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(data,3));
    geo.computeVertexNormals();solid(geo,col,0,0,0,0,0,0,glow,lit)
 }
 // Faceted armour with a raised central rib. Points go round the edge.
 function ridge(top,base,points,off=[0,.18,0]){
    let center=off.map((d,k)=>d+points.reduce((a,p)=>a+p[k],0)/points.length);
    for(let i=0;i<points.length;i++){
       let j=(i+1)%points.length;
       patch(i===0||i===1?top:base,[center,points[i],points[j]],1,.59)
    }
 }
 return {solid,oval,rod,patch,ridge,box,beam,ring,bake}
}
