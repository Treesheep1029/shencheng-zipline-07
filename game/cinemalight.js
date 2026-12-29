import {action,one,all,html,style,pad,icon,cls,set,saveFile,timer,cap} from './design';
import {cinema} from './cinebook';
import {clapper,finishedBook} from './cineclub';
const {min,max,round,PI,floor}=Math;
const intro=4.8,beat=4.817,duration=89.33;
const click=(name,label,c='',attr='')=>action('projection:'+name,label,c,attr);
const ib=(name,ic,txt)=>click(name,icon(ic),'','title="'+txt+'" aria-label="'+txt+'"');
const scenes=[
 ['摄影','黑猫导演','第一盒底片里，江水向后流。'],
 ['道具','弄堂里的婆婆','她把红围巾借了一整夜。'],
 ['场务','广场管理员','为最后一排留了一把矮凳。'],
 ['照明','陆家嘴夜班组','每一扇窗，都亮了两分钟。'],
 ['置景','午班船船员','码头那根缆绳，收了一遍又一遍。'],
 ['反光','豫园的小满','一面圆镜，照亮半条街。'],
 ['运输','货场的刘师傅','木箱背面，有一页名单。'],
 ['调度','两岸的桥工','让整条江在同一秒亮起来。'],
 ['第二摄影','金眼副机位','多一个镜头，多看见一个人。'],
 ['录音','云帆机场的地勤','发动机声里也有夏天。'],
 ['剪接','玻璃房的阿棠','留下这三秒，留到今天。'],
 ['接送','梧桐夜班车队','收工再晚，也有人来接。'],
 ['票务','最后一排的姑娘','一张票，留了这么多年。'],
 ['洗印','沿江的司机们','每盏尾灯，都印下一个名字。'],
 ['动作替身','阿七　·　白露','在天亮前追回最后一卷。'],
 ['放映','周师傅　及全体场务','这一次，银幕上有了你的名字。']
];
// Match the outdoor screen in the still, including its off-axis keystone.
// Only the captured gameplay is projected. The background stays intact.
export function alignPlate(scene,img){
    const a=scene.clientWidth/1672,b=scene.clientHeight/941;
    const [x0,y0,x1,y1,x2,y2,x3,y3]=[1261*a,201*b,1636*a,135*b,1647*a,445*b,1278*a,461*b];
    const u=x1-x2,z=x3-x2,w=x0-x1+x2-x3,t=y1-y2,r=y3-y2,q=y0-y1+y2-y3;
    const inv=1/(u*r-z*t),g=(w*r-z*q)*inv,h=(u*q-w*t)*inv;
    const dx=img.offsetWidth,dy=img.offsetHeight;
    if(!dx||!dy||!a||!b)return;
    const k=[(x1-x0+g*x1)/dx,(y1-y0+g*y1)/dx,0,g/dx,(x3-x0+h*x3)/dy,(y3-y0+h*y3)/dy,0,h/dy,0,0,1,0,x0,y0,0,1];
    img.style.transform='matrix3d('+k.join(',')+')'
}
export function screening(g,api,data){
    const host=api.layer,save=g.book.save,mode=+!!data.mode;
    const q=sel=>one(sel,host);
    const list=cinema.slice(16*mode,16*mode+16);
    const soft=save.settings.soften;
    let t=0,hold=false,active=false,at=-2,gone=false,dim=0,hideKeys=false,unlocked=false;
    const rating=list.map(v=>save.movie.reel[v.index]);
    const total=k=>rating.reduce((n,r)=>n+(r?.[k]||0),0);
    const gold=list.filter(v=>save.records[v.id]?.medal===3).length;
    const title=mode?'收工以后':'本片没有<br>无名氏';
    const hero='<div class="mvOpening">'+clapper+'<span>浦江电影制片厂　/　呈献</span><h1>'+title+'</h1><p>黄浦江畔　·　清晨五点半</p></div>';
    const final='<div class="mvOpening mvGoodnight"><small>放映结束</small><h1>谢谢你<br>留下来。</h1>'+
         '<p>本场共 '+total('boxes')+' 盒　·　入画 '+total('kept')+' 格<br>换索 '+total('swaps')+' 次　·　金牌 '+gold+' 枚</p>'+
         '<div>'+click('save',icon('download')+'保存票根','mvLastSave')+click('close','返回'+icon('right'),'mvLastClose')+'</div></div>';
    host.innerHTML='<div class="mvHall"><div class="mvDawn"><img src="'+window.LANEART[9]+'" alt="" draggable="false"><div class="mvScreen"><img alt="" draggable="false"></div></div>'+
        '<div class="mvText"></div><div class="mvMixer"><div class="mvNeedle"><b></b>'+
        Array.from({length:16},(_,j)=>click('seek:'+j,'<i></i>','','title="'+list[j].name+'"')).join('')+
        '</div><nav>'+ib('back','left','上一场')+ib('pause','pause','暂停或播放')+ib('forward','right','下一场')+
        '<strong></strong><small>黑猫摄影组　/　猫步过江</small>'+ib('save','download','保存票根')+click('end','跳至片尾','mvSkip')+ib('backTo','close','返回')+'</nav></div></div>';
    cls(host,'mvCalm',soft);
    const plate=q('.mvScreen'),scene=q('.mvDawn'),photo=q('.mvScreen img'),words=q('.mvText'),bar=q('.mvMixer');
    const fit=()=>alignPlate(scene,plate);
    fit();window.addEventListener('resize',fit);
    const ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(fit):null;
    ro?.observe(scene);
    function award(){
       if(unlocked||!finishedBook(save,mode))return;
       unlocked=true;
       save.movie.credits|=1<<mode;g.book.persist()
    }
    function readCredit(resume=false){
       g.sound.stopVoice('panel');
       if(hold||at<0||at>=16)return;
       g.sound.cue(mode?list[at].closing:scenes[at][2],'narrator',resume?t-intro-at*beat:0)
    }
    function display(){
       const second=cap((t-intro)/beat,-1,16);
       const i=floor(second),v=list[i];
       const pass=second-i;
       if(i!==at){
          at=i;
          cls(host,'mvAtEnd',i>=16);
          if(i<0)words.innerHTML=hero;
          else if(i===16){words.innerHTML=final;award()}
          else{
             const [role,name,voice]=scenes[i];
             photo.src=window.CAMERA07[v.slot];
             const score=save.records[v.id]?.value;
             words.innerHTML='<section class="mvRoll"><span>'+pad(i+1)+'　/　'+v.name+'</span>'+
                '<figure><img src="'+photo.src+'" alt="" draggable="false"/><b>'+v.place+'　'+(score?score+' 分':'')+'</b></figure>'+
                '<small>'+role+'</small><h2>'+name+'</h2><p>'+(mode?v.closing:voice)+'</p></section>'
          }
          readCredit();
          all('.mvNeedle button',host).forEach((el,j)=>cls(el,'done',j<=i));
          if(i>=0&&i<16&&!soft&&!hold)g.sound.fx('ratchet',.092)
       }
       let fade=i<0?min(1,t*2,(intro-t)*2.1):i>=16?min(1,(t-intro-beat*16)*2.18):min(1,pass*13,(1-pass)*13);
       if(!soft)words.style.opacity=String(hold||i===16&&t===duration?1:max(.016,fade));
       plate.style.opacity=i<0||i>=16?'0':String(hold||soft?.968:.961*cap(fade));
       style(q('.mvNeedle'),'pct',100*t/duration+'%');
       set(q('.mvMixer strong'),timer(t,false)+'  /  1:29');
       cls(bar,'minimized',hideKeys||!hold&&dim>4.12&&t<duration&&i<16)
    }
    function play(){
       active=g.sound.startShow('catwalk');hold=false;
       display()
    }
    function change(v){
       hold=v;g.sound.pauseShow(v);readCredit(true);
       html(q('[data-act="projection:pause"]'),icon(hold?(t===duration?'repeat':'play'):'pause'));display()
    }
    function seek(x){
       t=cap(x,0,duration);dim=0;
       if(active)g.sound.seekShow(t);
       if(floor(cap((t-intro)/beat,-1,16))===at)readCredit();
       display()
    }
    function act(k,n){
       dim=0;
       if(k==='backTo'){api.back();return}
       if(k==='close'){api.back();return}
       if(k==='save'){ticket(g,mode,api);return}
       if(k==='end'){seek(duration);change(true);return}
       if(k==='pause'){
          if(t>=duration){t=0;play();change(false);return}
          change(!hold)
       }
       if(k==='back'||k==='forward'||k==='seek'){
          const i=k==='seek'?+n:at+(k==='back'?-1:1);
          seek(i<0?0:min(duration,intro+i*beat+.484))
       }
    }
    const reveal=()=>{dim=0;hideKeys=false;cls(bar,'minimized',false)};
    host.addEventListener('pointerdown',reveal);
    host.addEventListener('pointermove',reveal);
    function key(k,repeat){
       if(repeat)return true;
       if(k==='h'){hideKeys=!hideKeys;display();return true}
       reveal();
       if(k==='esc'||k==='back')act('backTo');
       if(k==='a'||k==='prev')act('back');
       if(k==='d'||k==='next')act('forward');
       if(k==='p')act('save');
       if(k===' ')act('pause');
       if(k==='enter')act(at>=16?'close':'end');
       return true
    }
    function tick(dt){
       if(gone||hold)return false;
       if(dt>0)dim+=dt;
       const head=active?g.sound.head():null;
       t=cap(t+max(0,dt),0,duration);
       if(head>.11&&Math.abs(t-head)>.14&&Math.abs(t-head)<1.85)t=head;
       display();if(t>=duration)change(true);
       return false
    }
    function hide(){
       gone=true;g.sound.stopVoice('panel');
       host.removeEventListener('pointerdown',reveal);host.removeEventListener('pointermove',reveal);
       window.removeEventListener('resize',fit);ro?.disconnect();g.sound.endShow()
    }
    play();
    return {key,act,tick,hide,get at(){return at},get time(){return t}}
}
export async function ticket(g,mode,api){
    const save=g.book.save;
    const slot=mode?16:0;
    const list=cinema.slice(slot,slot+16),rec=save.movie.reel.slice(slot,slot+16);
    const mark=list.reduce((n,v)=>n+Number(save.records[v.id]?.medal===3),0);
    const total=k=>rec.reduce((n,q)=>n+(q?.[k]||0),0);
    const ratio=total('entered')?Math.round(100*total('kept')/total('entered')):0;
    const cv=document.createElement('canvas');cv.width=2400;cv.height=1410;
    const ctx=cv.getContext('2d');
    const back=new Image();back.src=window.LANEART[9];
    try{await back.decode()}catch{api.toast('底片没有载入，请重新开片');return}
    const ink='#172039',red='#ba4739',sand='#fff0cb',gold='#ffd461';
    const glyph=(text,x,y,size,color,weight=800,slant='',align='left',width=2300)=>{
       ctx.font=slant+' '+weight+' '+size+'px "PingFang SC","Microsoft YaHei",sans-serif';
       ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(text,x,y,width)
    };
    const fill=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
    const dot=(x,y,r,c)=>{ctx.beginPath();ctx.arc(x,y,r,0,2*PI);ctx.fillStyle=c;ctx.fill()};
    fill(0,0,2400,1410,ink);
    fill(55,52,2290,1306,sand);
    ctx.drawImage(back,81,78,1856,1044);
    const haze=ctx.createLinearGradient(79,0,777,0);haze.addColorStop(0,'#080a24c4');haze.addColorStop(1,'#0a0d2400');
    fill(81,78,769,1044,haze);
    for(let i=0;i<30;i++){dot(1961,66+44*i,5,ink)}
    dot(1961,53,27,ink);dot(1961,1356,27,ink);
    glyph('浦 江 电 影 制 片 厂',145,190,33,gold);
    glyph('追光片场',141,339,108,sand,950,'italic');
    fill(151,408,357,3,gold);
    glyph(mode?'收工以后':'本片没有无名氏',151,503,47,sand);
    glyph(mode?'导演剪辑　·　返场放映':'正片　·　首映纪念',151,581,32,gold,680);
    glyph('黄浦江畔',153,945,39,sand);
    glyph('露天放映场　/　末排 07 号',153,1007,28,sand,600);
    glyph('申城飞索 07',103,1216,57,ink,950,'italic');
    glyph('午夜电台   /   FM 96.7     猫步过江',110,1292,30,red,750);
    const values=[['收片',total('boxes')+' 盒'],['命中',ratio+'%'],['最高连击','× '+max(...rec.map(r=>r?.chain||0))],['换索',total('swaps')+' 次'],['金牌',mark+' / 16']];
    values.forEach(([k,v],j)=>{
       let x=676+j*242;fill(x,1172,2,124,'#18224055');
       glyph(k,x+36,1212,29,red,700);
       glyph(v,x+36,1289,51,ink)
    });
    glyph('首 映 票 根',2153,172,39,red,900,'','center');
    fill(2012,216,281,3,ink);
    glyph('07',2141,413,186,ink,930,'italic','center');
    glyph('特 技 组',2153,490,33,ink,780,'','center');
    const tones=['#d2a276','#858798','#ecaf34'];
    for(let i=0;i<16;i++){
       let x=2045+71*(i%4),y=587+84*floor(i/4);
       const stamp=save.records[list[i].id];
       dot(x,y,29,stamp?tones[stamp.medal-1]||red:'#dbbea0');
       glyph(pad(i+1),x,y+9,24,ink,750,'','center')
    }
    fill(2012,928,281,3,ink);
    glyph('放映完毕',2153,1022,44,red,870,'','center');
    glyph('请留下票根',2153,1085,28,ink,670,'','center');
    for(let n=0;n<68;n++){
        if((n*73+floor(n/3)+round(total('kept')/2))%7<4)fill(2016+n*4,1142,3,111,ink)
    }
    glyph('SH   07   /   '+pad(total('kept'),3)+'   /   '+pad(total('swaps')),2151,1300,23,ink,650,'','center');
    cv.toBlob(blob=>{
        if(!blob){api.toast('没有生成票根，请重试');return}
        g.sound.fx('camera',.46);saveFile(blob,'申城飞索07·追光片场·'+(mode?'返场':'首映')+'票根.png');
        api.toast('票根已冲印　·　2400 × 1410')
    },'image/png')
}
