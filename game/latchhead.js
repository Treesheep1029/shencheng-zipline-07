import * as T from 'three';
import {Batch,flat,clamp} from './scenery';
const {sin,cos,PI,min}=Math;
const axis=new T.Vector3(0,1,0);
let terminal,collar,span,jewel,station,drive;
const satin=0xe8f9ec,bronze=0xf89d37,bright=0xffeb81,ink=0x182037,rim=0x3b4267,red=0xcb3738,jade=0x74fff2;
function fit(){
   let h=new Batch(),b=new Batch();
   const band=(m,y,r,r2,height,tone,n=12)=>m.rod(0,y,0,0,y+height,0,r,r2,tone,n);
   // Three folded flukes, two glazed bands and a tapered brass socket.
   band(h,-.508,.042,.101,.17,[0x672826,ink,rim,ink]);
   for(let n=0;n<3;n++)band(h,-.449+n*.047,.069+n*.018,.076+n*.016,.022,n===1?jade:bronze);
   band(h,-.342,.117,.108,.216,[ink,rim,ink,ink]);
   band(h,-.23,.12,.12,.026,bright);
   band(h,-.132,.162,.18,.067,[bronze,bright,bronze,bronze]);
   band(h,-.071,.18,.071,.144,[satin,satin,bright]);
   band(h,.066,.071,.001,.067,rim);
   for(let i=0;i<3;i++){
      let a=2*PI*i/3;
      const pt=(x,y,z=0)=>[x*cos(a)-z*sin(a),y,z*cos(a)+x*sin(a)];
      const edge=(u,v,y0,y1,r,r1,col)=>h.rod(...pt(u,y0),...pt(v,y1),r,r1,col,7);
      edge(.122,.288,-.103,-.217,.065,.073,[bronze,ink,rim,ink]);
      edge(.288,.291,-.217,-.411,.075,.041,[bronze,bright,bronze,ink]);
      edge(.291,.215,-.411,-.479,.042,.004,satin);
      h.face(pt(.152,-.079,.032),pt(.431,-.263),pt(.288,-.303,.038),pt(.196,-.185,.046),ink);
      h.face(pt(.15,-.061,.029),pt(.376,-.214),pt(.288,-.256,.051),pt(.2,-.151,.047),red);
      h.face(pt(.164,-.079,.037),pt(.381,-.227),pt(.273,-.183,.051),null,bright);
      h.rod(...pt(.261,-.222,.076),...pt(.261,-.222,-.076),.03,.03,jade)
   }
   band(b,.028,.04,.092,.09,[ink,rim,rim]);
   band(b,.118,.089,.079,.117,[bronze,ink,bronze,ink]);
   band(b,.184,.09,.093,.024,satin);
   band(b,.228,.08,.11,.064,[ink,rim,ink]);
   band(b,.287,.11,.091,.043,[bright,bronze,bronze]);
   band(b,.33,.094,.08,.026,jade);
   band(b,.354,.075,.036,.091,[ink,rim]);
   for(let k=0;k<2;k++)b.box(0,.161,k?-.082:.082,.077,.119,.021,red);
   terminal=h.mesh(flat,false).geometry;collar=b.mesh(flat,false).geometry;
   span=new T.CylinderGeometry(.028,.029,1,6,1);
   jewel=new T.OctahedronGeometry(.128);
   // A swivelling cable guide, with bronze cheeks and a three-spoke
   // winding wheel. Local Z is the normal of the magnetic rail.
   const base=new Batch(),drum=new Batch();
   const disc=(x,y,a,z,r,q,k,layer=base,n=16)=>{
       layer.rod(x,y,a,x,y,z,r,q,k,n);
       for(let j of [0,1]){
          const u=j?z:a,v=j?q:r;
          for(let i=0;i<n;i++){
             let a=i*2*PI/n,b=(i+1)*2*PI/n;
             layer.face([x+v*sin(a),y+v*cos(a),u],[x+v*sin(b),y+v*cos(b),u],[x,y,u],null,Array.isArray(k)?k[j]:k)
          }
       }
   };
   const shade=[ink,rim,red,ink];
   for(let side of [-1,1]){
      const x=.426*side;
      base.rod(x,-.294,-.02,x,.297,-.02,.137,.137,shade,12);
      base.rod(x,-.161,-.02,x,.166,-.02,.149,.149,bronze,12);
      base.rod(x,-.072,-.019,x,.071,-.019,.15,.15,ink,12);
      for(let up of [-1,1]){
         const y=.294*up;
         base.rod(x,y,-.063,x,y,.142,.079,.079,ink,8);
         base.rod(x,y,.14,.131*side,y*.709,.131,.068,.098,[bronze,bright,rim,ink],7);
         base.rod(x,y,.213,.236*side,y*.792,.209,.016,.016,satin,6);
         disc(x,y,.19,.233,.057,.046,red,base,8)
      }
   }
   disc(0,0,-.309,-.122,.173,.293,ink);
   disc(0,0,-.122,.181,.313,.339,shade);
   disc(0,0,.182,.209,.363,.361,bright);
   disc(0,0,.211,.274,.352,.301,ink);
   disc(0,0,.275,.31,.278,.237,red,drum);
   disc(0,0,.31,.326,.214,.216,ink,drum);
   for(let i=0;i<3;i++){
      let a=2*PI*i/3;
      drum.rod(.094*sin(a),.094*cos(a),.35,.251*sin(a+.393),.251*cos(a+.393),.339,.042,.058,[satin,bright,bronze],6);
      disc(.267*sin(a+.4),.267*cos(a+.4),.333,.364,.053,.048,jade,drum,7)
   }
   disc(0,0,.336,.414,.139,.126,bright,drum);
   disc(0,0,.414,.455,.105,.074,ink,drum);
   station=base.mesh(flat,false).geometry;drive=drum.mesh(flat,false).geometry
}
export function latchHead(parent,white,blue){
   if(!terminal)fit();
   const tip=new T.Mesh(terminal,flat),grip=new T.Mesh(collar,flat);
   const rods=new T.InstancedMesh(span,white,7),knots=new T.InstancedMesh(jewel,blue,7);
   const sparks=new T.InstancedMesh(jewel,white,6),starlight=new T.InstancedMesh(jewel,white,3);
   let runner=null,reel=null,halo=null;
   const contact=new T.Vector3();
   function wheel(h,t){
      if(!h.swivel||!Number.isFinite(h.nx+h.nz)){
         if(runner)runner.visible=false;
         return null
      }
      if(!runner){
         runner=new T.Mesh(station,flat);reel=new T.Mesh(drive,flat);
         halo=new T.Mesh(new T.TorusGeometry(.378,.018,5,28),blue);
         halo.position.z=.185;
         runner.add(reel,halo);parent.add(runner)
      }
      const r=clamp(h.len*.039,.562,1.274);
      runner.visible=true;
      runner.scale.setScalar(r);
      runner.position.set(h.x,h.y,h.z);
      runner.rotation.y=Math.atan2(h.nx,h.nz);
      reel.rotation.z=h.dir*((h.travel||0)*.471+.446*sin(t*2.32));
      halo.scale.setScalar((h.sweet?1.225:1)+.042*sin(t*13));
      return contact.set(h.x+.447*r*h.nx,h.y,h.z+.447*r*h.nz)
   }
   rods.frustumCulled=knots.frustumCulled=sparks.frustumCulled=starlight.frustumCulled=false;
   const node=new T.Object3D(),dir=new T.Vector3(),top=new T.Vector3(),aim=new T.Vector3();
   parent.add(tip,grip,rods,knots,sparks,starlight);
   function draw(h,a,b,d,col,t,cam,scale,first=false){
      let wire=h.chain,n=wire?.length||1;
      grip.visible=tip.visible=!!h.side;rods.visible=knots.visible=n>1;
      starlight.visible=n>1&&h.corner>.008&&!!h.side;
      sparks.visible=!!(h.side&&scale===1&&h.duration>.12);
      if(!grip.visible)return;
      grip.visible=!first;
      let follow=b;
      if(n>1){
         let count=min(n-1,7);
         if(starlight.visible){
            const rise=1-h.corner/.28,glow=sin(PI*rise)**.7;
            const k=glow*clamp(cam.position.distanceTo(b)*.061,.443,2.671);
            node.position.copy(b);
            for(let j=0;j<3;j++){
               node.quaternion.copy(cam.quaternion);
               node.rotateZ(j*PI/3+rise*.784);
               node.scale.set(k*.401,k*(j===0?4.66:2.86),k*.446);
               node.updateMatrix();starlight.setMatrixAt(j,node.matrix)
            }
            starlight.instanceMatrix.needsUpdate=true
         }
         for(let i=0;i<count;i++){
            let start=wire[i],end=wire[i+1];
            top.set(start.x,start.y,start.z);dir.set(end.x,end.y,end.z).sub(top);
            node.position.copy(top).addScaledVector(dir,.5);
            node.scale.set(1,dir.length(),1);
            node.quaternion.setFromUnitVectors(axis,dir.normalize());
            node.updateMatrix();rods.setMatrixAt(i,node.matrix);
            node.scale.setScalar(i===n-2?1+h.corner*5:1);node.position.set(end.x,end.y,end.z);
            node.rotateY(t*4.8);node.updateMatrix();knots.setMatrixAt(i,node.matrix)
         }
         rods.count=knots.count=count;rods.instanceMatrix.needsUpdate=knots.instanceMatrix.needsUpdate=true;
         follow=wire[0];
         aim.set(wire[0].x-wire[1].x,wire[0].y-wire[1].y,wire[0].z-wire[1].z).normalize()
      }else aim.copy(d);
      tip.position.copy(follow);
      tip.quaternion.setFromUnitVectors(axis,aim);
      tip.rotateY(scale<1?scale*PI*4:.08*sin(t*2.76));
      const size=clamp(cam.position.distanceTo(tip.position)*.032,first?.096:.771,1.961);
      tip.scale.setScalar(size);
      grip.position.copy(a).addScaledVector(d,-.056);
      grip.quaternion.setFromUnitVectors(axis,d);
      grip.scale.setScalar(h.long?.942:.752);
      if(sparks.visible){
         let r=clamp(b.distanceTo(a)*.25,1,5),count=0;
         for(let i=0;i<6;i++){
            let pass=(h.duration*1.33+((i/3)|0)*.5)%1;
            let v=(h.reel>3?pass:1-pass)*r+.413-(i%3)*.18;
            if(v<.4||v>b.distanceTo(a))continue;
            const f=.117+(2.74-i%3)*.183*sin(pass*PI);
            node.scale.set(f,f*2.38,f);
            node.quaternion.copy(grip.quaternion);
            node.position.copy(a).addScaledVector(d,v);node.updateMatrix();
            sparks.setMatrixAt(count++,node.matrix)
         }
         sparks.count=count;sparks.instanceMatrix.needsUpdate=true
      }
   }
   draw.wheel=wheel;return draw
}
