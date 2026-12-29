import * as T from 'three';
import {Batch,lit} from './scenery';
import {U,style} from './look';
import {mat} from './atelier';
import {hoop,disk} from './veranda';
import {tau} from './tillage';
const {min,max,cos,sin,abs,hypot,sqrt,PI}=Math;
const alloy=0xe0e3db,base=0x3a4c67,rim=0x456a85,brass=0xf1ac46,light=0xffe081,ink=0x122139,coral=0xd04939;
const metal=style(lit.clone(),'brasswork');
export const targetScope={active:false,open:0,bearing:0,angle:0};
// Surface coordinates are angle around the East-West bearing and the
// longitude across the shutter guide, so the shutter can actually rotate.
function instrument(dome,scale=1){
   const shell=new T.Group(),scope=new T.Group(),gate=new T.Group();
   const panel=new Batch(),rib=new Batch(),edge=new Batch();
   const r=dome,S=32,TILT=.193;
   function p(a,u,f=1){
      return [f*r*sin(u),f*r*cos(u)*sin(a),f*r*cos(u)*cos(a)]
   }
   for(let s of [-1,1]){
      for(let j=0;j<15;j++){
         let l=TILT+(PI/2-TILT)*j/15,v=TILT+(PI/2-TILT)*(j+1)/15;
         for(let i=0;i<S;i++){
            let a=PI*i/S,b=PI*(i+1)/S;
            let c=i%4===1?0xdfded2:i%4===2?0xbfcfdd:alloy;
            panel.face(p(a,l*s),p(b,l*s),p(b,s*v),p(a,s*v),c);
            if(i%2===0)rib.rod(...p(a,l*s),...p(a,s*v),r*.0065,r*.0067,base,4);
            if(i%8===0)rib.rod(...p(a,l*s,1.009),...p(a,s*v,1.009),r*.0041,r*.0042,brass,4);
            if(j===0||j===2||j===6||j===11){
               const w=(j===0?.017:.0061)*r;
               rib.rod(...p(a,l*s),...p(b,l*s),w,w,j===0?ink:rim,6);
               if(j===0){
                  rib.face(p(a,l*s),p(b,l*s),p(b,l*s,.91),p(a,l*s,.91),base);
                  edge.rod(...p(a,l*s,1.017),...p(b,l*s,1.017),r*.0039,r*.0042,light,4)
               }
            }
         }
      }
   }
   // The dome stays dark inside behind the lens when the slot is open.
   for(let s of [-1,1])for(let i=0;i<S;i++){
      let a=i*PI/S,b=(i+1)*PI/S;
      panel.face(p(a,.193*s,.908),p(b,.193*s,.908),p(b,.817*s,.687),p(a,.817*s,.687),ink);
      panel.face(p(a,.817*s,.687),p(b,.817*s,.687),[0,r*.109,0],null,ink)
   }
   let shutter=new Batch();
   for(let [section,a,b,n,f] of [[panel,0,.122,2,1],[panel,1.452,PI,18,1],[shutter,.102,1.483,15,1.034]]){
      for(let i=0;i<n;i++){
         let t=a+(b-a)*i/n,u=t+(b-a)/n;
         section.face(p(t,-.196,f),p(u,-.196,f),p(u,.196,f),p(t,.196,f),section===shutter?0x869cb4:base);
         section.rod(...p(t,-.193,f),...p(t,.193,f),.092*scale,.092*scale,section===shutter?0xc4d2dc:ink,5);
         if(i===0&&section===shutter)section.rod(...p(t,-.201,f+.009),...p(t,.201,f+.009),.172*scale,.172*scale,brass,8)
      }
   }
   // Lens stack, baffles, rack, hinged side scope and optical coatings.
   let barrel=new Batch(),trim=new Batch(),glass=new Batch();
   function cylinder(a,b,q,h,c,k=barrel,m=30){
      k.rod(0,0,a*r,0,0,b*r,q*r,h*r,c,m)
   }
   let rings=[[.13,.17,base],[.53,.16,ink],[.67,.151,brass],[.717,.148,rim],[1.112,.146,0xe7ded0],[1.171,.169,base],[1.331,.166,0xefefdb],[1.429,.161,rim],[1.464,.171,brass],[1.527,.169,ink],[1.552,.153,base]];
   for(let i=1;i<rings.length;i++){
       let [l,z]=rings[i-1],[h,u,c]=rings[i];
       cylinder(l,h,z,u,c);
       if(i%2===1)cylinder(h-.011,h,u+.005,u+.005,light,trim,24)
   }
   for(let i=0;i<8;i++){
       cylinder(.744+.043*i,.766+.043*i,.149,.149,i===6?coral:rim,barrel,28)
   }
   for(let i=0;i<40;i++){
       let xyz=(k,h,a)=>[cos(k*tau/40)*h*r,sin(k*tau/40)*h*r,a*r];
       for(let [u,v,a,b,c,mesh] of [[.153,.142,1.552,1.552,alloy,barrel],[.142,.133,1.551,1.496,0x15253b,barrel],[.133,.103,1.496,1.492,0x144e73,barrel],[.103,.092,1.492,1.492,0x2889a9,trim],[.092,.042,1.492,1.5,0x233560,glass],[.042,.0,1.50,1.503,0x0a0d2c,glass]]){
          mesh.face(xyz(i,u,a),xyz(i+1,u,a),xyz(i+1,v,b),xyz(i,v,b),c)
       }
       if(i%4===1){
          let q=xyz(i,.158,1.202),w=xyz(i,.163,1.423);
          barrel.rod(...q,...w,.073*scale,.067*scale,base,5)
       }
       if(i>1&&i<8)trim.rod(...xyz(i,.074,1.505),...xyz(i+1,.074,1.505),.028*scale,.039*scale,0x8feedd,5)
   }
   for(let s of [-1,1]){
      barrel.box(s*.139*r,-.051*r,.947*r,.033*r,.038*r,.524*r,ink);
      barrel.rod(s*.079*r,.126*r,1.206*r,s*.079*r,.127*r,1.427*r,.023*r,.023*r,brass,10)
   }
   gate.add(shutter.mesh(metal));
   scope.add(barrel.mesh(metal),glass.mesh(mat.glass,false),trim.mesh(mat.lamp,false));
   shell.add(panel.mesh(metal),rib.mesh(metal),edge.mesh(mat.lamp,false),gate,scope);
   return {model:shell,look(bearing,elevation,open){
       shell.rotation.y=bearing;
       gate.rotation.x=-open*1.367;
       scope.rotation.x=-elevation;
       scope.scale.z=.467+open*.533
   }}
}
export function eyeOfNight(art,x,y,z,r,id=0){
   const k=art.layer(x,z,'metal',1107),l=art.layer(x,z,'lamp',1046);
   for(let [h,d,color] of [[-.872,1.009,ink],[-.47,1.014,brass],[-.21,1.033,alloy],[-.13,1.034,base]]){
      k.rod(x,y+h-.238,z,x,y+h,z,d*r,d*r,color,40)
   }
   disk(k,x,y-.066,z,r*1.031,ink,40);hoop(l,x,y-.223,z,1.044*r,.091,.181,light,40);
   let rig=instrument(r,r/14.5);
   rig.model.position.set(x,y,z);
   art.install(rig.model,x,z,1055);
   let levels=id?4:8;
   for(let i=0;i<levels;i++){
      let a=i/levels,b=(i+1)/levels,q=r*sqrt(1-((a+b)*.5)**2);
      for(let j=-2;j<=2;j++){
         let z1=z+j*q*.4,w=2*q*sqrt(1-(j*.392)**2);
         art.solid(x,z1,w,.414*q,y+r*b,y+r*a-.148,{detail:true})
      }
   }
   for(let j=0;j<6;j++){
      let angle=j*tau/6;
      art.anchor(x+r*.658*cos(angle),y+r*.808,z+r*.658*sin(angle))
   }
   art.anchor(x,y+r*1.076,z);
   art.dynamic((u,v,t)=>{
      const active=id===0&&targetScope.active;
      const m=active?targetScope.open:min(1,.167+.764*U.fNight.value+.696*U.fSunset.value+.114*sin(t*.046+id*2.7))*(1-U.fRain.value*.893);
      const angle=active?targetScope.angle:.709+.226*cos(t*.054+id*1.481);
      const heading=active?targetScope.bearing:-1.002+sin(t*.027+id*2.916)*.621-.93*id;
      rig.look(heading,angle,m)
   })
}
export function armillary(art,x,y,z,r){
  let base=art.layer(x,z,'metal',718),l=art.layer(x,z,'lamp',659);
  const ring=new T.Group();
  base.rod(x,y-.13,z,x,y+.47,z,r*.617,r*.546,ink,16);
  disk(base,x,y+.452,z,r*.552,brass,16);
  base.rod(x,y+.46,z,x,y+1.752,z,r*.33,r*.151,rim,16);
  base.rod(x,y+1.547,z,x,y+1.834,z,r*.149,r*.314,brass,16);
  hoop(l,x,y+.797,z,r*.295,.073,.11,0xffedab,28);
  art.solid(x,z,.733*r,.733*r,y+1.713,y-.29,{detail:true});
  let solar=new Batch(),aura=new Batch();
  const planet=(k,x,y,z,r,c,m=10)=>{
     let p=(i,j)=>[x+r*sin(j*PI/m)*cos(i*PI/m),y+r*cos(j*PI/m),z+r*sin(j*PI/m)*sin(i*PI/m)];
     for(let i=0;i<m*2;i++)for(let j=0;j<m;j++)k.face(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),c)
  };
  planet(aura,0,0,0,.249*r,light);
  for(let i=0;i<4;i++){
     let u=i*1.321+1.1,h=PI*.17+i*.731,d=r*(.697+i*.097);
     let q=t=>{
         let x=d*cos(t),z=sin(t)*d*cos(u);
         return [x*cos(h)-z*sin(h),d*sin(t)*sin(u),x*sin(h)+z*cos(h)]
     };
     for(let j=0;j<48;j++){
        let p=q(j*tau/48),v=q((j+1)*tau/48);
        solar.rod(...p,...v,.016*r,.016*r,i%2?baseColor(i):brass,5);
        if(j%6===0){
           let s=p.map(q=>q*1.096);
           aura.rod(...p,...s,r*.024,r*.011,light,4)
        }
     }
     planet(solar,...q(u),(.055+.016*i)*r,[0xd65936,0xb2d7f6,0x32c2aa,0xd5b779][i],6)
  }
  function baseColor(i){return i===1?0xfbe3aa:0x267b83}
  ring.add(solar.mesh(metal),aura.mesh(mat.lamp,false));art.install(ring,x,z,689);
  ring.position.set(x,y+r+1.514,z);
  art.anchor(x,y+2*r+1.677,z);
  art.dynamic((u,v,t)=>{ring.rotation.y=t*.118;ring.rotation.z=.31*sin(t*.337)})
}
