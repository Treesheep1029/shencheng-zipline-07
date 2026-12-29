// Three streaming meshes for screen-printed brushwork, warnings and sparks.
// All coordinates are in stage space (x,z from world, +y relative to deck).
import * as T from 'three';
import {random} from './scenery';
const {PI,cos,sin,abs,min,max,hypot,sqrt,exp}=Math,tau=PI*2;
const fixed=x=>max(0,min(1,x));
const sun=0xffad28,cream=0xfff7c7,azure=0x39ecff,flame=0xff412c,red=0xff153a,ink=0x160f28,jade=0x42ffb6,pink=0xff7fc6;
const palette=new Map();
function streamed(root,order,maxV,glow=false){
 const g=new T.BufferGeometry();
 const verts=new T.BufferAttribute(new Float32Array(maxV*3),3).setUsage(T.DynamicDrawUsage);
 const color=new T.BufferAttribute(new Float32Array(maxV*4),4).setUsage(T.DynamicDrawUsage);
 g.setAttribute('position',verts);g.setAttribute('color',color);
 let n=0;
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,blending:glow?T.AdditiveBlending:T.NormalBlending,depthWrite:false,forceSinglePass:true,toneMapped:false});
 const mesh=new T.Mesh(g,mat);mesh.frustumCulled=false;mesh.renderOrder=order;mesh.userData.noMirror=true;
 root.add(mesh);
 function v(p,c,k){
    verts.setXYZ(n,p[0],p[1],p[2]);
    let t=p[3]??k;
    color.setXYZW(n,c.r,c.g,c.b,t);n++
 }
 function q(a,b,d,e,h,alpha=1){
    if(n>maxV-6||alpha<=0)return;
    let c=palette.get(h);
    if(!c){c=new T.Color(h);palette.set(h,c)}
    v(a,c,alpha);v(b,c,alpha);v(d,c,alpha);
    if(e){v(d,c,alpha);v(e,c,alpha);v(a,c,alpha)}
 }
 function arc(o,y,r,w,col,alpha=.96,a=0,len=tau,bend=0){
    if(r<.012||w===0||alpha<=0)return;
    let n=max(6,Math.ceil((abs(len)/tau)*min(94,22+6*r)));
    let x=o.x,z=o.z;
    let u,v;
    for(let j=0;j<=n;j++){
       let h=a+j/n*len,dy=y+sin(h)*bend,l=sin(h),m=-cos(h);
       let p=[x+l*r,dy,z+m*r],i=[x+l*(r-w),dy,z+m*(r-w)];
       if(j)q(u,p,i,v,col,alpha);
       u=p;v=i
    }
 }
 function shade(o,r,a){
    let y=.024;
    for(let i=0;i<18;i++){
       let t=i*tau/18,j=t+tau/18;
       q([o.x,y,o.z,a],[o.x+cos(t)*r,y,o.z+sin(t)*r*.72,0],[o.x+cos(j)*r,y,o.z+sin(j)*r*.72,0],null,0x060414)
    }
 }
 function strip(from,to,w,col,alpha=1,end=w){
   const dx=to[0]-from[0],dz=to[2]-from[2],l=hypot(dx,dz)||1;
   let u=dz/l,v=-dx/l;
   q([from[0]-u*w,from[1],from[2]-v*w],[from[0]+u*w,from[1],from[2]+v*w],
     [to[0]+u*end,to[1],to[2]+v*end],[to[0]-u*end,to[1],to[2]-v*end],col,alpha)
 }
 function finish(){
    mesh.visible=n>0;
    if(n){
       g.setDrawRange(0,n);
       verts.clearUpdateRanges();verts.addUpdateRange(0,n*3);
       color.clearUpdateRanges();color.addUpdateRange(0,n*4);
       verts.needsUpdate=color.needsUpdate=true
    }
    n=0
 }
 return {mesh,arc,q,strip,finish,shade}
}
function alert(s,o,c,b){
 const {type,r,a,src,u,live}=c;
 let v=live?.24:1,t=type==='heal'?jade:type==='steal'?sun:red,H=.042+o.id%8*.0013;
 let hot=u>.723?cream:0xffbc72;
 let fill=(.144+.141*u)*v;
 let l=(q,h=H)=>[q.x,h,q.z];
 function disk(p,r){
    b.arc(p,H,r,r,t,fill);
    b.arc(p,H+.006,r,.079,t,.993*v);
    b.arc(p,H+.009,r*(1-u),.049,hot,.942*v);
    if(r<5)for(let i=0;i<4;i++)b.arc(p,H+.02,r-.135,.092,hot,.863*v,i*PI/2-.11,.22)
 }
 if(type==='rush'||type==='bolt'){
    let end=c.end;
    b.strip(l(src),l(end),r,t,fill);
    for(let j of [-1,1]){
       let m=(o,d)=>[o.x+d*cos(a),H+.009,o.z+d*sin(a)];
       b.strip(m(src,r*j),m(end,r*j),.042,red,.926*v);
       b.strip(m(src,r*j*(1-u)),m(end,r*j*(1-u)),.031,hot,.874*v)
    }
    for(let j=.78+(s.now*2.34)%1.78;j<c.span-.31;j+=1.78){
       let x=src.x+j*sin(a),z=src.z-j*cos(a);
       let f=(d,e)=>[x+cos(a)*d+sin(a)*e,H+.02,z+sin(a)*d-cos(a)*e];
       b.q(f(-.42,-.12),f(0,.14),f(.42,-.12),f(0,.039),cream,.657*v)
    }
 }else if(type==='claw'||type==='fan'){
    b.arc(src,H,r,r,t,fill,a-c.span,2*c.span);
    b.arc(src,H+.013,r,.081,t,.911*v,a-c.span,2*c.span);
    b.arc(src,H+.022,r*(1-u),.055,hot,.763*v,a-c.span,2*c.span);
    for(let i of [-1,1]){
       let d=a+i*c.span;
       b.strip(l(src),[src.x+r*sin(d),H,src.z-r*cos(d)],.036,t,.957*v)
    }
 }else if(type==='ring'){
    b.arc(src,H,1+u*1.54,.089,red,.941*v);
    b.arc(src,H,r,.073,flame,.867*v);
    b.arc(src,H,1+u*1.54,1.33,red,.247*v)
 }else if(type==='steal'){
    b.strip(l(o),l(s.site),.091,sun,.989);
    disk(s.site,1.28)
 }else if(type==='heal'){
    b.arc(src,H,min(2,r),.07,jade,v);
    b.arc(src,H,1.99,2,jade,.24*v);
    for(let z of s.foes)if(z!==o&&z.hp>0)b.strip(l(o),l(z),.05,jade,.713)
 }else for(let m of c.areas)disk(m,r)
}
function layout(s,b){
 const p=s.p;
 b.shade(p,1.44+p.h*.11,.96/(1+p.h*.21));
 for(let o of s.foes){
    if(o.hp<=0)continue;
    b.shade(o,o.r*1.98,o.big?.94:.847);
    if(o.cue)alert(s,o,o.cue,b);
    if(o===s.target){
       let r=o.r+.38;
       b.arc(o,.067,r,.034,s.link?.o===o?sun:azure,.873);
       for(let i=0;i<4;i++){
          let a=s.now*1.18+i*PI/2;
          b.arc(o,.086,r+.087,.068,s.link?.o===o?sun:cream,.924,a,.526)
       }
    }
 }
 b.arc(p,.051,.691,.034,azure,.784,p.a-.69,1.38);
 let f=(u,v)=>[p.x+sin(p.a)*u+cos(p.a)*v,.054,p.z-cos(p.a)*u+sin(p.a)*v];
 b.q(f(.951,0),f(.65,.227),f(.72,0),f(.65,-.227),cream);
 for(let o of s.ripples)if(o.r>0){
   b.arc(o,.166,o.r+.21,.349,flame,.722);
   b.arc(o,.239,o.r,.127,cream,.966)
 }
 if(s.light!==null){
    b.arc(s.site,.064,1.41,.142,s.light>30?jade:flame,.93,0,tau*s.light*.01)
 }
}
function slash(b,o,r,span,tilt,mid,h,col,w,opacity=1,lift=0){
    let f=(q,k)=>{
      let a=mid+(q-.5)*span,t=sin(PI*q),radius=r-k*t*w;
      return [o.x+sin(a)*radius,h+tilt*sin(a-mid)*radius+(q-.5)*lift,o.z-cos(a)*radius,opacity*(.473+.527*t)]
    };
    let u=f(0,0),v=f(0,1);
    for(let j=1;j<=26;j++){
       let p=f(j/26,0),t=f(j/26,1);
       b.q(u,p,t,v,col);u=p;v=t
    }
}
function tether(s,face,b,o){
 let p=s.p,act=p.act,h=p.hook,q=s.link;
 let t=h?.post||((act?.kind==='zip'||act?.kind==='pull'||act?.kind==='throw')&&act.o?.hp>0?act.o:q?.o);
 if(!t)return;
 let end=h?t.h-.42:t.h+t.def.reach,hook=!!h||act&&act.kind==='zip';
 let heat=q?sun:hook?azure:0xff8258;
 const from=face;
 let u=!act||h||q?1:fixed(act.u*6.5);
 const d=hypot(t.x-from[0],t.z-from[2]);
 let lax=(q?.t>=.01?.22:0)+.223*sin(u*PI)+.021*d;
 let at=(v,z=0)=>{
    let x=u*v,slack=sin(PI*v);
    return [from[0]+(t.x-from[0])*x,from[1]+(end-from[1])*x-lax*slack+z,from[2]+(t.z-from[2])*x]
 };
 let r=.021+A(s.now*15)*.006;
 let a=at(0),n=13;
 for(let j=1;j<=n;j++){
    let k=at(j/n);
    b.strip(a,k,r*3.19,heat,.394);b.strip(a,k,r,cream,1);
    b.q([a[0],a[1]-r,a[2]],[k[0],k[1]-r,k[2]],[k[0],k[1]+r,k[2]],[a[0],a[1]+r,a[2]],heat,.972);
    a=k
 }
 for(let j=0;j<2;j++){
    let f=(j*.5+s.now*2.312)%1;
    b.strip(at(f),at(min(1,f+.096)),.092,cream,.941,.012)
 }
 if(q?.o){
    for(let i of [-1,1])b.arc(t,end-.26,(t.r+.188),.037,sun,.92,i+s.now*4,3.68,i*.32)
 }
}
const A=x=>.5+.5*sin(x);
export function paperStorm(g,root){
 const warning=streamed(root,5,39402),pigment=streamed(root,6,27888),light=streamed(root,7,32832,true);
 const rnd=random(97389),temp=new T.Vector3(),bit=[],burst=[],wave=[],sparks=[],trace=[];
 let tick=0,clock=0;
 function paper(o,n,s,air=1,burst=false){
   const len=g.book.save.settings.soften?.5:1;
   let x=o.x,y=(o.h||0)+(o.def?.reach||.6),z=o.z;
   for(let i=0;i<n*len;i++){
      let a=rnd()*tau,v=(.31+rnd()*.83)*s;
      let size=(.034+rnd()*.097)*(burst?1.387:1);
      bit.push({x,y,z,vx:v*sin(a),vy:air*(.98+6.13*rnd()),vz:-v*cos(a),c:[sun,cream,o.def?.tone??red,o.def?.tone??azure][i%4],size,
        a,turn:(rnd()-.52)*13,flip:6+9*rnd(),born:clock,life:.646+rnd()*.862})
   }
 }
 function fan(o,tag,n){
    const big=o.big?1.39:1,rad=tag==='gold'?sun:tag==='blue'?azure:tag==='red'?flame:cream;
    for(let i=0;i<n;i++){
       const a=i*tau/n+.16*rnd(),r=(.716+rnd()*1.373)*big;
       sparks.push({x:o.x,y:(o.h||0)+(o.def?.reach||.89),z:o.z,angle:a,r,col:i%2?rad:cream,born:clock,life:.151+rnd()*.15,w:.041+rnd()*.074})
    }
 }
 function event(k,o){
    if(k==='enter')paper(o,17,2.93,.51);
    if(k==='smack'){
       let q=o.o;
       paper(q,o.hard?13:6,3.15,1);
       fan(q,o.blocked?'blue':'gold',o.hard?14:8);
       burst.push({born:clock,o:{x:q.x,z:q.z,h:q.h+q.def.reach},r:(o.hard?1.83:.931),c:o.blocked?azure:cream})
    }
    if(k==='cut'){paper(o,o.big?87:32,o.big?8.91:5.83,1.37,true);fan(o,'gold',21)}
    if(k==='pulse'||k==='steal'||k==='parry'||k==='land'||k==='jump'){
       let q=o.p||o;
       let r=o.r||2,tag=o.tag||k;
       wave.push({x:q.x,z:q.z,r,tag,born:clock,span:tag==='bloom'?1.11:k==='pulse'?.465:.34});
       if(k==='parry'){fan(q,'blue',21);paper(q,20,4.41,.616)}
       if(k==='pulse'&&tag!=='green')paper(q,tag==='bloom'?92:26,tag==='bloom'?15:5.91,.7,true)
    }
    if(k==='hurt')fan(o.p,'red',13);
    if(k==='win')paper(o,66,7.15,1.26,true);
    if(k==='strike'){
       let {o:q,c}=o;
       if(c.type==='rain'||c.type==='pincer'||c.type==='hop'){
          for(let r of c.areas){paper({...r,def:q.def},18,r.r*1.92,.893);wave.push({...r,tag:'red',born:clock,span:.418})}
       }
    }
 }
 function animate(s,cam,marks=true){
   let t=s.now;
   clock=t;
   let p=s.p,a=p.act,dt=t-tick;
   const b=pigment,l=light;
   for(let lane of [b,warning,l])lane.mesh.position.y=s.site.y;
   if(marks)layout(s,warning);
   if(dt>.009){
      let latest=trace[0];
      if(!latest||hypot(latest.x-p.x,latest.z-p.z,latest.h-p.h)>.12)
        trace.unshift({x:p.x,z:p.z,h:p.h,born:t});
      tick=t
   }
   while(trace.length>0&&(trace.length>18||trace.at(-1).born<t-.214))trace.pop();
   if(trace.length>2){
      let boost=p.guard>0||p.hook||a?.chase||a?.kind==='zip';
      let col=boost?azure:0xff944a;
      let w=boost?.268:.083;
      for(let j=1;j<trace.length;j++){
         let x=trace[j-1],y=trace[j],alpha=.43*fixed(1-(t-y.born)/.214);
         for(let i=0;i<2;i++){
            let h=i===0?.499:1.052;
            l.strip([x.x,x.h+h,x.z],[y.x,y.h+h,y.z],w,col,alpha,w*.951)
         }
      }
   }
   g.ped.userData.offHand.getWorldPosition(temp);
   tether(s,[temp.x,temp.y-s.site.y,temp.z],l);
   if(a){
      let k=a.kind,u=a.u,v=sin(PI*u),star=k==='bloom';
      if(k==='slip')slash(l,p,1.242,.376+v*3.72,.036,p.a+PI+u*.851,p.h+.51,azure,.41,v);
      if(a.no!=null||k==='sweep'||k==='rise'||k==='throw'){
         let wide=k==='sweep'||k==='round'||k==='twirl'||k==='throw',up=k==='rise'||k==='palm';
         let mag=sin(PI*fixed((u-.052)/.855));
         let r=(wide?2.53:2.05)*(.44+.56*mag);
         let tilt=up?.62:wide?.13:.33,mid=a.a+(k==='left'?-1:1)*(u-.48)*(wide?4.871:2.521);
         let span=wide?4.449:2.378;
         let h=p.h+(k==='sweep'?.49:1.086);
         slash(b,p,r,span,tilt,mid,h,0xb82d47,.46,.856*mag);
         slash(l,p,r+.04,span,tilt,mid,h,a.pure?azure:sun,.241,.944*mag);
         slash(l,p,r+.06,span,tilt,mid,h,cream,.078,mag);
         slash(l,p,r*1.072,span*.718,tilt,mid,h+.094,cream,.052,.836*mag);
         slash(l,p,r*.83,span*.852,tilt,mid,h-.024,azure,.068,.638*mag)
      }
      if(star){
         for(let j=0;j<7;j++){
            let h=p.h+.179+.243*j;
            slash(l,p,.51+v*(1.3+.242*j),5.06,.041+.031*j,a.a+u*8+j,h,j%2?azure:cream,.144,v)
         }
      }
   }
   if(s.power>=100||s.echo>0){
      for(let j=0;j<11;j++){
         let d=s.now*1.36+1.61*j,q=(s.now*1.345+j*.149)%1;
         let x=p.x+.56*cos(d),z=p.z+.56*sin(d),h=p.h+.23+q*1.636;
         l.q([x,h+.143,z],[x+.065,h,z+.038],[x,h-.161,z],[x-.065,h,z-.038],sun,sin(q*PI))
      }
   }
   for(let q of s.foes){
      if(q.hp<=0)continue;
      let c=q.cue;
      if(q.guard>0){
         let t=s.now*1.773;
         for(let i=0;i<q.guard;i++){
            let a=t+tau*i/q.guard;
            slash(b,q,q.r+.237,1.416,.04,a,q.h+.61,0x267abe,.121,.699,.381);
            slash(l,q,q.r+.246,1.46,.04,a,q.h+.61,azure,.042,.934,.381)
         }
      }
      if(!c)continue;
      let col=c.type==='heal'?jade:c.type==='steal'?sun:flame;
      if(c.type==='steal'||c.type==='heal'){
         let lamp=c.type==='steal'?s.site:q;
         l.arc(lamp,.29,1.26,.047,col,.947,t*2,4,.147);
         l.arc(lamp,.474,1.092,.069,col,.921,t*2+3,4,-.147);
         if(c.type==='steal')l.strip([q.x,q.h+q.def.reach,q.z],[lamp.x,1.27,lamp.z],.047,sun,.735)
      }else if(c.type==='rain'||c.type==='hop'||c.type==='pincer'){
         for(let spot of c.areas){
            let h=c.live?.13:6.4*(1-c.u*c.u);
            l.arc(spot,h,spot.r*.586,.094,col,.816);
            l.arc(spot,h+.197,spot.r*.414,.035,cream,.772);
            if(c.type==='rain'){
               for(let j=0;j<6;j++){
                  let d=j*PI/3+t*2,x=spot.x+.23*spot.r*cos(d),z=spot.z+.23*spot.r*sin(d);
                  b.q([x,h,z],[x+.139,h+.63,z+.071],[x,h+1.13,z],[x-.146,h+.69,z-.083],red,.751)
               }
            }
         }
      }
      if(c.live&&c.type==='bolt'){
         for(let w of [.16,.47])l.strip([c.src.x,q.h+.975,c.src.z],[c.end.x,.7,c.end.z],w,w<.2?cream:red,.914)
      }
      if(c.live&&['fan','claw'].includes(c.type)){
         let v=fixed((c.t-c.dur)/.235);
         slash(l,c.src,c.r*(.45+.55*v),2*c.span,.075,c.a,.973,red,.345,1-v);
         slash(l,c.src,c.r*(.41+.55*v),2*c.span,.075,c.a,.982,cream,.107,1-v)
      }
   }
   for(let i=wave.length-1;i>=0;i--){
      let q=wave[i],u=(t-q.born)/q.span;
      if(u>=1){wave.splice(i,1);continue}
      let col=q.tag==='red'||q.tag==='steal'?flame:q.tag==='blue'||q.tag==='parry'?azure:q.tag==='green'?jade:sun;
      let r=q.r*(1-(1-u)**2),a=1-u;
      let bloom=q.tag==='bloom';
      l.arc(q,.27,r,bloom?.9:.234,col,a*.824);
      b.arc(q,.231,r,.131,cream,a*.87);
      l.arc(q,.312,r*.822,.106,col,a*.556);
      if(bloom){
         for(let j=0;j<14;j++)slash(l,q,r*.843,1.44,.035,j*PI/7+t,1+.572*cos(j*PI/7),j%2?azure:cream,.366,a)
      }
   }
   for(let i=bit.length-1;i>=0;i--){
      let q=bit[i],d=t-q.born,u=d/q.life;
      if(u>=1){bit.splice(i,1);continue}
      let v=(1-exp(-2.821*d))*.354,s=q.size*(1-u*u);
      let y=max(.065,q.y+q.vy*d-7.21*d*d),x=q.x+q.vx*v,z=q.z+q.vz*v;
      let a=q.a+d*q.turn,f=q.flip*d,dx=s*cos(a),dy=s*sin(f)*1.55,dz=s*sin(a);
      b.q([x-dx,y,z-dz],[x+dz,y+dy,z-dx],[x+dx,y,z+dz],[x-dz,y-dy,z+dx],q.c,.933)
   }
   let m=cam.matrixWorld.elements;
   for(let i=sparks.length-1;i>=0;i--){
      let q=sparks[i],u=(t-q.born)/q.life;
      if(u>=1){sparks.splice(i,1);continue}
      const f=(x,y)=>{
         let v=cos(q.angle)*x-sin(q.angle)*y,w=sin(q.angle)*x+cos(q.angle)*y;
         return [q.x+m[0]*v+m[4]*w,q.y+m[1]*v+m[5]*w,q.z+m[2]*v+m[6]*w]
      };
      let x=q.r*(.171+.752*sqrt(u)),r=q.r*(.623-u*.536),w=q.w*(1-u);
      l.q(f(x-r*.314,0),f(x,w),f(x+r,0),f(x,-w),q.col,.931);
      b.q(f(x,-w*.64),f(x+r,0),f(x+.076,-w*1.533),null,ink,.811)
   }
   for(let i=burst.length-1;i>=0;i--){
      let f=burst[i],u=(t-f.born)/.243;
      if(u>=1){burst.splice(i,1);continue}
      let r=f.r*(.561+u*.719);
      l.arc(f.o,f.o.h,r,r*.146,f.c,(1-u)*.79,0,tau,r*.471)
   }
   b.finish();light.finish();warning.finish()
 }
 function hide(){warning.mesh.visible=false}
 function clear(){bit.length=burst.length=wave.length=sparks.length=trace.length=0;clock=tick=0}
 return {animate,hide,event,clear}
}
