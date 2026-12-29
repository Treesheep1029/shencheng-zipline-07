import {action,icon,len,pad} from './design';
import {hex} from './shopprint';
import {counters} from './countergames';
import {letters,storeName,cardHtml,sealAt} from './postcard';

export const bp=(id,text,cl='',attr='')=>action('counter:'+id,text,cl,attr);
export const pic=(id,name,text,cl='',key='')=>bp(id,icon(name)+'<span>'+text+'</span>'+(key?'<kbd>'+key+'</kbd>':''),'soAct '+cl);
export const closeX=(text='返回')=>bp('back','<b>×</b><span>'+text+'</span>','soReturn','title="'+text+'  Esc"');
export const palette=m=>'--stInk:'+hex(m.ink)+';--stWarm:'+hex(m.trim)+';--stBase:'+hex(m.tone);
export const branchTip=(shop,d)=>storeName(shop)+' &nbsp; '+len(d);
export const stars=m=>'<span class="soSteps" aria-label="难度 '+(m.rank+1)+' 星">'+'◆'.repeat(m.rank+1)+'<i>'+'◆'.repeat(3-m.rank)+'</i></span>';
export const stamp=(word,cls='')=>'<b class="soStamp '+cls+'">'+word+'</b>';
const choice=(word,t)=>bp('branch:'+word,icon('right'),'soFlip '+(word<0?'soLeft':''),'title="'+t+'" aria-label="'+t+'"');
export const signs=data=>data.prints.map((_,k)=>'<i class="'+(data.prints[k]?'isRed':'')+'">'+sealAt(data,k)+'</i>').join('');
export function album(data,list,i,branch,here,travel){
 const n=data.prints.filter(Boolean).length,m=counters[i],l=letters[i],run=data.prints[i],{s,d}=list[i][branch];
 const address=here===s?'本店 · '+storeName(s):branchTip(s,d);
 const item=(o,k)=>{
   let earned=data.prints[k],row=letters[k];
   return bp('select:'+k,'<div>'+cardHtml(k)+(earned?stamp(row.word):'')+'</div><small>'+pad(k+1)+'</small><b>'+o.title+'</b>',
     'soCard'+(earned?' soEarned':'')+(k===i?' soCurrent':''),'style="'+palette(o)+'" aria-pressed="'+(i===k)+'" title="'+o.title+' · '+o.game.name+(earned?' · 最高 '+earned.score+' 分':'')+'"')
 };
 const front='<header class="soAlbumHead"><div><em>SHANGHAI &nbsp; / &nbsp; STREET LETTERS</em><strong>橱窗来信</strong><b>画片册　'+pad(n)+' / 16</b></div>'+closeX(here?'回店里':'收起')+'</header>';
 const seal='<footer class="soRibbon">'+icon('letter')+'<div>'+signs(data)+'</div>'+(n===16?pic('sunrise','sun','去赴约','soRed','R'):'<span>集齐画片，拆开约定</span>')+'</footer>';
 const contact='<div class="soGrid">'+counters.map(item).join('')+'</div>';
 const cover='<div class="soHeroPrint">'+cardHtml(i)+(run?stamp(l.word):'')+'</div>';
 const desc='<div class="soLetter"><div class="soSku">No. '+pad(i+1)+'　 /　 '+m.year+'</div><h2>'+m.title+'</h2><b>'+m.mark+'</b><div>'+m.game.name+' '+stars(m)+'</div><p>'+(run?l.line:m.game.about)+'</p><small>'+m.host+'　'+(run?'最佳 '+run.score+' 分':'完成一局领画片')+'</small></div>';
 const region='<div class="soBranches">'+choice(-1,'上一家门店 Q')+'<div><span>'+address+'</span><small>门店　'+pad(branch+1)+' / '+pad(list[i].length)+'</small></div>'+choice(1,'下一家门店 E')+'</div>';
 const actions='<div class="soAlbumActs">'+pic('visit',here===s?'dice':'location',here===s?'玩一局':'直接进店','soRed','↵')+pic('pin','pin','导航','', 'M')+(run?pic('save','download','存画片','','P'):'')+'</div>';
 return '<div class="soBookBack"><div class="soBook" style="'+palette(m)+'">'+front+'<div class="soSheets">'+contact+'<div class="soDetails"><div class="soPoster">'+cover+desc+'</div>'+region+actions+
     '<div class="soFootnote">'+(travel?'切换门店会先保存当前任务':'方向键选画片　 Q / E 换门店')+'</div></div></div>'+seal+'</div></div>'
}
export function intro(m,run,helper,paused=false){
 const x=m.game;
 const desc=['拖动控制倾斜。按住空格刹车。','点一下旋转。方向键选择，空格右转，Q 左转。','点选轨道，也可按 W 和 S。按住空格慢行。','点击唱片或按空格落针。空拍不会结束本局。'][m.group];
 return '<div class="soScreen"><div class="soOffer"><div class="soLent">'+cardHtml(m.index)+'<span>NO. '+pad(m.index+1)+'</span></div><div><small>'+m.title+'　'+stars(m)+'</small><h2>'+(paused?'暂停中':x.name)+'</h2><p>'+x.about+'</p><aside>'+desc+'</aside><div class="soChallenge">'+(run?'个人最佳 '+run.score+' 分':'首局完成赠画片和 96 枚金币')+'</div><div class="soRow">'+pic('start','right',paused?'继续':'开局','soRed','↵')+(paused?pic('reset','undo','重开','','R'):pic('help',helper?'check':'fan',helper?'辅助已开':'辅助','','G'))+pic('walk','down','离桌','',paused?'':'Esc')+'</div>'+
 '<small class="soAssistInfo">'+(helper?'辅助已开，最高可得 91 分':paused?'本局进度保留到离桌':m.group===1?'局内可反复请掌柜接一片，辅助最高 91 分':'按 G 开启慢速辅助，最高 91 分')+'</small></div></div></div>'
}
export function chitChat(m,text,chosen,reply,focus){
 const buttons=reply?
   pic('guide','dice',m.game.r,'soRed','↵')+pic('talk','wave','再聊聊','','R')+pic('walk','right','随处逛逛','','Esc'):
   text.choices.map(([name],i)=>bp('reply:'+i,'<kbd>'+(i+1)+'</kbd>'+name,'soAct '+(focus===i?'soRed':''))).join('')+pic('walk','right','告辞','','Esc');
 return '<div class="soTalk"><div class="soSeller"><b>'+m.host+'</b><em>'+m.title+'　/　'+text.name+'</em></div><p>'+(reply?text.choices[chosen][1]:text.text)+'</p><div class="soRow">'+buttons+'</div></div>'
}
export function summary(m,session,newest,best,reward,perk,data){
 const text=letters[m.index],n=data.prints.filter(Boolean).length;
 return '<div class="soScreen"><div class="soOffer soWon"><div class="soLent">'+cardHtml(m.index)+stamp(text.word)+'</div><div><small>'+(newest?'收到画片　'+pad(n)+' / 16':best?'刷新了个人纪录':'最佳 '+data.prints[m.index].score+' 分')+'　·　'+m.game.name+'</small><h2>'+m.title+' <b>'+session.score+'<i> 分</i></b></h2><p>'+text.line+'</p><aside>'+session.extra()+'　'+(session.helper?'已辅助　':'')+(reward?icon('coin')+' +'+reward:'')+'</aside><div class="soChallenge">'+(perk||('印章　'+text.word+'　/　'+m.host+' 寄'))+'</div><div class="soRow">'+pic('save','download','存画片','soRed','P')+pic('reset','undo','重玩','','R')+pic('album','book','画片册','','I')+pic('walk','right','回店','','↵')+'</div></div></div></div>'
}
export function atTable(m,s){
 const x=m.game;
 const help=pic('help','fan',m.group===1?'帮一片':s.helper?'慢速中':'慢速',s.helper?'soOn':'','G');
 const plate=m.group===2||m.group===0?
  '<button id="soHold" class="soAct soRed">'+icon('grip')+'<span>'+x.act+'</span><kbd>空格</kbd></button>':pic('strike','aim',x.act,'soRed','空格');
 return '<div class="soHead"><div class="soBoardCaption"><b>'+x.name+'</b>'+stars(m)+'<div id="soMore"></div></div><div class="soCount"><strong id="soScore"></strong><div><i id="soFill"></i></div></div>'+pic('pause','pause','暂停','','Esc')+'</div><div id="soNote"></div>'+
 '<div class="soDock soGameDock"><b>'+x.move+'</b>'+help+(m.group===1?pic('reverse','undo','左转','','Q'):'')+plate+'</div>'
}
export function stroll(m,s,eye){
 return '<div class="soHead"><div class="soWindow"><em>EST. '+m.year+'</em><h2>'+m.title+'</h2><b>'+storeName(s)+'</b></div><div class="soTools">'+pic('view','eye',eye?'跟随':'第一视角',eye?'soOn':'','V')+pic('photo','camera','拍照','','P')+pic('hide','scan','净屏','','H')+closeX('出门')+'</div></div><div class="soDock">'+pic('chat','wave','聊一聊','soRed','F')+pic('desk','dice',m.game.name,'','G')+pic('album','book','画片册','','I')+'</div><div class="soWords">点地面或 WASD 走动　·　拖动视角</div>'
}
