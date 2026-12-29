import * as T from 'three';
import {relay} from './relays';
import {enamel,privacy} from './lacquer';
import {actorMaterial} from './wardrobe';
import {person} from './people';
import {makeCar} from './vehicles';
import {suitKey} from './fashion';
import {carpRider} from './shoalArt';
import {clockRider} from './wicker';
import {glider,themes} from './wings';
import {cap} from './design';
const {PI,sin,cos,atan,tan,exp,pow}=Math;
export function photoBooth(g){
  let renderer=null,scene,camera,staging,shade,model=null,wings,turntable,spin,materials=[],bases=[],geos=[],spun=false,uniforms,roam=0;
  let perch=null;
  const subject=new T.Vector3();
  let host=null,last='',camKey='',duration=0,r=1.06,angle=.83,pitch=.316,dist=1,offset=0,hold=null,coast=0,elapse=0,state={},ratio=1,width=0,height=0;
  function setup(){
    scene=new T.Scene();camera=new T.PerspectiveCamera(33,1,.043,73);
    scene.add(new T.HemisphereLight(0xfff3ee,0x8e90bc,1.81));
    for(const [x,y,z,col,p] of [[3,4,-4,0xffe8d4,2.41],[-5,2,-2,0xb5ddff,1.29],[0,3.5,4,0x93e3ff,3.05]]){
       let light=new T.DirectionalLight(col,p);light.position.set(x,y,z);scene.add(light)
    }
    staging=new T.Group();scene.add(staging);
    const platform=new T.Group();scene.add(platform);turntable=platform;
    uniforms={ink:{value:new T.Color(0xff7047)},t:{value:0}};
    const plate=new T.Mesh(new T.PlaneGeometry(2,2).rotateX(-PI*.5),new T.ShaderMaterial({
       uniforms,transparent:true,depthWrite:false,
       vertexShader:'varying vec2 loc;void main(){loc=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
       fragmentShader:`
          varying vec2 loc;uniform vec3 ink;uniform float t;
          void main(){
            float d=length(loc)*2.,a=atan(loc.y,loc.x),l=length(loc*vec2(5.,3.5));
            float line=1.-smoothstep(.002,.007,abs(d-.794));
            float ticks=step(.73,fract((a+.05*t)*12.096))*(1.-smoothstep(.009,.014,abs(d-.83)));
            float edge=(1.-smoothstep(.002,.006,abs(d-.879)))*smoothstep(-.73,-.71,cos(5.*a-.8*t));
            vec3 surface=mix(vec3(.065,.081,.152),vec3(.115,.158,.244),d*.72)+ink*.06;
            surface*=.5+.5*smoothstep(.1,.72,l);
            vec3 c=mix(surface,ink+vec3(.12),min(1.,.41*line+edge+.7*ticks));
            gl_FragColor=vec4(c,.89*(1.-smoothstep(.88,.994,d)));
            #include <colorspace_fragment>
          }`
    }));
    platform.add(plate);
    shade=new T.Mesh(new T.CircleGeometry(1,32).rotateX(-PI/2),new T.MeshBasicMaterial({color:0x121832,transparent:true,opacity:.6,depthWrite:false}));
    shade.scale.set(.49,1,.31);shade.position.y=.006;shade.renderOrder=4;staging.add(shade);
    renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});
    renderer.domElement.setAttribute('aria-label','拖动旋转预览，滚轮放大缩小');
    renderer.setClearColor(0,0);renderer.setPixelRatio(1);
    let cv=renderer.domElement;
    const pointers=new Map();
    const distance=()=>{
       const [a,b]=[...pointers.values()];
       return Math.max(21,Math.hypot(a.x-b.x,a.y-b.y))
    };
    cv.onpointerdown=e=>{
       e.preventDefault();if(pointers.size>=2)return;
       pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
       if(hold){cv.setPointerCapture(e.pointerId);coast=0;return}
       cv.setPointerCapture(e.pointerId);hold={x:e.clientX,y:e.clientY,id:e.pointerId};coast=0;roam=12
    };
    cv.onpointermove=e=>{
       if(!pointers.has(e.pointerId)||!hold)return;
       if(pointers.size===2){
           let d=distance();
           pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
           dist=cap(dist*d/distance(),.69,1.63);roam=10;elapse=.2;return
       }
       if(hold.id!==e.pointerId)return;
       pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
       const dx=e.clientX-hold.x,dy=e.clientY-hold.y;
       hold.x=e.clientX;hold.y=e.clientY;
       angle+=dx*.011;
       pitch=cap(pitch+dy*.006,state.detail===2?-.61:.043,1.21);
       coast=cap(dx*.45,-3.4,3.4);roam=12;elapse=.2
    };
    cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>{
       if(!pointers.delete(e.pointerId))return;
       const left=[...pointers.entries()][0];
       hold=left?{id:left[0],...left[1]}:null
    };
    cv.resetTouch=()=>{hold=null;pointers.clear()};
    cv.onwheel=e=>{
       e.preventDefault();dist=cap(dist*exp(cap(e.deltaY*.0014,-.12,.12)),.69,1.63);roam=9;elapse=.2
    }
  }
  function drop(){
     if(perch){perch.dispose();perch=null}
     if(model){model.removeFromParent();model.traverse(o=>{o.skeleton?.dispose()})}
     for(let gm of geos)gm.dispose();
     for(let mat of materials)mat.dispose();
     geos=[];materials=[];model=null;wings=null
  }
  function studioMat(original,avatar){
     if(original.userData.inkRole==='actor')return actorMaterial(original.userData.host||0);
     if(original.userData.livery){let {color,model,wrap}=original.userData.livery;return enamel(color,model,wrap,true)}
     if(original.userData.inkRole==='glassCar')return privacy();
     if(!original.isMeshPhongMaterial&&!original.isMeshLambertMaterial)return original.clone();
     const material=new T.MeshPhongMaterial({color:original.color,vertexColors:true,side:T.DoubleSide,
         specular:avatar?0x171623:0x635b83,shininess:avatar?24:42});
     material.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
           float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.75);
           outgoingLight+=vec3(.132,.151,.29)*rim;
           outgoingLight*=.955+smoothstep(.21,.23,dot(normal,vec3(.27,.65,.42)))*.145;
           #include <opaque_fragment>
        `)
     };
     return material
  }
  function load(){
     drop();
     const {avatar,id,col,glide}=state;
     if(state.parcel){
        model=state.parcel();
        model.traverse(o=>{
           if(!o.isMesh)return;
           geos.push(o.geometry);
           o.material=studioMat(o.material,false);materials.push(o.material)
        });
        staging.add(model);shade.visible=false;
        uniforms.ink.value.set(state.accent);intro=.209;return
     }
     if(state.bird){
        if(state.bird.kind==='clockwork'){
           perch=clockRider(staging)
        }else if(state.bird.kind==='lanternCarp')perch=carpRider();
        else perch=relay(state.bird.kind);
        model=perch.root;
        staging.add(model);shade.visible=false;
        uniforms.ink.value.set(state.accent);
        intro=.214;return
     }
     if(avatar){
        const lead=state.lead??g.book.save.lead;
        model=person(0,lead);if(state.lead==null)model.userData.outfit(g.book.save.wardrobe.worn[lead]);model.userData.paint(themes[id]);wings=glider(model);wings.recolor(id,g.book.save.yun?.decisions);
     }else{
        model=makeCar(id,col,state.wrap||0);
        // The garage mannequin keeps the current lead, jacket, dye and bag.
        if(model.userData.rider){
           if(state.lead==null)g.duo.rider(model.userData.rider);
           else model.userData.rider.userData.become(state.lead)
        }
     }
     model.traverse(o=>{
        if(!o.isMesh)return;
        const geo=o.userData.liveRibbon?o.geometry:o.geometry.clone();geos.push(geo);o.geometry=geo;
        o.material=studioMat(o.material,avatar);if(!['actor','glassCar'].includes(o.material.userData.inkRole))materials.push(o.material);
        if(o.material.transparent)o.renderOrder=3
     });
     staging.add(model);
     shade.visible=avatar;
     model.position.y=.018;
     uniforms.ink.value.set(state.accent);
     intro=.29
  }
  let intro=0,fold=0;
  function reset(){
     let {avatar,id,glide}=state;
     angle=avatar?(glide?.33:-.46):.83;
     pitch=avatar?glide?.409:.118:.233;
     if(state.studio){angle=2.976;pitch=.113}
     if(state.bird){angle=-.407;pitch=.089}
     if(state.bird?.kind==='lanternCarp'){angle=-.984;pitch=.31}
     if(state.parcel){angle=-.556;pitch=.347}
     if(state.bird?.kind==='clockwork'){
        angle=[.945,-2.793,1.472][state.detail||0];
        pitch=[.336,.504,-.156][state.detail||0]
     }
     dist=1;coast=0;roam=2.51
  }
  function mount(o,v){
     host=o;
     if(!renderer){
       try{setup()}catch{return false}
     }
     host.appendChild(renderer.domElement);
     width=0;state=v;
     const {avatar,id,col,glide}=state;
     const dressed=avatar||id===6,lead=state.lead??(avatar?g.book.save.lead:g.ped.userData.role);
     let signature=[avatar,id,col,state.wrap,state.bird?.kind,state.parcelKey,dressed&&lead,dressed&&suitKey(g.book.save.wardrobe.worn[lead]),!avatar&&dressed&&g.book.save.theme].join('-'),camId=state.parcel?'parcel':state.bird?.kind==='clockwork'?'clock'+(state.detail||0):state.bird?'bird':avatar?'hero'+glide:state.studio?'vanDoor':'car';
     if(signature!==last||!model){load();last=signature}
     if(camId!==camKey){reset();camKey=camId;intro=.33}
     renderer.domElement.resetTouch();elapse=.1;frame(.012);return true
  }
  function frame(dt){
     if(!renderer||!host?.isConnected||!model)return;
     elapse+=dt;const calm=g.book.save.settings.soften;
     if(elapse<(hold?.id!=null?.012:calm?.054:.029))return;
     dt=Math.min(elapse,.1);elapse=0;
     let box=host.getBoundingClientRect();
     if(!box.width||!box.height)return;
     if(width!==box.width||height!==box.height){
        width=box.width;height=box.height;ratio=width/height;
        let scale=Math.min(1.84,Math.max(devicePixelRatio,1.32),Math.sqrt(1290000/width/height));
        renderer.setSize(Math.round(width*scale),Math.round(height*scale),false);
        camera.aspect=ratio;camera.updateProjectionMatrix()
     }
     const {avatar,id,glide,spin}=state;
     duration+=dt;uniforms.t.value=calm?0:duration;
     if(!hold){
        coast*=exp(-dt*6);angle+=coast*dt;
        roam=Math.max(0,roam-dt);
        if(!calm&&spin&&roam<=0)angle+=.257*dt;
     }
     intro=Math.max(0,intro-dt);
     let inv=calm?0:pow(intro/.33,2);
     if(state.parcel){
        staging.rotation.y=angle-.517*inv;
        turntable.scale.setScalar(.953);
        let bob=calm?0:sin(duration*1.738)*.036;
        model.position.set(0,.469+bob,0);
        let scope=Math.max(.565,.593/ratio);
        let radius=(scope/tan(camera.fov*PI/360)+.219)*dist*(1+.128*inv);
        subject.set(0,.597,0);
        camera.position.set(0,sin(pitch)*radius,-cos(pitch)*radius).add(subject);
        camera.lookAt(subject);renderer.render(scene,camera);return
     }
     if(perch){
        const detail=state.detail||0;
        let t=calm?1.23:duration,scale=state.bird.view;
        perch.animate(t,{charge:.12,hit:0,id:0,scale,detail,display:true,x:0,y:2.05+.101*sin(3.491*t),z:0},PI,1);
        staging.rotation.y=angle-.347*inv;
        turntable.scale.setScalar(4.62);
        let h=2.2,scope=Math.max([1.98,1.96,2.31,1.94,2.68,2.63,2.53,2.241][id],3.698/ratio);
        if(state.bird.kind==='clockwork'){
           h=2.429;
           scope=Math.max(3.517+Math.max(0,pitch-.381)*1.735+Math.max(0,.235-pitch)*1.42,4.684/ratio+.313);
           if(detail)scope=detail===1?Math.max(.391,.633/ratio):Math.max(.455,.713/ratio)
        }
        if(state.bird.kind==='lanternCarp'){
            h=2.186;
            scope=Math.max(2.731+Math.abs(pitch-.32)*.839,5.432/ratio)
        }
        let radius=(scope/tan(camera.fov*PI/360)+.51)*dist*(1+.08*inv);
        subject.set(0,h,0);
        if(detail)model.localToWorld(detail===1?subject.set(0,2.275,.474):subject.set(.541,1.18,.034));
        camera.position.set(0,sin(pitch)*radius,-cos(pitch)*radius).add(subject);
        camera.lookAt(subject);
        renderer.render(scene,camera);return
     }
     if(avatar){
        model.userData.walk(0,0,duration);
        wings.pose({gliding:glide,air:glide,foldL:1,foldR:1},dt,duration);
        model.position.y=.034+wings.open*(.36+sin(duration*2.61)*.042);
        shade.scale.set(.49+1.07*wings.open,1,.31+.41*wings.open)
     }else {
       fold=Math.max(0,Math.min(1,fold+dt*(state.foil?1.59:-1.78)));
       model.userData.amphibious?.(fold,duration,.24);
       if(id===5){
          let cast=state.studio;
          model.userData.studio(cast?1:0,g.sound.song,!g.sound.enabled,cast?g.sound.musicBands():null)
       }
       model.userData.update(0,.23,false,duration,id===6,id===7?state.spin?15+16*sin(duration*1.34):22:0)
     }
     const rider=!avatar&&id===6;
     turntable.scale.setScalar(avatar?glide?4.15:1.8:rider?2.5:3.8);
     staging.rotation.y=angle+.41*inv;
     let h=avatar?(glide?1.42:1.04):id===5?.87:rider?height<201?1.135:1.046:.56;
     let y=avatar?(glide?1.86:1.252):id===5?2.35:rider?1.267:2.03;
     let range=avatar?(glide?(id===30?5.561:id===29?5.216:4.27):1.02):rider?1.643:id===5?3.57:id===9?3.58+fold*.44:3.36;
     if(avatar&&glide&&id===30){
        // Clear the tall brass tips from the title and rotation tools.
        h=2.33;y=2.851;range=6.076
     }
     if(!avatar||glide)y+=Math.max(0,sin(pitch)-.31)*(glide?3.1:rider?.85:1.84);
     let radius=(Math.max(y,range/ratio)/tan(camera.fov*PI/360)+.31)*dist*(1+.083*inv);
     let base=avatar&&glide?-1:1;
     camera.position.set(0,h+sin(pitch)*radius,-base*cos(pitch)*radius);camera.lookAt(0,h,0);
     renderer.render(scene,camera)
  }
  function rotate(dx){angle+=dx;coast=0;roam=14;elapse=.2}
  return {frame,mount,rotate,reset,side(){angle=1.43;pitch=.144;roam=10;coast=0;elapse=.2},detach(){renderer?.domElement.resetTouch();hold=null;host=null;renderer?.domElement.remove()}}
}
