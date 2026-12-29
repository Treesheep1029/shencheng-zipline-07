import * as T from 'three';
import {borrowCity} from './tracking';
import {positionAt,floorAt,opening,skylight} from './tracery';
import {MINX,MAXX,RIM as MINZ,MAXZ} from './topo';
import {gateAt} from './gates';
import {clamp} from './scenery';
import {$,one,all,cls,html,cap,pad,set,icon,style} from './design';
const {cos,sin,abs,min,max,atan2,hypot,PI,round,ceil}=Math;
const vec=()=>new T.Vector3();
const ink=[0x63f9f8,0xffcf51,0xf8508a,0xffffff];
function gates(g){
   const root=new T.Group(),mat=c=>new T.MeshBasicMaterial({color:c,depthTest:true,depthWrite:false,transparent:true,opacity:.926});
   let assets=[],bb=new T.Object3D(),c=new T.Color(),tmp=vec(),up=new T.Vector3(0,1,0);
   function instances(geometry,material,count=32){
     const out=new T.InstancedMesh(geometry,material,count);out.count=0;
     out.frustumCulled=false;root.add(out);assets.push(out);return out
   }
   const rings=instances(new T.TorusGeometry(1,.049,6,40),mat(0xffffff));
   const tubes=instances(new T.CylinderGeometry(1,1,1,6),mat(0xffffff));
   const arrows=instances(new T.ConeGeometry(1,2.52,6),mat(0xffffff),300);
   const ped=instances(new T.CylinderGeometry(1,1,1,7),mat(0xffffff));
   const foot=instances(new T.TorusGeometry(1,.085,6,21),mat(0xffffff));
   function update(mesh,hue){
      let i=mesh.count++;bb.updateMatrix();mesh.setMatrixAt(i,bb.matrix);mesh.setColorAt(i,c.setHex(hue))
   }
   function rod(mesh,a,b,w,color){
      tmp.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
      let l=tmp.length();if(l<.1)return;
      bb.scale.set(w,l,w);bb.position.set(...a).addScaledVector(tmp,.5);
      bb.quaternion.setFromUnitVectors(up,tmp.normalize());update(mesh,color)
   }
   function pose(line,cursor){
      for(let q of assets)q.count=0;
      let o=line.points,style={r:opening[line.width][1],kind:'route'},params={start:null,points:[]};
      for(let i=0;i<o.length;i++){
         let [x,y,z]=o[i];
         if(i===0)params.start={x,y,z};else params.points.push({x,y,z})
      }
      for(let i=0;i<o.length;i++){
         let v=o[i],k=i===cursor?1:i===o.length-1?2:0,h=floorAt(g.world.near,v[0],v[2]);
         if(i>0){
            let {angle,radius}=gateAt(params,style,i-1);
            bb.position.set(...v);bb.scale.setScalar(radius);
            bb.rotation.set(0,-angle,0);update(rings,ink[k]);
            let a=o[i-1];
            rod(tubes,a,v,.593,ink[0]);
            let length=hypot(v[0]-a[0],v[2]-a[2],v[1]-a[1]);
            for(let j=26;j<length-8&&arrows.count<299;j+=38){
               bb.position.set(...a).addScaledVector(tmp,j);
               bb.scale.setScalar(2.23);
               update(arrows,ink[3])
            }
         }
         let base=[v[0],h+.13,v[2]];
         rod(ped,base,v,.333,ink[k]);
         bb.position.set(...base);bb.scale.setScalar(4.1);bb.rotation.set(-PI/2,0,0);update(foot,ink[k])
      }
      for(let q of assets){
         q.instanceMatrix.needsUpdate=true;
         if(q.instanceColor)q.instanceColor.needsUpdate=true
      }
   }
   g.scene.add(root);root.userData.noMirror=true;
   function dispose(){
      root.removeFromParent();
      for(let m of assets){m.dispose();m.geometry.dispose();m.material.dispose()}
   }
   return {pose,dispose}
}
export function easel(g,stage,api,commands){
   let restore=borrowCity(g),{cam,weather}=g,rig=gates(g);
   let obj=commands.value,idx=commands.index;
   let last='',drag=null,sizes=[0,0],active=true,dirty=true,hold=0;
   let aim=vec(),heading=0,pitch=1.072,dist=257;
   let ray=new T.Raycaster(),s=new T.Vector2(),at=vec(),far=cam.far,near=cam.near;
   let mobile=()=>innerWidth<=670,blocked=0,narrow=false,orbit=false;
   let frame=0,speed=0;
   const pins=$('pinSheet'),wire=$('lineWire'),hint=$('draftHint'),rect=()=>stage.getBoundingClientRect();
   const points=()=>obj().points;
   function touch(){dirty=true}
   function fit(){
     const p=points();
     if(!p.length){
        const q=g.active?g.p:{x:-38,z:359,y:37};
        aim.set(q.x,q.y||27,q.z);dist=333;pitch=1.011;heading=0;touch();return
     }
     let x1=2e3,x2=-2e3,z1=2e3,z2=-2e3,y0=0;
     for(let [x,y,z] of p){x1=min(x1,x);x2=max(x2,x);z1=min(z1,z);z2=max(z2,z);y0+=y}
     aim.set((x1+x2)*.5,y0/p.length,(z1+z2)*.5);
     let w=max(255,innerWidth-(mobile()?42:277)),h=max(196,innerHeight-(mobile()?282:147));
     heading=0;pitch=1.29;
     dist=clamp(max(176,(z2-z1+56)*1.16*innerHeight/h,(x2-x1+62)*1.162*innerHeight/w)*1.091,121,2180);
     pitch+=min(.238,max(0,dist-521)*.00037);touch()
   }
   function focus(i=idx()){
     let q=points()[i];if(!q)return;
     aim.set(...q);dist=min(246,max(126,dist));pitch=min(pitch,1.07);touch()
   }
   function draw(){
     let W=innerWidth,H=innerHeight,sheet=one('.settingsWind'),strip=one('.windBottom');
     let width=mobile()?0:sheet.getBoundingClientRect().width;
     let top=one('.lineBar').getBoundingClientRect().bottom;
     let cut=mobile()?H-(sheet.getBoundingClientRect().top||H):H-strip.getBoundingClientRect().top;
     sizes=[W,H];
     cam.fov=53;cam.near=max(.19,dist*.0048);cam.far=max(1220,dist+1491);cam.aspect=W/H;cam.setViewOffset(W,H,.515*width,(cut-top)*.5,W,H);
     let ca=cos(pitch);
     cam.position.set(aim.x-sin(heading)*dist*ca,aim.y+sin(pitch)*dist,aim.z+cos(heading)*dist*ca);
     cam.lookAt(aim);cam.updateProjectionMatrix();cam.updateMatrixWorld();
     let line=obj(),current=idx();
     const [,hr,rain]=skylight[line.sky];weather.quick(hr,rain);
     rig.pose(line,current);
     if(pins.childElementCount!==line.points.length){
        pins.innerHTML=line.points.map((v,i)=>'<span data-dot="'+i+'"><b>'+(i===0?icon('flag'):pad(i))+'</b></span>').join('')
     }
     let path=[],shown=0;
     for(let i=0;i<line.points.length;i++){
        let q=line.points[i],el=pins.children[i];
        at.set(...q).project(cam);
        const x=(at.x+1)*W*.5,y=(1-at.y)*H*.5;
        let view=at.z>-1&&at.z<1&&isFinite(x+y)&&abs(x)<1e4&&abs(y)<1e4;
        if(view){path.push((!path.length?'M':'L')+x.toFixed(1)+','+y.toFixed(1))}
        el.hidden=!view||x<11||x>W-11||y<15||y>H-14;
        if(!el.hidden){
           el.style.transform='translate('+round(x)+'px,'+round(y)+'px) translate(-50%,-50%)';
           cls(el,'selected',i===current);cls(el,'end',i!==0&&i===line.points.length-1);
           if(y>top+8&&x<W-width-11&&y<H-cut-6)shown++
        }
     }
     wire.setAttribute('d',path.join(' '));
     $('windLode').style.transform='rotate('+(-heading)+'rad)';
     cls(pins,'tiny',line.points.length>13||dist>1060);
     set('lineHint',orbit?'拖动画面旋转，滚轮或双指缩放':!shown&&line.points.length?'用「全览」找回航线':!line.points.length?'轻点城市放起点':'点空白加门 · 拖动编号移门');
     g.playback(g.time+frame,aim,dist);dirty=false
   }
   function zoom(n){dist=clamp(dist*n,55,2450);touch()}
   function rotate(n,d=0){heading+=n;pitch=clamp(pitch+d,.295,1.553);touch()}
   function plane(x,y,height){
     let bounds=rect();s.set((x-bounds.left)*2/bounds.width-1,1-(y-bounds.top)*2/bounds.height);
     ray.setFromCamera(s,cam);
     let origin=ray.ray.origin,dir=ray.ray.direction;
     if(dir.y>-.004||height>origin.y-.35)return null;
     let t=(height-origin.y)/dir.y;
     return {x:origin.x+dir.x*t,z:origin.z+dir.z*t}
   }
   const hands=new Map();
   function down(e){
     if(!active||api.alert)return;
     hands.set(e.pointerId,{x:e.clientX,y:e.clientY});
     stage.setPointerCapture(e.pointerId);
     if(hands.size>1){
        let [a,b]=[...hands.values()];drag={pinch:hypot(a.x-b.x,a.y-b.y)||1};return
     }
     let target=e.target.closest('[data-dot]'),i=target?Number(target.dataset.dot):-1;
     let type=i>=0?'pin':orbit||e.button===2?'orbit':'pan';
     let q=i>=0?points()[i]:null;
     let height=q?q[1]:aim.y;
     drag={x:e.clientX,y:e.clientY,h:height,from:plane(e.clientX,e.clientY,height),old:q?.slice(),i,mode:type,id:e.pointerId,d:0,changing:false};
     if(i>=0)commands.select(i,false);
     e.preventDefault()
   }
   function move(e){
     if(!drag||!hands.has(e.pointerId))return;
     hands.set(e.pointerId,{x:e.clientX,y:e.clientY});
     if(hands.size>1){
        let [a,b]=[...hands.values()],d=hypot(a.x-b.x,a.y-b.y);
        if(drag.pinch&&d>5){zoom(drag.pinch/d);drag.pinch=d}
        return
     }
     if(drag.id!==e.pointerId)return;
     let x=e.clientX,y=e.clientY,dx=x-drag.x,dy=y-drag.y;
     drag.d+=hypot(dx,dy);drag.x=x;drag.y=y;
     if(drag.d<4)return;
     if(drag.mode==='orbit'){rotate(-dx*.008,dy*.006);return}
     if(drag.mode==='pin'){
        let pt=plane(x,y,drag.h);
        if(!pt||!drag.from)return;
        let base=drag.old;
        if(!drag.changing){commands.remember();drag.changing=true}
        points()[drag.i]=positionAt(g.world.near,base[0]+pt.x-drag.from.x,drag.h,base[2]+pt.z-drag.from.z,drag.i===0);
        commands.refresh();return
     }
     let scale=dist*.99/innerHeight,c=cos(heading),s=sin(heading);
     dy=dy/max(.32,sin(pitch));
     aim.x=clamp(aim.x-(dx*c-dy*s)*scale,MINX,MAXX);
     aim.z=clamp(aim.z-(dy*c+dx*s)*scale,MINZ,MAXZ);touch()
   }
   function end(e){
     hands.delete(e.pointerId);
     if(!drag||drag.id!==e.pointerId){if(!hands.size)drag=null;return}
     let v=drag;drag=null;
     if(e.type!=='pointerup'||v.d>=4||v.mode!=='pan')return;
     let raw=plane(e.clientX,e.clientY,commands.height());
     if(!raw){api.toast('点选地面，或用「全览」俯视航线');return}
     if(raw.x<MINX||raw.x>MAXX||raw.z<MINZ||raw.z>MAXZ){api.toast('请把光门放在城区内');return}
     commands.place(raw.x,raw.z)
   }
   stage.onpointerdown=down;stage.onpointermove=move;
   stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=end;
   stage.oncontextmenu=e=>e.preventDefault();
   stage.onwheel=e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.00152))};
   function tick(dt){
      frame+=dt;
      if(!active)return true;
      if(sizes[0]!==innerWidth||sizes[1]!==innerHeight){if(sizes[0])fit();dirty=true}
      if(dirty)draw();return true
   }
   function hide(){
      active=false;rig.dispose();cam.far=far;cam.near=near;cam.clearViewOffset();restore()
   }
   function orbitMode(){orbit=!orbit;touch();return orbit}
   fit();return {fit,focus,touch,hide,zoom,rotate,draw,tick,orbitMode,anchor:()=>aim}
}
