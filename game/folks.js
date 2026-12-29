import {outfit} from './fashion';
import {$,all,set} from './design';
import {laneStage} from './shuttleart';
import {rallyLabels} from './shuttlehud';
import {postcard} from './vicprint';
import {meetingPoint,doorstep} from './salute';
import {neighbours} from './meetbook';
import {startMatch,playRally} from './featherball';
import {letterhead,places,introductions,nameplate,rallyGuide,rallyReport,photoDesk,courtPanel,intermission} from './folklore';

const {max,min,round,ceil}=Math;
const fold=(i,n)=>((i%n)+n)%n;
const sizes=[[0,0],[-.271,.048],[.271,.048],[0,-.761],[.058,.96]];

export function folks(g,api,data={}){
   const {book,sound}=g,s=book.save,v=s.village,stage=laneStage(g),root=api.layer;
   const originalTheme=s.theme;
   let i=neighbours[data.i]?data.i:v.last,q=neighbours[i];
   let page='',prior='journal',local=data.local,age=0,cursor=0,aid=0,victory=0,cash=0;
   let match=null,labels=null,paused=false,nextHit=-1,start=false,count=0,lag=0;
   const held=new Set(),touch=new Map();
   let rect=null,dims='',frozen=null,pose=0,angle=0,dirty=true,flashed=false;
   let record=0,exposure=0;
   const xbox=()=>g.controls().pad;
   const finger=()=>s.settings.touch&&!xbox();
   const symbols=()=>xbox()?{move:'左摇杆',kick:['A','Y','X'],ok:'A'}:
      finger()?{move:'方向按钮',kick:['平踢','挑高','快扣'],ok:'轻触'}:
      {move:'A / D',kick:['空格','E','Q'],ok:'Enter'};
   const fx=(k,v=.63,u=0)=>sound.fx(k,v,u);
   const store=()=>{
      if(g.active)g.d.unlock();else book.unlock();
      book.persist()
   };
   function choose(j){
      if(j!==i)local=false;
      i=fold(j,18);q=neighbours[i];
      data.i=v.last=i;
      stage.choose(i,local?data.who:null);
      book.mark();cash=0
   }
   function clear(){
      nextHit=-1;held.clear();touch.clear();lag=0;
      for(let b of all('.folks [data-step].pressed'))b.classList.remove('pressed')
   }
   function display(){
      dirty=true;
      root.dataset.mode=page;
      let content,cap=letterhead(page,q,local),location=nameplate(q,local&&['journal','story','reply'].includes(page));
      if(page==='match'){
          root.innerHTML=courtPanel(q,match,symbols());
          labels=rallyLabels(stage,match,symbols());register();return
      }
      if(page==='print'){
         root.innerHTML=cap+photoDesk(q,pose,angle,v.photos[i]>0,!!frozen);
         return
      }
      if(page==='journal')content=places(s,i);
      else if(page==='guide')content=rallyGuide(q,v.games[i],aid,symbols());
      else if(page==='result')content=rallyReport(q,match,victory,v.games[i],s);
      else content=introductions(q,page,v.answers[i],local,cursor,cash);
      root.innerHTML=cap+location+
        '<div class="vicColumn"><article class="vicPaper">'+content+'</article></div>'
   }
   function show(mode){
      clear();age=0;paused=false;page=mode;flashed=false;
      if(mode==='story')cursor=v.answers[i]===2?1:0;
      if(mode==='print'){
         pose=max(0,v.photos[i]-1);frozen=v.prints[i]||null;angle=frozen?.angle||0
      }else frozen=null;
      if(mode!=='match'&&mode!=='result'){match=null;labels=null}
      display()
   }
   function shake(){
      let z=$('vicPrint');
      if(z){
         z.classList.remove('flashed');
         void z.offsetWidth;z.classList.add('flashed');
         set('vicSign','✓　已收录 · '+q.name);
         flashed=true;exposure=0
      }
   }
   function snap(download){
      let details=frozen||{role:s.lead,theme:s.theme,suit:outfit(s.wardrobe.worn[s.lead]),angle,moment:round(stage.time*1000)};
      const first=v.photos[i]===0;
      if(!frozen){
         v.photos[i]=pose+1;v.prints[i]=details;frozen=details;
         if(first)book.reward(75,34);
         store();display()
      }
      fx('camera');layout();
      render(0);shake();
      if(download){
         try{postcard(g,()=>render(0),rect,q,pose,details.role)}
         catch{set('vicSign','合影已收录 · 当前浏览器无法保存图片')}
         dirty=true
      }
   }
   function result(){
      const m=match,last=v.games[i];
      victory=0;
      if(m.won){
         const more=max(0,m.rank-(last?.grade||0)),top=max(0,m.tally-(last?.score||0));
         if(!last)victory=109+12*i;
         victory+=more*50+top;
         if(victory)book.reward(victory,round(victory*.396));
         let better=!last||m.rank>last.grade||m.rank===last.grade&&m.tally>last.score;
         v.games[i]={score:max(m.tally,last?.score||0),grade:max(m.rank,last?.grade||0),
             aid:better?m.used:last.aid,streak:max(m.best,last?.streak||0),wins:(last?.wins||0)+1};
         store()
      }
      show('result')
   }
   function begin(){
      start=true;match=startMatch(i,aid);victory=0;count=0;
      show('match')
   }
   function hold(yes=true){
      if(page!=='match'||paused===yes)return;
      clear();paused=yes;
      let box=$('vicModal');box.hidden=!yes;
      box.innerHTML=yes?intermission():''
   }
   function noise(k){
      const x=match.feather.x*.141;
      if(k==='start')fx('tune',.333);
      if(k==='return'||k==='kick'||k==='bright'){
         count++;
         fx('feather'+((count+(k==='return'?2:0)+i)%5),1.462,x);
         if(k!=='return')g.vibrate?.(.052,k==='bright'?.544:.24)
      }
      if(k==='tap'&&match.aid!==2)fx('pass',.249,x);
      if(k==='ring')fx('ding',.577);
      if(k==='win')fx('linerbell',.719);
      if(k==='fail')fx('tune',.187);
      if(k==='miss'||k==='low')fx('hit',.227,x)
   }
   function input(k){
      if(!match||paused||match.aid===2||k<0||k>2||k===2&&i<12||k===1&&i<6)return;
      nextHit=k
   }
   function register(){
      const release=e=>{
         let b=touch.get(e.pointerId);
         if(!b)return;
         touch.delete(e.pointerId);
         if(![...touch.values()].includes(b))b.classList.remove('pressed')
      };
      for(let b of all('.vicFoot [data-step],.vicFoot [data-hit]')){
         b.onpointerdown=e=>{
            e.preventDefault();
            if(paused)return;
            if(b.dataset.step){b.setPointerCapture(e.pointerId);touch.set(e.pointerId,b);b.classList.add('pressed')}
            else input(+b.dataset.hit)
         };
         b.onpointerup=b.onlostpointercapture=b.onpointercancel=release
      }
   }
   function turn(n,keep=false){
      const to=keep&&page==='guide'?page:'journal';
      choose(i+n);show(to);fx('tune',.235)
   }
   function dialog(){
      if(v.answers[i])show('reply');
      else show('story')
   }
   function back(){
      if(page==='match'){hold(!paused);return}
      if(page==='journal'){api.back();return}
      if(page==='print'||page==='route'){
         let next=prior;
         if(next==='result'&&!match)next='journal';
         show(next);return
      }
      if(page==='guide'||page==='result'){show('journal');return}
      if(local||data.court){api.back();return}
      show('journal')
   }
   function act(k,value){
      const n=+value;
      if(k==='back'){back();return}
      if(k==='journal'){show('journal');return}
      if(k==='random'){
         let candidates=neighbours.filter(a=>a.i!==i&&!v.answers[a.i]);
         if(!candidates.length)candidates=neighbours.filter(a=>a.i!==i);
         turn(candidates[Math.floor(Math.random()*candidates.length)].i-i);return
      }
      if(k==='group'){turn(n*6);return}
      if(k==='change'){turn(n,true);return}
      if(k==='select'){
         if(n===i)dialog();
         else turn(n-i);
         return
      }
      if(k==='story'){cash=0;show('story');return}
      if(k==='answer'&&page==='story'&&(n===1||n===2)){
         cash=0;
         if(!v.answers[i]){
            cash=95;book.reward(cash,43);fx('ding',.53)
         }else fx('tune',.34);
         v.answers[i]=n;store();show('reply');return
      }
      if(k==='pin'||k==='port'){
         const o=meetingPoint(i);
         api.go(()=>{
            if(k==='port')g.d.openWorld('port',doorstep(o));
            else if(!g.active||g.d.run)g.d.openWorld('roof');
            g.d.way(o,k==='pin');
            g.snap();g.tweaked()
         });
         return
      }
      if(k==='route'||k==='print'){
         prior=['journal','story','reply'].includes(page)?page:'journal';
         show(k);return
      }
      if(k==='pose'||k==='angle'){
         if(k==='pose')pose=fold(pose+n,6);else angle=fold(angle+n,5);
         frozen=null;flashed=false;
         display();fx('tune',.231);return
      }
      if(k==='shutter'){
         if(frozen){frozen=null;display();return}
         snap(false);return
      }
      if(k==='download'){snap(true);return}
      if(k==='guide'){show('guide');return}
      if(k==='aid'){aid=n;display();fx('tune',.26);return}
      if(k==='hold'){hold();return}
      if(k==='resume'){hold(false);return}
      if(k==='start'||k==='again'){begin();return}
      if(k==='wear'&&s.themes.includes(24)){
         s.theme=24;g.fly.pickTheme(24);g.tweaked();store();fx('wings',.882);display();return
      }
      if(k==='forward'){
         if(i===17){show('journal');return}
         choose(i+1);show('guide')
      }
   }

   function key(k,repeat=false){
      let go=k==='enter'||k===' ',l=k==='a'||k==='prev',r=k==='d'||k==='next';
      if(repeat&&!['a','d','w','s'].includes(k))return true;
      if(k==='folks'){api.back();return true}
      if(k==='esc'||k==='back'||k==='tab'){back();return true}
      if(page==='match'){
         if(paused){
            if(go)hold(false);
            else if(k==='r'||k==='f')act('again');
            else if(k==='t'||k==='e')act('guide');
            else if(k==='m')act('journal');
            return true
         }
         if(k==='a'||k==='d')held.add(k);
         else if(go||k==='f')input(0);
         else if(k==='e'||k==='w'&&!xbox()&&!repeat)input(1);
         else if(k==='q'||k==='s'&&!xbox()&&!repeat)input(2);
         else if(k==='r')act('again');
         else if(k==='m'||k==='t')hold();
         return true
      }
      if(page==='print'){
         if(l||r)act('pose',r?1:-1);
         if(k==='w'||k==='s'||k==='e')act('angle',k==='w'?1:-1);
         if(go||k==='f')act('shutter');
         if(k==='p'||k==='g')act('download');return true
      }
      if(page==='guide'){
         if(l||r)turn(r?1:-1,true);
         if(['w','s','t','e'].includes(k))act('aid',fold(aid+(k==='w'?-1:1),3));
         if(go||k==='f')begin();return true
      }
      if(page==='result'){
         if(go)act(match.won?'forward':'again');
         else if(k==='r'||k==='f')begin();
         else if(k==='p')act('print');
         else if(k==='e')act('guide');
         return true
      }
      if(page==='story'){
         if(l||r||k==='w'||k==='s'){cursor=1-cursor;display()}
         if(k==='1'||k==='2')act('answer',k);
         else if(go||k==='f')act('answer',1+cursor);
         else if(k==='e'||k==='p')act(k==='e'?'guide':'print');return true
      }
      if(page==='route'){
         if(go)act('pin');
         if(k==='f')act('port');
         if(k==='e')act('guide');
         return true
      }
      if(k==='m'||k==='q')act('route');
      else if(k==='p'||k==='f'&&xbox()&&page==='reply')act('print');
      else if(k==='e'||k==='t')act('guide');
      else if(page==='reply'){
         if(go)act('guide');
         else if(k==='r'||k==='f')act('story');
         else if(l||r)act('journal')
      }else if(page==='journal'){
         if(k==='prev'||k==='next')turn(k==='prev'?-6:6);
         else if(l||r)turn(l?-1:1);
         else if(k==='w'||k==='s')turn(k==='w'?-3:3);
         else if(go||k==='f')dialog()
      }
      return true
   }
   function release(k){held.delete(k)}
   function layout(){
      let size=innerWidth+'x'+innerHeight;
      if(dims===size&&!dirty)return;
      dims=size;dirty=false;
      if(page==='match'){
         let top=document.querySelector('.vicMarquee').getBoundingClientRect().bottom;
         let bottom=document.querySelector('.vicFoot').getBoundingClientRect().top;
         let gap=bottom-top;
         let margin=min(innerHeight*.024,18);
         rect={left:0,w:innerWidth,top:top+margin,h:max(gap-2*margin,innerHeight*.461)}
      }else{
         const b=$(page==='print'?'vicPrint':'vicWindow').getBoundingClientRect();
         rect={left:b.left,top:b.top,w:b.width,h:b.height}
      }
   }
   function render(dt){
      let [a,y]=sizes[angle]||sizes[0];
      stage.frame(dt,{mode:page,pose,age,match:page==='match'?match:null,rect,angle:a,top:y,print:frozen,zoom:page==='print'?1.078:1});
      if(page==='match')labels()
   }
   function tick(dt){
      if(sound.enabled&&sound.song?.id==='footbeat'&&s.settings.music&&record<2&&dt>0){
          record+=dt;
          if(record>=1.212&&!s.channels.includes('footbeat')&&sound.status().tracks.some(a=>a[0]==='footbeat'&&a[1]>.643&&!a[2])){
             book.add('channels','footbeat');store();record=2
          }
      }
      if(paused&&dims===innerWidth+'x'+innerHeight)return true;
      if(!paused){age+=dt;exposure+=dt}
      layout();
      if(page==='match'&&!paused){
         let dir=Number(held.has('d'))-Number(held.has('a'));
         for(let button of touch.values())dir+=+button.dataset.step;
         let count=max(1,ceil(dt*107));
         for(let h=0;h<count;h++){
            playRally(match,dt/count,{side:dir,strike:nextHit,start},noise);
            nextHit=-1;start=false;
            if(match.done){result();layout();break}
         }
      }
      if(flashed&&frozen&&exposure>1.231){set('vicSign',q.place+'　 '+q.name);flashed=false}
      if(age>1.5&&page!=='match'&&!dirty&&s.settings.soften&&page!=='print'){
         lag+=dt;
         if(lag<.04)return true;
         dt=lag;lag=0
      }
      render(paused?0:dt);
      return true
   }
   function hide(){
      clear();stage.hide();
      if(s.theme!==originalTheme)g.fly.pickTheme(s.theme);
      delete root.dataset.mode;
      root.style.removeProperty('--vicSheet');book.persist()
   }
   root.style.setProperty('--vicSheet','url("'+window.LANEART[1]+'")');
   choose(i);show(data.instant?'guide':local&&!v.answers[i]?'story':data.court?'guide':'journal');tick(0);
   return {hide,tick,key,release,act,onAway:()=>hold(),get page(){return page},get current(){return i},get round(){return match},get paused(){return paused}}
}
