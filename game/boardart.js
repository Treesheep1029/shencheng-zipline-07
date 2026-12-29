import * as T from 'three';
import {laneWidth,markers} from './skylines';
const {PI,sin,cos,max,min,abs,atan2}=Math;
const {clamp,smoothstep}=T.MathUtils;
const vec=(x,y,z)=>new T.Vector3(x,y,z);

function install(parent,geometry,material){
 const m=new T.Mesh(geometry,material);parent.add(m);return m
}
import {kit} from './rigid';
function body(){
 const {solid,box,bake}=kit(),hull=0x1d1b37,edge=0x312c50,lit=0x7afffa,fire=0xff5830,white=0xffe9bd;
 box(hull,0,-.092,0,.464,.157,1.378);
 box(white,0,-.017,0,.44,.048,1.412);
 for(let s of [-1,1]){
   box(edge,0,-.055,s*.766,.42,.134,.245,-s*.18);
   box(fire,0,-.036,s*.855,.32,.138,.185,-s*.326);
   box(hull,0,.008,s*.265,.39,.024,.359,0,-.41);
   for(let j of [-1,1]){
     box(fire,s*.218,-.074,j*.399,.078,.119,.51,-j*.063,-s*j*.061);
     box(0xffbd47,s*.256,-.052,j*.396,.018,.034,.46,0,-s*j*.061,0,1.28)
   }
   box(hull,s*.27,-.135,.34,.102,.113,.825,-.04,s*.12);
   box(white,s*.282,-.083,.433,.112,.048,.399,.04,s*.12);
   box(fire,s*.289,-.122,.659,.114,.107,.185,.04,s*.12);
   box(lit,s*.247,-.101,.02,.029,.035,.766,0,0,0,2.55);
   box(edge,s*.258,-.064,.648,.047,.254,.22,.64,.16*s,-.42*s);
   box(fire,s*.287,.035,.711,.044,.069,.212,.64,.16*s,-.42*s);
   solid(new T.CylinderGeometry(.086,.074,.178,10),hull,s*.221,-.115,.781,PI/2);
   solid(new T.CylinderGeometry(.059,.065,.03,10),lit,s*.221,-.115,.869,PI/2,0,0,3.67);
   for(let j=0;j<3;j++)box(hull,s*.117,.048,.681+j*.047,.108,.012,.017,-.22,0,0,1);
 }
 return bake()
}
function passGate(type,lane,finish=false){
 let {solid,box,beam,ring,bake}=kit(),col=markers[type],ink=0x221c43,ivory=0xfffbda,p=lane*laneWidth;
 let y=type===2||type===6?3.71:type===3?1.15:1.67;
 function arrow(x,y,z,up,col,size){
   for(let s of [-1,1])beam(col,[x+s*size,y-up*size*.31,z],[x-s*.021,y+up*size*.38,z],size*.246,.061,1.77)
 }
 function barrier(x,y,w,h,c,id=0){
   box(ink,x,y,0,w,h,.183);
   for(let j of [-1,1]){
      box(c,x,y+j*(h/2-.004),0,w+.045,.086,.222,0,0,0,1.81);
      box(c,x+j*(w/2-.12),y,0,.2,h,.265,0,0,0,1.09)
   }
   for(let j=0;j<Math.floor(w/.61)-1;j++){
     let offset=(j-(Math.floor(w/.61)-2)*.5)*.588;
     box(c,x+offset,y,.105,.29,h*.73,.032,0,0,-.364,1.24)
   }
 }
 if(finish){
    for(let s of [-1,1]){
      box(ink,s*5.14,3.23,0,.27,7,.46);
      box(ivory,s*5.16,3.23,.24,.146,7,.055,0,0,0,1.56);
      box(0xff8241,s*5.14,6.4,0,.7,.82,.64)
    }
    for(let j=-9;j<9;j++)for(let k=0;k<2;k++)
      box((j+k)%2?ink:ivory,(j+.5)*.558,5.78+k*.558,0,.558,.558,.26);
    box(0xffbd38,0,5.39,0,10.1,.165,.36,0,0,0,2);
    return bake()
 }
 if(type===2||type===3){
    let high=type===3;
    barrier(0,high?2.35:.56,9.8,high?1.58:1.06,col);
    for(let s of [-1,1]){
       box(col,s*4.89,1.62,0,.123,3.54,.25,0,0,0,1.61);
       box(ink,s*4.886,high?3.51:1.59,0,.999,1.23,.32);
       for(let j=0;j<2;j++)arrow(s*4.886,(high?3.71:1.78)-.41*j,.171,high?-1:1,col,.403)
    }
    for(let s of [-1,0,1]){
       let x=s*laneWidth,r=high?2.364:.608;
       box(ink,x,r,.146,1.14,high?1.36:.87,.139);
       arrow(x,r,.239,high?-1:1,s===lane?0xffffdb:col,.462)
    }
    if(high){
      for(let s of [-1,1])beam(0xffff99,[p+s*1.316,.12,0],[p+s*1.316,1.14,0],.1,.135,1.8);
      return bake()
    }
 }
 if(type===4){
   for(let i of [-1,0,1])if(i!==lane){
      let x=i*laneWidth;
      box(ink,x,1.948,0,2.82,4.03,.198);
      for(let s of [-1,1]){
        box(0xff5a43,x+s*1.369,1.95,.082,.12,4.02,.14,0,0,0,1.38);
        beam(0xff4331,[x-s*.85,1.05,.14],[x+s*.85,2.8,.14],.29,.115,1.5);
        box(0xc63364,x,1.93+s*1.77,.08,2.18,.141,.13,0,0,0,1.22)
      }
   }
 }
 let r=type===2||type===6?1.617:1.455;
 ring(ink,p,y,-.038,r+.071,.166);ring(col,p,y,.004,r,.11,0,2*PI,1.815);
 for(let i=0;i<4;i++){
    let a=i*PI*.5;
    ring(ivory,p,y,.11,r+.093,.054,a+.48,.45,1.83);
    box(col,p+cos(a)*(r+.275),y+sin(a)*(r+.275),0,.42,.222,.196,0,0,a,1.27)
 }
 if(type===5){
    beam(col,[p+.3,y+.72,.05],[p-.26,y+.031,.05],.277,.118,1.9);
    beam(col,[p-.316,y+.031,.05],[p+.33,y+.031,.05],.23,.118,1.83);
    beam(col,[p+.26,y+.031,.05],[p-.224,y-.698,.05],.294,.118,1.89)
 }else if(type===6){
    ring(col,p,y,0,.676,.085,.24,5.26,1.69);
    box(ivory,p+.604,y-.454,0,.293,.387,.21,0,0,.39,1.516)
 }else if(type===2)arrow(p,y,.05,1,ivory,.66);
 return bake()
}
function lightGem(){
 const {ring,solid,bake}=kit();
 ring(0xffb638,0,0,0,.327,.041,0,PI*2,1.722);
 solid(new T.OctahedronGeometry(.22),0xffe675,0,0,0,0,0,0,2.39,.33);
 return bake()
}

function splineSkin(line){
 const p=[],uv=[],idx=[],norm=vec(0,1,0), {n,len,stride,at}=line;
 for(let i=0;i<=n;i++){
   let a=i*stride,k=i*2;
   for(let side of [-1,1]){
      let q=at(a,side*1.634);
      p.push(q.x,q.y,q.z);uv.push(side*1.634,a)
   }
   if(i)idx.push(k-2,k-1,k+1,k-2,k+1,k)
 }
 let g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
 const u={size:{value:len},s:{value:0},clock:{value:0},band:{value:new T.Color(line.data.light)},trail:{value:new T.Color(line.data.second)},lane:{value:0},fade:{value:1},pulse:{value:0}};
 let m=new T.ShaderMaterial({
  side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:u,
  vertexShader:'varying vec2 v; void main(){v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;
  uniform float clock,size,s,lane,fade,pulse;
  uniform vec3 band,trail;
  float ink(float a,float b){return 1.-smoothstep(a*.7,a,b);}
  void main(){
    float along=mod(v.y-s+size*.5,size)-size*.5;
    if(along< -52.||along>364.)discard;
    float x=abs(v.x);
    float a=abs(fract(v.x+.5)-.5);
    float l=floor(v.x+.5);
    float current=1.-smoothstep(.15,.67,abs(l-lane));
    vec3 ne=band*(.87+.1*sin(clock*3.))+pulse*.15;
    vec3 col=vec3(.022,.024,.074)+ne*.057;
    float alpha=.445+.164*current+.052*sin(v.y*1.1);
    float arrow=abs(fract((v.y-3.8*clock+a*2.33)*.111)-.5);
    float beat=ink(.042,arrow)*step(a,.291);
    float move=ink(.062,abs(fract(.114*v.y-.92*clock)-.5));
    float dash=smoothstep(.32,.36,a)*step(a,.41)*move;
    float rail=ink(.038,a),rim=ink(.054,abs(a-.473));
    float shift=1.-smoothstep(.42,1.,abs(x-1.535)*3.);
    float aura=ink(.229,a);
    col+=ne*(.235*aura+.285*rim+.533*dash);
    col+=mix(ne,trail,current)*(.36*beat*(1.+current)+1.75*rail+.252*rim);
    float edge=ink(.093,abs(x-1.538));
    col+=mix(ne,trail,move)*edge*1.29;
    col+=mix(trail,ne,.59)*(.063+current*(.16+.19*pulse))*shift;
    float power=ink(.153,abs(fract((v.y-clock*18.)*.027)-.5));
    col+=ne*power*(.16+rail*.78);
    col+=vec3(.58,.66,.68)*ink(.014,a);
    alpha=min(1.,alpha+.27*beat+rim*.42+rail+dash+edge);
    float cut=(1.-smoothstep(157.,364.,along))*smoothstep(-51.,-23.,along);
    gl_FragColor=vec4(col,alpha*cut*fade);
  }`
 });
 let mesh=new T.Mesh(g,m);mesh.renderOrder=4;mesh.frustumCulled=false;mesh.visible=false;
 return {mesh,u}
}
function trail(parent){
 let p=new Float32Array(2*2*3*32),idx=[],uv=[];
 for(let side=0;side<2;side++){
   for(let i=0;i<32;i++){
      let k=side*64+2*i;uv.push(-1,i/31,1,i/31);
      if(i)idx.push(k-2,k-1,k+1,k-2,k+1,k)
   }
 }
 let geo=new T.BufferGeometry(),arr=new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage);
 geo.setAttribute('position',arr);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);
 const mat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
   vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 v;void main(){float edge=clamp(1.-abs(v.x),0.,1.);float d=clamp(1.-v.y,0.,1.);gl_FragColor=vec4(mix(vec3(1.,.66,.18),vec3(.12,.88,1.),d),edge*edge*d*d*1.55);}'
 });
 let mesh=install(parent,geo,mat);mesh.name='jet';mesh.renderOrder=7;mesh.frustumCulled=false;
 let ends=Array.from({length:32},()=>[vec(),vec()]);
 let v=vec(),w=vec(),t0=0;
 return function(board,t,b,reset){
   let gap=t-t0;
   if(reset||gap<0||gap>.27){
      for(let s=0;s<2;s++){
         v.set((s*2-1)*.221,-.115,.877).applyQuaternion(board.quaternion).add(board.position);
         for(let pt of ends)pt[s].copy(v)
      }
   }
   if(gap>.0001||gap<0||reset){
      let r=ends.pop();ends.unshift(r);
      r.time=t;
      for(let s=0;s<2;s++)r[s].set((s*2-1)*.221,-.115,.877).applyQuaternion(board.quaternion).add(board.position)
   }
   let duration=.152+.067*b;
   for(let s=0;s<2;s++){
     let k=0;
     for(let i=0;i<32;i++){
       let dt=duration*i/31,j=s*64+i*2;
       while(k<30&&ends[k+1].time>t-dt)k++;
       let a=ends[k],c=ends[k+1];
       let f=a.time>c.time?clamp((a.time-t+dt)/(a.time-c.time),0,1):0;
       v.copy(a[s]).lerp(c[s],f);
       let width=(.161+b*.16)*(1-i*.019);
       arr.setXYZ(j,v.x,v.y+width,v.z);arr.setXYZ(j+1,v.x,v.y-width,v.z)
     }
   }
   if(gap>.0001||gap<0||reset)t0=t;arr.needsUpdate=true
 }
}
export function boardArt(g){
 const group=new T.Group();g.scene.add(group);group.visible=false;
 const deck=new T.Group();group.add(deck);
 const bulk=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const board=install(deck,body(),bulk);
 const gates=new Map();
 const slots=Array.from({length:6},()=>{let o=new T.Mesh(new T.BufferGeometry(),bulk);group.add(o);return o});
 const gem=new T.InstancedMesh(lightGem(),bulk,32);
 gem.frustumCulled=false;gem.count=0;group.add(gem);
 const dot=new T.Object3D(),finish=install(group,passGate(0,0,true),bulk);
 const plume=trail(group),point=vec();
 const caches=[];
 let active=null,first=true;
 const tmp={};
 function place(o,v,h=0,lean=true){
    o.position.set(v.x,v.y+h,v.z);
    o.rotation.set(lean?v.slope:0,-v.a,-v.bank,'YXZ')
 }
 function surface(line,s,lane=0,pulse=0,fade=1){
    let m=caches[line.id];
    if(!m){m=caches[line.id]=splineSkin(line);group.add(m.mesh)}
    if(active&&active!==m)active.mesh.visible=false;
    active=m;m.mesh.visible=true;
    let u=m.u;
    u.s.value=s;u.lane.value=lane;u.clock.value=g.time;u.fade.value=fade;u.pulse.value=pulse
 }
 function frame(s){
    if(!s){hide();return}
    const p=g.p,t=g.time,{line,lift}=s;
    group.visible=true;actor(true);
    let phase=s.attach?s.join:1;
    surface(line,s.dist,s.side,s.pulse,.09+.91*phase);
    let i=0,j=0;
    for(let q of s.upcoming){
       if(q.s-s.dist>276||i>=slots.length)break;
       let key=q.type*10+q.lane+1;
       if(!gates.has(key))gates.set(key,passGate(q.type,q.lane));
       let obj=slots[i++];obj.geometry=gates.get(key);obj.visible=true;
       place(obj,line.at(q.s,0,tmp));
       let cr=clamp((q.s-s.dist)/2.12,.38,1)*(1-smoothstep(q.s-s.dist,187,276));
       obj.scale.setScalar(cr);
       for(let h=0;h<3;h++){
         let f=q.s-26+7*h;if(f<s.dist-.67)continue;
         place(dot,line.at(f,q.lane,tmp),.896+.17*sin(t*4+q.id+.6*h)+(q.type===6||q.type===2?h*h*.29:q.type===3?-.18:0));
         dot.rotation.z=t*1.15;
         dot.scale.setScalar(1-smoothstep(f-s.dist,143,252));
         dot.updateMatrix();gem.setMatrixAt(j++,dot.matrix)
       }
    }
    while(i<slots.length)slots[i++].visible=false;
    gem.count=j;gem.instanceMatrix.needsUpdate=true;
    finish.visible=s.race&&line.len-s.dist<294;if(finish.visible)place(finish,line.at(0,0,tmp));
    const root=g.ped;
    let tilt=-s.bank-.16*s.lean+.085*s.pulse*sin(t*7.03);
    let pad=s.jump>0?sin(s.jump*Math.PI):0,acro=s.trick?sin(s.flip*Math.PI):0;
    let yaw=-p.a-.192*s.lean+.173*pad,roll=tilt,angle=s.pitch+.17*pad;
    const spin=s.trick?2*PI*smoothstep(s.flip,0,1):0;
    if(s.style===0)yaw+=spin;
    else if(s.style===1)roll-=spin;
    else angle-=spin;
    deck.rotation.set(angle,yaw,roll,'YXZ');
    point.set(0,.712,0).applyQuaternion(deck.quaternion);
    deck.position.set(p.x-point.x,p.y+.712-point.y,p.z-point.z);
    root.rotation.copy(deck.rotation);root.position.copy(deck.position);
    root.userData.pose('rail',t,{crouch:s.duck,jump:pad,spin:acro,boost:s.pulse,lean:s.lean+s.bank,land:s.land});
    root.children[1].visible=false;
    deck.scale.setScalar(.24+.76*smoothstep(phase,0,.51));
    plume(deck,t,s.pulse,first);first=false
 }
 function hide(){group.visible=false;first=true}
 function actor(show){deck.visible=show;group.getObjectByName('jet').visible=show}
 return {frame,hide,group,actor}
}
