import {loadRecording,secondsOf} from './dubbing';
import {drafts,concise,storeCut} from './cutStore';
import {editorLens} from './editorLens';
import {baseEdition,readEdition,edition,studioLines,newSlot,lengths07,range07,cleanType,trial} from './edition';
import {printGame} from './print07.mjs';
import {coverPlaces,titleType,studioDyes} from './cover07';
import {originalCrossings as letters} from './tidePost';
import {cast,stages} from './story';
import {catalog,paints} from './motors';
import {seasons} from './sky';
import {action,ibtn,icon,pad,swatch,face,saveFile,set} from './design';
const blades=['封面','光影','开局','手感','对白','船信'];
const altNames=['片名与配色','城市光影','出发准备','漫游手感','主线对白','轮渡船信'];
const labels=['设计游戏片头','调整天色','开局角色与座驾','自由漫游参数','预演这句台词','船票插画'];
const defaults=baseEdition();
const pageKeys=[['title','subtitle','mark','ink','scene'],['minute','weather','season','inherit'],['lead','car','paint','fund'],['reach','pull','glide','motor']];
const testKeys=['reach','pull','glide','motor'];
const motion=[
  ['平衡',100,100,100,100],['慢镜漫游',96,81,83,87],['高楼接力',119,124,113,100],['疾风追逐',110,132,120,124]
];
const looks=[
  ['日出江湾',368,8,1],['橘子落日',1067,0,2],['霓虹雨',1281,71,0],['冬夜初雪',1133,68,3]
];
const cars=catalog.map((_,i)=>i).filter(i=>i!==3);
const printTime=n=>pad(Math.floor(n/60))+':'+pad(n%60);
const attr=s=>' title="'+s+'" aria-label="'+s+'"';
const btn=(name,value,cls='',tag='')=>action('cut07:'+name,value,cls,tag);
const round=(a,s,n,extra='')=>btn(a,icon(s),'ed7Round '+extra,attr(n));
const light=(v)=>v?' ed7On':'';
const serialise=o=>JSON.stringify(o);
const clockline=(text,count)=>'<div class="ed7Pair"><span>'+text+'</span><small>'+count+'</small></div>';
const safeName=name=>name.replace(/[\\/:*?"<>|]/g,'・').replace(/^\.+/,'');
const howMany=s=>Array.from(s).length;
function changes(o){
    let n=0;
    for(let key of pageKeys.flat())if(o[key]!==edition[key])n++;
    for(let k of ['words','tickets']){
       const all=new Set([...Object.keys(o[k]),...Object.keys(edition[k])]);
       for(let key of all)if(serialise(o[k][key])!==serialise(edition[k][key]))n++
    }
    for(const id of new Set([...Object.keys(o.voices),...Object.keys(edition.voices)]))if(o.voices[id]!==edition.voices[id])n++;
    return n
}
function prune(history){
   let size=0;
   const seen=new Set();
   for(let j=history.length-1;j>=0;j--){
      for(let item of Object.values(history[j].o.voices))if(!seen.has(item)){seen.add(item);size+=item.pcm.length}
      if(size>53500000||history.length-j>70){history.splice(0,j+1);return}
   }
}
function textBox(key,label,value,limit,rows=0){
   return '<label class="ed7Field">'+clockline(label,'<span data-count="'+key+'">'+howMany(value)+'</span> / '+limit)+
   (rows?'<textarea rows="'+rows+'"':'<input type="text" value="'+value+'"')+
   ' aria-label="'+label+'" autocomplete="off" autocorrect="off" spellcheck="false" data-type="'+key+'" maxlength="'+(2*limit)+'">'+
   (rows?value+'</textarea>':'')+'</label>'
}
function valueOf(o,key){
   const x=o[key];
   return key==='minute'?printTime(x):key==='fund'?x+' 枚':key==='weather'?x+'%':x+' %'
}
function slider(o,key,label,step=1){
   const [lo,hi]=range07[key],v=o[key];
   return '<label class="ed7Slider">'+clockline(label,'<output data-value="'+key+'">'+valueOf(o,key)+'</output>')+
     '<input type="range" data-slider="'+key+'" min="'+lo+'" max="'+hi+'" step="'+step+'" aria-label="'+label+'" value="'+v+'" style="--fill:'+((v-lo)*100/(hi-lo))+'%"></label>'
}
const tiles=(html,kind='')=>'<div class="ed7Tiles '+kind+'">'+html+'</div>';
const pick=(k,list,active,cls='')=>tiles(list.map((item,i)=>btn(k+':'+i,item,light(i===active))).join(''),cls);
const tip=txt=>'<p class="ed7Help">'+txt+'</p>';
const group=(name,html)=>'<div class="ed7Group">'+(name?'<b>'+name+'</b>':'')+html+'</div>';
function spinner(kind,left,right){
    return '<div class="ed7Stepper">'+round(kind+':-1','left','上一个')+'<div><b>'+left+'</b><small>'+right+'</small></div>'+round(kind+':1','right','下一个')+'</div>'
}
const hintSpeech=o=>Object.keys(o.words).length+' 句修改　/　'+Object.keys(o.voices).length+' 句配音';
export function editor07(g,api){
  const host=document.createElement('section');
  host.className='ed7Root';host.setAttribute('aria-label','创作台');api.layer.appendChild(host);
  const q=key=>host.querySelector(key);
  const startup=drafts();
  let o=startup.o,past=[],future=[],page=0,line=0,note=0,pose='car',stackKey='',live=true,readId=0;
  let projectSaved=false,wasPlaying=false,saveId=0,locked=!!startup.restore,bankWarned=false;
  host.innerHTML=
     '<header class="ed7Header"><div class="ed7Mast"><i>'+icon('pen')+'</i><h1>创作台</h1><small>STUDIO<span>07</span></small></div>'+
     '<div class="ed7Local" role="status"></div><div class="ed7History">'+
     round('undo','undo','撤销修改')+round('redo','redo','重做修改')+'</div>'+
     btn('open',icon('folder')+'<span>读工程</span>','ed7File',attr('从 JSON 打开创作台工程'))+
     btn('save',icon('download')+'<span>存工程</span>','ed7File',attr('保存可编辑的 JSON 工程'))+
     ibtn('back','close','退出创作台　Esc','ed7Exit')+'</header>'+
     '<div class="ed7Main"><section class="ed7Monitor">'+
     '<div class="ed7Scope"><b></b><small></small></div>'+
     '<div class="ed7Picture"><canvas class="ed7Live" width="768" height="432"></canvas><div class="ed7Object" hidden></div>'+
     '<div class="ed7Missing" hidden>当前设备无法预览模型</div><img class="ed7Post" alt="船票插画" draggable="false" hidden>'+
     '<div class="ed7Overlay"></div><div class="ed7Mark"></div></div>'+
     '<div class="ed7Ribbon"></div></section>'+
     '<section class="ed7Edit"><nav class="ed7Tabs" aria-label="修改项目"></nav><div class="ed7Scroll"><div class="ed7Fields"></div></div></section></div>'+
     '<footer class="ed7Bottom">'+btn('clear',icon('repeat')+'<span>还原全部</span>','ed7Clear',attr('还原为这份游戏原有的内容'))+
     '<p>另存为独立游戏，保留原版和你的进度。</p><div class="ed7Bar">'+btn('play',icon('play')+'试玩','ed7Play',attr('在新窗口打开临时试玩版'))+
     btn('html',icon('download')+'导出游戏','ed7Build',attr('导出带全部资源的单文件 HTML 游戏'))+'</div></footer>'+
     '<input type="file" id="ed7JSON" accept=".json,application/json" hidden><input type="file" id="ed7Audio" accept="audio/*,.m4a,.mp3,.wav" hidden>';
  const fields=q('.ed7Fields'),screen=q('.ed7Overlay'),strip=q('.ed7Ribbon'),file=q('#ed7JSON'),audio=q('#ed7Audio');
  const lens=editorLens(g,q('.ed7Live'),q('.ed7Object'),q('.ed7Missing'));
  const toast=(txt,s=3.1)=>api.toast(txt,s);
  function status(){
     const n=changes(o);
     set(q('.ed7Local'),(trial?'临时草稿':projectSaved===null?'正在保存…':projectSaved?'已存到本机':'仅本次编辑')+(n?' · '+n+' 项修改':''));
     q('[data-act="cut07:undo"]').disabled=!past.length;
     q('[data-act="cut07:redo"]').disabled=!future.length;
     q('.ed7Clear').disabled=!n
  }
  function save(){
     const n=++saveId;
     projectSaved=null;host.setAttribute('aria-busy','true');
     storeCut(o).then(ok=>{
        if(n!==saveId||!live)return;
        projectSaved=ok;host.setAttribute('aria-busy','false');status();
        if(!ok&&!bankWarned&&!trial){
           bankWarned=true;toast('草稿只能留在本次编辑中。请点「存工程」保留修改和配音。',5)
        }
     });
     status()
  }
  function snap(){return {o:readEdition(o),page,line,note,pose}}
  function change(fn,k='',update=true){
     const prev=snap();
     fn(o);o=readEdition(o);
     if(concise(o)!==concise(prev.o)){
        if(!k||k!==stackKey){past.push(prev);prune(past)}
        stackKey=k;future=[];save()
     }
     if(update)draw(true);else details()
  }
  function history(redo){
     const from=redo?future:past;
     if(!from.length)return;
     const other=redo?past:future;other.push(snap());prune(other);lens.stop();
     ({o,page,line,note,pose}=from.pop());
     stackKey='';save();draw()
  }
  function go(n){
     if(page===n)return;
     page=n;stackKey='';pose='car';draw()
  }
  function headline(){
     return '<header class="ed7Head"><h2>'+altNames[page]+'</h2>'+btn('reset',icon('undo')+(page<4?'还原本页':page===4?'还原这句':'还原这封'),'ed7Reset')+'</header>'
  }
  function controls(){
     switch(page){
       case 0:return textBox('title','主标题',o.title,6)+textBox('subtitle','副标题',o.subtitle,8)+textBox('mark','署名或英文短句',o.mark,18)+
           group('标题配色',tiles(studioDyes.map(([name,c,m,v,a,b],i)=>btn('ink:'+i,
           '<i style="background:linear-gradient(125deg,'+m+' 0 50%,'+a+' 50% 100%)">'+(o.ink===i?icon('check'):'')+'</i><span>'+name+'</span>',light(i===o.ink))).join(''),'ed7Swatches'))+
           tip('从下方胶片选取机位。切换到「光影」，给片头换个时辰。');
       case 1:{
          let active=looks.findIndex(([,m,w,s])=>o.minute===m&&o.weather===w&&o.season===s);
          return group('时刻预设',pick('look',looks.map(a=>a[0]),active,'ed7Looks'))+
             slider(o,'minute','片头时刻')+slider(o,'weather',o.season===3?'降雪量':'降雨量')+
             group('季节',pick('season',seasons,o.season))+
             btn('inherit','<i>'+icon('check')+'</i>漫游也从这个时刻和天气出发','ed7Toggle'+light(o.inherit),'aria-pressed="'+o.inherit+'"')+
             tip('新存档沿用这里的季节。漫游开启「时光流转」后，天气会随时间变化。主线保持自己的灯光。')
       }
       case 2:{
          const hue=o.paint===-1?'原厂':paints[o.paint][0];
          return group('漫游主角',tiles([0,1].map(i=>btn('lead:'+i,face(i)+'<b>'+cast[i].name+'</b>'+icon('check'),light(o.lead===i))).join(''),'ed7Leads'))+
            group('',spinner('car',catalog[o.car].name,catalog[o.car].code+'　·　'+(cars.indexOf(o.car)+1)+' / '+cars.length))+
            group('车漆　·　'+hue,tiles([['原厂',catalog[o.car].paint],...paints].map(([name,n],i)=>btn('paint:'+(i-1),i===0?'原':o.paint===i-1?icon('check'):'',light(o.paint===i-1),'style="--paint:'+swatch(n)+'"'+attr(name))).join(''),'ed7Paint'))+
            slider(o,'fund','初始代币',10)+tip('只影响新存档。自选座驾和赤焰 GT 都会放在车库里。主线仍由阿七出场。')
       }
       case 3:{
          const active=motion.findIndex(row=>testKeys.every((k,i)=>o[k]===row[i+1]));
          return group('',pick('motion',motion.map(a=>a[0]),active,'ed7Looks'))+
            ['挂索距离','摆荡牵引力','飞翼巡航速度','车辆起步加速'].map((s,i)=>slider(o,testKeys[i],s)).join('')+
            tip('数值以原版为 100%。改动适用于自由漫游。进入主线或城市挑战后会切回标准手感。')
       }
       case 4:{
          const l=studioLines[line],c=l.chapter;
          const inChapter=studioLines.filter(v=>v.chapter===c);
          return pick('chapter',stages.map((_,i)=>pad(i+1)),c-1,'ed7Chapters')+
            spinner('line',stages[c-1].name,'第 '+pad(line+1)+' / 47 句')+
            tiles(inChapter.map((v,i)=>btn('lineTo:'+v.id,pad(i+1),light(line===v.id)+(o.words[v.id]||o.voices[v.id]?' ed7Marked':''),attr(cast[v.role].name+' · '+(o.words[v.id]||v.text)))).join(''),'ed7Chapters ed7Dots')+
            textBox('speech',cast[l.role].name+([42,43,44].includes(line)?'　·　结局 '+(line-41):'　·　对白'),o.words[line]||l.text,48,3)+
            '<div class="ed7DialogTools">'+btn('perform',icon('play')+'预演','ed7Act')+btn('angle',icon('eye')+'换机位')+'<small class="ed7Prompt"></small></div>'+
            '<div class="ed7Dub">'+btn('audio',icon('wave')+'导入本地配音','ed7Import')+btn('undub',icon('close')+'移除','ed7Remove')+'</div>'+
            tip('改词后保留字幕，原声停用。可导入 0.4 至 12 秒的自有录音。存工程和导出游戏都会包含录音。')
       }
       case 5:{
          const a=letters[note],t=o.tickets[note]||{};
          return spinner('note',a.from+'　→　'+a.to,(note%2?'回信':'去信')+'　·　'+pad(note+1)+' / 10')+
             textBox('stamp','船信标题',t.title||a.title,8)+
             textBox('letter',a.who+'　寄给　'+a.forWhom,t.story||a.story,78,5)+
             btn('mate',icon('repeat')+(note%2?'读去信':'读回信'),'ed7Mate')+
             tip('信件正文和标题也会印在送达后的纪念船票上。航线和人物保持原样。')
       }
     }
  }
  function slide(){
     if(page<2){
        screen.innerHTML='<div class="ed7TitleShade"></div><div class="ed7Title"></div><div class="ed7CardTitle">'+icon('radio')+' FM 107.7</div>';
        const card=document.getElementById('brand').cloneNode(true);
        card.removeAttribute('id');card.className='ed7Mini';
        card.querySelector('linearGradient').id='ed7Gold';
        card.querySelector('path').setAttribute('fill','url(#ed7Gold)');
        q('.ed7Title').appendChild(card);
        strip.innerHTML='<nav class="ed7Roll">'+coverPlaces.map((item,i)=>btn('scene:'+i,
           '<img alt="" draggable="false" src="'+window.OPEN07[i]+'"><b>'+item[0]+'</b>',light(i===o.scene),attr('片头机位 · '+item[1]))).join('')+'</nav>'
     }else if(page===2||page===3){
        const car=page===2&&pose==='car',c=catalog[o.car];
        screen.innerHTML='<div class="ed7ModelName"><span>'+(car?c.code:'07　/　'+(page===2?'PILOT':'GLIDER'))+'</span><b>'+(car?c.name:cast[o.lead].name)+'</b></div>';
        strip.innerHTML='<div class="ed7Turn">'+round('rotate:-1','left','向左转动')+
           (page===2?pick('object',['角色','座驾'],car?1:0):'<span>拖动模型查看飞翼</span>')+round('rotate:1','right','向右转动')+'</div>'
     }else if(page===4){
        const l=studioLines[line];
        screen.innerHTML='<div class="ed7Quote" style="--who:'+cast[l.role].color+'"><b>'+cast[l.role].name+'</b><p></p></div>';
        strip.innerHTML='<div class="ed7NoteLine">'+face(l.role)+'<div><b>初稿</b><p>'+l.text+'</p></div></div>'
     }else{
        q('.ed7Post').src=window.PIER07[note];
        screen.innerHTML='<div class="ed7Ship"><small>浦江轮渡　/　'+pad(note+1)+'</small><b></b></div>';
        strip.innerHTML='<div class="ed7Stubs">'+letters.map((v,i)=>btn('ticket:'+i,'<img alt="" draggable="false" src="'+window.PIER07[i]+'"><i>'+pad(i+1)+'</i>',light(i===note),attr(o.tickets[i]?.title||v.title))).join('')+'</div>'
     }
     q('.ed7Post').hidden=page!==5
  }
  function details(){
     const current=studioLines[line];
     if(page<2)titleType(q('.ed7Mini'),o);
     if(page===4){
        set(q('.ed7Quote p'),o.words[line]||current.text);
        const clip=o.voices[line];
        set(q('.ed7Prompt'),clip?'配音 '+secondsOf(clip).toFixed(1)+' 秒':o.words[line]?'已改 · 仅字幕':'原版配音');
        q('.ed7Remove').hidden=!clip;
        q('.ed7Import').innerHTML=icon('wave')+(clip?'替换本地配音':'导入本地配音')
     }
     if(page===5)set(q('.ed7Ship b'),o.tickets[note]?.title||letters[note].title);
     const mark=q('.ed7Mark');
     mark.hidden=page>1;
     if(page<2)set(mark,coverPlaces[o.scene][1]+'　'+printTime(o.minute));
     set(q('.ed7Scope b'),labels[page]);
     set(q('.ed7Scope small'),page<2?seasons[o.season]+'　/　机位 '+pad(o.scene+1):page<4?'拖动旋转　·　滚轮缩放':page===4?hintSpeech(o):'插画 '+pad(note+1)+' / 10');
     lens.refresh(o,page,line,pose)
  }
  function draw(keep=false){
     let scroll=keep?q('.ed7Scroll').scrollTop:0;
     host.dataset.page=page;
     q('.ed7Tabs').innerHTML=blades.map((s,i)=>btn('tab:'+i,s,light(i===page),'aria-pressed="'+(page===i)+'"')).join('');
     fields.innerHTML=headline()+controls();
     slide();details();status();
     q('.ed7Scroll').scrollTop=scroll
  }
  function loadFile(){
     const f=file.files?.[0];file.value='';
     if(!f)return;
     const id=++readId;
     if(f.size>36600000){toast('工程过大，请选择创作台保存的 JSON 文件。');return}
     f.text().then(text=>{
        if(!live||id!==readId)return;
        const next=readEdition(JSON.parse(text.replace(/^\uFEFF/,'')));
        if(concise(o)===concise(next)){toast('这份工程和当前草稿相同。');return}
        change(()=>{o=next;page=0});
        toast('已打开工程，可撤销以回到刚才的版本。')
     }).catch(()=>{if(live&&id===readId)toast('无法读取。请选择「存工程」导出的 JSON 文件。原草稿已保留。',4.31)})
  }
  function readAudio(){
     const selection=audio.files?.[0];audio.value='';
     if(!selection)return;
     const id=++readId,which=line;
     const text=o.words[line],current=o.voices[line];
     loadRecording(selection).then(clip=>{
        if(!live||id!==readId)return;
        if(page!==4||which!==line||text!==o.words[line]||current!==o.voices[line]){
           toast('对白已经切换。请在需要的那一句重新选择配音。');return
        }
        lens.stop();change(v=>{v.voices[which]=clip});
        toast('已装入 '+secondsOf(clip).toFixed(1)+' 秒录音。点「预演」试听。')
     }).catch(error=>{if(live&&id===readId)toast(error.message||'无法读取这份录音。',4)})
  }
  function send(trialRun){
     let win;
     try{
        if(trialRun){
           win=window.open('about:blank','_blank');
           if(!win){toast('浏览器拦截了试玩窗口。允许弹窗，或导出游戏后打开。',4);return}
           win.opener=null;
           win.document.title='正在装入试玩版';
           win.document.body.style.cssText='display:grid;place-items:center;height:100vh;margin:0;background:#15172d;color:#ffdd77;font:700 20px sans-serif';
           win.document.body.textContent='正在装入试玩版…'
        }
        const data=printGame({slot:newSlot(),config:readEdition(o),trial:trialRun});
        if(trialRun){
           const url=URL.createObjectURL(data);
           try{win.location.replace(url)}catch(error){URL.revokeObjectURL(url);throw error}
           setTimeout(()=>URL.revokeObjectURL(url),180000);
           toast('试玩使用临时存档。关掉试玩窗口即可继续编辑。')
        }else{
           saveFile(data,safeName(o.title+'07·'+o.subtitle)+'·创作版.html');
           toast('已发起下载，请在下载目录打开新的 HTML 文件。',4.3)
        }
     }catch{
        try{win?.close()}catch{}
        toast('未能生成整包，请先存工程，再关闭其他标签页重试。',4.2)
     }
  }
  function resetAll(){
     lens.stop();
     api.ask('还原全部改动？','恢复到打开这份游戏时的版本。你可以撤销这次操作。游戏进度保持不变。',()=>{
        change(()=>{o=readEdition(edition)});toast('已还原。')
     },'还原')
  }
  function reset(){
     lens.stop();
     change(v=>{
        if(page<4)for(let k of pageKeys[page])v[k]=edition[k];
        else if(page===4){
           if(edition.words[line])v.words[line]=edition.words[line];else delete v.words[line];
           if(edition.voices[line])v.voices[line]=edition.voices[line];else delete v.voices[line]
        }else if(edition.tickets[note])v.tickets[note]={...edition.tickets[note]};else delete v.tickets[note]
     })
  }
  function write(el){
     if(!el||!host.contains(el))return;
     const key=el.dataset.type,k=el.dataset.slider;
     if(k){
        change(v=>{v[k]=+el.value},'range-'+k,false);
        const [lo,hi]=range07[k];
        el.style.setProperty('--fill',100*(o[k]-lo)/(hi-lo)+'%');
        set(q('[data-value="'+k+'"]'),valueOf(o,k));
        if(page===1||page===3)fields.querySelectorAll('.ed7Looks .ed7On').forEach(b=>b.classList.remove('ed7On'));
        return
     }
     if(!key)return;
     let s=cleanType(el.value,lengths07[key]);
     set(q('[data-count="'+key+'"]'),howMany(s));
     if(key==='speech')lens.stop();
     change(v=>{
        if(key==='speech'){
           if(v.voices[line]&&(s||studioLines[line].text)!==(v.words[line]||studioLines[line].text)){
              delete v.voices[line];toast('改写后已卸下这句的本地录音，可撤销。')
           }
           if(!s||s===studioLines[line].text)delete v.words[line];else v.words[line]=s
        }else if(key==='stamp'||key==='letter'){
           const slot=key==='stamp'?'title':'story',row=v.tickets[note]||{};
           if(!s||s===letters[note][slot])delete row[slot];else row[slot]=s;
           if(row.title||row.story)v.tickets[note]=row;else delete v.tickets[note]
        }else v[key]=s||defaults[key]
     },'type-'+key,false);
     if(key==='speech')q('[data-act="cut07:lineTo:'+line+'"]')?.classList.toggle('ed7Marked',!!o.words[line])
  }
  function finish(el){
     if(!host.contains(el))return;
     if(el.dataset.slider){stackKey='';return}
     const key=el.dataset.type;
     if(!key)return;
     el.value=key==='speech'?o.words[line]||studioLines[line].text:
       key==='stamp'?o.tickets[note]?.title||letters[note].title:
       key==='letter'?o.tickets[note]?.story||letters[note].story:o[key];
     set(q('[data-count="'+key+'"]'),howMany(el.value));
     stackKey=''
  }
  const loop=(x,n)=>(x+n)%n;
  function act(cmd,b){
     if(locked)return;
     stackKey='';
     const id=+b;
     switch(cmd){
        case 'tab':go(id);return;
        case 'undo':history(false);return;
        case 'redo':history(true);return;
        case 'clear':resetAll();return;
        case 'reset':reset();return;
        case 'open':file.click();return;
        case 'save':
           saveFile(new Blob([JSON.stringify(o,null,2)],{type:'application/json'}),safeName(o.title)+'07·创作台.json');
           toast('已导出工程。用「读工程」继续编辑。');return;
        case 'play':send(true);return;
        case 'html':send(false);return;
        case 'lead':pose='lead';change(v=>v.lead=id);return;
        case 'object':pose=id?'car':'lead';draw(true);return;
        case 'paint':pose='car';change(v=>v.paint=id);return;
        case 'car':pose='car';change(v=>v.car=cars[loop(cars.indexOf(v.car)+id,cars.length)]);return;
        case 'ink':case 'season':case 'scene':change(v=>v[cmd]=id);return;
        case 'inherit':change(v=>v.inherit=!v.inherit);return;
        case 'look':change(v=>{[,v.minute,v.weather,v.season]=looks[id]});return;
        case 'motion':change(v=>testKeys.forEach((k,i)=>v[k]=motion[id][i+1]));return;
        case 'chapter':line=studioLines.findIndex(v=>v.chapter===id+1);draw(true);return;
        case 'line':line=loop(line+id,47);draw(true);return;
        case 'lineTo':line=id;draw(true);return;
        case 'note':note=loop(note+id,10);draw(true);return;
        case 'ticket':note=id;draw(true);return;
        case 'mate':note^=1;draw(true);return;
        case 'audio':audio.click();return;
        case 'undub':lens.stop();change(v=>delete v.voices[line]);return;
        case 'angle':lens.angle();return;
        case 'rotate':lens.turn(id);return;
        case 'perform':
           if(!lens.play()&&(!o.words[line]||o.voices[line]))toast('本次只预演字幕。开启声音和配音可听原声。');
           return
     }
  }
  function exitKey(ev){
     const el=ev.target;
     if(ev.isComposing||ev.keyCode===229)return;
     if(el.matches('textarea,input[type=text]')){
        if(ev.key==='Escape'||ev.key==='Enter'&&!ev.shiftKey){
           ev.preventDefault();ev.stopPropagation();el.blur()
        }
     }else if((ev.metaKey||ev.ctrlKey)&&ev.key.toLowerCase()==='z'){
        ev.preventDefault();ev.stopPropagation();history(!!ev.shiftKey)
     }
  }
  host.addEventListener('keydown',exitKey);
  fields.addEventListener('input',ev=>{if(!ev.isComposing)write(ev.target)});
  fields.addEventListener('compositionend',ev=>write(ev.target));
  fields.addEventListener('focusout',ev=>finish(ev.target));
  fields.addEventListener('change',ev=>{if(ev.target.dataset.slider)stackKey=''});
  file.onchange=loadFile;audio.onchange=readAudio;
  if(locked){
     host.inert=true;
     startup.restore.then(value=>{
        if(!live)return;
        o=value;save();draw()
     }).catch(()=>{
        if(live)toast('未能读取本机配音，文字改动已找回。可打开备份工程恢复配音。',5)
     }).finally(()=>{locked=false;host.inert=false})
  }else save();
  draw();
  return {act,hide(){live=false;readId++;lens.hide();host.remove()},
      key(k,repeat){
         if(locked)return k!=='esc'&&k!=='back';
         if(k==='q'||k==='e'){if(!repeat)go(loop(page+(k==='q'?-1:1),blades.length));return true}
         if(k==='esc'||k==='back'){
            if(document.activeElement?.matches('input[type=range]')){document.activeElement.blur();return true}
            return false
         }
         return false
      },
      tick(dt){
         if(page===4&&wasPlaying!==lens.playing){
            wasPlaying=lens.playing;q('.ed7Act').innerHTML=icon(wasPlaying?'repeat':'play')+(wasPlaying?'再播':'预演')
         }
         return lens.tick(dt)
      }
  }
}
