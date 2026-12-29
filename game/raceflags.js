import * as T from 'three';
import {Batch,lit,flat} from './scenery';
import {fit} from './county';
const {sin,cos,max,min,abs,atan,PI,sign}=Math;
const cream=0xfff4cd,ink=0x1a1832,rush=0xf5483b,acid=0x60fff4,gold=0xffbd34,ice=0xe0fff6,sky=0x406089;
function signboard(title,sub,w,h,end=false){
    let t=document.createElement('canvas');t.width=1024;t.height=160;
    let c=t.getContext('2d');
    c.fillStyle='#17172e';c.fillRect(0,0,t.width,t.height);
    c.fillStyle=end?'#f4473d':'#25405f';
    c.beginPath();c.moveTo(186,0);c.lineTo(914,0);c.lineTo(832,160);c.lineTo(106,160);c.fill();
    c.fillStyle='#fffbe1';c.textAlign='center';
    c.font='900 italic 92px "PingFang SC",sans-serif';
    c.fillText(title,518,100,573);
    c.fillStyle=end?'#fffadd':'#67ffea';
    c.font='900 27px Arial,sans-serif';c.fillText(sub,510,141,515);
    for(let i=0;i<3;i++)for(let side of [-1,1]){
       let x=side<0?76-i*31:934+i*31;
       c.fillStyle=i===0?'#fef2c0':i===1?'#ffa944':'#fd503e';
       c.beginPath();c.moveTo(x-side*32,133);c.lineTo(x+side*5,76);c.lineTo(x-side*29,23);
       c.lineTo(x-side*5,23);c.lineTo(x+side*30,77);c.lineTo(x-side*7,133);c.fill()
    }
    let map=new T.CanvasTexture(t);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,side:T.DoubleSide}))
}
function place(obj,p){
   obj.position.set(p.x,p.y,p.z);
   obj.rotation.set(atan(p.slope),-p.a,atan(p.roll),'YXZ');
   return obj
}
function arch(map,m,index,total){
    let p=map.locate(m,0,true),finish=index===total,start=index===0,end=finish||start;
    let post=new T.Group(),a=new Batch(),b=new Batch();
    let w=min(p.w-.336,7.42),span=1.44*w,h=end?5.436:4.831;
    if(!end)span*=.743;
    let ink1=finish?gold:start?rush:acid;
    for(let side of [-1,1]){
       const v=side*w;
       a.box(v,.344,0,.563,.778,.845,ink);
       a.box(v,.927,0,.433,.518,.588,ink1);
       for(let k of [-1,1])a.rod(v,.72,.223*k,v,h+.463,.223*k,.114,.047,sky,5);
       for(let j=0;j<8;j++){
          let y=.64+j*.554;
          a.rod(v,y,(j%2?-.22:.22),v,y+.554,(j%2?.22:-.22),.042,.042,cream,4)
       }
       b.box(v,2.9,.267,.086,4.407,.05,ink1);
       b.box(v,3.412,.26,.231,1.4,.071,ink);
       for(let j=0;j<=4;j++){
           b.box(v,2.83+j*.276,.303,.15,.164,.064,j===0?cream:ink1)
       }
       a.rod(v,3.657,0,v-side*1.624,h-.104,0,.112,.081,ink,7);
       a.box(v,h+.326,0,.466,.411,.59,ink);
       b.box(v,h+.616,0,.323,.221,.391,ink1)
    }
    a.box(0,h,0,w*2+.52,.388,.732,ink);
    b.box(0,h-.217,.385,w*2+.31,.097,.068,ink1);
    a.box(0,h+.292,0,w*2+.437,.272,.553,rush);
    b.box(0,h+.5,.316,w*2+.461,.142,.098,cream);
    let name=finish?'终点  FINISH':start?'江南公路赛':'S  /  '+String(index).padStart(2,'0');
    let slab=signboard(name,finish?'07    •    THE   FINISH   LINE':start?'S H E N C H E N G     •     S P R I N T':'J I A N G N A N     •     S P L I T',span,span*.156,end);
    slab.position.set(0,h+.256,.424);post.add(slab);
    for(let r=0;r<2;r++)for(let j=0;j<28;j++)b.box(w*(j+.5)/14-w,.077,-.18+r*.361,w/14,.034,.361,(r+j)%2?(finish?cream:ink1):ink);
    if(end)for(let side of [-1,1]){
       for(let row of [0,1]){
          let z=-(row?12:5);
          if(finish)z=-z;
          let u=map.locate(m-z,2.07*side,true);
          const bracket=new Batch();
          bracket.box(0,.084,-1.47,2.64,.033,.19,cream);
          bracket.box(-1.231,.084,-1,.169,.034,1.051,cream);
          bracket.box(1.231,.084,-1,.169,.034,1.051,cream);
          let mesh=place(bracket.mesh(flat,false),u);post.userData.extras??=[];post.userData.extras.push(mesh)
       }
    }
    post.add(a.mesh(lit,false),b.mesh(flat,false));
    return place(post,p)
}
function pennants(map,marks){
   const a=new Batch(),g=new Batch();
   const vector=(p,dx,dy,dz=0)=>[p.x-p.fz*dx-p.fx*dz,p.y+dy+p.roll*dx,p.z+p.fx*dx-p.fz*dz];
   for(let [i,m] of marks.entries()){
      for(let d of [-44,-29,-16,-7,8,17,31,48]){
         if(m+d<.91||m+d>map.length-1)continue;
         for(let side of [-1,1]){
            let u=map.locate(m+d),p=map.locate(m+d,(u.w-.22)*side,true);
            let h=2.56+(.226*(d%3))+Number(i===0||i===marks.length-1)*.65;
            let edge=(dx,dy,dz)=>vector(p,dx*side,dy,dz);
            a.rod(...edge(0,-.06,0),...edge(0,h,0),.063,.039,ink,6);
            a.rod(...edge(0,h,0),...edge(.331,h+.421,-.01),.03,.021,cream,5);
            g.face(edge(.03,h,0),edge(.398,h+.388,-.05),edge(.798,h+.348,-.26),edge(.716,h-.128,-.282),cream);
            g.face(edge(.03,h,0),edge(.716,h-.128,-.282),edge(.479,h-1.673,-.195),edge(.03,h-1.445,0),side===1?rush:0x136e91);
            for(let j=0;j<3;j++){
               let y=h-.388-.274*j,u=.574-.049*j;
               g.face(edge(.142,y,0),edge(u,y+.163,-.215),edge(u,y+.028,-.215),edge(.142,y-.139,0),j===2?gold:cream)
            }
            g.rod(...edge(0,.04,0),...edge(0,.69,0),.1,.073,side===1?gold:acid,5)
         }
      }
   }
   // Advance warnings on the outside of sharp turns.
   for(let bend of map.alerts){
      if(abs(bend.theta)<.514)continue;
      for(let offset of [-4.29,.1,4.49]){
         let m=bend.s+offset;
         if(m<4||m>map.length-3||marks.some(x=>abs(x-m)<5.1))continue;
         let signTurn=sign(bend.k),u=map.locate(m),point=map.locate(m,-signTurn*(u.w-.284),true);
         let q=map.locate(m-7);
         point.a=Math.atan2(point.x-q.x,q.z-point.z);point.fx=sin(point.a);point.fz=-cos(point.a);
         let at=(x,y,z)=>vector(point,x*signTurn,y,z);
         a.rod(...at(0,0,0),...at(0,1.14,0),.053,.045,ink,5);
         g.face(at(-.547,.71,0),at(.547,.71,0),at(.547,1.55,0),at(-.547,1.55,0),ink);
         let c=abs(bend.k)>.061?0xff6248:gold;
         for(let dx of [-.337,.104]){
           g.face(at(dx,.8,.041),at(dx+.194,.8,.041),at(dx+.412,1.13,.041),at(dx+.21,1.13,.041),c);
           g.face(at(dx+.21,1.13,.041),at(dx+.412,1.13,.041),at(dx+.194,1.46,.041),at(dx,1.46,.041),c)
         }
      }
   }
   return [a.mesh(lit,false),g.mesh(flat,false)]
}

function buffer(capacity){
    let geo=new T.BufferGeometry();
    let a=new Float32Array(capacity*12),c=new Float32Array(capacity*12),idx=[];
    let pos=new T.BufferAttribute(a,3).setUsage(T.DynamicDrawUsage),col=new T.BufferAttribute(c,3).setUsage(T.DynamicDrawUsage);
    geo.setAttribute('position',pos);geo.setAttribute('color',col);
    for(let i=0;i<capacity;i++){let k=i*4;idx.push(k,k+1,k+2,k,k+2,k+3)}
    geo.setIndex(idx);geo.setDrawRange(0,0);
    let material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.813,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1.65,polygonOffsetUnits:-1});
    let mesh=new T.Mesh(geo,material);mesh.frustumCulled=false;mesh.renderOrder=4;
    let n=0;
    function put(point,color,scale){
       const i=n*3;
       a[i]=point[0];a[i+1]=point[1];a[i+2]=point[2];c[i]=color.r*scale;c[i+1]=color.g*scale;c[i+2]=color.b*scale;n++
    }
    function quad(p,q,r,s,color,scale=1){
       if(n>=capacity*4)return;
       put(p,color,scale);put(q,color,scale);put(r,color,scale);put(s,color,scale)
    }
    function update(){
       geo.setDrawRange(0,n*1.5);pos.needsUpdate=true;col.needsUpdate=true;
       mesh.visible=n>0;n=0
    }
    return {quad,update,mesh}
}
function guidance(){
   const band=buffer(238),wake=buffer(96),red=new T.Color(0xff3d34),yellow=new T.Color(0xffb91c),clear=new T.Color(0x49faf2),white=new T.Color(0xfeffce);
   const edge=(v,u,h=.142)=>[v.x-v.fz*u,v.y+v.roll*u+h,v.z+v.fx*u];
   const lead=(p,q,l,r,c,e,v=.135)=>band.quad(edge(p,l,v),edge(p,r,v),edge(q,r,v),edge(q,l,v),c,e);
   const stroke=(p,q,l,r,c,e,h)=>wake.quad(edge(p,l,h),edge(p,r,h),edge(q,r,h),edge(q,l,h),c,e);
   function draw(s,player,t,enabled){
       const a=s.map,step=1.478,start=max(0,s.km+1.816),speed=max(0,player.speed);
       const end=min(start+68+min(speed*1.28,68),a.length-.427);
       if(enabled){
           let v=a.locate(start),next=Math.ceil(start/6.677)*6.677;
           for(let u=start+step;u<=end;u+=step){
              let l=a.at(u,'limit'),p=a.locate(u);
              const c=l<speed-2.771||l<14.54?red:l<24.52||l<speed+1.37?yellow:clear;
              let e=fit((end-u)/11.723,.16,1)*(.89+.162*sin(u*.431-t*5.6));
              lead(v,p,-.058,.058,c,e);
              if(u>=next&&u+1.35<end){
                 let w=a.locate(next-.37),y=a.locate(next+1.734);
                 for(let side of [-1,1]){
                    band.quad(edge(w,.775*side,.168),edge(w,.476*side,.168),edge(y,0,.168),edge(y,.12*side,.168),c,e*1.363);
                    band.quad(edge(w,.447*side,.172),edge(w,.383*side,.172),edge(y,0,.172),edge(y,.024*side,.172),white,e*1.383)
                 }
                 next+=6.677
              }
              v=p
           }
       }
       band.update();
       if(s.draft>0&&s.tow&&s.charge<1&&enabled){
           let o=s.tow,behind=o.distance-s.km;
           const length=max(1,behind-3.204);
           for(let side of [-1,1]){
              for(let i=0;i<12;i++){
                 const f=(t*1.157+i/12)%1,u=f*length;
                 if(u<.521)continue;
                 let p=a.locate(o.distance-u-1.994,o.lane),q=a.locate(o.distance-u-2.291-length*.038,o.lane);
                 let x=side*(.771+f*.27+.043*sin(t*6.16+f*11.1)),e=sin(f*PI);
                 stroke(p,q,x,x+.04*side,white,e,.387+f*.132);
                 stroke(p,q,x+.157*side,x+.241*side,clear,e,.214+f*.117)
              }
           }
       }
       wake.update()
   }
   return {draw,band:band.mesh,wake:wake.mesh}
}
export function raceScenery(scene){
    const root=new T.Group(),fixed=new T.Group(),guide=guidance();
    root.visible=false;scene.add(root);
    root.add(fixed,guide.band,guide.wake);
    let label='',s=null;
    function start(state,j){
       s=state;root.visible=true;
       if(j.id===label)return;
       fixed.traverse(o=>{
          if(!o.isMesh)return;
          o.geometry.dispose();if(o.material.map){o.material.map.dispose();o.material.dispose()}
       });
       fixed.clear();label=j.id;
       const map=s.map,marks=[0,...map.cuts];
       for(let [i,v] of marks.entries()){
          let gate=arch(map,v,i,marks.length-1);fixed.add(gate);
          if(gate.userData.extras)fixed.add(...gate.userData.extras)
       }
       fixed.add(...pennants(map,marks))
    }
    function stop(){root.visible=false;s=null}
    function draw(g){if(s&&root.visible)guide.draw(s,g.p,g.time,g.book.save.settings.guidance&&s.off<1.226)}
    return {start,stop,draw,root}
}
