import {wakePose} from './wakePose';
import {saddle} from './motorpose';
import {launchPose} from './pointpose';
import {handsFor} from './gloves';
import {extras} from './millinery';
import {outfit,suitKey,palette} from './fashion';
import {acting} from './pose';
import {courier} from './courier';
import {actorMaterial,recolor,contactShadow,costumeCopy} from './wardrobe';
import * as T from 'three';
import {citizen} from './citizen';
import {looks} from './neighbours';
import {hostInk} from './voicepaint';
import {civilianInk} from './faces';
const costumes=[];
const build=(v,lead,cut=0)=>v?citizen(v-1,v>18):(costumes[cut*2+lead]||=courier(lead,cut));
export function person(variant=0,role=0,coarse=false){
  const v=variant;
  let lead=role===1&&!v?1:0;
  const model=v&&coarse?citizen(v-1,false):build(v,lead);
  const {joints,hip,spine,head,legs,arms,tails,breeze}=model;
  let {geo,tints}=model;
  const root=new T.Group(),mesh=new T.SkinnedMesh(geo,model.senior?hostInk():v?civilianInk():actorMaterial(lead));
  const bones=joints.map(()=>new T.Bone());
  joints.forEach(([parent,x,y,z],i)=>{
    if(parent<0){mesh.add(bones[i]);bones[i].position.set(x,y,z)}
    else{
      const [,px,py,pz]=joints[parent];
      bones[parent].add(bones[i]);bones[i].position.set(x-px,y-py,z-pz);
    }
  });
  mesh.bind(new T.Skeleton(bones));
  mesh.castShadow=true;
  mesh.boundingSphere=new T.Sphere(new T.Vector3(0,.97,0),1.39);
  if(v){
    const o=looks[v-1];
    mesh.scale.set(o.scale*o.wide,o.scale,o.scale);
    let detailed=v>18&&!coarse;
    root.userData.level=high=>{
      if(high!==detailed){mesh.geometry=citizen(v-1,high).geo;detailed=high}
    };
    root.userData.style=o;
  }
  root.userData.joints={bones,arms,head,hip,spine,legs};
  const gloves=v&&!model.hands?null:handsFor(bones,model.hands);
  if(gloves)root.userData.grip=gloves.hand;
  root.add(mesh);
  const shade=v?null:contactShadow();if(shade)root.add(shade);root.userData.shade=shade;
  const strike=shade?(root.userData.footfall={step:0,x:0,z:0,side:0}):null;
  root.userData.scarf=t=>{
    if(!tails.length)return;
    // Indoors a scarf falls over the side of the chair instead of streaming in the wind.
    for(let strand of tails){
       windPrev.identity();
       for(let i=0;i<strand.length;i++){
          let u=i/(strand.length-1),f=strand.length>10;
          let pitch=T.MathUtils.smoothstep(u,0,.45)*1.43+.144+.026*Math.cos(t*2.14-u*4);
          let turn=(f?-.42:-.637)-bones[spine].rotation.y;
          windNext.setFromEuler(windPose.set(pitch,turn,(f?.23:.287)+.073*Math.sin(2*t+u),'YXZ'));
          bones[strand[i]].quaternion.copy(windPrev).invert().multiply(windNext);
          windPrev.copy(windNext)
       }
    }
  };
  let cycle=v*.283%1;
  const pause=v*1.317;
  const acos=x=>Math.acos(T.MathUtils.clamp(x,-1,1));
  const hand=new T.Object3D();
  hand.position.set(v?.016:.056,-.334,v?-.017:.007);
  bones[arms[1][1]].add(hand);
  root.userData.hand=hand;
  if(v===0){
    const off=new T.Object3D();off.position.set(-.056,-.334,.007);
    bones[arms[0][1]].add(off);root.userData.offHand=off
  }
  const windPrev=new T.Quaternion(),windNext=new T.Quaternion(),windPose=new T.Euler();
  function mantle(t,drag,fall=0){
    const id=root.userData.look?.id;
    if(id!==2&&id!==3&&id!==5&&id!==6)return;
    const D=T.MathUtils.clamp(drag,0,1);
    for(let k=0;k<2;k++){
       let s=k?1:-1,thigh=bones[legs[k][0]].rotation;
       for(let j=0;j<2;j++){
          const rib=model.panels[k][j];
          windPrev.identity();
          let duck=Math.max(0,-thigh.x),lift=Math.max(0,thigh.x);
          for(let i=0;i<rib.length;i++){
             let v=i/(rib.length-1);
             let phase=t*(2.702+D*5.81)-v*3.143+s*.91+.38*j;
             const flow=D*(.812+.472*v)+.112*D*fall;
             let angle=j?Math.min(.412,lift*.69)-.146-.69*duck-.678*flow:-.66*duck-.077-flow;
             if(!i)angle*=.487;
             let spread=Math.max(.037,thigh.z*s*.57)+.159*D+(j?.127:.026);
             let pitch=angle+Math.sin(phase)*(.043+.123*D)*(.267+.733*v);
             const yaw=(.053+.096*D)*Math.sin(.74*phase);
             const roll=s*(spread*(.571+.531*v)+(.032+.096*D)*Math.cos(phase*.836));
             windNext.setFromEuler(windPose.set(pitch,yaw,roll,'ZXY'));
             bones[rib[i]].quaternion.copy(windPrev).invert().multiply(windNext);
             windPrev.copy(windNext)
          }
       }
    }
  }
  function wind(t,drag,fall,onRoof=false){
    if(!tails.length)return;
    bones[breeze].rotation.set(.081*drag+.035*Math.sin(5.32*t),-.069+.05*Math.sin(t*3.4),.08*Math.cos(t*5.8));
    const gust=onRoof?.51+.17*Math.sin(1.28*t)+.067*Math.sin(.71*t+2.8):.17+.106*Math.sin(1.57*t);
    let f=drag+(1-drag)*gust;
    mantle(t,drag+(1-drag)*gust*.277,fall);
    const left=onRoof?-1.275:-.834;
    let spineTurn=bones[spine].rotation.y;
    for(const strand of tails){
      windPrev.identity();
      let far=strand.length>10;
      for(let i=0;i<strand.length;i++){
        let u=i/(strand.length-1);
        const rate=t*(4.7+7*drag)-.812*i+(far?0:.8);
        const pitch=(.19+1.65*u)*(1-f)-fall*.53+.225*Math.sin(rate)+(.12*drag)+(far?-.085:.154);
        const yaw=(left-spineTurn+.18*Math.sin(rate*.61)+.28*u+(far?0:-.245))*(1-.77*drag);
        const roll=(far?.44:-.44)*Math.sin(rate*.88)+.58-.28*drag;
        windNext.setFromEuler(windPose.set(pitch,yaw,roll,'YXZ'));
        bones[strand[i]].quaternion.copy(windPrev).invert().multiply(windNext);
        windPrev.copy(windNext);
      }
    }
  }
  root.userData.fly=(vx,vy,vz,hooked,t)=>{
    if(shade){
      shade.visible=false;for(let pair of arms)bones[pair[1]].rotation.set(0,0,0)
    }
    const rush=Math.min(1,Math.hypot(vx,vz)/19);
    const fall=T.MathUtils.clamp(-vy/18,-1,1);
    const wave=Math.sin(t*3.5),breathe=.044*Math.cos(3.52*t);
    bones[hip].rotation.set(0,0,0);
    bones[hip].position.set(0,.937+.009*wave,0);
    bones[spine].rotation.set(hooked?-.13-.08*rush:-.34-.22*rush-.17*fall,hooked?.144:-.19,-.078+breathe);
    bones[head].rotation.set(hooked?.37-.084*fall:.35+.09*rush,-.17+.09*wave,.087);
    for(let i=0;i<2;i++){
      const [upper,shin,foot]=legs[i],side=i?1:-1;
      // Tuck the free knee, stretch the trailing leg into the swing.
      bones[upper].rotation.set(i?-.19-.27*rush+.12*wave:.80+.18*rush+.15*wave,.1*side,.182*side);
      bones[shin].rotation.set(i?-.45-.22*rush-.12*wave:-1.32+.14*wave,0,0);
      bones[foot].rotation.set(i?-.16-.13*wave:.03,0,0);
      const [arm,elbow]=arms[i];
      if(hooked&&i){
        bones[arm].rotation.set(2.72,.075,.174);
        bones[elbow].rotation.x=.12;
      }else{
        bones[arm].rotation.set((hooked?-.50:i?.47:-.78)+.11*wave,0,side*((hooked?.70:1.1)+.13*wave));
        bones[elbow].rotation.x=(hooked?.43:.35)+.105*wave;
      }
    }
    wind(t,.78+.22*rush,fall);
  };
  root.userData.walk=(distance,speed,t)=>{
    if(shade){
       shade.visible=true;mesh.position.set(0,0,0);mesh.rotation.set(0,0,0,'YXZ');
       bones[hip].rotation.set(0,0,0)
    }
    const intensity=T.MathUtils.smoothstep(Math.abs(speed),0,1.05);
    const run=T.MathUtils.smoothstep(Math.abs(speed),1.97,5.5);

    const length=1.33+run*1.433;
    const advance=Math.abs(distance)/length;
    cycle=(cycle+advance)%1;
    const a=Math.PI*2*cycle;
    const breath=Math.sin(2.76*t+pause);
    const up=.889-.029*run-.033*Math.cos(2*a);
    const idle=v===0?1-intensity:0;
    const pelvis=.918+(up-.918)*intensity-.012*idle;
    bones[hip].position.set(.022*intensity*Math.sin(a),pelvis,0);
    bones[spine].rotation.set(-.023-(.057+.194*run)*intensity+.009*breath,-.136*intensity*Math.cos(a)+.069*idle,.024*intensity*Math.sin(a)-.024*idle);
    bones[head].rotation.set(.031+.19*run*intensity+.015*breath+.05*idle,.1*Math.cos(a)*intensity+.12*Math.sin(.85*t+pause)*(1-intensity)-.251*idle,.025*idle);
    // Feet slide backwards at walking speed during stance. Solve both
    // joints against the desired heel path, then level the soles.
    for(let i=0;i<2;i++){
      const phase=(cycle+.5*i)%1,stance=.572-.252*run,air=phase>stance;
      const swing=air?(phase-stance)/(1-stance):0;
      const reach=length*stance*.5;
      const z=(air?Math.cos(Math.PI*swing):phase/stance*2-1)*reach*intensity+(i?.074:-.074)*idle;
      const lift=air?Math.sin(Math.PI*swing):0;
      const pitch=intensity*(air?
        -.398-.212*run+.59*swing+.212*run*swing-lift*(.012+.36*run):
        .192*(1-T.MathUtils.smoothstep(phase/stance,0,.256))-(.398+.212*run)*T.MathUtils.smoothstep(phase/stance,.59,1));
      const sole=(pitch<0?-.189:.085)*Math.sin(pitch)+.089*(Math.cos(pitch)-1);
      const y=.094+sole+lift*(.073+.21*run)*(1.54-swing)*intensity;
      const A=.429,B=.395,h=pelvis-y+.006*idle,d=Math.hypot(h,z);
      const knee=-acos((d*d-A*A-B*B)/(2*A*B));
      const thigh=Math.atan2(-z,h)+acos((A*A+d*d-B*B)/(2*A*d));
      const [upper,shin,foot]=legs[i];
      const spread=(i?1:-1)*idle;
      const open=lead?.044:.128;
      bones[upper].rotation.set(thigh,-.096*spread,open*spread);
      bones[shin].rotation.x=knee;
      bones[foot].rotation.set(-thigh-knee+pitch,0,-open*spread);
      if(shade){
         const x=(i?1:-1)*.096+open*spread*.794+(.022*intensity*Math.sin(a))+(lead?.018:-.041)*idle;
         const centre=z-.047;
         const power=1.-.964*T.MathUtils.smoothstep(y,.116,.31);
         const uniforms=shade.material.uniforms;
         (i?uniforms.bootR:uniforms.bootL).value.set(x/1.815,-centre/1.485,power);
         if(phase<advance&&intensity>.091){
            strike.step++;strike.x=x;strike.z=centre;strike.side=i?1:-1
         }
      }
      const [arm,elbow]=arms[i],side=i?1:-1;
      const swingArm=side*Math.cos(a-.15)*intensity;
      bones[arm].rotation.set(-.154-.394*run+swingArm*(.456+.33*run)+.026*breath-(i?.168:.012)*idle,0,side*(.105+.065*intensity+.083*idle));
      bones[elbow].rotation.x=.213+.826*run+.183*intensity+swingArm*.123+(i?.37:.045)*idle;
    }
    if(v===0){
      for(let pair of arms){let el=bones[pair[1]];el.rotation.y=0;el.rotation.z=0}
      if(idle){
        bones[hip].position.x=(lead?.018:-.041)*idle;
        bones[spine].rotation.z+=.073*idle;
        bones[spine].rotation.y-=.154*idle;
        bones[arms[1][0]].rotation.x-=.13*idle;
        bones[arms[1][0]].rotation.z+=.12*idle;
        bones[arms[1][1]].rotation.x+=.28*idle;
        if(lead){
           bones[head].rotation.z-=.087*idle;
           bones[spine].rotation.z-=.119*idle;
           bones[arms[1][0]].rotation.z-=.17*idle;
           bones[arms[0][0]].rotation.z+=.115*idle;
           bones[arms[1][1]].rotation.y=.21*idle
        }
      }
      gloves.idle(t,run*intensity);
      wind(t,.24*intensity+.535*run,0);
    }else if(gloves)gloves.idle(t,0)
  };
  if(v===0){
    const pivot=new T.Vector3(0,.942,0),rest=new T.Vector3(0,-1,0),dir=new T.Vector3(),pt=new T.Vector3(),q=new T.Quaternion();
    const act=acting(root,mesh,bones,{hip,spine,head,legs,arms},wind);
    root.userData.pose=(id,t,arg)=>{act(id,t,arg);gloves.pose(id,t,arg)};
    const gear=extras(bones[head],bones[spine]);
    let fabric=null,helmet=null,look=outfit(),sourceLook=look,scarfAt=model.scarfAt,headset=model.headset;
    function trimHair(){
       let a=mesh.geometry.attributes.position,src=geo.attributes.position;
       const on=[4,5,6,7,10].includes(look.hat);
       if(a===src||a.underHat===on)return;
       a.underHat=on;
       let kind=geo.attributes.surface;
       for(let i=0;i<a.count;i++){
          let y=src.getY(i);
          if(kind.getX(i)!==3||y<=1.688)continue;
          const w=on?T.MathUtils.smoothstep(y,1.688,1.773):0;
          const k=1-.231*w;
          a.setXYZ(i,k*src.getX(i),y-w*(y-1.713)*.492,k*src.getZ(i))
       }
       a.needsUpdate=true
    }
    function hideHair(){
       if(mesh.geometry===geo)mesh.geometry=costumeCopy(geo);
       let a=mesh.geometry.attributes.position,id=geo.attributes.skinIndex;
       for(let i=0;i<a.count;i++)if(id.getX(i)===head||id.getX(i)===breeze)a.setXYZ(i,0,1.59,0);
       a.needsUpdate=true
    }
    root.userData.wearHelmet=(shell)=>{
       helmet?.removeFromParent();helmet=shell;fit();bones[head].add(shell)
    };
    function fit(){
       root.userData.role=lead;
       mesh.scale.set(lead?.906:1,lead?.951:1,lead?.956:1);
       root.userData.look=look;
       if(fabric||look.id||look.tone||look.hair||look.ink.some(c=>c>=0)||!look.scarf||look.hat||mesh.geometry!==geo)
          recolor(mesh,geo,tints,palette(look,lead,fabric),look,lead);
       const skip=look.hat?headset:0;
       if(mesh.geometry!==geo)mesh.geometry.setDrawRange(skip,look.scarf?Infinity:scarfAt-skip);
       gear.sync(look,lead,palette(look,lead,fabric),!!helmet);
       if(helmet)hideHair();else trimHair()
    }
    root.userData.paint=theme=>{fabric=theme;fit()};
    root.userData.become=(id,recipe)=>{
       const next=id===1?1:0;
       if(lead===next&&recipe===sourceLook)return;
       sourceLook=recipe===undefined?look:recipe;
       const code=recipe===undefined?look:outfit(recipe);
       if(lead===next&&(code===look||suitKey(code)===suitKey(look)))return;
       if(next!==lead||code.id!==look.id){
          const fresh=build(0,next,code.id);
          if(mesh.geometry!==geo)mesh.geometry.dispose();
          lead=next;geo=fresh.geo;tints=fresh.tints;scarfAt=fresh.scarfAt;headset=fresh.headset;
          mesh.geometry=geo;mesh.material=actorMaterial(lead);
       }
       look=code;fit()
    };
    root.userData.stow=()=>gear.tuck(true,true);
    root.userData.bag=(shown,yaw)=>gear.tuck(!shown,false,yaw);
    root.userData.outfit=code=>root.userData.become(lead,code??null);
    fit();
    let seated;
    root.userData.sit=(t,steer,socket)=>{
       shade.visible=false;
       seated||=saddle(bones,hip,spine,head,arms,legs,gloves,mesh,root);
       seated(t,steer,socket);
       const f=T.MathUtils.smoothstep(socket.pace,.6,23);
       wind(t,.29+.671*f,0);
       for(let strand of tails)bones[strand[0]].rotation.x+=.593+.27*f;
    };
    // Keep the stance broad on the traveling festival stage. Two separate
    // leg chains keep the shoes planted during the brace and duck.
    root.userData.fisher=(r,t,phase,elapsed)=>{
       gloves.grasp();
       let a=phase==='finale',ready=phase==='launch',m=r.rope?1:0,c=r.duck;
       let pull=m*r.force,reel=r.pluck>0?Math.sin(Math.PI*r.pluck/.49):0;
       let hit=r.block/.371,air=Math.min(1,r.y*1.78),step=Math.abs(r.tilt),w=r.tilt;
       let bob=Math.sin(t*5.4)*.014;
       let shift=ready?.116:0;
       let height=.83+bob-.274*c-.053*pull-.091*hit-shift+.084*air+.064*(+a);
       const lean=-.166-.608*c+.22*pull+.215*reel+.243*hit-.306*air-shift+.129*(+a);
       let z=.027+.205*c+.056*pull;
       shade.visible=r.y<.059;
       mesh.rotation.set(0,0,0);mesh.position.set(0,0,0);
       bones[hip].position.set(0,height,z);bones[hip].rotation.set(0,.067*w,-.09*w);
       bones[spine].rotation.set(lean,m*(.214+.208*pull)-w*.104,-w*.114+hit*.226+.056*pull);
       bones[head].rotation.set(-lean+.203+.042*Math.sin(t*2.77),-.312*(r.px-r.x)-.14*m,.114*w);
       for(let i=0;i<2;i++){
         let side=i?1:-1,[thigh,shin,shoe]=legs[i],[arm,elbow]=arms[i];
         let stepUp=step*Math.max(0,w*side)*.11;
         let h=height-.096-stepUp,j=side*.179-z,lim=Math.max(.31,Math.hypot(j,h));
         let A=.429,B=.395,angle=-acos((lim*lim-A*A-B*B)/(2*A*B))-.4*air;
         let front=Math.atan2(-j,h)+acos((A*A+lim*lim-B*B)/(2*A*lim))+(i?.793:-.245)*air;
         bones[thigh].rotation.set(front,-.13*side,side*(.167+c*.234)+w*.143);
         bones[shin].rotation.set(angle,0,0);
         bones[shoe].rotation.set(-angle-front+.137*air,0,-.165*side);
         let shoulder,elbowA,tilt;
         if(a){
            shoulder=1.16+.17*Math.sin(t*4+side);elbowA=1.239;tilt=side*.626
         }else if(m&&i){
            shoulder=1.482+.176*pull-.394*reel+.396*c;
            elbowA=.55+.53*pull+.695*reel;tilt=.11+.123*(r.px-r.x)
         }else if(m){
            shoulder=-.63+.314*air+.742*c+.872*pull;
            elbowA=1.243+.78*pull;tilt=-.95+.67*pull
         }else{
            shoulder=(i?.277:-.375)-.46*hit+.35*c-.39*step;
            elbowA=.746-.342*air+.43*c-.18*hit;tilt=side*(.362+.86*air+.52*step+.38*hit)
         }
         bones[arm].rotation.set(shoulder,-side*.109,tilt);
         bones[elbow].rotation.set(elbowA,side*(m&&!i?.46:0),0)
       }
       wind(t,.69+.26*r.force,-.05)
    };
    root.userData.cycle=(s,t)=>{
       gloves.grasp();
       const {sin,cos,hypot,atan2}=Math;
       const push=s.press,turn=s.fork,slack=s.bell>.19?sin(Math.PI*(.48-s.bell)/.29):0;
       const y=1.021+.055*push-.042*s.squash+.009*sin(s.crank*2)*s.motion;
       let z=.254-.044*push,back=-.442-.195*push+.031*cos(4*t)-.079*s.squash;
       shade.visible=!s.air;
       mesh.rotation.set(0,0,0);mesh.position.set(0,0,0);
       bones[hip].position.set(0,y,z);bones[hip].rotation.set(0,0,0);
       bones[spine].rotation.set(back,0,0);
       bones[head].rotation.set(-back-.085+.034*cos(t*3),-.48*turn-.2*s.stunt+(s.gaze||0),-s.bank*.48);
       for(let i=0;i<2;i++){
          const side=i?1:-1,[a,b,c]=legs[i],[d,e]=arms[i],r=side*.161;
          const lift=.325+r*cos(s.crank)+.110,reach=.094-r*sin(s.crank)+.076;
          const A=.429,B=.395,h=y-lift,dz=reach-z,l=hypot(h,dz);
          const knee=-acos((l*l-A*A-B*B)/(2*A*B)),hipA=atan2(-dz,h)+acos((A*A+l*l-B*B)/(2*A*l));
          bones[a].rotation.set(hipA,0,.063*side);
          bones[b].rotation.set(knee,0,0);
          bones[c].rotation.set(-hipA-knee+side*.136*sin(s.crank),0,-.063*side);
          const x=.3*side*cos(turn)-.185*sin(turn),grip=-.425+.3*side*sin(turn)+.185*cos(turn);
          const hy=y+.057+.415*cos(back),hz=z+.415*sin(back);
          let U=.299,V=.329,F=hy-1.13,D=grip-hz,G=hypot(F,D);
          const elbow=acos((G*G-U*U-V*V)/(2*U*V));
          let shoulder=atan2(-D,F)-acos((U*U+G*G-V*V)/(2*U*G));
          bones[d].rotation.set(shoulder-back+(i?.11*slack:0),0,(x-.256*side)*2.49+side*.032);
          bones[e].rotation.set(elbow+(i?.13*slack:0),.03*side,0);
       }
       wind(t,.27+.66*s.motion,s.air?.32:0)
    };
    const hinge=new T.Quaternion(),hingeAxis=new T.Vector3(1,0,0);
    root.userData.airPose=(p,glide,t)=>{
       gear.tuck(glide>.12);
       if(p.air||p.wallRun||p.fork||p.aim)gloves.flight(p,t,glide);
       shade.visible=!p.air;
       let roll=0,pitch=0,turn=0,b=p.bank||0,skill=p.trick;
       if(p.wallGrip){
          // Diagonal pairs reach and plant together. The leg chain solves
          // for a boot on the facade, then draws it back on the next step.
          const r=p.wallGrip,phase=r.stride*2*Math.PI;
          const breathe=.011*Math.sin(t*2.86),pace=Math.min(1,r.move/3.9);
          const across=T.MathUtils.clamp((r.du||0)/4.83,-1,1);
          const over=r.over,fold=Math.sin(Math.PI*over);
          bones[hip].position.set(.027*across,.83+breathe+.123*fold,.02);
          bones[hip].rotation.set(0,.052*Math.sin(phase)*pace,0);
          bones[spine].rotation.set(-.239-.37*fold+breathe,.08*across,-.114*across);
          bones[head].rotation.set(.449+.102*Math.sin(t*1.8),-.31*across,.05*across);
          for(let i=0;i<2;i++){
             const side=i?1:-1,k=side*Math.sin(phase+.48),lift=pace*Math.max(0,side*Math.cos(phase));
             const [a,b,c]=legs[i],[arm,elbow]=arms[i];
             const h=.365+.144*k-.091*lift-.122*fold;
             const reach=.573-.127*lift-.27*fold;
             const A=.429,B=.395,len=Math.hypot(h,reach);
             const knee=-acos((len*len-A*A-B*B)/(2*A*B));
             const thigh=Math.atan2(reach,h)+acos((A*A+len*len-B*B)/(2*A*len));
             bones[a].rotation.set(thigh,-.29*side,.34*side+.103*across);
             bones[b].rotation.set(knee,0,0);
             bones[c].rotation.set(1.38-thigh-knee-.72*fold,0,-.13*side);
             bones[arm].rotation.set(1.495+.39*k-.76*fold,-.09*side,.347*side+.15*across);
             bones[elbow].rotation.set(.942-.29*k+.27*lift,-.13*side,0)
          }
       }else if(p.wallRun){
          // Rotate the running plane around the line of travel. The sole
          // sweeps back only while planted. Outside the bend the legs tuck
          // and the inside hand skims the corner, then the feet take over.
          const r=p.wallRun,side=r.dir,h=r.beat,f=Math.min(1,r.age*8.71);
          const a=r.stride*2*Math.PI,reach=Math.sin(a);
          roll=-side*(.974+.164*f-.467*h);
          pitch=Math.atan2(p.vy||0,Math.max(9,p.speed))*.624-.066;
          bones[hip].position.set(0,.878-.036*Math.cos(2*a)-.062*h,0);
          bones[hip].rotation.set(.032*h,.044*reach,0);
          bones[spine].rotation.set(-.263-.096*h,.176*Math.cos(a),side*(.356+.063*h));
          bones[head].rotation.set(.16,-side*.157,side*.258);
          for(let i=0;i<2;i++){
             const leg=i?1:-1,sign=leg*side,phase=(r.stride+i*.5)%1;
             const step=phase>.172?Math.min(1,(phase-.172)/.828):0;
             const raised=Math.sin(Math.PI*step),z=(step?Math.cos(Math.PI*step):phase/.086-1)*.442;
             let high=.703-.38*raised-.154*h-.029*sign;
             const A=.429,B=.395,d=Math.hypot(high,z);
             const knee=-acos((d*d-A*A-B*B)/(2*A*B));
             const thigh=Math.atan2(-z,high)+acos((A*A+d*d-B*B)/(2*A*d));
             const [u,k,shoe]=legs[i],[arm,elbow]=arms[i];
             bones[u].rotation.set(thigh,.049*leg,.067*leg+.132*side);
             bones[k].rotation.set(knee,0,0);
             bones[shoe].rotation.set(-thigh-knee-.58*raised,0,-.376*side);
             let armSwing=leg*Math.cos(a-.204);
             bones[arm].rotation.set(-.394+.672*armSwing+.088*h,-.171*side,leg*(.336+(sign<0?.188:.694)*h));
             bones[elbow].rotation.set(1.187+.22*armSwing-.792*h,0,0);
             if(p.hooked&&i){bones[arm].rotation.set(2.48,.09*side,.332*side);bones[elbow].rotation.set(.143,0,0)}
          }
       }else if(p.fork){
          const f=p.fork.power;
          bones[hip].position.set(0,p.air?.91:.94-.255*f,.088*f);
          bones[hip].rotation.set(0,0,0);
          bones[spine].rotation.set(.138+.15*f,-.233*f,0);
          bones[head].rotation.set(-.14+p.fork.pitch*.54,.17*f,0);
          for(let i=0;i<2;i++){
             let [a,b,foot]=legs[i];
             bones[a].rotation.set(i?.22+.234*f:.265+.951*f,0,(i?1:-1)*.314);
             bones[b].rotation.set(i?-1.124*f-.13:-1.288*f-.1,0,0);
             bones[foot].rotation.set(i?.77*f-.04:.128,0,0)
          }
          if(p.air)pitch=.124+.125*f;
       }else if(glide>.008){
          roll=-b*.74;pitch=-(.92+.053*Math.sin(t*3.31))*glide;
          bones[spine].rotation.set(-.26,0,0);
          bones[head].rotation.set(.68,.21*b,.026);
          for(let i=0;i<2;i++){
             let s=i?1:-1,[a,knee,foot]=legs[i],[arm,elbow]=arms[i];
             bones[arm].rotation.set(.32+.21*s*b,.087,1.32*s);
             bones[elbow].rotation.x=.37;
             bones[a].rotation.set(-.22+.09*Math.sin(4*t+.81*i),0,.19*s);
             bones[knee].rotation.x=-.26-.04*Math.cos(t*4);
             bones[foot].rotation.set(-.32,0,0)
          }
       }else if(p.air){
          roll=-b*.39;
          if(p.dive){pitch=-.83+.055*Math.sin(t*12);roll*=.41}
          if(p.zip)pitch=-.47;
          if(skill){
             let f=Math.min(1,skill.t/skill.duration),u=f*f*(3-2*f);
             let theta=u*Math.PI*2*skill.dir;
             let tuck=Math.sin(Math.PI*f);
             if(skill.axis===0)pitch+=theta;
             if(skill.axis===1)roll+=theta;
             if(skill.axis===2){turn+=theta;pitch-=.57*tuck}
             for(let i=0;i<2;i++){
                let [arm,elbow]=arms[i],[upper,knee]=legs[i];
                bones[arm].rotation.z=(i?1:-1)*(skill.axis===2?1.46:.48);
                bones[elbow].rotation.x=.87*tuck+.27;
                bones[upper].rotation.x+=tuck*(i?.94:.49);
                bones[knee].rotation.x-=.88*tuck
             }
          }
          if(p.shot>0&&!skill&&!p.climbing&&!p.hooked&&!p.dive){
             let glide=Math.min(1,p.shot*2.11);
             pitch=(-1.026+Math.atan2(p.vy,p.speed)*.72)*glide;
             roll-=.266*glide;turn=.055;
             bones[head].rotation.x=.803*glide;
             for(let i=0;i<2;i++){
               let [a,b,foot]=legs[i],[arm,elbow]=arms[i],s=i?1:-1;
               bones[a].rotation.set((i?-.32:-.17)*glide,0,s*.122);
               bones[b].rotation.x=-(i?.03:.29);
               bones[foot].rotation.x=-.23;
               bones[arm].rotation.set(i?-.54:2.77,0,s*(i?.646:.163));
               bones[elbow].rotation.x=.312
             }
          }
          const cable=p.handTarget;
          if(cable?.side&&!p.swivel&&!p.fork&&!skill&&!p.climbing){
             const s=cable.side,rush=Math.min(1,Math.abs(p.speed)/32),f=cable.force??.52;
             const dx=cable.x-p.x,dz=cable.z-p.z;
             const lead=dx*Math.sin(p.a)-dz*Math.cos(p.a),across=dx*Math.cos(p.a)+dz*Math.sin(p.a);
             const ramp=Math.min(1,Math.max(0,(cable.duration||0)*5.24));
             const pull=Math.atan2(lead,Math.max(3,cable.y-p.y-1.186));
             const out=Math.max(-1,Math.min(1,(p.vy||0)/22));
             const height=Math.max(.11,Math.hypot(dx,dz,cable.y-p.y-1.2));
             const sweep=cable.long?Math.min(1,Math.max(0,((p.vx||0)*Math.sin(p.a)-(p.vz||0)*Math.cos(p.a))/28+.4)):1;
             const extension=Math.min(1,.043+f*.731+.5*rush),w=.056*Math.sin(t*5.1);
             const z=cable.zip;
             const rise=out*sweep,dip=Math.max(0,-out);
             const flip=cable.kick>0?Math.sin(Math.PI*cable.kick/.48):0;
             const dock=cable.target?.drive?Math.sin(Math.PI*Math.min(1,cable.duration/cable.span)):0;
             pitch=z?-.526-.226*rush:ramp*(-pull*(.174+.103*f)+.415*rise-.155*dip-.123+.245*flip);
             roll=-ramp*(across/height*(.33+.32*f)+.11*s+b*.412);
             turn=s*ramp*(.157+.13*rise-.174*dip);
             if(dock>0){
                pitch+=dock*(lead<0?1.175:.482);
                turn+=s*.41*dock;
                roll+=s*.227*dock
             }
             bones[hip].position.y=.934-.05*flip-.039*rise-.184*dock;
             bones[spine].rotation.set(-.118-.14*rush+.084*rise,.19*s,-.071*s);
             bones[head].rotation.set(.212-.455*pitch+.047*Math.sin(4*t),-.232*s,.086*s-.268*roll);
             for(let i=0;i<2;i++){
                 let [a,b,c]=legs[i],[arm,elbow]=arms[i],side=i?1:-1;
                 let free=side!==s,extend=extension+(free?-.22:.12);
                 let tuck=free?.921+.186*rush+.277*rise-w:.194-.471*extend+.331*rise+.14*dip+w;
                 if(z)tuck=(free?.425:-.489)+dock*(free?.681:1.093);
                 if(flip)tuck+=.6*flip;
                 bones[a].rotation.set(tuck,.054*side,side*(free?.272+.163*flip:.137+.041*rise));
                 bones[b].rotation.set(free?-(z?.978:1.23)+.193*rise+w-.538*dock:-.298-.28*dip-.28*flip-w-.723*dock,0,0);
                 bones[c].rotation.set(-.116+(free?.23*rise:-.197*extend),0,side*.047);
                 if(free){
                    bones[arm].rotation.set((z?-.77:-.746+.151*f-.447*rise+.511*dip)+w,.011*side,
                       side*(z?.623:.78+.525*dip+.22*(1-sweep)-.14*rise));
                    bones[elbow].rotation.set(.299+.26*rise+.361*flip-w,0,0)
                 }
             }
          }else if(p.swingExit>0&&!skill&&!p.dive&&!p.climbing&&!cable&&!p.gliding){
             // Follow through at the wrist; unfold the other arm on the way up.
             const u=p.swingExit/.776,lean=p.castSide||1;
             let q=Math.sin((1-u)*Math.PI),rush=Math.min(1,p.speed/32);
             pitch=(-.571-.21*rush)*q+.27*u;
             roll=-lean*(.258*q+.121*u)-b*.344;turn=lean*(-.162*q+.326*u);
             bones[spine].rotation.set(-.328+.101*u,.075*lean,-.124*lean);
             bones[head].rotation.set(.371+.37*q,.06*lean,.12*lean);
             for(let i=0;i<2;i++){
                const [a,b,c]=legs[i],[arm,elbow]=arms[i],side=i?1:-1;
                const lead=side===lean;
                bones[arm].rotation.set(lead?2.21*u-.867*q:-.446-.168*q,0,side*(lead?.4+q*.872:1.179+.407*q));
                bones[elbow].rotation.set(.274+.244*u,0,0);
                bones[a].rotation.set(lead?-.313+.211*u:.184+.921*u,.11*side,.176*side);
                bones[b].rotation.set(lead?-.291-.15*u:-.69-.61*u,0,0);
                bones[c].rotation.set(-.214,0,0)
             }
          }
          if(p.swivel){
            const r=p.swivel,d=r.dir,f=r.force,w=.055*Math.sin(t*6.4);
            roll=-d*(.665+.366*f+w)-r.bank*.127;pitch=-.128-w;turn=-d*.117;
            bones[hip].position.y=.955; bones[spine].rotation.set(-.107,d*.193,d*.074);
            bones[head].rotation.set(.136,-d*.221,d*.146);
            for(let i=0;i<2;i++){
               let [a,b,c]=legs[i],[arm,elbow]=arms[i],side=i?1:-1,tuck=side===d;
               bones[a].rotation.set(tuck?.927+w:-.226-w,.08*side,side*(tuck?.28:.201));
               bones[b].rotation.set(tuck?-1.307+w:-.47-w,0,0);
               bones[c].rotation.set(tuck?.239:-.154,0,0);
               bones[arm].rotation.set(-.783+f*.164,side*.048,side*(.781+.222*f+w));
               bones[elbow].rotation.set(.298+.122*f,.024*side,0)
            }
          }
          if(p.hurdle>0&&!skill&&!p.hooked&&!p.dive){
            pitch=.183;roll+=.513*Math.sin(p.hurdle*7.9);
            bones[legs[0][0]].rotation.x=1.27;bones[legs[0][1]].rotation.x=-1.41;
            bones[arms[0][0]].rotation.z=-1.08
          }
          if(p.airKick>0&&!skill&&!p.hooked&&!p.dive&&!p.gliding){
             // An asymmetric knee drive can blend into a new cast mid-step.
             const f=1-p.airKick/.44,k=Math.sin(Math.PI*f);
             pitch-=.39*k;roll+=.54*k;turn+=.51*k;
             bones[legs[0][0]].rotation.x+=1.31*k;
             bones[legs[0][1]].rotation.x-=1.06*k;
             bones[legs[1][0]].rotation.x-=.47*k;
             bones[arms[1][0]].rotation.x+=1.61*k;
             bones[arms[0][0]].rotation.z-=.31*k
          }
          if(p.climbing&&!skill){
            pitch=-.18;
            for(let i=0;i<2;i++){
              let [a,b]=legs[i],cycle=t*17+i*Math.PI;
              bones[a].rotation.x=.79+.68*Math.sin(cycle);bones[b].rotation.x=-1.08-.46*Math.cos(cycle)
            }
          }
       }else if(p.landing>0){
          let c=Math.sin(Math.PI*p.landing/.31);
          pitch=-.27*c;bones[hip].position.y-=.083*c;
          for(let [a,b] of legs){bones[a].rotation.x+=.421*c;bones[b].rotation.x-=.718*c}
       }
       if(p.surf)({pitch,turn,roll}=wakePose(p.surf,root.userData.joints,t));
       if(p.pounce&&!skill&&!p.wallRun&&!p.fork&&!p.dive&&!p.gliding){
          ({pitch,turn,roll}=launchPose(p.pounce,root.userData.joints,{pitch,turn,roll}))
       }
       if(p.pounce||p.air||p.wallRun||p.landing>0)mantle(t,Math.min(1,.139+Math.abs(p.speed||0)/19),T.MathUtils.clamp(-(p.vy||0)/18,-1,1));
       mesh.rotation.set(pitch,turn,roll,'YXZ');
       mesh.position.copy(pivot).sub(pt.copy(pivot).applyQuaternion(mesh.quaternion));
       const left=p.swivel?.dir<0||p.handTarget?.side<0;
       if((p.handTarget||p.fork)&&!skill)for(let i=p.fork||left?0:1;i<(!p.fork&&left?1:2);i++){
          let shoulder=bones[arms[i][0]],elbow=bones[arms[i][1]];
          let h=p.fork?p.fork.anchors[i]:p.handTarget;
          shoulder.getWorldPosition(pt);dir.set(h.x,h.y,h.z).sub(pt).normalize();
          shoulder.parent.getWorldQuaternion(q);dir.applyQuaternion(q.invert());
          shoulder.quaternion.setFromUnitVectors(rest,dir);
          const bend=h.long?.091+.317*(1-(h.force||0))+.357*Math.max(0,-h.reel/22||0):.108+.081*Math.cos(t*12);
          shoulder.quaternion.multiply(hinge.setFromAxisAngle(hingeAxis,-bend*.511));
          elbow.rotation.set(bend,0,0)
       }
    }
  }
  root.userData.walk(0,0,0);
  return root;
}
