import {totalStars} from './cinevault';
import {cupWon} from './cupbook';
import * as T from 'three';
const gold=s=>Object.values(s.records).filter(e=>e.medal>=3).length;
export const wraps=[
 {name:'素色',desc:'保留车身底色',key:0},
 {name:'风切线',desc:'飞索小队原厂贴',key:0xffb72f},
 {name:'浦江电台',desc:'完成第一章',key:0x5afbe9,ok:s=>s.clear.includes(0)},
 {name:'夜猫快递',desc:'结识 3 只猫',key:0xff91a4,ok:s=>s.cats.length>=3},
 {name:'流金岁月',desc:'拍摄 5 张明信片',key:0xfad077,ok:s=>s.photos.length>=5},
 {name:'赛道幽灵',desc:'任意 3 项金牌',key:0xccff36,ok:s=>gold(s)>=3},
 {name:'飞龙在天',desc:'听过一个午夜结局',key:0xee5650,ok:s=>s.endings.length>0},
 {name:'云海奇航',desc:'找齐 28 盒磁带',key:0x749cff,ok:s=>s.tapes.length>=28},
 {name:'市花玉兰',desc:'赢得沪上新星杯',key:0x67fff2,ok:s=>cupWon(s,0)},
 {name:'青山白鹭',desc:'赢得青山越野杯',key:0xcbff89,ok:s=>cupWon(s,1)},
 {name:'霓虹闪电',desc:'赢得夜航霓虹杯',key:0xff80a2,ok:s=>cupWon(s,2)},
 {name:'金色华冠',desc:'赢得零七锦标赛',key:0xffd42a,ok:s=>cupWon(s,3)},
 {name:'十八盏灯',desc:'达成夜班车的 18 个心愿',key:0xff9963,ok:s=>s.cabWishes?.length>=18},
 {name:'猫眼胶片',desc:'在追光片场集齐 12 枚印章',key:0xffcd63,ok:s=>s.movie&&totalStars(s)>=12},
 {name:'雨燕',desc:'用流火机车金区弹射，接飞索摆荡，再收索回车',key:0xff685d,ok:s=>s.stats.chain77>=1},
 {name:'声邮',desc:'用飞燕送货车打开移动电台，回寄七首歌',key:0x29ead0,ok:s=>s.stats.vanLetters>=7},
 {name:'破浪',desc:'潮汐拉力的三站试跳均以金色落地收尾',key:0xffb339,ok:s=>s.tideMarks?.filter(v=>v>=2).length===3},
 {name:'双生',desc:'日月巡灯的三组灯阵都达到金色目标',key:0x74f4ea,ok:s=>s.sunrun?.length===3&&s.sunrun.every((v,i)=>v>=[9,13,17][i])}
];
export const available=(s,i)=>!!wraps[i]&&(!wraps[i].ok||wraps[i].ok(s));
const atlas=new Map();
export function wrapTexture(id=0){
 if(atlas.has(id))return atlas.get(id);
 const cv=document.createElement('canvas'),c=cv.getContext('2d');
 cv.width=id?1536:2;cv.height=id?256:2;
 const dark='#11152e',snow='#fff5ca',scarlet='#ff4326',amber='#ffb13c',aqua='#41ffe0';
 const shape=(d,k,w=0)=>{
    let path=new Path2D(d);
    if(w){c.lineWidth=w;c.strokeStyle=k;c.stroke(path)}
    else{c.fillStyle=k;c.fill(path)}
 };
 const disk=(x,y,r,k)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=k;c.fill()};
 const frame=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)};
 const label=(txt,x,y,r,k,b=true)=>{
     c.fillStyle=k;c.font=(b?'italic ':'')+'900 '+r+'px "Arial Black", "Helvetica Neue", "PingFang SC", sans-serif';c.fillText(txt,x,y)
 };
 if(id===1){
    shape('M0 218 H516 L961 135 L1108 28 L1536 17 V51 L1134 83 L981 211 H0Z',dark);
    shape('M0 220 H981 L1137 95 L1536 59 L1082 143 L972 239 H0Z',amber);
    shape('M490 213 L579 171 L921 132 L556 199Z',snow);
    shape('M915 134 L1103 25 L992 54Z',snow);
    for(let i=0;i<3;i++)shape('M '+(979+i*26)+' 179 l45 -48 h15 l-45 48Z',i===2?amber:snow);
    label('07',686,194,86,dark);label('07',680,188,86,snow);
    label('SH · FLYING    /   107.7',798,190,18,snow);
    label('RADIO   WORKS',1222,47,24,snow)
 }else if(id===2){
    shape('M445 206 L980 51 L1495 89 L908 227 L600 232Z',dark);
    for(let i=0;i<9;i++){
       shape('M '+(505+i*8)+' 226 l '+(763+i*17)+' -'+(103+i*14),i===4?snow:i===5?scarlet:aqua,1+i*.67)
    }
    shape('M576 76 H699 L685 178 H563Z',aqua);label('FM',585,148,54,dark);
    shape('M683 76 H974 L948 187 H657Z',dark);
    label('107.7',692,162,101,snow);
    label('申 城   /   频 率',715,206,19,aqua,false);
    for(let i=0;i<18;i++){
       let h=14+49*Math.pow(Math.sin(i*.82),2);
       frame(1013+i*12,96-h*.5,7,h,i<6?scarlet:snow)
    }
 }else if(id===3){
    let pink='#ff8dba';
    shape('M0 250 L1030 149 Q1190 20 1536 21 V256 H0Z',dark);
    shape('M448 245 Q678 148 1016 93 Q1187 63 1227 17 L1400 5 Q1035 111 920 221Z',pink);
    for(let x of [452,994,1290]){
      c.save();c.translate(x,81);c.rotate(x<500?.38:-.39);
      disk(0,22,23,snow);
      for(let j=0;j<4;j++)disk(-33+j*22,-4-Math.sin(j*1.1)*18,10,snow);c.restore()
    }
    shape('M595 95 L612 25 L659 66 Q688 58 708 65 L756 27 L772 112 Q786 190 686 186 Q569 184 595 95Z',dark);
    for(let s of [1,-1]){disk(683+s*38,119,14,snow);disk(681+s*38,119,9,dark)}
    disk(680,136,5,pink);shape('M666 147 Q680 166 696 147',snow,4);
    label('夜猫快递',768,171,42,dark,false);label('NIGHT    COURIER',782,209,23,snow)
 }else if(id===4){
    const k='#ffd16e';
    frame(0,71,1536,147,'#22203fdb');
    for(let i=0;i<4;i++)frame(0,40+i*10,1536,i===0?2:5,k);
    for(let i=0;i<32;i++){
       let a=17+i*49,h=36+Math.sin(12.14*i)*18+48*(i%4===1);
       shape('M'+a+' 195v-'+h+'h28v'+h,k,4)
    }
    for(let i=0;i<3;i++)frame(0,198+i*11,1536,i===1?7:2,k);
    frame(631,40,274,168,dark);
    for(let s=0;s<2;s++){
       shape('M '+(622-11*s)+' 123 l'+(146+11*s)+' -104 l'+(146+11*s)+' 104 l-'+(146+11*s)+' 104Z',s?dark:k,s?3:0)
    }
    label('上海',704,145,64,dark,false)
 }else if(id===5){
    const lime='#d3ff33';
    shape('M0 152 L918 54 L1536 131 V256 H0Z',dark);
    for(let j=0;j<3;j++)for(let i=0;i<39;i++)if((i+j)%2===0)shape('M'+(i*41-j*13)+' '+(147+j*32)+' h41 l-13 32 h-41Z',j===2?lime:snow);
    shape('M560 177 L1060 47 L969 207 H533Z',dark);
    shape('M525 168 L922 47 L904 88Z',lime);
    label('07',707,181,127,snow);label('APEX',875,171,29,lime);
    for(let i=0;i<4;i++)shape('M'+(1005+i*48)+' 132 l76 -98 h36 l-76 98Z',i%2?dark:lime)
 }else if(id===6){
    const flame='#ffeb91';
    shape('M0 234 Q565 73 750 179 Q894 221 1007 118 L933 109 Q1133 24 1277 27 L1230 61 L1536 3 V251H0Z','#951b2a');
    for(let j=0;j<8;j++)shape('M331 '+(102+j*11)+' Q537 '+(264-j*11)+' 810 '+(76+j*18)+' Q984 '+(26+j*21)+' 1196 '+(57+j*12),j%3?amber:scarlet,4);
    shape('M664 114 L732 57 L694 38 L783 65 L812 38 L791 86 L886 65 L837 110 L932 107 L825 142 L860 173 L738 213 L675 187 L595 197 L571 157Z',flame);
    shape('M659 127 L759 78 L705 127 L774 121 L698 160 L751 175 L602 181 L617 157Z',dark);
    shape('M692 118 L656 126 L678 147 Z',scarlet);disk(677,133,6,snow);
    for(let i=0;i<3;i++)shape('M 604 '+(170+i*8)+' Q527 129 472 '+(153+i*8)+' T338 116',flame,4);
    label('龍',907,174,72,flame,false)
 }else if(id===7){
    const azure='#4b59ec';
    shape('M0 215 Q263 79 516 138 T998 102 T1536 71 V256H0Z',azure);
    for(let i=0;i<5;i++)shape('M0 '+(192+i*11)+' Q265 62 561 '+(135+i*10)+' T1022 '+(89+12*i)+' T1536 '+(58+i*10),i%2?snow:aqua,4);
    disk(770,114,116,'#6b51aa');
    shape('M552 140 Q572 29 738 81 Q889 126 936 63 Q922 18 973 18 L969 49 L1010 31 Q987 83 939 78 Q811 242 584 186 Q555 174 552 140Z',aqua);
    shape('M577 169 Q631 184 747 151 L835 136 Q735 207 620 182Z',snow);
    shape('M722 131 Q774 121 763 180 Q755 205 735 216Z',azure);
    disk(625,133,11,dark);disk(621,129,4,snow);
    for(let j=0;j<16;j++)disk(100+91*j,69+Math.sin(j*7.73)*54,2+(j%4),snow);
    label('OCEAN   AIR',804,209,24,snow)
 }else if(id===8){
    const teal='#175278',pink='#ff9eae';
    shape('M0 213 Q330 175 619 68 T1536 78 V196 L1010 124 L642 226 L0 244Z',teal);
    shape('M0 193 L514 119 L637 99 L73 232Z',aqua);
    shape('M463 199 Q560 130 862 163 T1536 119',pink,13);
    for(let [x,y,r] of [[674,112,1],[932,172,.52],[471,181,.44],[1184,91,.62],[289,163,.32]]){
       c.save();c.translate(x,y);c.scale(r,r);
       for(let v=0;v<7;v++){
          c.rotate(Math.PI*2/7);
          shape('M0 0 Q-42 -49 -4 -92 Q38 -58 0 0Z',v%2?snow:'#fffaf8');
          shape('M0 0 Q-29 -34 -4 -65 Q-6 -24 0 0Z',pink)
       }
       disk(0,0,18,amber);disk(0,0,7,snow);c.restore()
    }
    label('MAGNOLIA',813,115,59,snow)
 }else if(id===9){
    const forest='#0b544e',lime='#caf760';
    shape('M42 249 L448 134 L616 67 L726 143 L916 58 L1026 131 L1350 41 L1536 107 V244Z',forest);
    shape('M101 234 L632 111 L881 195 Q1066 114 1536 85 L1536 129 Q1160 160 837 238Z',lime);
    for(let x of [686,1134,467]){
       c.save();c.translate(x,x===686?103:x===1134?117:178);
       if(x!==686)c.scale(.51,.51);
       shape('M-186 -21 Q-59 -47 -9 7 Q69 -119 221 -67 Q105 -59 66 3 L162 19 L53 27 L-6 66 L-68 23Z',snow);
       shape('M-19 11 L-155 -15 L-76 19 L-54 5Z',lime);c.restore()
    }
    label('WHITE   HERON',691,228,27,dark)
 }else if(id===10){
    const magenta='#ff5481',violet='#45399d';
    shape('M0 56 L883 146 L947 41 L1536 0 L1536 155 L935 188 L814 239 L0 152Z',violet);
    shape('M0 131 L832 201 L959 78 L1536 50 L988 111 L847 253 L0 177Z',magenta);
    shape('M359 33 L911 141 L962 57 L1536 27 L1004 95 L938 184Z',aqua);
    for(let i=0;i<5;i++)shape('M'+(889+i*26)+' 76 l53 -51 h14 l-53 51Z',i===0?snow:magenta);
    label('NIGHT',582,191,85,dark);label('NIGHT',577,182,85,snow);
    label('奔  雷',987,155,42,snow,false)
 }else if(id===11){
    const brass='#ffca27',black='#161421';
    shape('M0 123 L521 119 L655 35 L1536 55 V192 L847 231 L622 184 L0 224Z',black);
    for(let i of [-1,1])for(let j=0;j<4;j++){
       c.save();c.translate(747,122);c.scale(i,1);
       shape('M118 '+(-47+j*27)+' l437 -25 l-52 18 l-381 24Z',j===1?snow:brass);c.restore()
    }
    for(let j=0;j<4;j++)for(let i=0;i<12;i++)if((i+j)%2===0)frame(1230+i*22,51+j*28,22,28,j===0?snow:brass);
    shape('M590 39 H915 L868 181 L754 244 L607 172Z',brass);
    shape('M616 57 H891 L854 168 L751 224 L623 164Z',black);
    shape('M678 47 L691 12 L738 37 L764 0 L794 39 L842 12 L831 53Z',brass);
    label('07',669,169,138,snow);label('CHAMPION',713,193,14,brass)
 }else if(id===12){
    const pink='#ff8f65',brass='#ffc145',ink='#0e213b';
    shape('M0 174 Q315 131 496 94 Q732 67 918 117 T1536 72 L1536 161 Q1124 216 816 215 Q539 197 0 250Z',ink);
    shape('M0 175 Q457 151 658 94 T1536 138',snow,8);
    for(let i=0;i<2;i++)shape('M-8 '+(223+12*i)+' Q363 218 626 181 T1541 201',i?pink:brass,7);
    for(let i=0;i<18;i++){
       let x=191+i*68,y=154+27*Math.cos(i*.675)-i*1.5;
       let h=36+(i*25)%77;
       if(i>5&&i<10)h-=28;
       frame(x,y-h,63,h+9,ink);
       for(let j=0;j<3;j++)for(let k=0;k<Math.floor(h/19);k++){
           frame(x+11+16*j,y-h+8+19*k,9,12,(i+j+k+2)%4?((k+i)%3?brass:aqua):pink)
       }
       disk(x+30,y-h-14,6,snow)
    }
    for(let [x,y] of [[292,125],[512,76],[1072,84],[946,53]]){
       shape('M'+x+' '+y+'l8 26 28 5 -28 6 -9 31 -6 -31 -26 -7 25 -4 Z',snow)
    }
    frame(562,77,377,108,brass);frame(570,85,361,92,ink);
    label('梧桐夜班',618,157,65,snow,false);
    label('T A X I    0 7',678,205,23,pink);
    shape('M698 72 Q704 14 796 13 Q786 79 698 72Z',pink);
    shape('M698 72 Q649 81 637 35 Q709 26 698 72Z',snow)
 }else if(id===13){
    const dusk='#181328',indigo='#2b2345',sun='#ffca50',coral='#ff6a36';
    for(let j=0;j<3;j++)shape('M-29 '+(201-j*33)+' L580 '+(132-j*33)+' L1529 '+(192-j*33)+' v17 L580 '+(148-j*33)+' L-29 '+(222-j*33)+'Z',[snow,sun,coral][j]);
    c.save();c.translate(768,146);c.rotate(-.092);
    frame(-870,-61,1740,128,dusk);
    frame(-870,-33,1740,75,indigo);
    for(let j=-22;j<=22;j++){
       const x=j*39;
       frame(x-6,-53,21,13,snow);frame(x-6,46,21,13,snow);
       if(!(j%3))frame(x-23,-34,4,74,dusk)
    }
    c.restore();
    for(let d of [-1,1]){
       c.save();c.translate(741,119);c.scale(d,1);
       shape('M86 -67 L593 -119 L510 -65 L150 -34Z',sun);
       shape('M122 -12 L491 -48 L397 -17 L99 14Z',coral);
       shape('M101 43 L367 27 L301 53 L73 66Z',snow);c.restore()
    }
    c.save();c.translate(757,124);c.transform(.77,0,-.184,1.061,0,0);
    frame(-157,-105,324,211,snow);frame(-149,-98,308,197,dusk);
    frame(-139,-87,286,174,sun);
    shape('M58 -24 L67 -73 L97 -53 L122 -68 L132 -28 Q103 2 58 -24Z',dusk);
    for(let i of [80,111]){disk(i,-32,10,snow);disk(i+3,-31,5,dusk)}
    label('84',-131,66,163,dusk,false);
    label('JG',82,59,33,dusk,false);
    c.restore();
    label('R E E L   •   0 7',417,173,23,snow);
    label('追  光',897,147,49,snow,false)
 }else if(id===14){
    const rose='#ff4863',midnight='#191535',cobalt='#35268b',ice='#7affed',sun='#ffcc39';
    // Two swept wakes frame a diving swift. The outer one is legible
    // on the short motorcycle tank, the long one spans the larger doors.
    shape('M0 177 Q401 177 696 56 Q958 -9 1161 92 L1536 12 L1536 77 L1131 158 Q799 57 687 173 Q288 203 0 214Z',midnight);
    shape('M0 167 Q465 159 758 53 L700 85 Q475 160 0 175Z',snow);
    shape('M0 187 Q566 181 813 61 Q932 7 1199 109 L1536 41 L1536 51 L1168 141 Q968 112 862 173 L823 207 Q567 171 0 206Z',cobalt);
    shape('M0 201 L546 190 Q764 190 848 209 Q747 210 568 207Z',rose);
    shape('M0 229 Q673 193 862 225 Q639 218 0 232Z',sun);
    for(let j=0;j<3;j++){
       c.save();c.translate(0,11*j);
       shape('M863 195 L955 137 Q1383 102 1563 71 L1563 82 Q1201 135 953 143Z',[snow,ice,rose][j]);
       c.restore()
    }
    disk(776,116,98,rose);disk(776,116,89,sun);
    for(let j=0;j<7;j++)frame(701+j*4,153+j*8,151-j*8,3+j,rose);
    shape('M506 191 Q662 84 745 78 Q696 23 551 0 Q744 -8 831 59 Q925 53 996 39 L886 101 L1001 173 Q897 154 786 118 Q747 143 526 181Z',midnight);
    shape('M548 166 Q758 -8 872 82 L918 93 L845 99 Q759 163 548 166Z',snow);
    shape('M591 146 Q722 53 784 73 L751 89 Q711 84 591 146Z',ice);
    shape('M715 121 Q592 122 441 234 Q640 150 773 169 L687 149 L804 100Z',midnight);
    shape('M626 159 Q688 127 764 108 L699 142Z',rose);
    shape('M677 58 Q653 29 597 17 Q688 28 731 65Z',ice);
    shape('M834 76 L879 86 L837 91Z',rose);
    disk(815,75,5.4,midnight);
    for(let j=0;j<8;j++){
       c.save();c.translate(397-j*27,141+j*7);c.rotate(-.254);
       frame(0,0,17,5,j%2?rose:snow);c.restore()
    }
    label('77',1024,116,70,snow);
    label('S W I F T',325,197,31,snow)
 }else if(id===15){
    const jade='#006666',rose='#ff4f43',orange='#ffaf4a';
    shape('M-1 86 L403 24 L1037 22 L1540 83 L1540 228 L-1 227Z',dark);
    shape('M-10 124 Q161 21 327 131 T668 102 Q991 -14 1152 71 T1547 82 L1547 186 Q1431 272 1217 166 T872 181 L489 175 Q282 281 -10 181Z',jade);
    for(let j=0;j<47;j++){
       let x=j*33,t=Math.abs(Math.sin(j*2.9)+Math.cos(j*.41));
       let h=56*t+17;
       frame(x,139-.5*h,18,h,j%4===3?rose:aqua);
       frame(x,130-.5*h,18,4,orange)
    }
    c.save();c.translate(785,132);c.rotate(-.094);
    frame(-268,-78,551,164,dark);frame(-258,-69,527,144,snow);
    shape('M-258 -69 L0 17 L268 -69 M-258 75 L-60 -5 M-258 -66 L-124 -2 M268 75 L60 -5',jade,7);
    disk(-174,-2,82,rose);disk(-174,-2,72,orange);disk(-174,-2,58,dark);
    disk(-174,-2,28,aqua);disk(-174,-2,8,dark);
    disk(198,6,59,rose);label('07',158,27,63,snow);
    frame(-112,-57,236,121,dark);label('声 邮',-91,14,79,snow);
    label('A I R    M A I L',-83,49,20,aqua,false);
    c.restore();
    for(let j=0;j<27;j++)shape('M'+(j*62-80)+' 228 l24 -19 h35 l-26 19Z',j%2?rose:snow)
 }else if(id===16){
    const foam='#bfffee',teal='#067da3',ocean='#171744';
    shape('M-40 152 L892 23 L1566 87 L1566 244 L-40 238Z',ocean);
    for(let s of [-1,1]){
        c.save();c.translate(769,134);c.scale(s,1);
        shape('M90 5 Q194 -82 481 -76 Q643 -77 861 -116 Q683 -38 516 -27 Q353 -21 90 5',amber);
        shape('M121 50 Q310 -94 538 -22 Q698 12 819 -85 L817 11 Q723 85 563 57 Q360 33 266 85Z',teal);
        shape('M85 37 Q423 -109 519 31 Q495 -15 416 13 Q329 46 215 75 Q311 6 213 24Z',foam);
        shape('M74 74 Q290 56 375 11 Q309 85 160 86Z',aqua);
        shape('M184 92 Q389 -43 470 31 Q415 9 377 58 Q339 91 184 92Z',amber);
        for(let i=0;i<9;i++)disk(178+27*i,-7-41*Math.sin(i*.227),3+(i%4),foam);
        for(let i=0;i<5;i++)shape('M'+(173+71*i)+' 89 l44 -29 h33 l-43 29Z',i%2?scarlet:amber);
        c.restore()
    }
    c.save();c.translate(758,119);c.transform(1,0,-.191,1,0,0);
    frame(-186,-82,372,175,foam);frame(-179,-77,358,162,ocean);
    frame(-166,-69,171,146,amber);label('16',-164,45,138,dark,false);
    label('破浪',22,15,67,foam,false);label('T I D A L',22,59,30,amber,false);
    c.restore();
 }
 if(id===17){
    const ruby='#fc356f',blue='#05ccc5',snow='#fff9d8';
    shape('M-4 70L344 4L933 47L1542 28V210L991 147L282 198L-4 161Z',dark);
    for(let sign of [-1,1]){
       c.save();c.translate(766,113);c.scale(sign,1);
       const k=sign>0?ruby:blue;
       shape('M0 -20 Q286 -106 440 -41 T799 -89 Q680 70 508 26 Q237 -39 0 36Z',k);
       shape('M169 62 Q360 -19 534 41 Q712 87 844 -64 L820 21 Q704 109 510 67 Q374 41 169 62Z',snow);
       for(let j=0;j<13;j++){
          let x=220+44*j,y=-35-25*Math.sin(j*1.613);
          shape('M'+x+' '+y+' l4 12 12 4 -12 4 -4 12 -4 -12 -12 -4 12 -4Z',j%3?snow:k)
       }
       c.restore()
    }
    c.save();c.translate(777,99);c.transform(1,0,-.128,1,0,0);
    disk(-88,0,89,dark);disk(-88,0,68,blue);disk(-56,-23,53,dark);
    disk(88,0,89,dark);disk(88,0,49,ruby);
    for(let j=0;j<12;j++){
       let t=j*Math.PI/6;
       disk(88+65*Math.cos(t),65*Math.sin(t),7,amber)
    }
    label('0 1',42,17,41,snow,false);
    label('双 生',-128,21,31,snow,false);
    c.restore()
 }
 let tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
 tex.anisotropy=4;atlas.set(id,tex);return tex
}
