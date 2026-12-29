import {evConsole,evTrim} from './stream01';
import {rallyDial,nav16} from './navigator16';
import {postCabin} from './postcabin';
import {headcam77} from './headcam77';
import {rearKeepsake} from './goodluck';
import * as T from 'three';
import {Batch,clamp} from './scenery';
import {pursuitDash,cassette} from './pursuitdash';
import {style} from './look';
import {clockText,weather} from './sky';
const {abs,PI,cos,sin,max,min,round}=Math;
const deep=0x0c0d21,navy=0x222236,plum=0x343552,duct=0x151529,chrome=0x6b6c7f,frost=0xece4cc,red=0xf44129,mint=0x54eddc,orange=0xffb94c;
const vinyl=style(new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),'hero');
function bar(b,p,q,w,c,n=7,z=w){b.rod(...p,...q,w,z,c,n)}
function line(b,arr,w,c,n=6){for(let i=1;i<arr.length;i++)bar(b,arr[i-1],arr[i],w,c,n)}
function ellipse(b,x,y,z,w,h,d,color,n=12){
 const point=(a,k)=>[x+w*cos(a)*cos(k),y+h*sin(k),z+d*sin(a)*cos(k)];
 for(let i=0;i<n;i++)for(let j=0;j<8;j++){
    let a=2*PI*i/n,r=2*PI*(i+1)/n,k=PI*j/8-PI/2,u=k+PI/8;
    b.face(point(a,k),point(r,k),point(r,u),point(a,u),color)
 }
}
function screen(w,h,width,height){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h;
 const ctx=cv.getContext('2d'),tex=new T.CanvasTexture(cv);
 tex.colorSpace=T.SRGBColorSpace;tex.minFilter=T.LinearFilter;tex.generateMipmaps=false;
 const obj=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:tex,toneMapped:false}));
 return {obj,ctx,tex}
}
function dial(view,g,p){
 const c=view.ctx;
 const metric=g.book.save.settings.metric,s=abs(p.speed),v=round(s*(metric?3.6:2.237));
 const gear=p.speed<-.21?'R':s<.06?'N':Math.min(6,1+Math.floor(s/7.25));
 const rpm=gear==='N'?.117:Math.min(.99,(s<7.25?.18+.75*s/7.25:.54+.355*((s/7.25)%1))+.061*Number(g.boosted));
 const nav=g.d.goal,d=nav?Math.hypot(nav.x-p.x,nav.z-p.z):0;
 c.fillStyle='#090b1b';c.fillRect(0,0,640,194);
 c.fillStyle='#273347';c.fillRect(8,12,623,27);
 for(let i=0;i<40;i++){
    c.fillStyle=i/40<rpm?(i>33?'#ff4d39':i>26?'#ffcd44':'#5ef7ee'):'#181e31';
    c.fillRect(12+i*15.5,16,12,19)
 }
 const big='900 italic ',font='"Arial Black","Helvetica Neue", "PingFang SC",sans-serif';
 const text=(t,x,y,h,k='#fffceb',a='left')=>{c.font=big+h+'px '+font;c.fillStyle=k;c.textAlign=a;c.fillText(t,x,y)};
 text(String(v),319,149,123,'#ffffff','center');
 text(metric?'km / h':'mph',320,177,21,'#5af9e6','center');
 text(g.boosted?'BOOST':p.foil?'JET':'DRIVE',38,80,27,g.boosted?'#ff8537':'#ffd156');
 text(p.foil&&p.speed>.06?'D':gear,29,158,78,'#ffdb61');text(p.foil?'77':'07',111,156,32,'#7684b7');
 text(nav?(d>999?(d*.001).toFixed(1)+' km':round(d)+' m'):clockText(weather.hour),604,91,32,'#ffefce','right');
 text(g.d.pilot?'GUIDE':g.sliding?'DRIFT':'NITRO',605,138,22,'#77ecf1','right');
 c.fillStyle='#383d61';c.fillRect(465,156,147,11);
 c.fillStyle='#57ffe4';c.fillRect(465,156,147*clamp(g.turbo,0,1),11);view.tex.needsUpdate=true
}
function consoleDisplay(view,g,time){
 const c=view.ctx,song=g.sound.song,map=document.getElementById('mini');
 c.fillStyle='#0c1026';c.fillRect(0,0,640,312);
 if(map){c.save();c.translate(136,148);c.beginPath();c.arc(0,0,115,0,PI*2);c.clip();c.drawImage(map,-121,-121,242,242);c.restore()}
 function label(t,x,y,w,color='#f7eee2'){c.font='900 '+w+'px "Helvetica Neue","PingFang SC",sans-serif';c.fillStyle=color;c.fillText(t,x,y)}
 label(song?.station||'FM 107.7',282,81,36,'#5efdec');label(clockText(weather.hour),525,79,27,'#ffce65');
 label(g.sound.enabled?song?.title||'自由频道':'静音',277,151,43);
 const levels=song?g.sound.musicBands():null;
 for(let i=0;i<26;i++){
    let h=levels?5+57*(levels[1+round(64*(i/25)**1.56)]/216)**1.441:3;
    c.fillStyle=i<18?'#5afadf':'#ffc148';c.fillRect(282+i*12,221-h*.5,7,h)
 }
 c.fillStyle='#2a3151';c.fillRect(28,273,585,4);
 view.tex.needsUpdate=true
}
function hand(side){
 const b=new Batch(),s=side;
 ellipse(b,.178*s,.032,.018,.041,.062,.035,navy);
 ellipse(b,.18*s,.047,.032,.041,.044,.018,deep);
 for(let i=0;i<4;i++){
   let a=.021+i*.019;
   ellipse(b,.172*s,a,.017,.033,.013,.029,i===3?plum:navy,9);
   bar(b,[s*.151,a,.015],[s*.15,a-.007,-.024],.01,i===3?chrome:duct,7);
   bar(b,[s*.147,a-.009,-.016],[s*.158,a-.014,-.019],.009,0xd28e74);
   bar(b,[s*.197,a-.001,.039],[s*.212,a-.001,.021],.006,i===3?red:plum)
 }
 bar(b,[s*.178,.008,.027],[s*.144,.016,.034],.017,navy,8);
 bar(b,[s*.144,.016,.034],[s*.131,.058,.011],.014,0xf2a875,8,.01);
 bar(b,[s*.161,.029,.052],[s*.188,.043,.057],.008,red,6);
 for(let j=0;j<3;j++)bar(b,[s*(.165+j*.008),.03,.06],[s*(.173+j*.008),.044,.061],.0026,orange,5);
 bar(b,[s*.181,.009,.031],[s*.184,-.048,.057],.041,navy,10,.036);
 bar(b,[s*.182,-.016,.052],[s*.184,-.028,.058],.039,red,10,.041);
 return b.mesh(vinyl,false)
}
function sleeve(side){
 let b=new Batch(),k=.0;
 for(let [u,w,q] of [[.09,.047,navy],[.15,.051,plum],[.24,.055,red],[.314,.059,frost],[.41,.065,navy],[1,.088,red]]){
    b.rod(0,k,0,0,u,0,w-.004,w,q,11);k=u
 }
 const s=b.mesh(vinyl,false);
 s.frustumCulled=false;return s
}
function helm(taxi,sport,van,ev){
 const b=new Batch(),group=new T.Group();
 const rim=(a,s=.173,z=0)=>[s*cos(a),max(-.126,ev?min(.095,s*sin(a)):s*sin(a)),z];
 for(let i=0;i<56;i++){
    let a=tau*i/56,t=tau*(i+1)/56;
    let trim=i===13||i===14,knuckle=abs(cos(a))>.76;
    bar(b,rim(a),rim(t),.021+(knuckle?.003:0),ev?trim?mint:knuckle?0x161230:0x433688:trim?orange:van?knuckle?0x056066:0x157770:sport?knuckle?0x321e25:0x931e19:taxi?knuckle?0x643228:0xb46830:knuckle?inkDark:navy,11);
    bar(b,rim(a,.166,.018),rim(t,.166,.018),.0021,ev?mint:sport?orange:taxi||van?frost:red,5)
 }
 for(let s of [-1,1]){
   b.face([0,-.012,0],[s*.163,.023,0],[s*.155,-.027,.004],[s*.033,-.045,.013],plum);
   bar(b,[s*.039,-.025,.008],[s*.034,-.117,.001],.014,slateColor,6);
   bar(b,[s*.157,-.023,.012],[s*.039,-.052,.019],.004,chrome,5);
   bar(b,[s*.077,.006,.003],[s*.121,.014,.003],.019,deep,6);
   for(let j=0;j<3;j++)b.box(s*(.081+.012*j),.006+j*.002,.019,.008,.009,.004,j===0?red:chrome)
 }
 b.rod(0,0,-.025,0,0,.031,.077,.065,deep,8);
 b.rod(0,0,.032,0,0,.043,.058,.057,navy,10);
 if(ev){
    for(let s of [-1,1]){
       line(b,[[0,.025,.049],[s*.034,0,.053],[0,-.026,.05]],.0049,mint,6);
       b.box(s*.112,.063,-.028,.053,.078,.018,s<0?0xde227c:0x2580ae)
    }
 }else if(sport||van){
     for(let d of [-1,1])bar(b,[0,-.016,.047],[d*.039,.017,.046],.005,orange,5)
 }else for(let i=-1;i<=1;i++)bar(b,[i*.016-.006,-.016,.045],[i*.016+.008,.012,.046],.004,i?frost:orange,5)
 group.add(b.mesh(vinyl,false));
 for(let s of [-1,1])group.add(hand(s));
 return group
}
const inkDark=0x16142a,slateColor=0x56566a,tau=PI*2;
function taximeter(view,g){
 const r=g.d?.step?.taxi,c=view.ctx;
 const busy=!!g.car.mesh.userData.cab?.actor;
 const dist=r?r.meters||0:0;
 const cyan='#63ffd7',amber='#ffad37';
 c.fillStyle='#100e19';c.fillRect(0,0,512,144);
 const label=(text,x,y,f,color,w)=>{
    c.font='900 '+f+'px "PingFang SC","Helvetica Neue",sans-serif';c.textAlign='center';
    c.fillStyle=color;c.fillText(text,x,y,w)
 };
 c.fillStyle=busy?amber:cyan;c.fillRect(7,8,137,128);
 label(busy?'载客':'空车',75,77,57,'#152334',120);label('WT • 07',75,118,23,'#152334',117);
 label(busy?String(Math.round(dist)).padStart(4,'0'):'----',271,85,74,amber,207);
 label('本程 / m',267,128,30,'#fff4cd',201);
 c.fillStyle='#352c28';c.fillRect(383,18,5,107);
 label(busy?String(Math.round(r?.comfort??100)):'OK',444,76,49,cyan,108);
 label('舒适',445,128,28,'#fff4cd',95);
 view.tex.needsUpdate=true
}
function cabin(g,bike,monitor,taxi=false,sport=false,van=false,rally=false,ev=false){
 if(bike)return headcam77(g,monitor,screen);
 let root=new T.Group(),b=new Batch(),gl=new Batch();
 root.visible=false;root.userData.noMirror=true;
 const gauge=screen(640,194,.338,.104),music=screen(640,312,.311,.151);
 const meter=taxi?screen(512,144,.289,.082):null;
 const wheel=helm(taxi,sport||rally,van,ev);wheel.position.set(0,-.374,-.416);
 wheel.rotation.x=-.261;
 wheel.scale.setScalar(.873);
 root.add(wheel,gauge.obj);
 const arms=[sleeve(-1),sleeve(1)];root.add(...arms);
 let blade=null,mirror,charm;
 root.add(music.obj);
 if(taxi){
    meter.obj.position.set(.382,-.078,-.602);root.add(meter.obj);
    b.box(.382,-.078,-.675,.328,.118,.122,deep);
    b.box(.382,-.077,-.611,.308,.093,.012,chrome);
    b.box(.383,-.163,-.693,.218,.112,.064,plum);
    gl.box(.384,-.032,-.602,.289,.005,.003,orange);
    for(let s of [-1,1])b.box(.381+.142*s,-.141,-.687,.018,.023,.036,navy);
    for(let i=0;i<11;i++)b.box(.312,-.392-.013*i,-.514,1.663,.014,.024,i%4?0x9b4d2e:0x793929);
    b.box(-.337,-.405,-.488,.331,.092,.064,0x205954);
    for(let j=0;j<6;j++)gl.box(-.459+.05*j,-.397,-.455,.022,.008,.007,j%2?orange:frost)
 }
 if(sport){
    let dash=0x722221,cork=0x2b1920,brass=0xc08038;
    for(let j=0;j<12;j++){
      let x=-.403+.143*j;
      b.box(x,-.342,-.529,.135,.193,.017,j%2?cork:0x341e24);
      b.box(x,-.341,-.517,.133,.046,.013,dash);
      b.box(x,-.368,-.509,.145,.007,.013,brass)
    }
    for(let j=0;j<29;j++){
      let x=-.438+.056*j;
      gl.box(x,-.331,-.506,.023,.004,.007,j%3?orange:frost)
    }
    b.box(-.371,-.243,-.611,.277,.121,.189,dash);
    b.box(.756,-.233,-.613,.37,.154,.171,dash);
    for(let x of [-.19,.19,.223,.557])b.box(x,-.211,-.523,.014,.197,.025,brass);
    for(let x of [-.372,.762])gl.box(x,-.196,-.515,.157,.004,.004,orange);
    for(let j=0;j<5;j++)b.box(.302+j*.043,-.349,-.47,.034,.021,.034,j===2?red:slateColor);
    b.box(.391,-.383,-.488,.232,.057,.043,deep);
    b.box(.391,-.382,-.463,.186,.019,.018,cork);
    gl.box(.39,-.372,-.453,.181,.003,.004,orange);
    for(let s of [-1,1]){
       let x=s<0?-.513:1.139;
       bar(b,[x,-.193,-.963],[x*.859,.358,-.312],.015,brass);
    }
 }
 const stage=rally?nav16(g,root,b,gl,screen,bar):null;
 if(ev)evTrim(b,gl,bar);
 if(van)postCabin(g,root,b,gl,screen,bar);
 // Padded dash with a recessed instrument binnacle and a separate radio.
 b.box(.337,-.405,-.866,1.89,.392,.641,duct);
 b.box(.337,-.245,-.837,1.87,.076,.543,navy);
 b.box(.337,-.291,-.581,1.855,.02,.069,chrome);
 b.box(.337,-.311,-.557,1.867,.027,.04,deep);
 b.box(.337,-.511,-.687,1.826,.433,.294,plum);
 gl.box(.337,-.315,-.531,1.847,.0041,.006,sport?orange:mint);
 for(let i=0;i<45;i++)b.box(-.446+i*.035,-.206,-.861,.023,.005,.061,deep);
 b.box(0,-.232,-.676,.434,.214,.19,deep);
 b.box(0,-.194,-.594,.381,.142,.071,plum);
 b.box(0,-.182,-.566,.368,.131,.03,inkDark);
 gauge.obj.position.set(0,-.181,-.537);gauge.obj.rotation.x=-.154;
 curveEdge(b,0,-.107,-.57,.223);
 for(let s of [-1,1]){
    bar(b,[s*.19,-.182,-.55],[s*.231,-.297,-.538],.014,slateColor);
    let x=s<0?-.317:.682;
    b.box(x,-.274,-.525,.169,.086,.046,navy);
    b.box(x,-.272,-.495,.154,.066,.014,deep);
    for(let j=0;j<5;j++)b.box(x,-.292+j*.011,-.486,.153,.004,.006,steel)
 }
 b.box(.389,-.232,-.563,.344,.204,.102,navy);
 b.box(.389,-.232,-.507,.332,.19,.018,deep);
 music.obj.position.set(.389,-.233,-.483);
 for(let j=0;j<8;j++)b.box(.289+j*.033,-.351,-.531,.026,.022,.019,j===4?red:duct);
 for(let u of [.278,.532]){
    bar(b,[u,-.394,-.573],[u,-.394,-.492],.034,chrome,14);
    bar(b,[u,-.394,-.493],[u,-.394,-.478],.031,deep,14)
 }
 b.box(.333,.436,-.209,2.373,.164,.747,deep);
 b.box(.334,.362,-.516,2.166,.076,.227,navy);
 for(let s of [-1,1]){
    let x=s<0?-.583:1.251;
    bar(b,[x,-.254,-1.047],[x*.838,.409,-.309],.071,deep,6,.085);
    bar(b,[x-.035*s,-.25,-.98],[x*.811,.409,-.308],.028,slateColor);
    b.box(x,-.371,.03,.156,.395,2.16,inkDark);
    b.box(x-s*.052,-.191,-.239,.097,.045,1.216,deep);
    gl.box(x-s*.107,-.231,-.232,.009,.005,1.161,red);
    b.box(x,-.344,-.138,.274,.086,.545,plum)
 }
 const m=rearMirror(monitor);
 root.add(m.root);mirror=m.root;charm=rearKeepsake(m.root,g);
 const w=new Batch();
 bar(w,[0,0,0],[.32,.035,-.001],.008,carbon);
 bar(w,[.192,.057,-.006],[.722,.026,-.006],.012,deep,5);
 bar(w,[.181,.052,-.006],[.72,.019,-.006],.003,chrome);
 blade=new T.Group();blade.add(w.mesh(vinyl,false));blade.position.set(-.386,-.255,-1.01);blade.rotation.x=.738;blade.rotation.order='XYZ';
 root.add(blade)
 root.add(b.mesh(vinyl,false));
 if(gl.p.length)root.add(gl.mesh(style(new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true}),'lamp'),false));
 const from=new T.Vector3(),el=new T.Vector3(),direction=new T.Vector3(),up=new T.Vector3(0,1,0);
 let display=-10,lastSong='';
 function animate(p,time,steer){
    wheel.rotation.z=-steer*1.098;
    wheel.updateMatrix();
    for(let i=0;i<2;i++){
      let s=i?1:-1,o=arms[i];
      from.set(s*.181,-.037,.059).applyMatrix4(wheel.matrix);
      el.set(s*.262,-.518,-.021);
      direction.copy(el).sub(from);
      let length=direction.length();
      o.quaternion.setFromUnitVectors(up,direction.normalize());o.scale.set(1,length,1);
      o.position.copy(from)
    }
    if(blade){
       let wet=weather.rain>.26;
       blade.rotation.z=wet?-.04+1.031*(1-cos(time*5.06)):-.042;
       mirror.position.x=clamp(.189*g.cam.aspect,.129,.374);
       mirror.position.y=.167+clamp((1-g.cam.aspect)*.083,0,.071);
       mirror.scale.setScalar(clamp(g.cam.aspect*.61,.38,.881));
       mirror.visible=g.cam.aspect>.69;charm(p,time);
    }
    if(abs(time-display)>.052||g.sound.song?.id!==lastSong){
       if(ev)evConsole(gauge,music,g,p,time);
       else if(sport){pursuitDash(gauge,g,p,time);cassette(music,g,time)}
       else{if(stage){stage(p,time);rallyDial(g,p,gauge)}else dial(gauge,g,p);consoleDisplay(music,g,time)}
       if(meter)taximeter(meter,g);
       lastSong=g.sound.song?.id;display=time
    }
 }
 return {root,animate,mirror}
}
const carbon=0x121424,steel=0x56596f;
function curveEdge(b,x,y,z,w){
 const pts=[[-w,y-.029,z],[-w*.66,y,z-.021],[0,y+.013,z-.031],[w*.66,y,z-.021],[w,y-.029,z]];
 line(b,pts,.018,plum);line(b,pts.map(([x,y,z])=>[x,y-.012,z+.017]),.004,chrome)
}
function rearMirror(target,side=0){
 const root=new T.Group(),b=new Batch();
 root.position.set(.374,.167,-.599);
 if(!side)b.box(0,.087,-.021,.037,.146,.045,inkDark);
 b.box(0,0,0,.331,.109,.029,deep);
 b.box(0,-.059,0,.096,.008,.026,navy);
 let geo=new T.PlaneGeometry(.313,.094);let uv=geo.attributes.uv;
 for(let i=0;i<uv.count;i++){
    const u=1-uv.getX(i);
    uv.setX(i,side?u*.72+(side<0?.28:0):u)
 }
 const mat=new T.MeshBasicMaterial({map:target.texture,toneMapped:false});
 let picture=new T.Mesh(geo,mat);picture.position.z=.015;
 root.add(b.mesh(vinyl,false),picture);
 return {root,picture}
}
export function interior(g){
 const rear=new T.PerspectiveCamera(29,3.33,.19,240);
 const monitor=new T.WebGLRenderTarget(448,136,{depthBuffer:true,generateMipmaps:false});
 const wheelhouse=new Map(),cam=g.cam,renderer=g.renderer;
 const local=new T.Vector3(),base=new T.Vector3(),yawRoll=new T.Euler(),q=new T.Quaternion(),tremor=new T.Vector3();
 let cockpit=null,previous=-2,car=null;
 function camera(p,dt,mode,horiz,rot,tilt,y){
    const bike=p.style===6;
    let height=[1.084,1.131,1.417,1.222,1.243,1.621,1.49,1.069,1.44,1.184,1.253,1.031][p.style];
    let hood=mode===2;
    let eyecenter=hood?0:bike?0:-.329;
    let shift=hood?(bike?-.684:p.style===5?-2.413:p.style===8?-1.583:p.style===11?-1.369:-1.248):bike?-.305:p.style===5?-1.27:.112;
    let lift=hood?(bike?1.265:p.style===5?1.309:p.style===8?1.487:p.style===11?1.171:p.style===7?1.117:height-.078):height;
    const rise=bike?(p.noseUp||0):0;
    if(rise){lift+=rise*(hood?1.624:.799);shift+=rise*(hood?1.16:1.394)}
    let speed=abs(p.speed);
    let shake=g.book.save.settings.soften||!g.book.save.settings.shake?0:min(.013,speed*.000209);
    let pitch=(p.basePitch||0)+(p.pitch||0)*.513;
    let bank=(p.baseRoll||0)+(p.tilt||0)*(bike?.71:.761);
    bank=clamp(bank,-.379,.379);
    const stunt=p.style===8&&g.skyroll.active;
    const steady=g.book.save.settings.soften;
    if(stunt&&steady&&hood){
       const w=Math.sin(Math.PI*g.skyroll.s.take.u);
       shift-=1.074*w;lift+=.689*w
    }
    if(stunt&&!steady)bank+=g.skyroll.s.angle;
    const high=p.style===8?g.skyroll.s.ride:0,centre=stunt?.909:0;
    base.set(p.x,y+centre,p.z);
    q.setFromEuler(yawRoll.set(pitch,-p.a,bank,'YXZ'));
    local.set(eyecenter,lift+high-centre,shift).applyQuaternion(q).add(base);
    if(!hood){
       const key=p.style===7?'ev':p.style===8?'rally':p.style===5?'post':p.style===11?'pursuit':p.style===10?'taxi':bike;
       if(!wheelhouse.has(key)){
          let area=cabin(g,bike,monitor,key==='taxi',key==='pursuit',key==='post',key==='rally',key==='ev');wheelhouse.set(key,area);
          g.scene.add(area.root);g.reflectors()
       }
       cockpit=wheelhouse.get(key);
       let o=cockpit.root;
       o.position.copy(local);o.quaternion.copy(q);o.visible=false;
       cockpit.animate(p,g.time,p.steer||0)
    }else cockpit=null;
    cam.position.copy(local);
    tremor.set(.3*sin(24.2*g.time),sin(29.7*g.time),.46*cos(25.5*g.time));
    cam.position.addScaledVector(tremor,shake);
    cam.quaternion.copy(q).multiply(q.setFromEuler(yawRoll.set(
       clamp(tilt-(hood?.026:bike?.133:.089)+rise*(g.book.save.settings.soften?.046:.164),-.395,.238),
       -clamp(rot,hood?-1.51:-1.125,hood?1.51:1.125),0,'YXZ'
    )));
    const fov=hood?68:bike?76:71;
    cam.fov=fov+min(10,speed*.167)+(g.boosted?3:0)+max(0,1-cam.aspect)*16;
    cam.updateProjectionMatrix();
    car=p
 }
 function paint(render,mode){
    if(!car||car!==g.p)return render();
    const p=car,visible=p.mesh.visible;
    // The hood cam looks just above the bonnet. Only the in-seat view omits the
    // outer shell, since the tinted exterior glass would otherwise obscure it.
    if(mode===2)return render();
    if(!cockpit)return render();
    p.mesh.visible=false;
    if(cockpit.mirror?.visible&&abs(g.time-previous)>(g.visual.quality>1?.073:.17)){
       let w=g.visual.quality>=2?448:248;
       monitor.setSize(w,Math.floor(w*.3));
       let auto=renderer.shadowMap.autoUpdate;
       let taxi=!!p.mesh.userData.cab;
       // See the passenger in the real rear cabin from just behind the
       // centre pillar. Only the front-seat view omits the outer shell.
       p.mesh.visible=taxi;
       if(taxi)rear.position.set(.392,.016,-.071);
       else rear.position.set(0,.19,.58);
       rear.position.applyQuaternion(cockpit.root.quaternion).add(local);
       rear.quaternion.copy(cockpit.root.quaternion).multiply(q.setFromEuler(yawRoll.set(taxi?-.119:-.082,PI,0,'YXZ')));
       if(rear.fov!==(taxi?36:29)){rear.fov=taxi?36:29;rear.updateProjectionMatrix()}
       renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(monitor);
       try{renderer.render(g.scene,rear)}finally{
          p.mesh.visible=false;renderer.setRenderTarget(null);renderer.shadowMap.autoUpdate=auto
       }
       previous=g.time
    }
    cockpit.root.visible=true;
    const seated=p.mesh.userData.seated;
    if(seated){seated(true);p.mesh.visible=true}
    try{render()}finally{
        if(seated)seated(false);
        cockpit.root.visible=false;p.mesh.visible=visible
    }
 }
 return {camera,paint}
}
