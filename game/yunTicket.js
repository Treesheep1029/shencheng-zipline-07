import {saveFile,pad} from './design';
import {skyBlocks} from './yunLayout';
import {minutesFor,tomorrow,endings} from './yunBook';
import {skyClock} from './yunHud';

// A printable ticket that records the player's exact itinerary.
export function punchTicket(canvas,v){
    const paper='#fff1cf',dark='#0e3541',jade='#047776',red='#cc432f',gold='#ffc66d',
          w=1920,h=924,c=canvas.getContext('2d'),art=new Image();
    canvas.width=w;canvas.height=h;
    function label(s,x,y,n,color=dark,bold=750,align='left',max=w,serif=false){
        c.font=bold+' '+n+'px '+(serif?'"Songti SC","STSong",serif':'"Avenir Next","PingFang SC","Microsoft Yahei",sans-serif');
        c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y,max)
    }
    function line(x,y,a,b,col=jade,d=3){
        c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.lineWidth=d;c.strokeStyle=col;c.stroke()
    }
    function hole(x,y,r,col,thick=0){
        c.beginPath();c.arc(x,y,r,0,Math.PI*2);
        if(thick){c.strokeStyle=col;c.lineWidth=thick;c.stroke()}else{c.fillStyle=col;c.fill()}
    }
    function draw(){
        c.fillStyle=dark;c.fillRect(0,0,w,h);
        c.fillStyle=paper;c.fillRect(26,26,w-52,h-52);
        let z=1156;
        c.save();
        let rect=new Path2D();rect.roundRect(48,49,z,704,15);c.clip(rect);
        c.fillStyle=dark;c.fillRect(48,49,z,704);
        if(art.naturalWidth){
           let a=Math.max(z/art.naturalWidth,704/art.naturalHeight);
           c.drawImage(art,48+(z-a*art.naturalWidth)/2,49+(704-a*art.naturalHeight)/2,a*art.naturalWidth,a*art.naturalHeight)
        }
        let grade=c.createLinearGradient(0,0,0,755);
        grade.addColorStop(0,'#0b26424d');grade.addColorStop(.38,'#0b264200');grade.addColorStop(1,'#081c32ee');
        c.fillStyle=grade;c.fillRect(48,49,z,704);
        label('申 城 飞 索　 0 7　   /　   午 夜 电 台',92,103,27,paper);
        label('云海里',95,576,142,paper,860,'left',520,true);
        label('一班电车，两张座位票。',109,692,38,paper,690);
        label('00  :  07',1147,652,78,gold,800,'right');
        label('S H E N C H E N G    /    C L O U D    L I N E',1144,713,18,paper,600,'right');
        c.restore();
        line(97,810,1152,810,dark,6);
        for(let i=0;i<8;i++){
            let x=97+i*(1055/7),ink=i===7?v.ends.length?red:dark:v.decisions[i]===1?red:v.decisions[i]===0?jade:dark;
            hole(x,810,20,ink);hole(x,810,12,paper);
            if(i===7?v.ends.length:v.decisions[i]>=0)hole(x,810,8,ink);
            label(skyBlocks[i].name,x,855,24,ink,820,'center',126)
        }
        for(let i=0;i<25;i++)hole(1243,31+i*36,7.1,dark);
        for(let yy of [27,897])hole(1243,yy,30,dark);
        for(let x of [26,w-26])for(let i=0;i<19;i++)hole(x,48+i*46,9,dark);
        let a=1291,b=1850,m=(a+b)/2;
        label('云 海 线',a,110,70,dark,900,'left',349,true);
        label('全程纪念券',b,114,31,red,880,'right');
        line(a,171,b,171,dark,7);line(a,185,b,185,dark,2);
        label('始　云海里口',a,235,38,jade);
        label('终　明天总站',b,235,38,jade,790,'right');
        label('→',m,230,42,dark,600,'center');
        label('屋顶邮戳　 ·　'+pad(v.stamps.length)+' / 16',a,315,29,dark);
        label('NO. 0708',b,315,29,red,800,'right');
        for(let j=0;j<16;j++){
           let x=a+36+(j%8)*69.6,y=383+Math.floor(j/8)*76;
           let lit=v.stamps.includes(j),col=lit?red:'#927e60';
           hole(x,y,29,col,3);if(lit)hole(x,y,24,col,1.6);
           label(pad(j+1),x,y+2,25,col,840,'center')
        }
        line(a,517,b,517);
        let stats=[
           ['送达时间',minutesFor(v)+' 分钟'],
           ['归还  /  转寄',(minutesFor(v)-tomorrow(v))+'  /  '+tomorrow(v)],
           ['风门最佳',v.bestTime?skyClock(v.bestTime):'——'],
           ['末班故事',v.ends.length?endings[v.last][0]:'未到终点']
        ];
        for(let [i,[k,q]] of stats.entries()){
            label(k,a,561+i*57,30,dark,690);
            label(q,b,561+i*57,34,i===3?red:dark,810,'right')
        }
        line(a,776,b,776,dark,5);
        label('第 八 站　 /　 丢 失 的 七 分 钟',a,836,29,dark);
        label('两人座',b,836,31,red,880,'right')
    }
    art.onload=draw;art.src=window.LANEART[18];draw();
    return {clear(){art.onload=null},async save(){
       await art.decode().catch(()=>{});draw();
       canvas.toBlob(b=>{if(b)saveFile(b,'云海里·全程纪念券.png')},'image/png')
    }}
}
