// 流火 M-77. Mirror cameras sample distinct halves of one rear panorama.
// The camera moves with the fairing. The clip-ons turn on the steering stem.
import * as T from 'three';
import {Batch} from './scenery';
import {clockText,weather} from './sky';
import {instrumentPaint,gauntlet} from './gauntlet';
import {sides,tau,ink,coal,basalt,pewter,steel,chrome,day,brass,amber,tangerine,ice,red,cap,
   pipe,point,bevel,band,loft,metal,motorLight,motorMetal} from './fairing';
const {sin,cos,abs,round,PI,min}=Math;
const blank=0x080a19,blueblack=0x151929,stone=0x36394e,grey=0x767a99,cyan=0x5ee9fa;
function mirror77(side,monitor,paint){
    const root=new T.Group();
    const m=new Batch(),b=new Batch(),o=new Batch();
    const shape=[[-.091,.023],[-.061,.037],[.049,.046],[.089,.037],[.099,.026],[.09,-.021],[.061,-.037],[-.054,-.038],[-.088,-.018],[-.091,.023]];
    const loop=(z,size,y=0)=>shape.map(([u,v])=>[side*u*size,y+v*size,z]);
    const a=loop(.001,1),c=loop(.008,1.046),d=loop(.007,1.147),e=loop(-.005,1.238),f=loop(-.037,.947,-.006);
    band(m,a,c,coal);band(m,c,d,[basalt,stone,pewter,steel,basalt,ink,ink,ink,basalt]);
    band(b,d,e,0xffffff);band(m,e,f,ink);
    for(let j=0;j<9;j++)m.face(f[j],f[j+1],[0,0,-.052],null,coal);
    pipe(o,[d[1],d[2],d[3]],.0019,amber,5);
    for(let k=0;k<3;k++)point(o,[side*(.054-.012*k),-.042,.008],[side*(.06-.012*k),-.042,.008],.0015,ice,4);
    const vertices=[],uv=[];
    const vertex=(u,v)=>{
       vertices.push(u*side,v,.001);
       uv.push(.5-side*(.159+u*3.237),.51+v*10.36)
    };
    for(let i=0;i<shape.length-1;i++){
       vertex(0,0);vertex(...shape[i]);vertex(...shape[i+1])
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    const face=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,map:monitor.texture,toneMapped:false}));
    root.add(metal(m,undefined,false),metal(b,paint,false),metal(o,motorLight,false),face);
    const warn=new Batch();
    const tip=[.076*side,.008,.011],bot=[.051*side,-.004,.011],mid=[.074*side,-.015,.011];
    pipe(warn,[tip,bot,mid],.0042,amber,5);
    pipe(warn,[tip,mid],.0025,tangerine,5);
    const light=metal(warn,motorLight,false);
    root.add(light);root.userData.warning=light;
    root.rotation.set(-.09,-side*.323,.067*side,'YXZ');
    return root
}

function gaugeCup(b,g,body){
   const profile=[[-.18,.025],[-.156,.066],[-.066,.078],[.066,.078],[.156,.066],[.18,.025],[.156,-.057],[.116,-.069],[-.116,-.069],[-.156,-.057],[-.18,.025]];
   const ring=(z,s)=>profile.map(([x,y])=>[x*s,y*s,z]);
   const a=ring(0,1),c=ring(-.007,1.036),d=ring(-.017,1.042),e=ring(-.046,1.072),f=ring(-.074,.97);
   band(b,a,c,[stone,pewter,grey,steel,pewter,basalt,ink,ink,ink,ink]);
   band(b,c,d,coal);band(body,d,e,0xffffff);band(b,e,f,ink);
   for(let i=0;i<a.length-1;i++){
      b.face(a[i],a[i+1],[0,0,0],null,blank);
      b.face(f[i],f[i+1],[0,0,-.073],null,ink)
   }
   for(let s of sides){
      const p=(x,y,z)=>[x*s,y,z];
      point(b,p(.11,.056,.001),p(.157,.047,.001),.0018,basalt,5);
      pipe(b,[p(.155,.044,.002),p(.161,.036,.002),p(.166,.024,.002),p(.167,.002,.002)],[.002,.003,.004,.002],ink,4);
      point(g,p(.161,.03,.005),p(.166,.018,.005),.0018,ice,5);
      for(let j=0;j<4;j++){
         let x=.133-.012*j;
         point(b,p(x,-.059,.003),p(x+.009,-.055,.003),.0017,pewter,4)
      }
      point(g,p(.148,.058,.004),p(.113,.064,.004),.0016,amber,4);
      point(g,p(.108,.065,.004),p(.087,.067,.004),.0014,day,4);
      point(b,p(.072,-.061,.003),p(.096,-.061,.003),.0016,grey,4);
      point(b,p(.168,.032,.004),p(.168,.032,.007),.005,chrome,7);
      point(b,p(.169,.032,.006),p(.169,.032,.009),.0027,ink,6)
   }
   // A row of shift lights sits on the brow, independent of screen refresh.
   const cells=[];
   for(let i=-7;i<8;i++){
      let x=.0106*i;
      b.box(x,.064,.002,.0098,.009,.004,coal);
      const j=g.c.length;
      g.box(x,.064,.0047,.0084,.006,.002,0xffffff);
      cells.push(j/3)
   }
   return cells
}
function bolt(b,x,y,z,r,silver=chrome){
   const p=(j,h)=>[x,y+r*h,z];
   point(b,p(0,-.36),p(0,.04),r*1.16,ink,12);
   point(b,p(0,.04),p(0,.32),r,silver,14,r*.903);
   point(b,p(0,.32),p(0,.34),r*.903,steel,14,.001);
   point(b,p(0,.332),p(0,.38),r*.514,basalt,6,.001)
}
function grips(b,g,body){
   // Coordinates are relative to the clip-on bridge.
   const plate=[[-.102,.018,-.023],[-.058,.027,-.013],[0,.024,.004],[.058,.027,-.013],[.102,.018,-.023],[.124,.012,.021],[.119,.021,.048],[.064,.023,.053],[.03,.026,.075],[-.03,.026,.075],[-.064,.023,.053],[-.119,.021,.048],[-.124,.012,.021]];
   bevel(b,plate,[0,-.038,0],basalt,ink);
   for(let x of [-.016,.016])point(b,[x,.026,.036],[x*.89,.028,.067],.0023,ink,4);
   bolt(b,0,.033,.035,.025);
   for(let s of sides){
      const p=(x,y,z)=>[s*x,y,z];
      pipe(b,[p(.025,.027,.051),p(.067,.027,.032),p(.104,.026,.028)],.0061,coal,7);
      for(let k=0;k<4;k++){
         let x=.04+.006*k;
         point(b,p(x,.03,.043),p(x+.004,.03,.047),.0012,steel,5)
      }
      pipe(b,[p(.041,.029,.058),p(.061,.029,.051),p(.101,.028,.042)],.0014,chrome,5);
      // Fork adjuster, brass locknut, and blue index marks.
      const post=(h,k,r,c,n=22,d=r)=>point(b,p(.103,h,.011),p(.103,k,.011),r,c,n,d);
      post(-.057,.018,.031,stone);post(.017,.028,.032,ink);post(.028,.033,.029,brass,17,.025);
      post(.033,.035,.025,amber,25,.019);post(.035,.036,.019,ink,20,.001);
      post(.035,.038,.0164,grey,6,.001);post(.037,.04,.012,pewter,6);
      post(.04,.041,.012,steel,6,.001);
      point(g,p(.097,.042,.008),p(.109,.042,.014),.0015,cyan,5);
      for(let k=0;k<10;k++){
         let a=k*tau/10;
         let r=q=>p(.103+q*cos(a),.036,.011+q*sin(a));
         point(b,r(.0198),r(.0234),.00076,ink,4)
      }
      pipe(b,[p(.089,-.008,.012),p(.132,.026,.019),p(.166,.071,.022),p(.206,.071,.023)],[.022,.021,.018,.016],ink,12);
      point(b,p(.131,.031,.018),p(.161,.066,.022),.014,pewter,12);
      point(b,p(.161,.071,.023),p(.312,.071,.023),.0156,navy77,20);
      for(let j=0;j<8;j++){
         let x=.197+.015*j;
         point(b,p(x,.071,.023),p(x+.005,.071,.023),.0167,j===0?amber:coal,18)
      }
      point(b,p(.29,.071,.023),p(.313,.071,.023),.0191,coal,18);
      point(b,p(.306,.071,.023),p(.311,.071,.023),.0199,chrome,18);
      point(body,p(.313,.071,.023),p(.326,.071,.023),.018,0xffffff,16,.015);
      point(b,p(.326,.071,.023),p(.327,.071,.023),.015,ink,14,.001);
      // Control pod, brake/clutch pivot and braided hose.
      loft(b,[[-.003,.048,.094,.029,0,.175*s],[.028,.038,.105,.027,0,.174*s],[.046,.054,.096,.021,0,.171*s]],coal,14,.54);
      b.box(.174*s,.084,.047,.035,.019,.008,blank);
      b.box(.174*s,.09,.052,.023,.015,.005,s>0?red:pewter);
      g.box(.174*s,.092,.055,.011,.002,.002,s>0?day:cyan);
      g.box(.174*s,.07,.049,.016,.003,.003,s>0?amber:day);
      bolt(b,.174*s,.107,.012,.0066);
      pipe(b,[p(.155,.056,.035),p(.131,.052,.038),p(.086,.056,.026),p(.051,.06,-.018),p(.054,.026,-.033)],.0048,ink,7);
      pipe(b,[p(.158,.059,.03),p(.123,.052,.031),p(.087,.048,.016),p(.067,.068,-.01),p(.093,.057,-.062)],.0024,grey,5);
      const key=[p(.167,.081,.004),p(.177,.076,-.027),p(.205,.068,-.043),p(.297,.059,-.036),p(.315,.057,-.026)];
      pipe(b,key,[.009,.012,.007,.005,.007],steel,9);
      bolt(b,.177*s,.087,-.026,.006);
      point(b,p(.319,.058,-.027),p(.311,.058,-.029),.008,pewter,9,.009)
   }
}
const navy77=0x181b30;

function telemetry(view,g,p,t,stage,gear){
   const ctx=view.ctx;
   const kph=g.book.save.settings.metric,pace=abs(p.speed);
   const ink='#091425',white='#f3f7ee',ice='#63ecfa',orange='#ffc05d',accent=g.boosted?orange:ice;
   const text=(x,y,size,msg,color=white,limit=332)=>{
      ctx.fillStyle=color;ctx.font='italic 1000 '+size+'px "Helvetica Neue","Arial Black","PingFang SC",sans-serif';
      ctx.textAlign='center';ctx.fillText(msg,x,y,limit)
   };
   const polygon=(c,...path)=>{
      ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(...path[0]);for(let j=1;j<path.length;j++)ctx.lineTo(...path[j]);
      ctx.closePath();ctx.fill()
   };
   ctx.fillStyle=ink;ctx.fillRect(0,0,948,320);
   polygon('#10223b',[0,0],[259,0],[172,276],[0,276]);
   polygon('#123347',[753,0],[948,0],[948,280],[668,280]);
   polygon(accent,[0,31],[0,0],[347,0],[326,9],[132,9]);
   polygon(accent,[217,0],[243,0],[175,244],[146,263]);
   text(103,79,61,'M 77',accent,168);
   text(83,236,179,gear,gear==='N'?ice:orange,149);
   text(463,220,239,round(pace*(kph?3.6:2.237)),white,463);
   text(569,265,41,kph?'km/h':'mph','#aec8d5',106);
   text(330,265,42,g.boosted?'BOOST':p.brake?'BRAKE':g.heat?'追 逐':clockText(weather.hour),p.brake?'#ff8160':accent,167);
   for(let j=0;j<14;j++) {
      let x=273+j*32;
      polygon(j>=stage?'#253147':j<9?accent:j<11?orange:'#ff525a',[x,14],[x+26,14],[x+21,28],[x-5,28])
   }
   const goal=g.d.goal;
   if(goal&&Number.isFinite(goal.x)&&Number.isFinite(goal.z)){
      const dx=goal.x-p.x,dz=goal.z-p.z,dist=round(Math.hypot(dx,dz));
      ctx.save();ctx.translate(848,97);ctx.rotate(Math.atan2(dx,-dz)-p.a);
      polygon(orange,[0,-74],[52,45],[0,19],[-52,45]);ctx.restore();
      text(823,239,71,dist>=999?(dist*.001).toFixed(1)+'k':dist+'m',white,223)
   }else{
      // Bank angle and a level reference are legible with the main HUD hidden.
      ctx.save();ctx.translate(843,104);ctx.rotate(p.tilt||0);
      polygon(ice,[-71,0],[75,-5],[75,23],[-71,23]);
      polygon('#4699bf',[-65,26],[66,26],[49,43],[-49,43]);ctx.restore();
      polygon(orange,[844,118],[825,71],[860,71]);
      text(826,239,88,round(abs(p.tilt||0)*180/PI)+'°',white,197)
   }
   const fuel=cap(g.turbo);
   for(let j=0;j<38;j++){
      const x=6+j*24.89;
      polygon(j<38*fuel?accent:'#23405a',[x+6,281],[x+28,281],[x+21,311],[x,311])
   }
   view.tex.needsUpdate=true
}

function tank(b,paint){
   loft(paint,[[-.559,-.647,-.47,.063],[-.44,-.66,-.434,.103],[-.351,-.678,-.413,.141],[-.238,-.69,-.429,.161],[-.128,-.72,-.451,.158],[-.035,-.733,-.513,.122]],0xffffff,24,.817);
   for(let s of sides){
      pipe(b,[[s*.074,-.458,-.427],[s*.088,-.431,-.354],[s*.102,-.448,-.238],[s*.114,-.479,-.131]],[.005,.007,.006,.003],ink,6);
      pipe(b,[[s*.028,-.443,-.457],[s*.036,-.421,-.378],[s*.054,-.429,-.274],[s*.047,-.441,-.167]],[.003,.005,.003,.002],day,5)
   }
   const ring=(h,k,w,r,c,n=24)=>point(b,[0,h,-.311],[0,k,-.311],w,c,n,r);
   ring(-.445,-.407,.056,.051,coal);ring(-.407,-.401,.051,.048,pewter);
   ring(-.401,-.398,.048,.042,chrome);ring(-.398,-.399,.042,.032,steel);
   ring(-.399,-.397,.032,.03,ink,10);ring(-.397,-.394,.03,.0001,basalt,10);
   for(let i=0;i<7;i++){
      let a=tau*i/7;
      bolt(b,.039*cos(a),-.397,-.311+.039*sin(a),.0028,ink)
   }
   b.box(0,-.393,-.311,.027,.006,.039,steel);
   b.box(0,-.39,-.311,.007,.002,.017,ink)
}

export function headcam77(g,monitor,screen){
   const root=new T.Group(),dash=new T.Group(),bar=new T.Group(),shell=new T.Group();
   root.userData.noMirror=true;root.visible=false;
   root.add(shell);shell.add(dash,bar);
   const paint=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x6b5279,shininess:36});
   const gauge=screen(948,320,.298,.1006);
   const add=(target,fill)=>{
      const b=new Batch(),f=new Batch(),lit=new Batch();
      const result=fill(b,lit,f);
      target.add(metal(b,motorMetal,false),metal(f,paint,false));
      let high=null;
      if(lit.idx.length){high=metal(lit,motorLight,false);target.add(high)}
      return {high,result}
   };
   add(shell,(b,g,m)=>{tank(b,m);brackets(b,g,m)});
   const glass=fairScreen(shell);
   const {high,result:cells}=add(dash,gaugeCup);
   const leds=high.geometry.attributes.color;
   leds.setUsage(T.DynamicDrawUsage);
   const colors=[0x202434,0x5cfcfc,0xffc235,0xff3449].map(c=>new T.Color(c));
   let last=-1,previous=-3;
   function readout(p,time){
      const speed=abs(p.speed);
      const idx=Math.min(6,1+Math.floor(speed/7.56));
      const gear=p.speed<-.29?'R':speed<.14?'N':idx;
      const rpm=gear==='N'?.067:idx===1?.218+.649*speed/7.56:.527+.456*min(1,(speed-(idx-1)*7.56)/7.56);
      const stage=min(15,round(15*rpm+(g.boosted?.8:0)));
      if(stage!==last){
         for(let i=0;i<cells.length;i++){
            const c=colors[i>=stage?0:i<9?1:i<12?2:3];
            for(let j=cells[i];j<cells[i]+24;j++)leds.setXYZ(j,c.r,c.g,c.b)
         }
         leds.needsUpdate=true;last=stage
      }
      telemetry(gauge,g,p,time,stage,gear)
   }
   gauge.obj.position.z=.002;
   dash.add(gauge.obj);
   dash.position.set(0,-.301,-.611);dash.rotation.x=-.398;
   bar.position.set(0,-.408,-.481);
   add(bar,grips);
   const material=instrumentPaint(true);
   const hands=sides.map(s=>{
      let glove=gauntlet(material.m,s);
      bar.add(glove.arm);glove.arm.scale.setScalar(.786);
      return glove
   });
   const arms=sides.map(s=>{
      const mirror=mirror77(s,monitor,paint),post=new Batch(),up=new T.Vector3(0,1,0);
      const start=new T.Vector3(.098*s,-.391,-.624);
      const pos=new T.Vector3();
      point(post,[0,0,0],[0,.3,0],.021,coal,10,.012);
      point(post,[0,.3,0],[0,.383,0],.012,chrome,10,.013);
      point(post,[0,.383,0],[0,.91,0],.013,ink,9,.008);
      point(post,[0,.91,0],[0,1,0],.008,basalt,9,.019);
      point(post,[0,.938,0],[0,.947,0],.015,amber,10);
      point(post,[0,.391,.012],[0,.91,.008],.0024,grey,5,.0016);
      const stem=metal(post,undefined,false);
      shell.add(stem,mirror);stem.position.copy(start);
      function set(ratio){
         const side=cap((ratio-.33)/.811);
         const scale=.537+.463*side;
         mirror.scale.setScalar(scale);
         mirror.position.set(s*(.153+.281*side),-.178-.031*side,-.655);
         pos.set(-.057*s,-.013,-.036).multiplyScalar(scale).applyQuaternion(mirror.quaternion).add(mirror.position).sub(start);
         stem.scale.y=pos.length();
         stem.quaternion.setFromUnitVectors(up,pos.normalize())
      }
      return {set,mirror,warning:mirror.userData.warning}
   });
   const contact=new T.Vector3(),wearer={mesh:null};
   let ratio=0,live=-2;
   function animate(p,time,steer){
      const dt=cap(time-live,0,.087);live=time;
      const pace=abs(p.speed),flow=cap(pace/41);
      paint.color.setHex(p.color);
      glass.set(g.book.save.settings.soften?0:time,weather.season===3?0:weather.rain,flow);
      const warning=blindSide(g,p);
      for(let j=0;j<2;j++)arms[j].warning.visible=!!(warning&(1<<j));
      if(ratio!==g.cam.aspect){
         ratio=g.cam.aspect;
         for(let post of arms)post.set(ratio)
      }
      const compact=cap((1.09-ratio)/.66),span=1-.188*compact;
      const lift=(p.noseUp||0)*(g.book.save.settings.soften?.417:1);
      shell.position.set(0,-.027*compact-.027*flow+.051*lift,-.065*compact-.029*flow+.033*lift);
      shell.rotation.x=lift*.217;
      bar.position.z=-.481-.054*compact;
      bar.rotation.set(0,-steer*(.24-.122*flow),-steer*.091,'YXZ');
      bar.scale.x=span;
      wearer.mesh=p.mesh.userData.rider;
      material.tick(wearer,g.book.save.theme,g.boosted,g.boosted?1:.42*flow);
      for(let j=0;j<2;j++){
         const glove=hands[j],s=sides[j],arm=glove.arm;
         const liveBrake=p.brake&&j;
         arm.rotation.set(.437-.091*flow,-s*(.238-.102*compact)+steer*.055,-.092*s,'YXZ');
         contact.set(0,-.036,-.061).applyQuaternion(arm.quaternion).multiplyScalar(.786);
         arm.position.set(.245*s,.071,.023).sub(contact);
         glove.frame(dt,.981,.119,liveBrake?.54:.018,0,0,j?flow:cap(g.turbo),pace,!!g.boosted)
      }
      if(abs(time-previous)>.046){readout(p,time);previous=time}
   }
   return {root,animate,mirror:arms[0].mirror}
}

function brackets(b,light,f){
   loft(b,[[-.732,-.578,-.338,.133],[-.647,-.634,-.376,.167],[-.566,-.612,-.411,.148],[-.473,-.609,-.448,.122],[-.429,-.571,-.473,.071]],(k,j)=>j<3||j>13?j===1||j===15?ink:blank:blueblack,16,.692);
   for(let s of sides){
      const p=(x,y,z)=>[s*x,y,z];
      bevel(b,[p(.069,-.347,-.649),p(.216,-.34,-.678),p(.218,-.426,-.674),p(.148,-.515,-.566),p(.041,-.441,-.523)],p(-.01,-.034,-.02),stone,ink);
      bevel(f,[p(.18,-.316,-.687),p(.207,-.342,-.679),p(.251,-.338,-.653),p(.208,-.418,-.58),p(.154,-.471,-.554),p(.19,-.373,-.653)],p(-.023,-.009,-.024),0xffffff,ink);
      pipe(b,[p(.189,-.346,-.652),p(.153,-.374,-.608),p(.094,-.407,-.552)],.018,ink,6);
      pipe(b,[p(.141,-.36,-.659),p(.071,-.376,-.632),p(.02,-.421,-.562)],[.012,.014,.01],pewter,8);
      for(let j=0;j<5;j++){
         const y=-.359-.016*j,z=-.637+j*.008;
         point(b,p(.151,y,z),p(.191-.002*j,y-.004,z+.003),.0051,blank,6)
      }
      bolt(b,.187*s,-.361,-.637,.009,grey);
      const a=p(.033,-.429,-.562);
      pipe(b,[p(.021,-.348,-.631),p(.028,-.381,-.604),a,p(.071,-.471,-.419)],.009,basalt,7);
      pipe(b,[p(.041,-.348,-.632),p(.037,-.381,-.598),p(.03,-.421,-.561),p(.051,-.445,-.421)],.004,brass,5)
   }
   const start=[0,-.381,-.637],end=[0,-.399,-.579];
   point(b,start,end,.022,blank,16,.017);
   point(b,[0,-.397,-.582],[0,-.4,-.578],.015,grey,16,.001)
}
function blindSide(g,p){
   const a=cos(p.a),d=sin(p.a);
   let n=0;
   for(let list of [g.cityLife.visible,g.patrol,g.transit.cars]){
      for(let o of list){
         if(o===p||!o.active||abs((o.groundY||0)-(p.groundY||0))>2.4)continue;
         const x=o.x-p.x,z=o.z-p.z;
         const y=a*z-d*x;
         if(y<(o.bus?-4.4:-1.9)||y>(o.bus?13.7:10.2))continue;
         const lateral=x*a+z*d;
         if(abs(lateral)>5.78||abs(lateral)<.682)continue;
         n|=lateral<0?1:2;
         if(n===3)return n
      }
   }
   return n
}

function fairScreen(shell){
   const screen=new T.PlaneGeometry(1,1,32,8),pos=screen.attributes.position;
   const arc=(x,y)=>[x*(.266-.012*y),-.433+.215*y-.072*(x*x)*y,-.798+.132*x*x+.094*(1-y)];
   for(let i=0;i<pos.count;i++)pos.setXYZ(i,...arc(pos.getX(i)*2,pos.getY(i)+.5));
   const m=new T.ShaderMaterial({
      side:T.DoubleSide,transparent:true,depthWrite:false,
      uniforms:{weather:{value:new T.Vector3()}},
      vertexShader:`
      varying vec2 p;
      void main(){
          p=uv;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader:`
      uniform vec3 weather;
      varying vec2 p;
      float bead(vec2 q,float k){
         vec2 s=vec2(39.,9.)*k;
         q.x+=(q.x-.5)*q.y*.172*weather.z;
         float x=floor(q.x*s.x);
         float rain=fract(sin(x*331.43)*155.63);
         q.y+=weather.x*(.064+.526*rain-.852*weather.z);
         vec2 id=floor(q*s);
         vec2 v=fract(q*s)-.5;
         vec2 jitter=fract(sin(vec2(dot(id,vec2(86.384,22.17)),dot(id,vec2(173.31,36.5))))*913.39);
         v.x+=(jitter.x-.5)*.51;
         v.y*=max(1.11,2.886-2.141*weather.z);
         float d=length(v);
         float light=1.-smoothstep(.044,.148,abs(d-.131));
         light*=.56+.44*clamp(-v.y*6.,-1.,1.);
         return light*smoothstep(.705,.884,jitter.y+weather.y*.068);
      }
      void main(){
         float f=abs(p.x-.5)*2.;
         float rim=smoothstep(.951,1.,p.y);
         float drops=0.;
         if(weather.y>.061)drops=(bead(p,1.)+.61*bead(p*1.47+.384,1.34))*weather.y;
         float shine=1.-smoothstep(.002,.026,abs(f+.125*p.y-.942));
         vec3 sky=vec3(.117,.235,.384);
         gl_FragColor=vec4(sky+vec3(.202,.46,.72)*shine+vec3(.734,.917,1.)*drops,.128+.19*f*f+.22*(1.-p.y)+rim*.395+.166*shine+.51*drops);
      }`
   });
   const trim=new Batch();
   for(let i=-16;i<16;i++)point(trim,arc(i/16,1),arc((i+1)/16,1),.0023,coal,4);
   for(let s of sides)point(trim,arc(s,1),arc(s,0),.0029,basalt,4,.006);
   shell.add(new T.Mesh(screen,m),metal(trim,undefined,false));
   return m.uniforms.weather.value
}
