// The dash of the 84 is a row of amber LED segments beside a moving needle.
const {PI,round,sin,cos,abs,min,floor}=Math;
const amber='#ffb63c',rust='#e2512e',paper='#fff6da',red='#ff5841',dark='#130f19',bronze='#49312e';
export function pursuitDash(view,g,p,t){
 const c=view.ctx,metric=g.book.save.settings.metric;
 const s=abs(p.speed),limit=7.25,v=round(s*(metric?3.6:2.237)),ratio=1+floor(s/limit);
 const gear=p.speed<-.21?'R':s<.06?'N':min(6,ratio);
 const rpm=s<.06?.127+.014*sin(t*5.751):min(.987,s<limit?.151+.786*s/limit:.513+.404*(s/limit%1)+.094*Number(g.boosted));
 const label=(x,y,text,r,a='center',color=paper)=>{
     c.textAlign=a;c.fillStyle=color;c.font='900 '+r+'px "Helvetica Neue","Arial Black",sans-serif';c.fillText(text,x,y)
 };
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 const arc=(a,b,r,w,color)=>{
    c.beginPath();c.lineWidth=w;c.strokeStyle=color;c.arc(108,99,r,a,b);c.stroke()
 };
 const mark=(a,r,l,d,color)=>{
    c.save();c.translate(108,99);c.rotate(a);rect(r,-d/2,l,d,color);c.restore()
 };
 c.fillStyle=dark;c.fillRect(0,0,640,194);
 const start=.771*PI,span=1.482*PI;
 arc(0,2*PI,94,4,bronze);
 arc(start,start+span,87,6,'#513441');
 arc(start+.762*span,start+span,86,8,'#af282b');
 arc(start,start+span*rpm,87,7,g.boosted?paper:amber);
 for(let i=0;i<=32;i++){
    const a=start+i*span/32,col=i<=24?paper:red;
    mark(a,i%4?76:68,i%4?5:15,i%4?2:4,col);
    if(!(i%4))label(108+cos(a)*53,106+sin(a)*53,i/4,21,'center',col)
 }
 mark(start+rpm*span,-15,96,6,red);
 arc(0,2*PI,8,13,amber);
 label(108,162,'× 1000',15,'center',paper);
 rect(212,8,3,174,bronze);
 rect(222,9,189,29,bronze);
 label(315,32,'JG    8 4',25,'center',amber);
 label(315,144,String(v).padStart(3,'0'),114,'center',paper);
 label(315,174,metric?'km / h':'mph',23,'center',amber);
 rect(418,8,3,174,bronze);
 const heats=g.boosted?paper:amber;
 label(475,44,g.sliding?'DRIFT':'GEAR',23,'center',rust);
 label(475,137,gear,87,'center',heats);
 rect(439,157,71,9,g.sliding?paper:bronze);
 label(580,41,g.boosted?'GO!':'N₂O',25,'center',heats);
 for(let j=0;j<10;j++)rect(541,164-j*11,74,7,j>=10*g.turbo?bronze:j>7?red:heats);
 const lit=(p.mesh.userData.lightState?.()||0)>.35;
 if(lit){
    c.save();c.translate(369,169);c.strokeStyle='#8ef8fc';c.lineWidth=3;
    c.beginPath();c.arc(16,0,10,-PI/2,PI/2);c.closePath();c.stroke();
    for(let i=0;i<3;i++)rect(1,-9+i*7,10,3,'#8ef8fc');c.restore()
 }
 view.tex.needsUpdate=true
}
// The right panel carries the route, the radio frequency and the reels
// of an old cassette. The reels move with playback, even during a turn.
export function cassette(view,g,t){
 const c=view.ctx,map=document.getElementById('mini'),song=g.sound.song;
 c.fillStyle='#1a121c';c.fillRect(0,0,640,312);
 if(map){
    c.save();c.translate(132,153);c.beginPath();c.arc(0,0,114,0,PI*2);c.clip();
    c.drawImage(map,-124,-124,248,248);c.restore()
 }
 c.textAlign='center';c.fillStyle=amber;c.font='900 31px "Helvetica Neue",sans-serif';
 c.fillText(song?.station||'FM 107.7',449,55,319);
 c.fillStyle=paper;c.font='800 43px "PingFang SC",sans-serif';
 c.fillText(g.sound.enabled?song?.title||'静音':'静音',447,113,327);
 c.fillStyle=bronze;c.fillRect(287,143,325,128);
 c.fillStyle=dark;c.fillRect(301,155,297,105);
 c.fillStyle=rust;c.fillRect(373,179,151,44);
 c.fillStyle=amber;c.fillRect(373,213,151,10);
 for(let i=0;i<2;i++){
    c.save();c.translate(361+178*i,208);
    c.strokeStyle=bronze;c.lineWidth=13;c.beginPath();c.arc(0,0,38,0,PI*2);c.stroke();
    c.strokeStyle=paper;c.lineWidth=7;c.beginPath();c.arc(0,0,26,0,PI*2);c.stroke();
    if(g.sound.enabled)c.rotate(t*2.9*(i?1:.952));
    c.fillStyle=amber;
    for(let j=0;j<6;j++){c.rotate(PI/3);c.fillRect(-3,14,6,11)}
    c.restore()
 }
 c.fillStyle=amber;c.fillRect(285,281,329,4);
 view.tex.needsUpdate=true
}
