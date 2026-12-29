import {journeys} from './belltime';
import {routeStops} from './dingline';
const {min,sin,cos,floor}=Math;
export const movements=[
 ['起飞','借一对翅膀','挂索　/　松手　/　回车','#82f7e3',0x21e6cd,0xffdf81],
 ['换手','风往哪边吹','换边　/　空翻　/　过江','#ffa781',0xff5836,0xffe888],
 ['夜航','两座钟楼','交替　/　高摆　/　连环','#cebbff',0x9367ff,0xfccaef],
 ['回信','三分钟的约定','长线　/　急弯　/　重逢','#ffda79',0xff8032,0x84ffef]
];
// Every row follows a different stretch of the real route. Each slash is
// a rendezvous with the moving car. Upper case and * mark an aerial flip.
const score=[
 ['纸燕初飞',1,8.124,0,'o','借梁师傅的表用一会儿。长按飞索挂住纸燕，指针进金色时松开，最后按收索回到电车上。'],
 ['下一站，花店',14,16.6,.076,'o/oo','每一站的最后都要回到玉兰号。铃票飞走也别急，下一站还会有纸燕来接。'],
 ['梧桐叶上两颗星',6,13.223,.014,'oo/oo','松开第一根索，下一只燕子飞近后再按住。两手交替，不用在半空连点。'],
 ['一刻钟以前',11,17.56,.072,'lo/or','左边的铃票按左，右边的铃票按右。每张票只要选一次。看到圆点就回到正中。'],
 ['右手的表',2,16.717,.133,'or/rl','风筝里要转弯了。当心招牌，手表亮起后可以减慢时间，选好挂索的那只手。'],
 ['空中倒影',0,6.256,.17,'o*o/o','在带星号的票上松索，趁下一只纸燕飞近前翻个跟头。过桥时记得看一眼倒映在江面的燕子。'],
 ['灯市未眠',8,21.577,.46,'lrLr/o*l','人行道上每支灯笼都有自己的方向。跟着铃票左右换手，大星号要在松索后翻身。'],
 ['寄往北外滩',9,14.308,0,'rLo/lr*l/lr','高高的信筒挂在钟楼外。向下一站摆荡，连着接下两封逆风而来的回信。'],
 ['放映机的倒带键',7,19.796,.094,'lRo/rLrl','电影散场了，风里有一张掉了色的双人票。攒下几秒钟慢放再去灯市找它。'],
 ['钟声穿街',3,22.401,.373,'lRl/r*L/r/loR','一口气跑完四站。到了人民广场，试着让回车的动作和报站铃同时响起。'],
 ['新桥路来信',12,17.869,.016,'LrL/Lrl/*/Rl*','最急的弯藏在玻璃楼背后，转身时留意帽檐那颗星。'],
 ['江风的另一端',16,7.64,.057,'rlR/r*lRr/l/*r','从旧车场起飞，冲过整个江面。长桥上的五张票会压得很紧，试试借几秒慢放。'],
 ['走在分针上',4,23.881,.173,'rLr/l/l*r/rLl/l*rL','沿街的彩灯一盏盏变暗。趁旧剧院熄灯以前，赶到下一条路的起点。'],
 ['照相馆里的白昼',8,11.123,.04,'lR*rL/oRr/l*rLl/*lR/rr*','把卷好的胶片送回报亭。按视角键切到侧后方，可以看到滑过屋顶的影子。'],
 ['等你拐过街角',13,18.814,.31,'lrR/L/o*L/rLl/Lr*rL/*','从金桥一路向东。江面上那阵最亮的金光，是小姚给你留在车窗边的一捧花。'],
 ['写给头班车',6,5.398,.03,'rlr/*lR/LrL*r/rlL/lR*lR/r*l/lrL/*Rl','半圈接力。挑一个安静的清晨，看看长街上的纸燕能把第一声铃带到哪里。'],
 ['慢三分钟',0,18.607,.167,'l*rLr/L/orL/r*l/lRr/o/l*r/Rlr/lR*rL/lRr/Rlr*r/loL/lRr/r*l/R/l*R/rLl','他们把最后一张车票留给了你。十七站，一百八十秒。赶上一圈后的自己，让这班车再等三分钟。']
];
export const minuteTours=score.map(([name,first,hour,rain,text,desc],index)=>{
    const chart=text.split('/'),m=index===16?3:floor(index/4);
    let duration=0,meters=0,stamps=0,flips=0;
    const legs=chart.map((code,k)=>{
       const j=journeys[(first+k)%17],at=duration,end=duration+j.span;
       const gap=(j.span-(index<3?2.016:1.757))/code.length;
       const notes=Array.from(code,(glyph,r)=>{
          const dir=glyph.toLowerCase()==='l'?-1:glyph.toLowerCase()==='r'?1:0,spin=/[LR*]/.test(glyph);
          const high=spin?2:((r+k+index)%4===1?1:0);
          const open=at+r*gap;
          const beat=open+min(2.664,gap*.663);
          const band=[.434,.357,.304,.262][m];
          const y=19+(k+r*2+index)%3*2.26+high*6;
          const aim=12.8+sin((r+2*k+index)*3.771)*2.981+high*1.3;
          const rope=16.4+high*2.343+(k+r)%3*.98;
          if(spin)flips++;
          return {beat,dir,spin,high,open,band,y,aim,rope,number:stamps++,k:r,glyph,until:beat+band+.113,end:open+gap}
       });
       duration=end;meters+=j.dist;
       const dock=end-1.211;
       return {j,k,at,end,notes,gap,dock,seal:notes.at(-1).until}
    });
    const q=routeStops[first],last=legs.at(-1).j.next;
    return {id:'minute'+(index+1),m,first,index,name,desc,chart,legs,duration,meters,stamps,flips,hour,rain,
       tone:movements[m][3],at:journeys[first].at,place:q.name+' → '+last.name,
       origin:[q.x+1.81*sin(q.a),q.y+3.33,q.z-1.81*cos(q.a),q.a]}
});
export const minuteRuns=minuteTours.map(v=>({
   kind:'minute',move:'air',group:'minute',id:v.id,index:v.index,count:v.stamps,name:v.name,place:v.place,
   desc:v.desc,hint:v.desc,origin:v.origin,hour:v.hour,rain:v.rain,music:v.index===16?'minuets':['cloudride','blossoms','moon','redwheel'][v.m],
   metric:'points',medals:[90,68,32],reward:197+v.stamps*43,xp:113+v.stamps*16
}));
export const minuteWins=s=>minuteTours.filter(v=>s.records[v.id]).length;
export const minuteGold=s=>minuteTours.filter(v=>s.records[v.id]?.medal===3).length;
export const nextMinute=(s,i=-1)=>[...minuteTours.slice(i+1),...minuteTours.slice(0,i+1)].find(v=>!s.records[v.id])||minuteTours[(i+1)%minuteTours.length];
