import {action,icon,pad} from './design';
import {nextIssue,streetSlots,pinOffset,frameSlots,streetNotes,lensNames,shutterHint,coverCount} from './streetnotes';
import {printIssue} from './streetpress';
const cmd=(k,name,c='',attrs='')=>action('street07:'+k,name,c,attrs);
const small=(k,id,name,classes='')=>cmd(k,icon(id),classes,'title="'+name+'" aria-label="'+name+'"');
const primeTimes=o=>Math.ceil(68.63-o.last)+'～'+Math.ceil(68.63-o.first)+' 秒';
const crest=()=>'<svg viewBox="-32 -32 64 64" aria-hidden="true">'+Array.from({length:8},(_,i)=>'<path transform="rotate('+45*i+')" d="M0 -6Q-10 -13 0 -30Q10 -13 0 -6" fill="currentColor"/>').join('')+'<circle r="3.5" fill="currentColor"/></svg>';
const issueLogo=()=>'<div class="sqMark">'+crest()+'<div>申城画报<span>SHENCHENG　/　PHOTO JOURNAL</span></div></div>';

export function streetAlbum(g,api,data){
   const root=api.layer,book=g.book,s=book.save;
   const pics=streetNotes.map((o,i)=>s.magnolias.includes(i)&&book.poster(streetSlots+i));
   let i=data.index??nextIssue(s).index;
   let big=false,printing=false,live=true;
   const sharp=k=>s.frontPage.includes(k);
   const get=k=>pics[k]||window.STREET07[k];
   const strap=()=>streetNotes.map((q,j)=>{
      const name=q.p.name;
      return cmd('at:'+j,'<img draggable="false" alt="" src="'+get(j)+'"><small>'+pad(j+1)+'</small>'+
        '<span>'+name+'</span>'+(sharp(j)?'<i>'+icon('star')+'</i>':pics[j]?'<i>'+icon('check')+'</i>':''),
        'sqCell'+(j===i?' sqChosen':'')+(pics[j]?' hasPic':''),'aria-label="'+name+'" aria-pressed="'+(j===i)+'" title="'+name+'"')
   }).join('');
   const card=k=>{
      const o=streetNotes[k],id=pad(k+1),ready=!!pics[k],has=s.magnolias.includes(k);
      const already=has&&sharp(k),density=coverCount(o,s.settings.crowd);
      const title=has?o.title:o.from+'约片';
      const mode=has?'画报来信':'征集街拍';
      const note=has?'“'+o.body+'”':'路面亮起绿光时按 P 定格。让玉兰花心和过街的人进入画面，按空格拍照，再确认收录。手机点相机和快门。';
      return '<div class="sqProof">'+cmd('big','<img alt="'+o.name+'" draggable="false" src="'+get(k)+'">'+
        '<span>'+(ready?already?'头版入选':'已收录':has?'照片待补印':'取景参考')+'</span><i>'+icon('expand')+'</i>',
        'sqPrint'+(ready?' hasPic':''),'aria-label="放大照片"')+
        '<div class="sqCaption">'+small('prev','left','上一个街口')+'<b>SH <em>/</em> '+id+'</b><span>'+o.p.name+'</span>'+
        (ready?cmd('home','挂进公寓','sqFlat'):'')+small('next','right','下一个街口')+'</div></div>'+
        '<section class="sqCopy"><div class="sqIndex"><b>'+mode+'</b>　'+id+' / 09'+(already?'<i>'+icon('star')+' 头版</i>':'')+'</div>'+
        '<h2>'+title+'</h2>'+
        '<p>'+note+(has?'<em>—— '+o.p.name+' · '+o.from+'</em>':'')+'</p>'+
        '<div class="sqOrder"><div>'+icon('star')+' 头版条件 <b>'+lensNames[o.shot]+'</b></div><p>绿灯还剩 '+primeTimes(o)+'，'+shutterHint(o)+(density?'，至少拍到 '+density+' 人':'')+'。按 R 或点「换角度」。</p></div>'+
        '<div class="sqJump">'+(ready?cmd('again','重拍','sqRepeat'):'')+
        cmd(ready?'carry':'go',icon(ready?'right':'camera')+(ready?'下一处街口':'出发拍照'),'sqStart main')+'</div></section>'
   };
   function show(){
      const caption=data.received>0&&i===data.index?'<strong>本次稿酬　+'+data.received+'</strong>':'';
      root.innerHTML='<main class="sqAlbum"><header>'+issueLogo()+'<div class="sqIssue"><b>玉兰街拍</b><span>行人绿灯  /  十七秒特刊</span></div>'+
      '<div class="sqStats"><span><b>'+pad(s.magnolias.length)+'</b> / 09 收录</span><span><b>'+pad(s.frontPage.length)+'</b> 头版</span></div>'+
      small('close','close','返回','sqClose')+'</header><div class="sqMiddle">'+card(i)+'</div>'+
      '<nav class="sqStrip">'+strap()+'</nav><footer><span>'+(data.local?'相片暂存在本次游戏中，请先导出存档。':caption||'← →  换街口　 ·　空格  出发')+'</span>'+
      cmd('save',icon('download')+' 保存画报 PNG','sqExport','title="将本期已收录的街拍拼成一页，留出未拍的空位"'+(!pics.some(Boolean)?' disabled':''))+'</footer></main>'+
      (big?cmd('big','<img alt="大图" src="'+get(i)+'"><b>'+streetNotes[i].name+'　'+icon('close')+'</b>','sqViewer'):'');
      root.querySelector('.sqChosen')?.scrollIntoView({block:'nearest',inline:'center'});
   }
   function act(k,arg){
      if(!live)return;
      if(k==='close'){if(big){big=false;show()}else api.back();return}
      if(k==='next'||k==='prev'||k==='at'){
         i=data.index=k==='at'?+arg:(i+(k==='next'?1:8))%9;
         data.received=0;show();return
      }
      if(k==='big'){big=!big;show();return}
      if(k==='save'){
         if(printing||!pics.some(Boolean))return;
         const b=root.querySelector('.sqExport');b.disabled=true;b.textContent='正在冲印…';printing=true;
         printIssue(pics,s.frontPage).then(()=>{if(live)g.sound.fx('camera',.74)}).catch(()=>{
            if(live)api.toast('暂时无法生成画报，请再试一次。')
         }).finally(()=>{printing=false;if(live)show()});return
      }
      if(k==='home'){api.action('home07:pic:'+(frameSlots+i));return}
      if(k==='carry'||k==='go'||k==='again'){
         let n=i;
         if(k==='carry'){
            const order=Array.from({length:8},(_,j)=>(i+j+1)%9);
            n=order.find(j=>!pics[j])??order.find(j=>!sharp(j))??order[0]
         }
         api.action('daytrip:'+(pinOffset+n));return
      }
   }
   function key(k,repeat){
      if(repeat)return true;
      if(k==='esc'||k==='back')act('close');
      else if(k==='a'||k==='w')act('prev');
      else if(k==='s'||k==='d')act('next');
      else if(k==='p')act('big');
      else if((k==='enter'||k===' '))act(big?'big':pics[i]?'carry':'go');
      else if(k==='r')act('again');
      else if(k==='f'&&pics[i])act('home');
      else if(k==='l')act('save');
      else return false;
      return true
   }
   show();
   return {act,key,hide(){live=false},tick(){return true}}
}
