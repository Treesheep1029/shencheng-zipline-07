import * as T from 'three';
import {Batch} from './scenery';
import {halo} from './atelier';
import {pure} from './dingkit';
import {goldBand,minuteWindow} from './minuteflight';
const {sin,cos,PI,min,max,hypot,abs}=Math,tau=PI*2;
const gapSide=(r,p)=>(r.x-p.x)*cos(p.a)+(r.z-p.z)*sin(p.a);
const cap=x=>min(1,max(0,x));
const enamel=0x114554,coal=0x1a1b32,gilt=0xffbc44,mint=0x62ffe0,pearl=0xfff1b3;
const swatch=new Map();
function paint(n){
   const code=3*+n.spin+n.dir+1;
   if(swatch.has(code))return swatch.get(code);
   const cv=document.createElement('canvas');cv.width=640;cv.height=352;
   const b=cv.getContext('2d'),red=n.spin?'#b52c28':'#085951',ink='#212939';
   const label=(x,y,text,size,color,family='sans-serif',weight=900)=>{
      b.fillStyle=color;b.font=weight+' '+size+'px '+family;b.textAlign='center';b.fillText(text,x,y)
   };
   b.beginPath();b.roundRect(16,21,608,310,21);
   b.fillStyle='#482233';b.fill();
   b.fillStyle='#ffb345';b.beginPath();b.roundRect(22,17,596,301,20);b.fill();
   b.fillStyle='#fff1cc';b.beginPath();b.roundRect(28,19,582,290,17);b.fill();
   b.strokeStyle=red;b.lineWidth=4;b.strokeRect(44,36,551,257);
   b.fillStyle=red;b.fillRect(46,36,409,66);b.fillRect(49,233,404,54);
   b.fillStyle='#dba067';b.fillRect(456,41,4,245);
   for(let y of [22,311]){
      b.save();b.globalCompositeOperation='destination-out';
      b.beginPath();b.arc(459,y,20,0,tau);b.fill();b.restore()
   }
   label(251,85,'申  城    ·    十  七  路',43,'#fff7d2','"Songti SC",serif');
   label(252,209,n.dir<0?'◀  左  票':n.dir>0?'右  票  ▶':'正  中',90,red);
   label(251,273,'Nº   017    /    EXPRESS',32,'#fff7d2','Georgia');
   label(528,113,'快',54,ink,'serif');label(528,179,'车',54,ink,'serif');
   label(528,260,n.spin?'★':'17',67,n.spin?'#fa511b':red,n.spin?'sans-serif':'Georgia');
   b.setLineDash([9,7]);b.lineWidth=2;b.beginPath();b.moveTo(469,57);b.lineTo(469,262);b.stroke();
   const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;swatch.set(code,tex);
   return tex
}
function face(){
   const body=new Batch(),glow=new Batch();
   function diam(b,r,d,z,c){halo(b,0,0,z,r,d,c,88,'z')}
   diam(body,1.955,.122,-.042,coal);
   diam(body,1.958,.091,-.035,enamel);
   diam(body,2.12,.019,-.034,coal);
   diam(body,2.079,.035,-.021,gilt);
   diam(body,1.833,.014,-.016,gilt);
   diam(glow,1.803,.012,-.011,pearl);
   const map=(a,r,z=0)=>[r*sin(a),r*cos(a),z];
   for(let i=0;i<60;i++){
      const a=i*tau/60,z=i%5===0,d=z?.023:.009;
      body.face(map(a-d,2.014),map(a+d,2.014),map(a+d,z?1.722:1.926),map(a-d,z?1.722:1.926),z?pearl:mint);
      if(z){
         const k=i%15===0;
         body.face(map(a,2.358),map(a-.074,2.06),map(a,1.883),map(a+.074,2.06),coal);
         glow.face(map(a,2.315,.014),map(a-.059,2.06,.014),map(a,1.944,.014),map(a+.059,2.06,.014),k?pearl:gilt)
      }
   }
   for(let d of [-1,1]){
      const tri=(x,y,z)=>[x*d,y,z];
      for(let j=0;j<3;j++){
         let k=.221*j;
         body.face(tri(1.645,.213-k,-.01),tri(2.687-.172*j,.566-k,-.01),tri(2.211-.105*j,.036-k,-.01),tri(1.622,.057-k,-.01),coal);
         glow.face(tri(1.746,.178-k,.01),tri(2.558-.169*j,.47-k,.01),tri(2.159-.093*j,.057-k,.01),tri(1.752,.081-k,.01),[gilt,pearl,mint][j])
      }
   }
   return [body.mesh(pure,false),glow.mesh(pure,false)]
}
export function minutePunch(root,ink){
   const dial=new T.Group();root.add(dial);
   const [base,edge]=face();dial.add(base,edge);
   const facePaper=new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,alphaTest:.13,depthWrite:false});
   const ticket=new T.Mesh(new T.PlaneGeometry(2.67,1.4685),facePaper);
   ticket.renderOrder=4;dial.add(ticket);dial.userData.noMirror=true;
   const a=new T.Vector3(),b=new T.Vector3(),r=new T.Vector3(),v=new T.Vector3();
   function show(g,s,cam,t){
      const n=s.note,active=!!n&&!g.d.step.ready&&!s.cinema;
      dial.visible=active;
      if(!active)return;
      const {ring}=s,ttl=minuteWindow(s),p=g.p,band=goldBand(s);
      const d=hypot(ring.x-p.x,ring.y-p.y-1.02,ring.z-p.z);
      const close=cap((4.851-d)/4.77),appear=cap((s.t-s.lastRelease)*3.41);
      const open=abs(ttl)<=band;
      const accent=open?gilt:mint;
      dial.position.set(ring.x,ring.y+.154*sin(t*2.56),ring.z);
      dial.quaternion.copy(cam.quaternion);
      const m=(.984-(.134+.137*cap(abs(gapSide(ring,p))/5))*cap((.94-cam.aspect)*2.2)+.024*sin(t*4.913)+(open?.114:0)+.11*close)*appear;
      dial.scale.setScalar(m);
      if(m<.013)return;
      const map=paint(n);
      if(facePaper.map!==map){
         if(!facePaper.map)facePaper.needsUpdate=true;
         facePaper.map=map
      }
      ticket.position.set(0,.146+close*1.091,.044);
      ticket.rotation.set(.077*sin(t*5.27),.33*cos(t*3.81),-.135+.071*sin(t*2.7));
      ticket.scale.setScalar((1-.436*close)*(open?1.107:1));
      facePaper.opacity=1-.421*close;
      const x=cam.quaternion;
      a.set(1,0,0).applyQuaternion(x);b.set(0,1,0).applyQuaternion(x);
      r.copy(dial.position);
      const point=(k,f,height=.081)=>{
         v.copy(r).addScaledVector(a,sin(k)*m*f).addScaledVector(b,cos(k)*m*f);
         return [v.x,v.y+height,v.z]
      };
      const end=cap((s.t-n.open)/max(.02,n.beat-n.open));
      for(let i=0;i<48;i++){
         let a=i/48*tau,b=(i+.918)/48*tau;
         let hot=i<end*48;
         ink(point(a,2.198),point(b,2.198),point(b,hot?2.326:2.247),point(a,hot?2.326:2.247),hot?accent:0xffffff,hot?.954:.537);
         if(open)ink(point(a,2.134),point(b,2.134),point(b,2.689),point(a,2.689),gilt,.34,0)
      }
      for(let i=0;i<6;i++){
         let d=t*1.614+i*tau/6;
         ink(point(d,2.777),point(d-.042,2.552),point(d,2.443),point(d+.042,2.552),pearl,.77)
      }
      if(n.spin){
         for(let i=0;i<5;i++){
            const k=i*tau/5;
            const p=(a,f)=>{const q=point(a,f);q[1]+=m*1.23+.18*close;return q};
            ink(p(k,.514),p(k+PI/5,.207),p(0,0),p(k-PI/5,.207),0xffab20,1);
            ink(p(k,.347),p(k+PI/5,.136),p(0,0),p(k-PI/5,.136),pearl,1)
         }
      }
   }
   function dispose(){facePaper.dispose()}
   return {show,dispose,dial}
}
