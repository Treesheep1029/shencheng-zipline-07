import {sets,spectrumWins} from './stereobook';
import {nextDir} from './switchyard';
import {playDesk} from './stereogame';
import {finalFlight} from './stereocoda';
import {studioStage} from './stereoview';
import {tuningCard,guideCard,levelShell,livePanel,placeCue,reportCard} from './stereoface';
import {$,html,icon,action} from './design';
const fold=(k,n)=>((k%n)+n)%n;
export function stereo(g,api,data={}){
   const store=g.book,s=store.save,profile=s.stereo,ui=api.layer,sound=g.sound;
   let current=data.i??profile.last;
   if(!sets[current])current=0;
   let board,game,renderer,coda,page='book',orientation=0,zoom=false,rect,oldSize='';
   let shown='',popup=false,input='',hold=0,manualView=false,reportSpace;
   const soundFX=(id,z)=>sound.fx(id,z);
   const turn=d=>fold(d-orientation,4);
   function exitGame(){
      if(coda){coda.hide();coda=null}
      if(!game)return;
      if(!game.finish)game.record();
      renderer.hide();renderer=game=null;popup=false;store.persist();
      input='';manualView=false;orientation=0
   }
   function book(){
      exitGame();shown=page='book';data.i=current;popup=false;
      tuningCard(ui,s,current)
   }
   function reportSpaceRatio(){
      const section=document.querySelector('.dsReport>section');
      return section?Math.max(.37,1-(section.offsetHeight+parseFloat(getComputedStyle(section.parentElement).paddingBottom)+6)/innerHeight):innerHeight<465?.61:innerHeight>innerWidth?.668:.629
   }
   function ensureFit(){
      let width=innerWidth,height=innerHeight,key=width+'_'+height+'_'+(s.settings.touch?1:0);
      if(key===oldSize&&rect)return;
      if(!manualView)orientation=width/height<.879&&board.w>board.h?1:0;
      oldSize=key;
      const top=$('dsTop').getBoundingClientRect(),bottom=$('dsBottom').getBoundingClientRect();
      const portrait=width<height*.882;
      const pad=$('dsPad')?.getBoundingClientRect();
      const margin=width<546?.022:.052;
      rect=[margin,Math.min(.216,(top.bottom+6)/height),1-margin,Math.max(.58,(bottom.top-6)/height)];
      if(portrait){
          rect[1]=(document.querySelector('#dsTop aside').getBoundingClientRect().bottom+5)/height;
          if(pad?.width)rect[3]=Math.min(rect[3],(pad.top-4)/height)
      }else if(pad?.width){
          rect[0]=Math.max(rect[0],(pad.right+5)/width);
          if(width/height>1.65)rect[2]=Math.max(rect[0]+.45,.907)
      }
      reportSpace=reportSpaceRatio()
   }
   function update(){
      if(game)livePanel(board,game,orientation,zoom)
   }
   function event(id,v){
      if(id==='switch'||id==='move'||id==='undo'){
         const track=v?.frame;
         if(id==='switch')soundFX('tune',.36);
         else if(id==='undo')soundFX('latch',.24);
         else soundFX(track.gap?'snag':track.portal?'vortex':track.slide?'dash':track.cargo>=2?'ratchet':'baton',track.gap?.53:.262);
         if(!game.screening)store.persist(false)
      }else if(id==='note')soundFX('dingring',.48);
      else if(id==='hint')soundFX('tune',.41);
      else if(id==='stop'){soundFX('clink',.241);input=''}
      else if(id==='bridge')soundFX('foldout',.303);
      else if(id==='win'){
         input='';soundFX(v.rank===3?'fireworks':'ding',.588);g.vibrate(.177,.355);
         if(!game.screening){
            if(v.cash)store.reward(v.cash,v.xp);
            profile.last=board.index;
            store.unlock();store.persist()
         }
      }
      update()
   }
   function render(dt){
      ensureFit();
      const end=game.finish,fade=end?Math.min(1,end.age*1.75):0;
      const cue=game.hint?.undo?null:game.hint;
      const space=fade?[rect[0]*(1-fade)+.031*fade,rect[1]*(1-fade)+.038*fade,rect[2]*(1-fade)+.969*fade,rect[3]*(1-fade)+reportSpace*fade]:rect;
      renderer.draw(game.current,game.lead,game.motion,dt,space,orientation,cue,fade,zoom?1-fade:0);
      if(cue)placeCue(renderer.project(cue.via,.18))
   }
   function show(i,replay=false,startOver=false){
      exitGame();
      current=fold(i,sets.length);data.i=current;
      board=sets[current];const v=profile.shows[current];
      if(startOver){v.lead=0;v.live=''}
      if(!replay)profile.last=current;
      renderer=studioStage(g,board);
      game=playDesk(board,profile,event,replay?v.best:'');
      shown=page='field';zoom=false;popup=false;hold=0;rect=null;
      levelShell(ui,board,game.screening);update();ensureFit();
      const area=$('dsTap');
      let down=null;
      area.onpointerdown=e=>{
          down={x:e.clientX,y:e.clientY,id:e.pointerId};
          area.setPointerCapture(e.pointerId)
      };
      area.onpointercancel=()=>{down=null};
      area.onpointerup=e=>{
         if(!down||e.pointerId!==down.id||!game||game.finish||popup)return;
         let dx=e.clientX-down.x,dz=e.clientY-down.y;down=null;
         if(game.screening)return act('pause');
         if(Math.hypot(dx,dz)>29)return act('walk',Math.abs(dz)>Math.abs(dx)?dz<0?0:2:dx>0?1:3);
         const v=renderer.tap(e,game.lead,game.current);
         if(v.pick!=null)game.action('pick',v.pick);
         else if(v.d!=null)game.action('walk',v.d);
         else if(v.cell>=0&&v.cell!==game.current.pos[game.lead])game.action('target',v.cell)
      };
      render(0);store.mark()
   }
   function dismiss(){
      html('dsFloat','');popup=false;if(game?.finish)reportCard(board,game,s);update()
   }
   function message(title,text,buttons){
      input='';popup=true;
      html('dsFloat','<div class="dsBackdrop"><section class="dsNotice"><h2>'+title+'</h2><p>'+text+'</p><footer>'+buttons+'</footer></section></div>')
   }
   function prize(){
      const won=spectrumWins(s);
      if(won<sets.length){
         const next=profile.shows.findIndex(v=>!v.rank);
         message('双声道纪念翼','还差 '+(sets.length-won)+' 座天台。全部接通信号后，两片发光的唱片会在你背后转起来。',
            action('mixer:dismiss','返回','dsOther')+action('mixer:start:'+next,'去下一座'+icon('right'),'dsReady'));return
      }
      if(!profile.finished){
         profile.finished=true;store.unlock();store.persist();soundFX('linerbell',.75)
      }
      exitGame();input='';popup=false;shown=page='coda';coda=finalFlight(g,ui)
   }
   function act(k,n){
      if(popup&&!['dismiss','exit','restart','start','take','close'].includes(k))return;
      if(k==='dismiss')return dismiss();
      if(k==='close'){api.back();return}
      if(k==='exit'){book();return}
      if(k==='help'){input='';popup=true;guideCard('双声道玩法');return}
      if(k==='prize')return prize();
      if(k==='tab'){current=fold(+n,6)*4;book();soundFX('tune',.29);return}
      if(k==='start')return show(+n);
      if(k==='replay'&&profile.shows[+n]?.best)return show(+n,true);
      if(k==='take'&&profile.finished){
         api.close();s.theme=22;store.add('themes',22);g.fly.pickTheme(22);g.tweaked();store.persist();
         g.toast('已装备　双声道纪念翼');return
      }
      if(coda)return coda.act(k,n);
      if(!game)return;
      if(k==='stop')return book();
      if(k==='forward')return show(current+1);
      if(k==='restart')return show(current,false,true);
      if(k==='again'){
          if(!game.path.length||game.finish||game.screening)return show(current,false,!game.screening);
          message('重新开始','本关会回到起点。已经获得的星星与最佳回放都会保留。',
             action('mixer:dismiss','取消','dsOther')+action('mixer:restart','从头来过','dsReady'));return
      }
      if(k==='rotate'){orientation=fold(orientation+1,4);manualView=true;update();return}
      if(k==='focus'){zoom=!zoom;update();return}
      if(k==='walk'){game.action('walk',turn(+n));return}
      if(k==='pick'){game.action('pick',+n);return}
      if(k==='undo'&&game.finish)return;
      game.action(k,n)
   }
   function key(k,repeat){
      if(!repeat){
         const cancel=k==='esc'||k==='back',go=k==='enter'||k===' ';
         if(popup){
            if(cancel)act('dismiss');
            else if(go)$('dsFloat').querySelector('button.dsReady')?.click();
            return true
         }
         if(coda){
            if(cancel)act('exit');
            else if(k==='enter'||k==='f')act('take');
            else if(k===' ')act('roll');
            else if(k==='p')act('camera');
            else if(k==='v')act('director');
            else if(k==='a'||k==='prev')act('previous');
            else if(k==='d'||k==='next')act('skip');
            return true
         }
         if(page==='book'){
            if(cancel)act('close');
            else if(['a','d','prev','next'].includes(k)){
               let delta=k==='a'||k==='prev'?-4:4;
               current=fold(current+delta,sets.length);book()
            }else if(k==='w'||k==='s'){
               current=(current>>2)*4+fold(current%4+(k==='w'?-1:1),4);book()
            }else if(go||k==='f')act('start',current);
            else if(k==='v'&&profile.shows[current].best)act('replay',current);
            else if(k==='g')act('help');
            else if(k==='plus')act('prize');
            return true
         }
         if(cancel)act('exit');
         else if(game?.finish){
            if(go&&shown==='report')$('dsFloat').querySelector('.dsReady')?.click();
            if(k==='r')act('again')
         }else if(game){
            let d=nextDir(k);
            if(d>=0&&!game.screening){input=k;hold=.372;act('walk',d)}
            else if(k==='r')act('again');
            else if(k==='g'||k==='p')act('help');
            else if(k==='v'||k==='next')act('rotate');
            else if(k==='q'||k==='prev')act('focus');
            else if(go)act(game.screening?'pause':'go');
            else if(k==='z'||k==='backspace')act('undo');
            else if(k==='c')act('redo');
            else if(k==='t')act('hint');
            else if(k==='e'||k==='f'||k==='swap')act('swap')
         }
      }
      return true
   }
   function release(k){if(input===k)input=''}
   function tick(dt){
      if(coda){coda.draw(dt);return true}
      if(page==='book')return true;
      let d=popup?0:dt;
      if(!popup){
         game.step(d);
         if(input&&!game.finish&&(hold-=d)<=0&&!game.motion){act('walk',nextDir(input));hold=.121}
         if(game.finish&&game.finish.age>.569&&shown!=='report'){
            shown='report';reportCard(board,game,s);reportSpace=reportSpaceRatio()
         }
      }
      render(d);return true
   }
   function onAway(){
      input='';hold=0;
      if(game?.screening&&!game.paused)game.action('pause');
      if(!game?.screening)game?.action('clear');
      coda?.act('muteMove')
   }
   function hide(){exitGame();ui.style.removeProperty('--dsCol')}
   if(data.instant)show(current);else book();
   return {act,tick,hide,key,release,onAway,get stage(){return board},get session(){return game},get projection(){return renderer||coda},get orientation(){return orientation},get page(){return shown}}
}
