import {watchNPC} from './npcVoice';
import {titlePage} from './cover07';
import {engine} from './engine';
import {controls} from './controls';
import {screens} from './ui';
import {defs} from './design';
function boot(){
   try{
      defs();titlePage();
      const g=engine(),ui=screens(g);
      g.start(ui,controls(g,ui));
      watchNPC(g);
      // Hand-picked offline entry points, all opening at an idle menu.
      const start=/^#letter([1-7])?$/.exec(location.hash);
      if(start)ui.action(start[1]?'windpost:'+(Number(start[1])-1):'windpost');
      else if(location.hash==='#studio')ui.action('editor07')
   }catch(err){
      const el=document.getElementById('loading');
      el.hidden=false;
      if(!el.innerText.includes('WebGL'))el.innerHTML='<b>画面初始化失败</b><p>请重新打开文件，或使用开启了硬件加速的浏览器。</p>';
      console.error(err);if(DEBUG)throw err
   }
}
boot()
import {windowSeat} from './windowseat';
if(DEBUG)window.windowSeat=windowSeat
import {kitten} from './whiskers';
if(DEBUG)window.kitten=kitten
import {showroom} from './proprietor';
import {newOrder} from './countergames';
import {tabletop} from './countertop';
if(DEBUG)Object.assign(window,{showroom,newOrder,tabletop})
