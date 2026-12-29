// Local signal finder. The compass is projected from the mechanical dial.
// Like the world markers, it reads only the returns from the last pulse.
import * as T from 'three';
import {icons} from './navigation';
const {sin,cos,PI,atan2,min,max,abs,hypot,round,tan}=Math,tau=PI*2;
const sat=x=>min(1,max(0,x)),smooth=x=>sat(x)**2*(3-2*sat(x));
const cyan='#6affee',cream='#fff9eb',yellow='#ffd666',pink='#ff7e83';
const ink='#101835',blue='#76beda';
const nameOf={tape:'磁带',cat:'小猫',photo:'机位',jump:'气流',story:'任务'};
const same=(p,q)=>!!p&&!!q&&p.kind===q.kind&&p.x===q.x&&p.z===q.z;
function reading(q,p,yaw,index){
   const x=q.x-p.x,z=q.z-p.z,len=hypot(x,z),a=atan2(x,-z)-yaw;
   const ang=atan2(sin(a),cos(a));
   return {q,index,len,ang,height:(q.y||0)-p.y,col:icons[q.kind]?.[1]||yellow}
}
function select(list,locked){
  let best=Infinity,m=null;
  for(const v of list){
     const cost=abs(v.ang)+min(.16,v.len*.00077)-(v.q===locked ? .025 : 0);
     if(cost<best){best=cost;m=v}
  }
  return m
}
const edge=(c,vertices,color,size=2,fill=false)=>{
   c.beginPath();
   for(let i=0;i<vertices.length;i+=2){
      if(i)c.lineTo(vertices[i],vertices[i+1]);else c.moveTo(vertices[i],vertices[i+1])
   }
   if(fill){c.closePath();c.fillStyle=color;c.fill()}
   else{c.strokeStyle=color;c.lineWidth=size;c.stroke()}
};
const W=840,H=396,ox=198,oy=198,r=158;
function writeScreen(c,items,sel,yaw,age,range,g,pin){
   c.clearRect(0,0,W,H);
   let d=g.d,digital='Menlo,monospace',han='"PingFang SC","Microsoft YaHei",sans-serif';
   const text=(a,x,y,size,k,weight=700,align='left',font=han)=>{
     c.font=weight+' '+size+'px '+font;
     c.textAlign=align;c.fillStyle=k;c.fillText(a,x,y)
   };
   const ring=(x,y,z,color,w=2,a=0,b=tau)=>{
     c.beginPath();c.arc(x,y,z,a,b);
     if(w>0){c.strokeStyle=color;c.lineWidth=w;c.stroke()}
     else{c.fillStyle=color;c.fill()}
   };
   const ray=(angle,f,k,clr,w=2)=>{
      const u=sin(angle),v=-cos(angle);
      edge(c,[ox+u*f,oy+v*f,ox+u*k,oy+v*k],clr,w)
   };
   c.lineJoin='round';c.lineCap='round';
   let grad=c.createLinearGradient(228,0,W,H);
   grad.addColorStop(0,'rgba(10,22,52,.91)');grad.addColorStop(.75,'rgba(11,31,57,.95)');
   grad.addColorStop(1,'rgba(25,38,70,.84)');
   let border=[213,36,781,36,818,73,818,302,760,360,200,360];
   edge(c,border,grad,0,true);edge(c,border,cyan,2.4);
   edge(c,[458,36,598,36],cyan,6);
   edge(c,[665,360,759,360,818,301],yellow,6);
   for(let i=0;i<4;i++)edge(c,[795-i*13,56,800-i*13,63],cyan,5);
   ring(ox,oy,r+24,'#0d1b3bea',0);
   ring(ox,oy,r+21,cyan,3,1.2,5.52);
   ring(ox,oy,r+21,yellow,5,-.684,.571);
   ring(ox,oy,r+5,'#396389',2);
   ring(ox,oy,r,'rgba(27,73,93,.47)',0);
   for(let i=1;i<=3;i++)ring(ox,oy,i*r/3,'#69c4c775',2);
   for(let i=0;i<72;i++){
      let a=i*tau/72;
      if(i%9===0)ray(a,18,r,'#6bf7ec38');
      ray(a,i%9===0?r-9:r+5,r+(i%3===0?15:10),i%9?blue:cream,i%9?2:4)
   }
   c.save();c.translate(ox,oy);
   edge(c,[-47,-r+7,0,0,47,-r+7],'rgba(122,250,236,.16)',1,true);
   edge(c,[-22,-r-15,0,-r+2,22,-r-15],cyan,1,true);
   edge(c,[-12,12,0,-20,12,12,0,5],cream,1,true);
   c.restore();
   let nord=-yaw;
   const northX=ox+sin(nord)*(r+16),northY=oy-cos(nord)*(r+16);
   ring(northX,northY,16,pink,0);text('N',northX,northY+9,24,ink,900,'center',digital);
   const ping=age*.726%1,front=min(1,age*243/range);
   ring(ox,oy,ping*r,'rgba(86,255,234,'+(.47*(1-ping))+')',3);
   if(front<1)ring(ox,oy,front*r,cream,3);
   if(!g.book.save.settings.soften){
     const sweep=age*2.45;
     for(let i=0;i<14;i++)ray(sweep-.023*i,21,r-2,'rgba(74,245,222,'+(.41-.029*i)+')',3.65)
   }
   const picked=sel?.q;
   for(let i=items.length-1;i>=0;i--){
      let v=items[i];
      const high=v===sel,gap=max(.14,min(.947,(v.len/range)**.753))*r;
      const x=ox+sin(v.ang)*gap,y=oy-cos(v.ang)*gap;
      if(high){
         ray(v.ang,22,gap,yellow,2.3);
         ring(x,y,21,yellow,3.6,.205,2.96);ring(x,y,21,yellow,3.6,3.36,6.11)
      }
      if(v.q.kind==='tape'){
         edge(c,[x-11,y-8,x+11,y-8,x+11,y+8,x-11,y+8],v.col,0,true);
         ring(x-5,y,2.55,ink,0);ring(x+5,y,2.55,ink,0)
      }else if(v.q.kind==='cat'){
         edge(c,[x-11,y-13,x-4,y-7,x+5,y-7,x+11,y-13,x+11,y+6,x,y+11,x-11,y+6],v.col,0,true)
      }else if(v.q.kind==='jump')edge(c,[x-10,y+7,x,y-8,x+10,y+7],v.col,5);
      else if(v.q.kind==='photo')ring(x,y,9,v.col,6);
      else edge(c,[x,y-12,x+12,y,x,y+12,x-12,y],v.col,0,true)
   }
   const degree=(round(yaw*180/PI)%360+360)%360;
   let small=items.length.toString().padStart(2,'0');
   text('回声仪',412,92,37,cyan,800);
   text(degree.toString().padStart(3,'0')+'°',578,91,31,cream,600,'left',digital);
   text(small+' 点',778,91,31,cream,600,'right');
   edge(c,[406,112,786,112],'#70ceca6e');
   if(!sel){
      text(age<1.13?'接收中':'附近没有回响',414,203,47,cream);
      text('半径 '+range+' 米',419,280,34,blue);
      return
   }
   const smallTag=nameOf[picked.kind]||'电讯';
   const label=picked.name||smallTag;
   text(label.length>9?label.slice(0,8)+'…':label,411,177,min(47,369/min(9,label.length)),cream,800);
   const incline=round(sel.height);
   text(smallTag,413,239,35,sel.col);
   text(Math.round(sel.len)+' m',506,240,37,yellow,800,'left',digital);
   const rise=picked.kind==='jump'?'至'+round(picked.h)+'m':abs(incline)<=2?'同层':(incline>0?'↑':'↓')+abs(incline)+'m';
   text(rise,785,238,33,blue,700,'right');
   const pinning=pin||(!d.run&&age<4.38);
   const action=pin?pin.text:g.book.save.settings.touch?'再点扫描':g.controls()?.pad?'再按扫描':'再按 G';
   let hint=pin?action:pinning?action+(same(d.mark,picked)?' 取消导航':' 导航'):d.run?'任务中':'回波消散';
   const spin=round(abs(sel.ang)*180/PI);
   const labelAngle=spin<8?'前方':(sel.ang<0?'左':'右')+spin+'°';
   const color=pin?yellow:cyan;
   edge(c,[413,270,648,270,648,328,403,328,403,280],color,0,true);
   text(hint,526,310,Math.min(32,232/hint.length),ink,800,'center');
   text(labelAngle,789,310,labelAngle.length>4?29:32,cream,800,'right')
}


function hologram(root){
   const canvas=document.createElement('canvas');
   canvas.width=W;canvas.height=H;
   const c=canvas.getContext('2d');
   const tex=new T.CanvasTexture(canvas);
   tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=false;
   tex.minFilter=T.LinearFilter;
   const veil=new T.ShaderMaterial({
     transparent:true,depthWrite:true,uniforms:{face:{value:tex},strength:{value:1},light:{value:0}},
     vertexShader:`
       varying vec2 coord;
       void main(){
         coord=uv;
         vec4 p=modelViewMatrix*vec4(position,1.);
         gl_Position=projectionMatrix*p;
         gl_Position.z=gl_Position.z*.36-.269*gl_Position.w;
       }`,
     fragmentShader:`
       varying vec2 coord;
       uniform sampler2D face;
       uniform float strength,light;
       void main(){
         vec4 c=texture2D(face,coord);
         if(c.a*strength<.024)discard;
         float x=coord.x+coord.y*.11;
         float flash=1.-smoothstep(0.,.043,abs(x-light));
         gl_FragColor=vec4(c.rgb*(1.063+.047*sin(coord.y*219.9))+vec3(.021,.214,.273)*flash,c.a*strength);
       }`
   });
   const plate=new T.Mesh(new T.PlaneGeometry(1,1),veil);plate.name='07 · 回声仪';
   const beamGeo=new T.BufferGeometry();
   const xyz=new T.BufferAttribute(new Float32Array(9),3);
   beamGeo.setAttribute('position',xyz);beamGeo.setAttribute('uv',new T.Float32BufferAttribute([.5,0,0,1,1,1],2));
   const beam=new T.Mesh(beamGeo,new T.ShaderMaterial({
     transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:veil.uniforms,
     vertexShader:`
       varying vec2 v;
       void main(){
         v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
         gl_Position.z=gl_Position.z*.408-.221*gl_Position.w;
       }`,
     fragmentShader:`
       varying vec2 v;
       uniform float strength;
       void main(){
         float w=abs(v.x-.5)*2./max(.01,v.y);
         float e=smoothstep(.87,1.,w);
         float b=pow(1.-v.y,2.)*.43+.076+e*.27;
         gl_FragColor=vec4(.083,.914,1.20,b*strength);
       }`
   }));
   plate.frustumCulled=beam.frustumCulled=false;
   beam.renderOrder=420;plate.renderOrder=421;
   root.add(plate,beam);
   return {plate,beam,tex,c,xyz,uniforms:veil.uniforms}
}
export function dialScan(g,root,watch){
   const a=new T.Vector3(),b=new T.Vector3(),u=new T.Vector3();
   let show=0,display=null,signal=null,sel=null,stamp=-1,pin=null;
   const zone={left:0,top:0,right:0,bottom:0};
   function prepare(p,dt){
      const s=g.d.scan;
      if(s!==signal){
         signal=s;stamp=-1;pin=sel=null;
         if(!s)show=0
      }
      const busy=p.fork||p.zip||p.aim||p.wallRun||p.climbing||p.trick||p.gliding||p.swivel||p.handTarget||p.dive||p.speed>18;
      const t=s?.age||0;
      const goal=s&&!busy&&t<4.52&&(!pin||t<pin.at+.67)?smooth(t*5.95):0;
      show+=(goal-show)*min(1,dt*(busy?24:12.4));
      if(!goal&&show<.01)show=0;
      return show
   }
   function frame(cam,yaw){
      if(show<=.01||!signal){
        if(display)display.plate.visible=display.beam.visible=false;
        return
      }
      if(!display)display=hologram(root);
      const age=signal.age;
      const {plate,beam,c,tex,xyz,uniforms}=display;
      plate.visible=beam.visible=true;
      const power=smooth((show-.084)/.916);
      const aspect=cam.aspect,portrait=aspect<.929;
      const z=.412,size=tan(cam.fov*PI/360)*z;
      const thin=g.book.save.settings.touch&&innerHeight<505&&!portrait;
      const pocket=thin&&innerWidth<790;
      const mini=pocket&&innerWidth<548;
      const w=min(portrait?.78*aspect:pocket?(mini?.309:.359)*aspect:.49*aspect,thin?.615:.541)*2*size;
      const h=w*H/W;
      const offset=mini?-.018:pocket?-.046:-.236;
      const x=portrait?-.035*size*aspect:thin?(g.book.save.settings.southpaw?-offset:offset)*size*aspect:-.874*size*aspect+w*.514;
      const ceiling=1-2*min(.275,119/innerHeight)-.55*h/size;
      const y=(portrait?min(ceiling,.426):thin?(mini?.172:pocket?.022:-.032):aspect<1.28?.059:.024)*size;
      zone.left=.5+.5*(x-.581*w)/(size*aspect);
      zone.right=.5+.5*(x+.531*w)/(size*aspect);
      zone.top=.5-.5*(y+.55*h)/size;
      zone.bottom=.5-.5*(y-.57*h)/size;
      watch.updateWorldMatrix(true,false);
      u.set(0,.0295,0).applyMatrix4(watch.matrixWorld);
      root.worldToLocal(u);
      const arcX=u.x*z/max(.1,-u.z),arcY=u.y*z/max(.1,-u.z);
      plate.position.set(arcX+(x-arcX)*power,arcY+(y-arcY)*power,-z);
      plate.rotation.set(-.068,.12,.016+(1-power)*.115,'YXZ');
      plate.scale.set(w*max(.04,power),h*max(.014,power),1);
      plate.updateMatrix();
      a.set(-.391,-.31,0).applyMatrix4(plate.matrix);
      b.set(.234,-.36,0).applyMatrix4(plate.matrix);
      xyz.setXYZ(0,u.x,u.y,u.z);xyz.setXYZ(1,a.x,a.y,a.z);xyz.setXYZ(2,b.x,b.y,b.z);
      xyz.needsUpdate=true;
      uniforms.strength.value=power;
      uniforms.light.value=g.book.save.settings.soften?-1:(age*.978)%2.53-.53;
      if(age-stamp>.049||age<stamp){
         stamp=age;
         const items=[];
         for(let v of g.d.scanItems){
            if(v.done)continue;
            const val=reading(v,g.p,yaw,items.length);
            if(val.len<=age*243)items.push(val)
         }
         sel=pin?pin.item:g.d.run?items[0]:select(items,sel?.q);
         const s=g.book.save,r=!g.d.run&&s.breakfast>0&&s.tea===2?416:208;
         writeScreen(c,items,sel,yaw,age,r,g,pin);
         tex.needsUpdate=true
      }
   }
   function choose(){
       if(!sel||!signal||signal!==g.d.scan||g.d.run||show<.72||signal.age>4.38||pin||sel.q.done)return false;
       const clear=same(g.d.mark,sel.q);
       pin={item:sel,text:clear?'已取消':'已标记',at:signal.age};stamp=-1;
       g.d.way(clear?null:sel.q);
       g.sound.fx('latch',.39);
       g.vibrate?.(.056,.136);
       if(clear)g.toast('已取消导航',1.12);
       return true
   }
   return {prepare,frame,choose,zone,get choice(){return sel?.q},get power(){return show}}
}
