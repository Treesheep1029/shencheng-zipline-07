// Nothing in a draft replaces the player's worn clothing until Apply.
// Favourites are separate, persisted recipes and can be kept without wearing.
import {$,action,face,icon,ibtn,pad,html,set,cap} from './design';
import {cast} from './story';
import {themes} from './flightwear';
import {collections,hats,hair,bags,outfit,inkCSS,palette,clothDyes,dyes,swatches,suitKey} from './fashion';
import {boutique,looks,lights,poses} from './boutique';
import {sample,photograph} from './lookbook';
const {PI,max,hypot}=Math;
const tabs=['衣装','头饰','背饰','发色','染坊','收藏'];
const glyphs=['hanger','fedora','satchel','pins','swatch','star'];
const ranges=[collections,hats,bags,hair,clothDyes,[0,1,2,3,4,5]];
const fields=['id','hat','bag','hair','tone'];
const accents=colors=>'<em class="atBand">'+colors.map(c=>'<i style="--ac:'+inkCSS(c)+'"></i>').join('')+'</em>';
const at=(id,text,cl='',attrs='')=>action('fit:'+id,text,cl,attrs);
const roundBtn=(id,ico,name,css)=>ibtn('fit:'+id,ico,name,css);
const alt=(i,j)=>((i%j)+j)%j;
const names=[i=>collections[i].name,i=>i?hats[i]:'原装',i=>i?bags[i]:'轻装',i=>hair[i][0],i=>clothDyes[i][0]];
const notes=[
   '取下帽饰，保留主播耳机和速递员的通讯耳麦。',
   '将风镜推到额前，沿着飞行邮路找回第一封信。',
   '六瓣玉兰开在发梢。迎着日落回头，坠珠上能看见一点金色。',
   '像浦江潮水一样弯曲的镜片，专为雨夜里的霓虹染色。',
   '帽带末尾有两条燕尾。白色船锚是北外滩号的徽记。',
   '铜扣、羽饰和宽帽檐。走进老洋房的光影里。',
   '长翎从帽冠一路弯到脑后，飞过大世界时记得来个空翻。',
   '电台频率缝在帽檐上方。斜着看，能读出那一串小字。',
   '成对天线将两岸电波聚在耳畔，镶边和光带可以分开染。',
   '会发光的耳罩、两只尖耳朵，和一条偷偷藏起来的音轨。',
   '竹篾从笠顶散开，红绳垂落。适合顺着田埂走一趟。',
   '细细一圈铜色镜框，鼻梁上架着一座小桥。'
];
const packNotes=[
   '不加背饰。立领、背章和原装飞行装置一览无余。',
   '邮戳留在信封正面，两条皮带把它扣紧在飞行背架上。',
   '拉长镜筒，给城市留一张照片。按 P 冲印当前造型照。',
   '卷口封住潮气，三道光带照亮身后。试试夜里的效果。',
   '球场还没熄灯。用两条宽肩带背上傍晚的最后一个球。',
   '两只白瓷喷口贴住背架，和飞翼共用一组能量管线。',
   '四只奶油爪，三道额纹，一串金铃。尾巴还偷偷伸在外面。',
   '小扇骨，金流苏。飞到玉兰树下，跟花枝合影。',
   '旧唱片刚刚落针。黄铜喇叭朝着来时的方向。'
];
export function closet(g,api,data){
   const {layer}=api,save=g.book.save,ward=save.wardrobe;
   const stage=boutique(g),theme=themes[save.theme];
   let role=data.role??save.lead,page=0,lamp=0,dye=0,mix=false,slot=0;
   let worn=ward.worn.map(outfit),undo=[[],[]],toast=0,hasPhoto=false;
   let paired=false,lens=0,turn=.117,pitch=.043,pose=0,zoom=1,gesture=null,spin=false;
   const touches=new Map();
   const recipe=()=>worn[role],pins=()=>ward.saved[role];
   const colors=code=>palette(code,role,theme).slice(1);
   const moved=()=>ward.worn.some((v,i)=>suitKey(v)!==suitKey(worn[i]));
   function buttons(){
      return '<div id="atStage" aria-label="拖动转身，滚轮或双指缩放">'+
           '<div id="atFrame"></div><div id="atNote" role="status" hidden></div></div>'+
         '<header class="atLogo">'+roundBtn('exit','close','返回 · Esc')+
            '<div><small>ATELIER　/　07</small><h1>海派衣橱</h1></div></header>'+
         '<div class="atSet">'+at('pair',icon('pair')+'合影','','id="atPair" title="双人合影 · J"')+at('light','','','id="atLight" title="切换灯光 · G"')+
            roundBtn('photo','camera','冲印造型照 · P','atCam')+'</div>'+
         at('cover',icon('bloom')+'封面搭配','atCover','id="atCover" title="试穿插画上的两套搭配" hidden')+
         '<div class="atAngles">'+roundBtn('spin','orbitcam','自动旋转','atSpin')+
            at('reverse',icon('pivot')+'<span>转身</span>','','title="转身 · R"')+
            at('pose','','','id="atPose" title="更换姿势 · T"')+
            at('lens','','','id="atLens" title="切换景别 · V"')+'</div>'+
         '<section id="atCard"><header><aside>'+[0,1].map(i=>at('role:'+i,face(i)+cast[i].name,'atWho','title="切换试穿人 · F" id="atRole'+i+'"')).join('')+
           '</aside><aside>'+roundBtn('random','dice','灵感搭配 · C')+
           roundBtn('undo','undo','撤销一步 · Z','atUndo')+'</aside></header>'+
         '<nav>'+tabs.map((name,i)=>at('tab:'+i,icon(glyphs[i])+name,'atTab','id="atT'+i+'"')).join('')+'</nav>'+
         '<div id="atInfo"></div><div id="atShelf" tabindex="-1"></div><div id="atSub"></div>'+
         '<footer>'+at('scarf','','','id="atScarf" title="围巾 · X"')+
            at('pin',icon('star')+'<span>存搭配</span>','atPin','title="打开收藏 · B"')+
            at('wear','穿上并返回'+icon('check'),'atWear main','title="应用两人的修改 · Enter"')+'</footer>'+
         '<div class="atGuide"><kbd>Q</kbd><kbd>E</kbd> 分类　<kbd>WASD</kbd> 试穿　<kbd>P</kbd> 造型照　<kbd>Enter</kbd> 穿上</div></section>'
   }
   html(layer,buttons());
   const shelf=$('atShelf');
   function message(words,secs=2.27){
      set('atNote',words);$('atNote').hidden=false;toast=secs
   }
   const choice=()=>page===5?slot:page===4&&mix?swatches.indexOf(recipe().ink[dye]):recipe()[fields[page]];
   const gridCount=()=>page===4&&mix?swatches.length:ranges[page].length;
   const cols=()=>getComputedStyle(shelf).gridTemplateColumns.split(/\s+/).length;
   function details(code,selected){
      const c=collections[code.id],tones=colors(code);
      let title=[c.name,code.hat?hats[code.hat]:'原装耳麦',code.bag?bags[code.bag]:'轻装',hair[code.hair][0],
            mix?dyes[dye]:code.ink.some(x=>x>=0)?'自由配色':clothDyes[code.tone][0],'私人衣橱'][page];
      let tag=[c.source,'头饰','背饰','发色','染坊','已存 '+pins().filter(Boolean).length+' / 6'][page];
      let note=[c.desc,notes[code.hat],packNotes[code.bag],
         '两位主角分别染发。高光和阴影会随发束保留。',mix?'先选部位，再选颜色。可用调色盘指定任意颜色。':'套用配色后，还能单独改主色、镶边、亮色和底色。',
         '每人六格。选中一格再存入，也可以试穿已存的搭配。'][page];
      html('atInfo','<header><h2>'+title+'</h2><span>'+tag+'</span>'+at('dyes',accents(tones),'atColorBtn','title="去染坊" aria-label="去染坊"')+'</header><p>'+note+'</p>')
   }
   function cell(i,selected){
      let is=i===selected,content='',attrs='data-i="'+i+'" aria-pressed="'+is+'"',k='atItem';
      if(page<4){
         content=sample(page,i,role,colors(recipe()))+'<span>'+names[page](i)+'</span>';
         if(page===0)content+='<small>'+pad(i+1)+'</small>'
      }else if(page===4){
         if(mix){
            k='atChip';
            let c=inkCSS(swatches[i]);attrs+=' style="--ac:'+c+'" aria-label="'+dyes[dye]+' '+c+'" title="'+c+'"';
            content='<i></i>'
         }else{
            k='atCombo';
            let tone=outfit({...recipe(),tone:i,ink:null});
            content=accents(colors(tone))+'<span>'+names[4](i)+'</span>'
         }
      }else{
         let saved=pins()[i];
         k='atSlot';
         content='<small>'+pad(i+1)+'</small>';
         if(saved)content+='<main>'+sample(0,saved.id,role,colors(saved))+'<section><b>'+collections[saved.id].name+'</b>'+accents(colors(saved))+'</section></main>';
         else content+='<div>'+icon('plus')+'空位</div>'
      }
      return at('pick:'+i,content+'<u>'+icon('check')+'</u>',k,attrs)
   }
   function dyeTools(code){
      let html=at('tone','套用配色','atPill','aria-pressed="'+(!mix)+'"')+at('mix','分区染色','atPill','aria-pressed="'+mix+'"');
      if(mix)html+='<label class="atPicker" title="自选颜色">'+icon('swatch')+'自选<input type="color" id="atPicker" value="'+inkCSS(colors(code)[dye])+'" aria-label="自选颜色"></label>'+
        at('restore','还原','atPill');
      return html
   }
   function render(reset=false,follow=true){
      const code=recipe(),selected=choice(),top=reset?0:shelf.scrollTop;
      for(let i=0;i<2;i++)$('atRole'+i).setAttribute('aria-pressed',String(role===i));
      for(let i=0;i<tabs.length;i++)$('atT'+i).setAttribute('aria-pressed',String(i===page));
      layer.querySelector('.atUndo').disabled=undo[role].length===0;
      layer.querySelector('.atSpin').setAttribute('aria-pressed',String(spin));
      html('atLight',icon(lamp===2?'moon':lamp===3?'wing':lamp===4?'camera':'sun')+lights[lamp]);
      html('atPose',icon('bolt')+poses[pose]);html('atLens',icon('scan')+looks[lens]);
      html('atScarf','<i></i>围巾');$('atScarf').setAttribute('aria-pressed',String(code.scarf));
      details(code,selected);
      shelf.className='atKind'+page+(mix&&page===4?' mixed':'');
      let h='';
      if(page===4&&mix)h+='<div class="atChannels">'+colors(code).map((c,i)=>at('channel:'+i,'<i style="--ac:'+inkCSS(c)+'"></i>'+dyes[i],'atField','aria-pressed="'+(dye===i)+'"')).join('')+'</div>';
      for(let i=0;i<gridCount();i++)h+=cell(i,selected);
      html(shelf,h);
      html('atSub',page===4?dyeTools(code):page===5?
         at('load',icon('hanger')+'试穿','atPill',pins()[slot]?'':'disabled')+
         at('store',icon('star')+'存入 '+pad(slot+1),'atPill emphasis')+
         at('delete','清空','atPill',pins()[slot]?'':'disabled'):'');
      const color=$('atPicker');
      if(color)color.onchange=()=>{color.blur();tint(parseInt(color.value.slice(1),16))};
      shelf.scrollTop=top;
      if(follow){
         let el=shelf.querySelector('[data-i="'+selected+'"]');
         if(el){
            let r=el.getBoundingClientRect(),q=shelf.getBoundingClientRect();
            if(r.bottom>q.bottom)shelf.scrollTop+=r.bottom-q.bottom+3;
            if(r.top<q.top)shelf.scrollTop-=q.top-r.top+3
         }
      }
      $('atPair').setAttribute('aria-pressed',String(paired));$('atCover').hidden=!paired;
      stage.wear(role,worn);stage.light(lamp)
   }


   function change(patch){
      let code=recipe(),next=outfit({...code,...patch});
      if(suitKey(next)!==suitKey(code)){
         undo[role].push(code);if(undo[role].length>72)undo[role].shift();
         worn[role]=next
      }
      render()
   }
   function tint(value){
      let ink=recipe().ink.slice();ink[dye]=value;
      change({ink})
   }
   function pick(i,load=false){
      if(i<0||i>=gridCount())return;
      if(page===0){
         const c=collections[i];
         if(recipe().id!==i)change({id:i,hat:c.hat,bag:c.bag})
      }else if(page===4){
         if(mix)tint(swatches[i]);else change({tone:i,ink:null})
      }else if(page===5){
         if(load&&slot===i&&pins()[i]){act('load');return}
         slot=i;render()
      }else change({[fields[page]]:i});
   }
   function lane(i){
      page=i;spin=false;
      if(i===1||i===3){lens=2;turn=i===1&&recipe().hat===2?.48:.119;pose=0;pitch=.049}
      else if(i===2){lens=1;turn=PI+.254;pose=0;pitch=.114}
      else{lens=0;turn=.12;pitch=.044}
      zoom=1;render(true)
   }
   function storeSlot(){
      ward.saved[role][slot]=outfit(recipe());
      if(!g.book.persist())g.book.mark();
      render();message(cast[role].name+'　/　已存入 '+pad(slot+1)+' 号衣架')
   }
   function putOn(){
      const changed=moved();
      ward.worn=worn.map(outfit);ward.opened=true;
      if(!g.book.persist())g.book.mark();
      g.duo.sync(!!g.d.run);api.back();
      if(changed)api.toast('已换装　·　'+cast[role].name+' / '+collections[recipe().id].name)
   }
   function dismiss(){
      if(!moved())return api.back();
      api.ask('离开试衣间','试穿的改动将撤销。已存入收藏的搭配会保留。',()=>api.back(),'离开','继续试穿')
   }
   function snap(){
      if(hasPhoto)return;
      hasPhoto=true;
      const options=view();
      try{
         photograph(g,stage,options,role,recipe(),ok=>{
            hasPhoto=false;
            if(g.panel==='closet')message(ok?'造型照已冲印　·　PNG':'当前浏览器无法保存图片')
         })
      }catch(err){if(DEBUG)console.error(err);hasPhoto=false;message('当前浏览器无法保存图片')}
      tick(0)
   }
   function act(k,v){
      let i=+v;
      
      if(k==='exit')return dismiss();
      if(k==='wear')return putOn();
      if(k==='photo')return snap();
      if(k==='pair'){
         paired=!paired;pose=paired?6:0;lens=paired?1:0;
         spin=false;turn=paired?.017:.144;zoom=1;pitch=.014;
         render();return
      }
      if(k==='cover'){
         for(let j=0;j<2;j++)undo[j].push(worn[j]);
         worn=[outfit({id:5,scarf:false}),outfit({id:2,scarf:false,bag:6})];
         pose=6;lamp=0;lens=1;turn=.019;pitch=.019;zoom=1;spin=false;
         page=0;render(true);return
      }
      if(k==='tab')return lane(i);
      if(k==='pick'){
         if(page===1&&i===2&&lens===2)turn=.492;
         return pick(i,true)
      }
      if(k==='random'){
         const draw=n=>Math.floor(Math.random()*n);
         let c=collections[(1+draw(8)+recipe().id)%9];
         let o=outfit({id:c.id,hair:draw(hair.length),tone:draw(clothDyes.length),scarf:!!draw(2)});
         if(draw(3)===0)o.hat=1+draw(hats.length-1);
         if(draw(3)===0)o.bag=draw(bags.length);
         change(o);lane(0);message('灵感搭配　·　'+c.name,1.56);return
      }
      if(k==='role'){
         if(role!==i){role=i;slot=0;lane(page)}
         return
      }
      if(k==='undo'){
         let prev=undo[role].pop();
         if(prev){worn[role]=prev;render();message('撤销了一步',1.11)}
         return
      }
      if(k==='pin'){
         if(page!==5){slot=max(0,pins().findIndex(p=>!p));return lane(5)}
         return act('store')
      }
      if(k==='store'){
         if(pins()[slot]&&suitKey(pins()[slot])!==suitKey(recipe())){
            api.ask('替换 '+pad(slot+1)+' 号搭配','用当前试穿的造型替换「'+collections[pins()[slot].id].name+'」？',storeSlot,'替换','取消')
         }else storeSlot();
         return
      }
      if(k==='load'){
         if(pins()[slot]){change(pins()[slot]);message('试穿 '+pad(slot+1)+' 号搭配',1.5)}
         else message('这里还是空的，试试存入当前搭配');
         return
      }
      if(k==='delete'){
         if(pins()[slot])api.ask('清空 '+pad(slot+1)+' 号衣架','已经穿上的衣物会留在身上。',()=>{
            pins()[slot]=null;if(!g.book.persist())g.book.mark();render()
         },'清空','保留');
         return
      }
      if(k==='dyes'){mix=true;return lane(4)}
      if(k==='tone'||k==='mix'){mix=k==='mix';return render(true)}
      if(k==='channel'){dye=i;return render(true)}
      if(k==='restore')return tint(-1);
      if(k==='scarf')return change({scarf:!recipe().scarf});
      if(k==='spin')spin=!spin;
      if(k==='reverse'){turn+=PI;spin=false}
      if(k==='lens'){lens=(lens+1)%looks.length;zoom=1;pitch=lens===3?.156:.056}
      if(k==='light')lamp=(lamp+1)%lights.length;
      if(k==='pose'){pose=(pose+1)%poses.length;if(pose===2||pose===3){zoom=1;lens=0}}
      render(false,false)
   }
   function key(k,repeat){
      if(['w','a','s','d'].includes(k)){
         let n=gridCount(),j=choice();
         if(j<0)j=0;
         const jump=(k==='w'||k==='s'?cols():1)*(k==='w'||k==='a'?-1:1);
         pick(alt(j+jump,n));return true
      }
      if(k==='minus'||k==='plus'){
         turn+=k==='minus'?-.283:.283;spin=false;layer.querySelector('.atSpin').setAttribute('aria-pressed','false');return true
      }
      if(repeat)return true;
      if(['esc','back','closet'].includes(k)){act('exit');return true}
      if(['prev','next','q','e'].includes(k)){lane(alt(page+(k==='q'||k==='prev'?-1:1),tabs.length));return true}
      if(k==='f'||k==='swap')act('role',1-role);
      else if(k==='g')act('light');
      else if(k==='p')act('photo');
      else if(k==='j')act('pair');
      else if(k==='c')act('random');
      else if(k==='x')act('scarf');
      else if(k==='z')act('undo');
      else if(k==='b')act('pin');
      else if(k==='v')act('lens');
      else if(k==='r')act('reverse');
      else if(k==='t')act('pose');
      else if(k==='m')act(page===4?(mix?'tone':'mix'):'spin');
      else if(k==='enter')act('wear');
      else if(k===' '){
         if(page===4){if(!mix)act('mix');else act('channel',(dye+1)%4)}
         else if(page===5)act(pins()[slot]?'load':'store');
         else act('pose')
      }
      else if('123456'.includes(k)&&k.length===1){
         if(page===4&&mix&&+k<5)act('channel',+k-1);
         else if(page===5)pick(+k-1);
         else lane(+k-1)
      }
      return true
   }
   const backdrop=$('atStage');
   const point=e=>[e.clientX,e.clientY];
   const gap=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
   function start(){
      let [a,b]=touches.values();
      gesture=a?{a,angle:turn,elev:pitch,gap:b?gap(a,b):0,mag:zoom}:null
   }
   backdrop.onpointerdown=e=>{
      spin=false;layer.querySelector('.atSpin').setAttribute('aria-pressed','false');
      backdrop.setPointerCapture(e.pointerId);touches.set(e.pointerId,point(e));start()
   };
   backdrop.onpointermove=e=>{
      if(!touches.has(e.pointerId))return;
      touches.set(e.pointerId,point(e));
      let [a,b]=touches.values();
      if(b&&gesture.gap>0)zoom=cap(gesture.mag*gesture.gap/max(1,gap(a,b)),.557,1.431);
      else{
         turn=gesture.angle+(a[0]-gesture.a[0])*5.583/backdrop.clientWidth;
         pitch=cap(gesture.elev+(a[1]-gesture.a[1])*1.76/backdrop.clientHeight,-.364,.532)
      }
   };
   backdrop.onlostpointercapture=backdrop.onpointerup=backdrop.onpointercancel=e=>{touches.delete(e.pointerId);start()};
   backdrop.ondblclick=()=>act('lens');
   backdrop.onwheel=e=>{
      e.preventDefault();zoom=cap(zoom*Math.exp(e.deltaY*.00151),.557,1.431)
   };
   let prev='',area;
   function view(){
      let k=innerWidth+'x'+innerHeight;
      if(k!==prev){
         let box=$('atFrame').getBoundingClientRect();
         prev=k;area={x:(box.left+box.width*.5)/innerWidth,y:(box.top+box.height*.5)/innerHeight,w:box.width/innerWidth,h:box.height/innerHeight}
      }
      return {turn,pitch,area,pose,lens,zoom,paired,worn}
   }
   function tick(dt){
      if(toast>0&&(toast-=dt)<=0)$('atNote').hidden=true;
      if(spin)turn+=dt*.84;
      stage.frame(dt,view());return true
   }
   render(true);tick(0);
   return {act,key,tick,hide:stage.hide,get page(){return page},get role(){return role},get recipe(){return recipe()},get actor(){return stage.actor},get camera(){return view()}}
}
