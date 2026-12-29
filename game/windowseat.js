import * as T from 'three';
import {glaze} from './apricot';
import {v,interior,metal,oldGold,ivory,red,paper,light,cream} from './setwork';
import {quarters,rafters} from './bayside';
import {furnishOne} from './joinery';
import {furnish} from './furnish';
import {paperShop} from './paperwork';
import {playerOnSet} from './onset';
import {previewHour,schemes,contents} from './homedata';
import {borrowCity} from './tracking';
const {PI,cos,sin}=Math;
const spin=new T.Quaternion().setFromAxisAngle(v(0,1,0),.919);
export const flatOrigin=v(20.411,30.079,461.512);
const white=0xffeed6;
function windBell(k){
   const {rod,cyl,ring,egg,box}=k;
   rod([0,0,0],[0,-1.09,0],.004,.003,red,0,5);
   cyl(0,-.517,0,.154,.126,.076,0xe86859,metal,20);
   for(let j=0;j<6;j++){
      let a=j*PI/3;
      egg(.091*cos(a),-.523,.091*sin(a),.026,.027,.026,ivory,light)
   }
   ring(0,-.592,0,.126,.009,oldGold,metal,0,PI/2);
   egg(0,-.647,0,.026,.031,.026,oldGold,metal);
   box(0,-.859,0,.097,.323,.006,cream,paper);
   box(0,-.831,.004,.074,.142,.006,red,paper);
   let label=paperShop(k);
   label.board(0,-.867,.009,.082,.088,'風',red,ivory)
}
function dust(k,group){
   const data=new Float32Array(108*3);
   for(let i=0;i<data.length;i+=3){
      data[i]=10*(k.r()-.5);data[i+1]=k.r()*3;data[i+2]=-2.39+k.r()*4
   }
   const g=k.own(new T.BufferGeometry());g.setAttribute('position',new T.BufferAttribute(data,3));
   const m=k.own(new T.ShaderMaterial({uniforms:{clock:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
       vertexShader:`uniform float clock;varying float a;void main(){
          vec3 p=position;float id=p.x*3.7+p.z*11.4;float t=clock+id*2.3;
          p.x+=sin(t*.731)*.32;p.z+=.118*cos(t*.923);
          p.y=.42+mod(p.y+t*.052,2.771);
          vec4 q=modelViewMatrix*vec4(p,1.);
          a=smoothstep(.5,.8,p.y)*(1.-smoothstep(2.4,3.1,p.y))*(.613+.387*sin(t*1.261))*smoothstep(.4,2.,-q.z);
          gl_Position=projectionMatrix*q;gl_PointSize=clamp(9./-q.z,1.,5.);
       }`,
       fragmentShader:`varying float a; void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.729,.357,.671*a*(1.-smoothstep(.03,.49,d)));}`}));
   const cloud=new T.Points(g,m);group.add(cloud);k.animate(t=>m.uniforms.clock.value=t)
}
export function windowSeat(g,h){
 const restore=borrowCity(g),scene=new T.Scene(),cam=g.cam.clone(),to=v();
 const city=g.cam;
 const baseHour=g.weather.season,oldNear=city.near;
 const house=g.world.home,visible=house?.visible;
 if(house)house.visible=false;
 const hemisphere=new T.HemisphereLight(white,0x91789f,1.64);
 const sunlight=new T.DirectionalLight(0xffbf80,3.027);
 sunlight.position.set(-2.79,5.03,-6.93);sunlight.castShadow=true;
 Object.assign(sunlight.shadow.camera,{left:-7.17,right:7.17,top:6.52,bottom:-6.52,near:.082,far:22});
 sunlight.shadow.camera.updateProjectionMatrix();
 sunlight.shadow.mapSize.set(g.visual.quality>1?2048:1024,g.visual.quality>1?2048:1024);
 sunlight.shadow.normalBias=.009;sunlight.shadow.bias=-.00029;
 const rim=new T.DirectionalLight(0xffd6b1,1.116);rim.position.set(2,4,3);
 scene.add(hemisphere,sunlight,sunlight.target,rim);
 const varnish=glaze();
 const holder=()=>{let p=new T.Group();scene.add(p);return p};
 const base=interior(holder());
 const hero=playerOnSet(base,0,.018,1.3,0,g.book.save.theme);
 const bell=interior(holder());windBell(bell);bell.finish();bell.scene.position.set(-1.827,3.779,-2.185);
 const motes=holder();dust(base,motes);
 const furniture=new Map();
 let main,top,alive=true,overhead=false,cityView=true;
 function echo(k){
    for(let i=0;i<12;i++){k.lights[i].copy(main.lights[i]);k.colors[i].copy(main.colors[i])}
 }
 function ceiling(){
   for(let k of [main,top])if(k){scene.remove(k.scene);k.dispose()}
   main=interior(holder(),schemes[h.wall][5],188624);
   let print=paperShop(main);quarters(main,furnish(main,print),print,g,h);main.finish();
   top=interior(holder());rafters(top,h);top.finish().castShadow=false;
   varnish.coat(main);varnish.coat(top);
   echo(top);echo(bell);for(let {k} of furniture.values())echo(k);
   light()
 }
 function item(id,row){
    varnish.move(id,row);let entry=furniture.get(id);
    if(entry&&(!row||entry.swatch!==row[3])){
       entry.k.dispose();scene.remove(entry.k.scene);furniture.delete(id);entry=null
    }
    if(!row)return;
    if(!entry){
       const k=interior(holder(),0x83ace9,473+17*id),print=paperShop(k);
       furnishOne(k,furnish(k,print),print,id,row[3]);
       varnish.coat(k);echo(k);let mesh=k.finish();
       if(contents[id].mat)mesh.castShadow=false;
       entry={id,k,swatch:row[3],mesh};furniture.set(id,entry)
    }
    const {k}=entry;
    k.scene.position.set(row[0]*.25,0,row[1]*.25);k.scene.rotation.y=row[2]*PI/2;
    k.scene.updateMatrixWorld(true)
 }
 function items(layout){for(let i=0;i<contents.length;i++)item(i,layout[i])}
 function light(){
    let hour=previewHour[h.hour],night=hour>=19.22;
    if(overhead)hour=12;
    g.weather.season=h.season?h.season-1:baseHour;
    g.weather.quick(hour,!overhead&&h.hour===7?1:0);g.weather.live=false;
    sunlight.color.set(overhead?0xfff2dc:night?0x79a7ff:hour>17?0xff9973:0xffedbc);
    sunlight.intensity=overhead?1.85:night?2.043:4.892;
    hemisphere.intensity=overhead?2.013:night?1.113:1.893;
    rim.intensity=overhead?1.783:night?1.818:1.351;
    sunlight.position.set(overhead?-2.91:hour>16?-3.291:2.118,overhead?7.561:night?3.861:hour>17?2.02:7.874,-6.36);
    varnish.color(sunlight,night,overhead,hour);
    const out=h.hour===0||h.hour===5?0xff8f74:night?0x779dff:0xc3eaff;
    for(let i=9;i<12;i++)main.colors[i].set(overhead?0xffdfa8:out).multiplyScalar(overhead?.751:night?1.324:2.535);
    echo(top);echo(bell);for(let {k} of furniture.values())echo(k)
 }
 ceiling();items(h.layout);
 const chartBG=new T.Color(0x193743);
 function point(from,target,fov,plan=false){
    if(plan!==overhead){
       overhead=plan;scene.background=plan?chartBG:null;light()
    }
    cam.aspect=innerWidth/innerHeight;cam.near=plan?.13:.037;cam.far=city.far;cam.fov=fov;
    cam.position.copy(from);cam.lookAt(target);cam.updateProjectionMatrix();cam.updateMatrixWorld();
    top.scene.visible=bell.scene.visible=motes.visible=!plan;
    // No city draw when the entire opening is behind the camera.
    cityView=!plan&&(!((to.copy(target).sub(from).normalize().z>.932)&&from.z>-.2));
    if(cityView){
       city.aspect=cam.aspect;city.fov=cam.fov;city.near=cam.near;city.updateProjectionMatrix();
       city.position.copy(from).applyQuaternion(spin).add(flatOrigin);
       city.quaternion.copy(cam.quaternion).premultiply(spin);city.updateMatrixWorld()
    }
 }
 function render(t,dt=0){
    if(!alive)return;
    base.frame(t,dt);bell.scene.rotation.set(.041*sin(t*2.21),.381*sin(t*1.79),.093*sin(t*1.951+.32)+.053*cos(t*.671));
    main.frame(t,dt);for(let {k} of furniture.values())k.frame(t,dt);
    if(cityView)g.playback(t+14.212,city.position,0,{scene,cam});
    else{
       let v=g.U.fRain.value;g.U.fRain.value=0;
       try{g.roomFrame(scene,cam)}finally{g.U.fRain.value=v}
    }
 }
 function dispose(){
    if(!alive)return;
    alive=false;
    for(let k of [main,base,top,bell,...Array.from(furniture.values(),o=>o.k)])k.dispose();
    furniture.clear();sunlight.shadow.dispose();city.near=oldNear;
    if(house)house.visible=visible;restore();g.resize()
 }
 return {cam,scene,hero,base,bell,point,render,light,item,items,ceiling,furniture,dispose,get main(){return main},get top(){return top}}
}
