import {springPetals} from './plumfx';
import {latchHead} from './latchhead';
import {watchWing} from './minutewing';
import {gullWing} from './gullWing';
import {yunWing,routeLights} from './yunWing';
import {magnolia,flowerWind} from './magnolia';
import {roseWindow} from './leadlight';
import {returnWing} from './swift';
import {magpie} from './magpie';
import {scrollWing} from './scrollwing';
import {wallInk} from './wallfx';
import {recordWing} from './recordwing';
import {butterfly} from './butterfly';
import {flowerWing} from './flowerwing';
import {fanWings} from './wingfan';
import {themes} from './flightwear';
export {themes};
import {wearable} from './kitepaint';
import * as T from 'three';
import {astrolabe} from './wingclock';
import {filigree,seasonWake} from './skyfeather';
import {tracer} from './spinart';
import {twoLines} from './drawkite';
import {Batch,flat,lit,clamp,lerp} from './scenery';
import {style,U} from './look';
import {halo,cyl,TAU} from './atelier';
const {sin,cos,PI}=Math;
const soot=0x171732,graphite=0x242043,metal=0x6b6792,gold=0xffac36,ice=0xfff1d8,coral=0xf23b36;
const armor=style(lit.clone(),'hero');
function plate(b,A,B,C,D,c){
  b.face(A,B,C,D,c)
}
function prism(b,line,base,height=.037,reverse=soot){
   const p=line.map(v=>[v[0],v[1]-height,v[2]]);
   for(let i=1;i<line.length-1;i++){
       b.face(line[0],line[i],line[i+1],null,base);
       b.face(p[0],p[i+1],p[i],null,reverse)
   }
   for(let i=0;i<line.length;i++){
     const j=(i+1)%line.length;b.face(line[i],p[i],p[j],line[j],reverse)
   }
}
export function glider(player){
 let shell=new T.Group(),pivots=[],kit=-1,blend=0;
 shell.visible=false;player.add(shell);
 const glow=style(flat.clone(),'lamp');
 let lamps='';
 function recolor(i=0,choices=null){
   const route=i===30?routeLights(choices):'';
   if(kit===i&&lamps===route)return;
   lamps=route;
   shell.traverse(o=>{if(o.isMesh)o.geometry.dispose()});
   shell.clear();pivots=[];kit=i;
   const [,livery,trim,light,low]=themes[i]||themes[0];
   const b=new Batch(),g=new Batch();
   prism(b,[[-.26,.06,-.49],[0,.24,-.61],[.26,.06,-.49],[.31,.09,.14],[0,.16,.83],[-.31,.09,.14]],low,.195);
   prism(b,[[-.16,.219,-.38],[0,.28,-.45],[.16,.219,-.38],[0,.254,.55]],livery,.052);
   for(let s of [-1,1]){
      b.rod(s*.164,-.07,-.139,s*.127,-.412,-.252,.066,.052,metal,7);
      b.rod(s*.16,-.06,.151,s*.123,-.373,-.118,.059,.046,low,7);
      b.box(s*.107,-.365,-.182,.114,.104,.181,low);
      g.rod(s*.167,-.151,-.159,s*.158,-.217,-.18,.069,.063,light,7)
   }
   halo(g,0,.314,-.01,.133,.028,light,14);
   cyl(g,0,.305,-.01,.032,.085,ice,8);
   for(let s of [1,-1]){
     b.rod(s*.05,.12,.26,s*.44,.19,.89,.06,.03,trim,5);
     b.box(s*.29,.05,.34,.17,.17,.35,metal);
     g.box(s*.29,.055,.527,.13,.123,.06,light);
     let arm=new T.Group();arm.position.set(s*.18,.1,-.11);arm.scale.x=s;
     let outer=new T.Group();outer.position.set(.99,.34,-.26);
     arm.add(outer);shell.add(arm);
     let a=new Batch(),c=new Batch();
     prism(a,[[0,0,-.16],[.73,.25,-.37],[1.23,.35,-.32],[1.14,.3,.28],[.18,0,.53],[0,.03,.34]],low,.119);
     prism(a,[[.08,.106,-.088],[.71,.34,-.36],[1.19,.434,-.27],[.99,.389,-.106],[.31,.159,.16]],livery,.054);
     a.rod(.16,.02,.49,1.08,.34,-.1,.074,.045,trim,6);
     a.rod(.18,.07,.21,.96,.37,.15,.045,.031,metal,6);
     cyl(a,.933,.268,-.114,.177,.177,metal,10);
     halo(c,.933,.454,-.114,.14,.021,light,14);
     c.rod(.14,.098,-.136,.76,.351,-.376,.021,.014,light,5);
     for(let q=0;q<3;q++){
        let x=.381+q*.134;
        c.rod(x,.088+q*.044,.26,x+.144,.138+q*.044,.178,.019,.028,light,4)
     }
     arm.add(a.mesh(armor),c.mesh(glow,false));
     if(i===31){pivots.push({s,arm,outer,fan:gullWing(outer,armor,glow)});continue}
     if(i===30){pivots.push({s,arm,outer,fan:yunWing(outer,armor,glow,choices)});continue}
     if(i===29){pivots.push({s,arm,outer,fan:watchWing(outer,armor,glow)});continue}
     if(i===28){pivots.push({s,arm,outer,fan:flowerWind(outer,armor,glow)});continue}
     if(i===27){pivots.push({s,arm,outer,fan:magnolia(outer,armor,glow)});continue}
     if(i===26){pivots.push({s,arm,outer,fan:roseWindow(outer,armor,glow)});continue}
     if(i===25){pivots.push({s,arm,outer,fan:returnWing(outer,armor,glow)});continue}
     if(i===24){pivots.push({s,arm,outer,fan:magpie(outer,armor,glow)});continue}
     if(i===23){pivots.push({s,arm,outer,fan:scrollWing(outer,armor,glow,s)});continue}
     if(i===22){pivots.push({s,arm,outer,fan:recordWing(outer,armor,glow,s)});continue}
     if(i===21){pivots.push({s,arm,outer,fan:butterfly(outer,armor,glow)});continue}
     if(i===20){pivots.push({s,arm,outer,fan:flowerWing(outer,armor,glow)});continue}
     if(i===19){pivots.push({s,arm,outer,fan:fanWings(outer,armor,glow)});continue}
     if(i>=15&&i<19){
        const silk=wearable(i);outer.add(silk);
        pivots.push({s,arm,outer,silk});continue
     }
     const wing=new Batch(),hot=new Batch();
     // The long primary with a forked tip works like a flexible swept blade.
     prism(wing,[[-.11,.028,-.075],[.53,.135,-.184],[1.39,.196,-.33],[2.31,.42,-.025],[1.74,.193,.27],[.26,.042,.41],[-.1,-.04,.33]],low,.104);
     prism(wing,[[.02,.121,-.113],[.864,.223,-.3],[1.42,.32,-.31],[2.28,.47,-.02],[1.55,.346,.056],[.16,.171,.139]],livery,.056);
     prism(wing,[[.26,.212,.14],[1.58,.393,.051],[1.23,.248,.184],[.53,.166,.218]],trim,.023);
     hot.rod(.263,.186,-.173,1.46,.353,-.334,.027,.032,light,5);
     hot.rod(1.46,.352,-.334,2.382,.442,-.043,.037,.007,light,5);
     wing.rod(.092,.044,.24,1.76,.263,.199,.037,.012,metal,6);
     for(let j=0;j<4;j++){
       let x=.02+j*.332,z=.31-j*.01,y=.037+j*.063,h=.51+j*.187;
       const far=[x+.657+j*.044,y-.04,z+h],near=[x+.075,y,z+.35];
       prism(wing,[[x,y+.056,z-.122],[x+.377,y+.108,z-.17],far,near],j===3?livery:j===2?trim:low,.053);
       const t=far;
       hot.face([x+.063,y+.068,z-.05],[x+.11,y+.082,z-.052],[t[0],t[1]+.049,t[2]],[x+.246,y+.042,z+.22],j===2?trim:light);
       wing.rod(x+.23,y+.061,z-.163,t[0]-.147,t[1]+.022,t[2]-.31,.037,.008,soot,5)
     }
     if(i>=8&&i<=12)filigree(i,wing,hot,prism,themes[i]);
     let wheel=i===13||i===14?astrolabe(i,wing,hot,outer,glow,prism,themes[i]):null;
     outer.add(wing.mesh(armor),hot.mesh(glow,false));
     pivots.push({s,arm,outer,wheel})
   }
   shell.add(b.mesh(armor),g.mesh(glow,false))
 }
 recolor(0);
 function pose(p,dt,t){
   let level=p.gliding?1:0;
   blend=lerp(blend,level,1-Math.exp(-dt*(level?14.6:19.1)));
   if((shell.visible=blend>.015)){
      // Roll inward only after the upper tips have cleared the facade.
      const clearance=(p.bank>0?p.foldR:p.foldL)??1;
      let bank=(p.bank||0)*T.MathUtils.smoothstep(clearance,.062,.79);
      shell.rotation.set(-.064+(p.vy||0)*.006,.011*sin(t*3.2),-bank*.73,'ZXY');
      shell.position.set(0,1.29+.265*blend,.106*blend);
      shell.scale.setScalar(.31+.74*blend);
      for(let {s,arm,outer,wheel,silk,fan} of pivots){
        let a=sin(t*4.16+s*.31),reach=s>0?p.foldR:p.foldL;
        fan?.(t,blend,reach,s);
        if(silk)silk.rotation.z=.097+.113*sin(t*(kit===17?3.47:2.65)-.561+s*.121);
        if(wheel)wheel.rotation.y=t*(kit===13?.773:1.561)+s*.287;
        let tuck=(1-reach)*.996;
        // Retract the spar into its shoulder socket in very narrow gaps.
        let travel=clamp(.255+reach*1.96,.26,1);
        // The long brass rail retracts progressively while the leaves fan in.
        if(kit===30)travel=Math.min(travel,.619+.381*reach);
        arm.scale.set(s*(.37+.63*reach)*travel,travel,travel);
        outer.scale.x=.44+.56*reach;
        arm.rotation.set(.02+.05*a,s*(-.92*(1-blend)-.064-.81*tuck),s*(-.52*(1-blend)-.15+.059*a+.93*tuck));
        outer.rotation.set(.034*a,-1.79*(1-blend)+.029*a,.271*(1-blend)+(kit===12?.186:.062)*sin(t*(kit===12?3.17:4.16)-.77))
      }
   }
   player.userData.airPose?.(p,blend,t)
 }
 function reset(){
    blend=0;shell.visible=false;player.userData.airPose?.({},0,0)
 }
 return {pose,recolor,reset,get open(){return blend}}
}
function bladeTrail(scene,count=29){
 const geo=new T.BufferGeometry(),pos=new Float32Array(count*6),a=new Float32Array(count*2),idx=[];
 for(let i=0;i<count;i++){
   let j=i*2;a[j]=a[j+1]=1-i/(count-1);
   if(i)idx.push(j-2,j-1,j,j+1,j,j-1)
 }
 geo.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));
 geo.setAttribute('strength',new T.BufferAttribute(a,1));
 geo.setIndex(idx);
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
   uniforms:{...U,alpha:{value:.7}},
   vertexShader:'attribute float strength;varying float f;void main(){f=strength;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'uniform vec3 fFeather;uniform float alpha;varying float f;void main(){gl_FragColor=vec4(mix(fFeather,vec3(1.),pow(f,5.)*.92),(.05+.98*f*f)*alpha);}'
 });
 let o=new T.Mesh(geo,material);o.frustumCulled=o.visible=false;o.userData.noMirror=true;scene.add(o);
 function push(x,y,z,w,opacity,elapsed){
   if(opacity<.014){o.visible=false;return}
   let d=elapsed>.027?12:6,point=[x,y-w,z,x,y+w,z];
   if(!o.visible||Math.abs(pos[0]-x)+Math.abs(pos[2]-z)>11){
     for(let j=0;j<count;j++)pos.set(point,j*6)
   }
   o.visible=true;pos.copyWithin(d,0,pos.length-d);pos.set(point,0);if(d===12)pos.set(point,6);
   geo.attributes.position.needsUpdate=true;
   material.uniforms.alpha.value=opacity
 }
 return {push,mesh:o,hide(){o.visible=false}}
}
export function tether(scene,p,primary=true){
 const wings=glider(p.mesh),group=new T.Group(),line=new T.Group(),socket=new T.Group();
 const effects=new T.Group();scene.add(group);group.add(line,socket,effects);group.userData.noMirror=true;
 const plum=springPetals(effects,primary);
 const dual=twoLines(group,p),streak=tracer(effects),seasonal=seasonWake(effects),prints=wallInk(effects);
 let layers=[],n=27;
 const base=new T.Color(0x65ecff),warm=new T.Color(0xffb431);
 for(let i=0;i<2;i++){
    let radius=i?.067:.019,geo=new T.CylinderGeometry(radius,radius,1,6,n, true);
    let old=geo.getAttribute('position').array.slice();
    const m=new T.MeshBasicMaterial({color:i?0x23f8fe:0xf8ffff,transparent:i===1,opacity:i?.26:1,depthWrite:!i,side:T.DoubleSide});
    let rope=new T.Mesh(geo,m);rope.frustumCulled=false;
    layers.push({geo,old,m});line.add(rope)
 }
 const white=new T.MeshBasicMaterial({color:0xfffceb}),blue=new T.MeshBasicMaterial({color:0x48ffed});
 for(let i=0;i<2;i++){
   let r=new T.Mesh(new T.TorusGeometry(i?.87:.63,i?.043:.081,6,24),i?white:blue);socket.add(r)
 }
 for(let i=0;i<4;i++){
    let g=new T.BoxGeometry(.15,.394,.14),k=new T.Mesh(g,blue);
    let a=i*PI/2;k.position.set(1.12*sin(a),1.12*cos(a),0);k.rotation.z=-a;socket.add(k)
 }
 const hook=new T.Mesh(new T.OctahedronGeometry(.19),white);
 line.add(hook);
 const latch=latchHead(line,white,blue);
 let streaks=[-1,1].map(()=>bladeTrail(scene,24)),whoosh=[-1,1].map(()=>bladeTrail(scene,34));
 const hand=new T.Vector3(),d=new T.Vector3(),xaxis=new T.Vector3(),zaxis=new T.Vector3(),eye=new T.Vector3(),anchor=new T.Vector3(),yaxis=new T.Vector3(0,1,0);
 function setLook(index=0,choices=null){
    let theme=themes[index]||themes[0];base.setHex(theme[3]);if(primary)U.fFeather.value.copy(base);
    blue.color.copy(base);layers[1].m.color.copy(base);wings.recolor(index,choices);seasonal.pick(index)
 }
 setLook(0);
 let wire=null,stamp=0;
 function redraw(cam,eyeRig=null){
   const h=wire,t=stamp;
   dual.tick(cam,t,eyeRig);
   line.visible=!!h;
   const spark=!!h&&(h.signal??(p.sweet||(p.pounce?.loaded&&p.pounce.perfect)));
   const tint=spark?warm:base;
   blue.color.copy(tint);layers[1].m.color.copy(tint);layers[0].m.color.setHex(spark?0xfff1a7:0xf8ffff);
   if(h){
     const left=h.swivel&&h.dir<0||h.side<0;
     if(eyeRig)eyeRig.socket(left?0:1,hand);
     else (left?p.mesh.userData.offHand||p.mesh.userData.hand:p.mesh.userData.hand).getWorldPosition(hand);
     const contact=latch.wheel(h,t);
     if(contact)anchor.copy(contact);
     else anchor.set(h.x,h.y,h.z);
     const snap=Math.min(1,.12+(h.duration??1)*13.2),length=anchor.distanceTo(hand);
     anchor.lerpVectors(hand,anchor,snap);
     d.subVectors(anchor,hand).normalize();
     xaxis.crossVectors(d,yaxis).normalize();if(xaxis.lengthSq()<.01)xaxis.set(1,0,0);
     zaxis.crossVectors(d,xaxis).normalize();
     let amp=clamp(((h.len??length)-length)*(h.swivel?.062:.29),.014,h.chain?.length>1?.067:2.24),wave=1-snap;
     const rattle=(h.swivel?.0049:h.side?.021:.095)*Math.min(1,length/9);
     const whip=wave*Math.min(1.21,length*.057);
     for(let {geo,old,m} of layers){
        let ar=geo.attributes.position.array;
        for(let i=0;i<ar.length;i+=3){
           let f=old[i+1]+.5,l=old[i],w=old[i+2],pulse=sin(PI*f);
           if(eyeRig){const thin=.211+.789*Math.min(1,f*length*.119);l*=thin;w*=thin}
           let arc=pulse*(rattle+whip)*sin(f*PI*(h.swivel?3:6)-t*24);
           if(h.side&&m.transparent){const s=(h.long?.692:.77)+.067*sin(t*13.7-f*41);l*=s;w*=s}
           ar[i]=lerp(hand.x,anchor.x,f)+xaxis.x*(l+arc)+zaxis.x*w;
           ar[i+1]=lerp(hand.y,anchor.y,f)+xaxis.y*l+zaxis.y*w-amp*pulse+arc*.2;
           ar[i+2]=lerp(hand.z,anchor.z,f)+xaxis.z*(l+arc)+zaxis.z*w
        }
        geo.attributes.position.needsUpdate=true;
        if(m.transparent)m.opacity=(h.zip?.61:spark?.66:.348)+.071*cos(t*11)
     }
     latch(h,hand,anchor,d,tint,t,cam,snap,!!eyeRig);hook.visible=!h.side&&!contact;
     hook.position.copy(anchor);hook.rotation.set(t*8,t*6,t*4);hook.scale.setScalar(1+2*wave)
   }
   return spark
 }
 function pose(h,focus,cam,t,dt){
   wire=h;stamp=t;
   wings.pose(p,dt,t);streak.update(p,t);
   let {x,y,z}=p;
   const first=primary&&cam.userData.wrist?.owner===p?cam.userData.wrist:null;
   const spark=redraw(cam,first);
   socket.visible=!!focus;
   if(focus){
      const aim=focus.chain?.[0]||focus;
      socket.position.set(aim.x,aim.y,aim.z);socket.quaternion.copy(cam.quaternion);
      socket.rotateZ(t*.82);
      let f=socket.position.distanceTo(cam.position);
      socket.scale.setScalar(clamp(f*.017,.21,3.44)*(p.aim?1.36:.85)*(spark?1.05:h?.8:1))
   }
   const boost=p.burst>0||p.zip,glide=wings.open,thrust=Math.max(clamp((p.speed-14)/26,0,1),Math.sin(Math.PI*(p.airKick||0)/.44));
   seasonal.draw(p,t,dt,glide,cam);prints.draw(p,t,base);plum.draw(p,base);
   const launched=p.pounce?.state===2;
   const approach=p.pounce?.state===0?clamp(p.pounce.remaining*1.63,.077,.75):1;
   for(let i=0;i<2;i++){
      let s=i?1:-1;
      let range=(s>0?p.foldR:p.foldL);let off=s*(.307+3.11*glide*range),height=y+.92+1.038*glide-(p.bank||0)*off*.68;
      let u=x+cos(p.a)*off,v=z+sin(p.a)*off;
      streaks[i].push(u,height,v,boost?.09:.046,(p.air&&!launched?approach:0)*(boost?.91:.57*thrust),dt);
      off=s*(.189+1.841*glide*range);
      whoosh[i].push(x+cos(p.a)*off,y+.51+.89*glide,z+sin(p.a)*off,.031,
         (p.air&&!launched?approach:0)*(boost?.79:thrust*.47),dt)
   }
 }
 function reset(){
   wire=null;line.visible=socket.visible=false;wings.reset();dual.reset();streak.hide();seasonal.clear();prints.clear();plum.clear();for(let o of [...streaks,...whoosh])o.hide()
 }
 reset();return {pose,redraw,reset,setLook,wings,socket,group,trails:[...streaks,...whoosh].map(o=>o.mesh)}
}
