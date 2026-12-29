const {abs,round,min,PI}=Math;
const road='#ddfaff',apricot='#ffbf42',foam='#54fcd4',coral='#ff6341';
const steel=0x868697,dark=0x212239,ruby=0xfe471b,cream=0xf3debb,ink=0x101122;
// A column-mounted stage clock and horizon occupy the navigator's side.
export function nav16(g,root,b,l,screen,bar){
    for(let j=0;j<13;j++){
       let x=-.434+j*.117;
       b.box(x,-.393,-.536,.114,.123,.038,j%2?0x202237:0x161c35);
       b.box(x,-.339,-.514,.118,.014,.021,ruby);
       b.box(x,-.419,-.517,.106,.016,.011,steel)
    }
    for(let s of [-1,1]){
       let x=s<0?-.542:1.113;
       bar(b,[x,-.235,-.946],[x*.789,.379,-.295],.022,ruby,8);
       bar(b,[x*.889,.277,-.441],[x*.756,.271,-.362],.012,steel);
       bar(b,[x*.77,.324,-.485],[x*.73,.324,.171],.035,dark);
       for(let i=0;i<6;i++){
          let t=i*.064,y=-.161+t;
          bar(b,[.962*x-.158*x*t,y,-.865+t],[.972*x-.158*x*t,y+.024,-.865+t],.025,ink)
       }
    }
    b.box(.337,.338,-.589,1.881,.033,.043,ruby);
    b.box(.387,-.364,-.507,.292,.061,.018,0x57453a);
    for(let i=0;i<7;i++){
       let x=.27+i*.038;
       b.box(x,-.364,-.493,.026,.041,.024,ink);
       l.box(x,-.359,-.478,.016,.021,.016,i%3?cream:ruby)
    }
    // Bolted instrument bezel.
    for(let x of [-.197,.197]){
       b.box(x,-.186,-.533,.016,.156,.036,ruby);
       for(let y of [-.127,-.224])b.box(x,y,-.514,.01,.01,.008,steel)
    }
    const trip=screen(484,196,.216,.088);
    trip.obj.position.set(-.337,-.168,-.482);trip.obj.rotation.y=.037;root.add(trip.obj);
    b.box(-.339,-.175,-.554,.256,.139,.118,ink);
    b.box(-.341,-.235,-.496,.24,.023,.041,steel);
    l.box(-.339,-.222,-.476,.217,.005,.003,ruby);
    for(let x of [-.435,-.306])bar(b,[x,-.214,-.587],[x-.05,-.277,-.72],.012,dark,5);
    b.box(.736,-.236,-.577,.294,.191,.093,0x6a412e);
    for(let j=0;j<3;j++){
       let x=.638+j*.079;
       b.box(x,-.197,-.568,.043,.05,.075,dark);
       l.box(x,-.198,-.524,.019,.017,.016,j===1?0x7ffff3:cream)
    }
    return (p,time)=>{
       const c=trip.ctx,s=g.skyroll.s,t=s.take,r=t?abs(s.angle)/Math.PI*180:0;
       c.fillStyle='#11172c';c.fillRect(0,0,484,196);
       c.fillStyle=t?.hot?apricot:coral;c.fillRect(0,0,16,196);
       c.save();c.translate(121,101);
       c.beginPath();c.arc(0,0,84,0,2*PI);c.clip();
       c.rotate(-s.angle-(p.baseRoll||0));
       c.fillStyle='#146078';c.fillRect(-91,-90,182,181);
       c.fillStyle='#67243a';c.fillRect(-91,(p.basePitch||0)*95,182,100);
       c.fillStyle=foam;c.fillRect(-87,(p.basePitch||0)*95-2,174,6);c.restore();
       lMark(c,121,98);
       text(c,s.route>=0?'SS  0'+(s.route+1)+'  /  R16':'OPEN  /  R16',340,55,42,apricot,208);
       text(c,t?round(r)+'°':s.armed?'PRELOAD':s.result?.rank>1?'GOLD':'4WD',341,134,74,t?.hot?apricot:road,202);
       trip.tex.needsUpdate=true
    }
}
function lMark(c,x,y){
    c.fillStyle=apricot;c.fillRect(x-57,y-5,114,9);c.fillRect(x-4,y-22,8,45)
}
function text(c,m,x,y,sz,col,cap){
    c.fillStyle=col;c.font='italic 900 '+sz+'px "Arial Black","Helvetica Neue",Arial,sans-serif';
    c.textAlign='center';c.textBaseline='middle';c.fillText(m,x,y,cap)
}
export function rallyDial(g,p,view){
    const c=view.ctx,m=g.book.save.settings.metric,v=abs(p.speed),s=g.skyroll.s,a=s.take;
    c.fillStyle='#121429';c.fillRect(0,0,640,194);
    const t=a?a.u:Math.min(1,v/49);
    for(let j=0;j<32;j++){
       let u=j/32;
       const goal=a&&u>a.from&&u<a.to;
       let h=goal?29:j%2===0?21:18;
       c.fillStyle=goal?apricot:u>t?'#54283b':u>.76?coral:foam;
       c.fillRect(5+19.74*j,33-h,17,h)
    }
    if(a){c.fillStyle=road;c.fillRect(8+t*611,0,12,38)}
    text(c,String(round(v*(m?3.6:2.237))),309,105,118,road,223);
    text(c,m?'KM/H':'MPH',309,173,25,foam,171);
    text(c,a?'ROLL':p.speed<-.4?'REV':v<.5?'P':'D'+(1+min(5,Math.floor(v/7.16))),95,107,73,a?.hot?apricot:coral,146);
    text(c,a?round(a.dist)+' m':'AWD',532,91,46,apricot,162);
    text(c,a?(a.locked?'GOLD':a.hot?'LOCK':'AIR'):round(g.turbo*100)+'%',535,148,44,road,151);
    view.tex.needsUpdate=true
}
