import {sectionHTML} from './sectionmap';
import {routeMusic,skylight,opening,lineLength,positionAt,inTrack,outTrack,shelves,raceFor} from './tracery';
import {songs} from './audio';
import {district} from './topo';
import {action,btn,icon,ibtn,cap,set,cls,html,len,pad,saveFile,$,one,all} from './design';
const {cos,sin,hypot,min,max,round,PI}=Math;
export function blueprints(near){
 let patterns=[
  ['钟声与雪糕',0,1,[[-11,21,168],[-11,26,262],[-10,24,367],[-7,27,475],[-9,30,569],[21,32,675],[93,24,732],[164,23,741]]],
  ['江桥连环画',5,6,[[4,32,41],[-56,46,106],[-117,39,166],[-162,47,250],[-119,34,325],[-57,33,357],[-12,39,412],[-62,31,483],[-126,35,556],[-154,31,646]]],
  ['屋顶邮差',1,2,[[82,27,575],[82,27,492],[82,28,410],[82,30,328],[98,38,246],[164,31,207],[228,28,246],[246,36,328],[246,23,410],[239,32,492],[164,30,552],[82,36,575]]],
  ['第一抹晨光',2,3,[[-210,199,204],[-114,189,194],[-18,176,169],[98,161,146],[202,145,123],[326,135,117],[482,109,162],[587,82,171],[682,63,216]]]
 ];
 return patterns.map(([name,sky,track,a],k)=>({name,sky,track,width:k===2?1:0,fixed:k===3,points:a.map((q,i)=>positionAt(near,...q,i===0))}))
}
export function songName(line){return songs.find(s=>s.id===routeMusic[line.track])?.title||'午夜不熄灯'}
const button=(n,m,k)=>action('line:'+n,icon(k)+'<span>'+m+'</span>','lineLight');
function districtName(p){return district({x:p[0],z:p[2]})}
function chip(index,e,active,preset){
   const p=e.points,d=lineLength(p);
   return action('line:p:'+index,'<i>'+icon(preset?'wing':e.best?'trophy':'flag')+'</i><div><label>'+(preset?'蓝图 '+pad(index+1):'No. '+pad(index+1))+'</label><b>'+e.name+'</b><small>'+districtName(p[0])+'　·　'+len(d)+'</small></div>'+icon('arrow'),'lineChip'+(active?' focus':''))
}
function paintChart(cv,points,sky){
   const c=cv.getContext('2d');
   let rect=cv.getBoundingClientRect(),W=cv.width=max(232,round(rect.width*1.83)),H=cv.height=max(140,round(rect.height*1.83));
   const colors=['#f08572','#c842a1','#ffac6b','#558dce','#667ccb','#975dd9'];
   let x0=2000,x1=-2000,z0=2000,z1=-2000;
   for(let p of points){
      x0=min(x0,p[0]);z0=min(z0,p[2]);x1=max(x1,p[0]);z1=max(z1,p[2]);
   }
   let scale=min((W-163)/max(x1-x0,1),(H-118)/max(z1-z0,1),2.81);
   let cx=(x0+x1)/2,cz=(z0+z1)/2,x=n=>(n-cx)*scale+W/2,z=v=>(v-cz)*scale+H/2;
   let bg=c.createLinearGradient(0,0,0,H);
   bg.addColorStop(0,colors[sky]+'61');bg.addColorStop(1,'#0d193d');
   c.fillStyle='#1d1d42';c.fillRect(0,0,W,H);c.fillStyle=bg;c.fillRect(0,0,W,H);
   c.fillStyle='#081537c9';c.fillRect(x(-142.5),-2,120.5*scale,H+4);
   c.strokeStyle='#75bfff45';c.lineWidth=2;
   for(let n=0;n<14;n++){
      c.beginPath();let r=x(-142.5+n*9.27);
      c.moveTo(r,0);for(let j=0;j<18;j++)c.lineTo(r+3*cos(n*.4+j),H*j/16);
      c.stroke()
   }
   for(let ix=-6;ix<11;ix++){
       if(ix===-2||ix===-1)continue;
       for(let iz=-4;iz<11;iz++){
          for(let j=0;j<4;j++){
             let px=82*ix+(j%2)*33+8,pz=82*iz+(j>>1)*33+8,iw=28;
             let a=sin(px*.28+pz)*.061+.093;
             c.fillStyle='rgba(212,204,250,'+a+')';c.fillRect(x(px),z(pz),scale*iw,scale*iw)
          }
       }
   }
   c.lineWidth=4;c.strokeStyle='#ecddf52d';
   for(let n=0;n<18;n++){
      let i=n-6;
      if(i!==-1){c.beginPath();c.moveTo(x(i*82),z(-328));c.lineTo(x(i*82),z(902));c.stroke()}
      if(i<-4)continue;
      let cross=(i+2)%4===0;
      c.beginPath();c.moveTo(x(-492),z(i*82));c.lineTo(x(-143),z(i*82));if(!cross)c.moveTo(x(-22),z(i*82));c.lineTo(x(902),z(i*82));c.stroke()
   }
   c.lineWidth=6;c.lineCap='round';c.lineJoin='round';
   let gradient=c.createLinearGradient(0,z(z0),W*.87,z(z1));gradient.addColorStop(0,'#4ffffc');gradient.addColorStop(1,'#fdf09b');
   c.shadowBlur=15;c.shadowColor='#60ecff';
   c.strokeStyle=gradient;c.beginPath();
   points.forEach(([xx,_,zz],i)=>i?c.lineTo(x(xx),z(zz)):c.moveTo(x(xx),z(zz)));
   c.stroke();c.shadowBlur=0;
   points.forEach(([xx,_,zz],i)=>{
      let end=i===points.length-1,start=i===0;
      c.strokeStyle=start?'#73f5ed':end?'#ffd04a':'white';c.fillStyle='#131c36';
      c.beginPath();c.arc(x(xx),z(zz),start||end?11.6:6.7,0,2*PI);c.fill();c.lineWidth=start||end?6:4;c.stroke();
      if(start||end){
         c.fillStyle=c.strokeStyle;c.font='bold 20px sans-serif';let flip=x(xx)>W-91;
         c.textAlign=flip?'right':'left';c.fillText(start?'起点':'终点',x(xx)+(flip?-22:22),z(zz)+(start?19:-13))
      }
   });
   c.textAlign='left';c.fillStyle='#fff9';c.font='bold 17px sans-serif';c.fillText('N',W-47,47);c.fillRect(W-41,58,2,31)
}
export function courseBook(g,api,data){
   let {layer}=api,{save}=g.book;
   let built=blueprints(g.world.near),pane=data.pane??(data.slot!=null||save.lines.some(Boolean)?'mine':'kits');
   let index=Number.isInteger(data.slot)?data.slot:pane==='kits'?0:max(0,save.lines.findIndex(Boolean));
   let live=true;
   function repaint(){
      const cv=$('previewLine');
      let q=(pane==='mine'?save.lines:built)[index];
      if(cv&&q)paintChart(cv,q.points,q.sky)
   }
   const resize=new ResizeObserver(repaint);
   function write(){
      const mine=pane==='mine',items=mine?save.lines:built,busy=save.lines.filter(Boolean).length;
      const first=items.findIndex(Boolean);
      if(!items[index])index=first;
      const it=items[index];
      data.slot=index;data.pane=pane;
      const head='<header class="windHead"><div class="windIcon">'+icon('wing')+'</div><h2>风线工坊</h2><em>WINDLINES　 / 　07</em>'+action('windpost',icon('letter')+'七封风线来信','mailInvite')+'<div>'+ibtn('back','close','关闭工坊')+'</div></header>';
      const tabs='<div class="flightTabs">'+action('line:mine','我的航线 <b>'+busy+' / '+shelves+'</b>',mine?'on':'')+action('line:kits','飞行蓝图 <b>04</b>',mine?'':'on')+'</div>';
      const add='<footer>'+button('add','空白航线','pin')+button('in','导入','download')+'</footer>';
      const list=items.map((q,i)=>q?chip(i,q,i===index,!mine):'').join('')||'<div class="noFlight">'+icon('flag')+'<b>第一条，从哪里起飞？</b><p>用城市蓝图作起点，也可以直接飞一趟录下航线。</p></div>';
      let side='<aside class="worldShelf">'+tabs+'<nav class="roll">'+list+'</nav>'+add+'</aside>';
      let preview='';
      if(it){
         let route=it.points,time=it.best?.value,entry=it.rival;
         preview='<div class="linePic"><canvas id="previewLine"></canvas><i>'+icon('flag')+' '+(it.fixed?'定高':'浮动')+'　·　'+opening[it.width][0]+'</i><small>'+skylight[it.sky][0]+'</small></div>';
         preview+='<article><h2>'+it.name+'</h2><div class="altimeter"><span>'+districtName(route[0])+' '+icon('right')+' '+districtName(route[route.length-1])+'</span><i>'+len(lineLength(route))+'</i><i>'+(route.length-1)+' 道门</i></div>';
         preview+=sectionHTML(g.world.near,route);
         if(!mine){
            preview+='<p>'+(it.fixed?'按 E 展翼，再按住 W 向前滑翔。按 T 可开启转向辅助。':'拖动光门改变飞行路线和高度。试飞前会存为独立航线。')+'</p><div class="launchBtn">'+btn('line:use','用这张蓝图','main')+button('add','从零开始','pin')+'</div>'
         }else{
            preview+='<div class="lineResults"><span>'+icon('time')+' '+(time?'最佳 '+time.toFixed(2)+' s'+(it.best.assist?' · 辅助':''):'等待第一次试飞')+'</span><span>'+icon('radio')+songName(it)+'</span></div>';
            if(entry)preview+='<div class="paceStrip">'+action('line:duel',icon('flag')+(entry.mirror?'追自己　':'挑战来信　')+entry.value.toFixed(2)+' s'+icon('right'),'duelBtn')+action('line:pace',icon('play')+(entry.mirror?'回风':'来信'),'duelBtn')+'</div>';
            preview+='<div class="launchBtn">'+btn('line:run','开始试飞','main')+button('edit','编辑','gear')+(it.best?.ghost?button('view','回放','play'):'')+'</div>';
            preview+='<div class="trackFiles">'+button('clone','复制','book')+button('out','导出航线','download')+(it.best?.ghost?button('send','附最佳回放','wing'):entry?.mirror?button('send','附回风','wing'):'')+ibtn('line:del','close','删除这条航线')+'</div>'
         }
         preview+='</article>'
      }else preview='<div class="fillSky"><span>'+icon('wing')+'</span><h2>从屋顶开始</h2><p>按住飞索在街区间穿行，让这一趟的轨迹变成一场挑战。也可在三维地图里亲自放置光门。</p>'+btn('line:kits','查看飞行蓝图','main')+'</div>';
      let status=g.lineTrace?.active;
      let trail='<div class="recordLine"><div>'+icon('wing')+'<p><strong>飞一趟，画一条线</strong><span>自由飞行中按 O 开始或结束录制，最多 90 秒</span></p></div>'+action('line:record',status?'结束录制':'录制航线','clipInk')+'</div>';
      layer.innerHTML='<section class="workWind">'+head+'<section class="hangar">'+side+'<div class="rightWind roll"><div class="sheetWind">'+preview+'</div>'+trail+'</div></section><input id="getLineFile" type="file" accept=".json,application/json" hidden></section>';
      resize.disconnect();
      if(it){repaint();resize.observe($('previewLine'))}
      $('getLineFile').onchange=readFile;
      if(one('.lineChip.focus',layer))one('.lineChip.focus',layer).scrollIntoView({block:'nearest',inline:'nearest'})
   }
   function free(){
      let k=save.lines.indexOf(null);
      if(k<0)api.toast('12 个位置都已用完。导出一条旧航线后，可以选择删除它。',4);
      return k
   }
   function edit(slot,source=null,incoming=false){
      if(slot<0)return;
      if(g.d.run&&!g.d.run.pending&&g.d.run.e.custom&&g.d.run.e.slot===slot){
         api.toast('这条航线还在计时，回到自由探索后再编辑。');return
      }
      api.push('editline',{slot,source,incoming,book:data})
   }
   async function readFile(e){
     let input=e.target,file=input.files?.[0];if(!file)return;
     if(file.size>330000){api.toast('请选择工坊导出的航线文件');input.value='';return}
     try{
        const route=inTrack(await file.text(),g.world.near);
        if(!live)return;
        if(!route){api.toast('未能读取航线，请检查文件是否完整');return}
        edit(free(),route,true)
     }catch{api.toast('读取失败，请重新选择航线文件')}
     finally{input.value=''}
   }
   function act(a,b){
      if(a==='mine'||a==='kits'){pane=a;index=0;write();return}
      if(a==='p'){index=+b;write();return}
      if(a==='add'){edit(free());return}
      if(a==='in'){if(free()>=0)$('getLineFile').click();return}
      if(a==='record'){
         if(g.lineTrace?.active){api.close();g.lineTrace.stop();return}
         if(free()>=0)api.go(()=>{
            if(!g.active||!g.onFoot||g.d.run||g.birds.s||g.storm.s||g.skyway.s||g.cycle.s)g.d.openWorld('roof');
            g.lineTrace.toggle()
         });return
      }
      if(a==='use'){edit(free(),built[index]);return}
      let route=save.lines[index];if(!route)return;
      if(a==='run'||a==='duel'){api.go(()=>g.d.playLine(index,a==='duel'));return}
      if(a==='edit'){edit(index);return}
      if(a==='pace'&&route.rival?.ghost){
         api.push('reel',{name:route.name,tape:route.rival.ghost,opponent:route.rival.mirror?'回风纪录':'风线来信'});return
      }
      if(a==='view'){api.push('reel',{name:route.name,tape:route.best.ghost});return}
      if(a==='clone'){edit(free(),{...route,name:route.name.slice(0,12)+' 副本'});return}
      if(a==='out'||a==='send'){
         const mirror=a==='send'&&!route.best?.ghost&&route.rival?.mirror;
         let code=outTrack(mirror?{...route,best:route.rival}:route,a==='send');
         if(code)saveFile(new Blob([code],{type:'application/json'}),'风线·'+route.name+(mirror?'·含回风':a==='send'?'·含最佳飞行':'')+'.json');
         return
      }
      if(a==='del'){
         if(g.d.run?.e.custom&&g.d.run.e.slot===index&&!g.d.run.pending){api.toast('正在试飞。结束本局后再删除。');return}
         api.ask('删除「'+route.name+'」','将一起删除这条航线的最佳成绩和回放。可先选择导出留一份副本。',()=>{
            save.lines[index]=null;g.book.persist();write()
         },'删除')
      }
   }
   write();return {act,key(){return false},hide(){live=false;resize.disconnect()},tick(){return false}}
}
