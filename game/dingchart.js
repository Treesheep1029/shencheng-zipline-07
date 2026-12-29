import {routeStops} from './dingline';
import {action,pad} from './design';
const sea='#508f8d',jade='#12615d',rail='#0c5750',paper='#fff0c9',brick='#b83f2c',bone='#fbdda5';
const W=752,H=573;
const coords=[
 [214,482],[342,482],[460,482],[568,482],
 [615,436],[615,357],[615,278],[615,198],[615,115],
 [525,81],[389,81],[229,81],
 [137,115],[137,198],[137,278],[137,357],[137,436]
];
const {cos,sin}=Math;
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const rect=(x,y,w,h,c,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const walk=(d,c,stroke='',width=1)=>'<path d="'+d+'" fill="'+(c||'none')+'" '+(stroke?'stroke="'+stroke+'" stroke-width="'+width+'"':'')+'/>';
const group=(attr,body)=>'<g '+attr+'>'+body+'</g>';
const move=(x,y,body,a=0,s=1)=>group('transform="translate('+x+' '+y+') rotate('+a+') scale('+s+')"',body);
const repeated=(x,y,col,rows,dx,dy,w,h,c)=>repeat(rows,k=>repeat(col,j=>rect(x+dx*j,y+dy*k,w,h,c)));
function spire(cx,base,height,w,hue=jade){
  const top=base-height;
  let v=rect(cx-w/2,top,w,height,hue,1);
  v+=rect(cx+w*.118,top+2,w*.32,height-2,rail);
  v+=repeated(cx-w*.371,top+8,3,(height-12)/10|0,w*.235,10,w*.092,4.9,bone);
  v+=rect(cx-w*.551,top-3,w*1.102,4.1,rail);
  v+=rect(cx-w*.257,top-9,w*.521,6.2,hue,1);
  v+=rect(cx-.96,top-18,1.821,10,brick);
  return v
}
function pearl(){
  const ink='#9f3628';
  let d=walk('M-1 7L0-185L2-133L4-84L13 6Z',ink);
  d+=rect(-2,-196,4,105,brick,2);
  for(let s of [1,-1]){
     d+=walk('M'+(12*s)+' -93 L'+(12*s)+' -34 L'+(31*s)+' 0',null,jade,4.3);
     d+=walk('M'+(5*s)+' -88 L'+(5*s)+' 0',null,ink,3);
  }
  for(let [y,r] of [[-39,22],[-119,17],[-161,6]]){
     d+=circle(0,y,r,ink)+circle(-1,y-1,r-1.8,brick);
     d+=rect(-r-2,y-2,r*2+4,4,bone,1.5);
     if(r>10)d+=walk('M-'+(r-5)+' '+(y-6)+' q3 -8 10 -8',null,bone,2.73);
  }
  return d
}
function clock(){
   let c=rect(-19,-61,38,61,brick)+rect(-16,-117,32,64,brick)+rect(-19,-126,38,13,rail);
   c+=walk('M-17-126L0-154L17-126Z',rail)+rect(-1,-167,2.4,14,brick);
   c+=rect(-18,-87,36,5,bone)+rect(-21,-65,42,5,jade);
   c+=circle(0,-100,12,paper)+walk('M-7-101H0L5-108',null,rail,2.211);
   c+=repeated(-11,-82,3,5,9,14,4,11,bone);
   for(let s of [-1,1]){
      c+=group('transform="scale('+s+' 1)"',rect(16,-43,44,43,rail)+rect(17,-48,43,5,jade)+
        repeated(23,-39,5,2,7.2,18,3.47,14,paper)+rect(16,-47,46,4.25,brick));
   }
   return c
}
function houses(){
   let v='';
   for(let i=0;i<5;i++){
      v+=move(i*25,0,rect(-12,-21,24,21,jade)+rect(-9,-18,18,18,bone)+rect(-4,-14,8,14,rail)+
         walk('M-14-20L0-34L14-20Z',brick)+rect(0,-25,3,4,paper))
   }
   return v
}
function cloud(x,y,s){
   return move(x,y,walk('M-49 1Q-44-11-24-11A23 20 0 0 1 19-12Q42-16 47 1Z','#ffefc9','#d99554',1.78)+
      walk('M-36 6H33 M-9 11H55',null,'#cf9558',1.64),0,s)
}
function boat(x,y,s,angle=0){
   return move(x,y,walk('M-29-1L30-4L19 7L-21 7Z',rail)+rect(-19,-10,39,8,paper)+rect(-23,-13,46,3,brick)+rect(-6,-24,9,11,brick)+
   repeated(-15,-9,5,1,7,1,4,5,jade)+walk('M-38 10H29M-16 15H11M-35 15H-25',null,paper,2),angle,s)
}
function river(){
   let v=walk('M377-1C390 86 301 145 333 216S399 324 350 405Q300 486 307 580H400Q389 504 419 440C490 312 405 246 405 197S486 73 452-1Z',sea,rail,1.8);
   v+=walk('M385 0C397 84 308 147 340 215S409 319 357 408Q307 488 314 580M444 0C473 77 397 154 397 197S480 310 413 438Q381 498 392 573',null,'#f6e3b9',2.12);
   v+=group('opacity=".72"',repeat(29,i=>{
      let y=73+i*14,x=378+33*sin(y*.019+1.62);
      if(i<7)x-=10;
      const span=i%3===0?23:12;
      return rect(x-18+12*cos(i*2),y,span,1.74,bone,.87)
   }));
   for(let [x,y] of [[345,482],[415,81]]){
      v+=rect(x-58,y-14,116,29,rail,1)+repeated(x-51,y-19,11,1,10,0,3.56,38,rail)+rect(x-58,y-11,116,22,paper)
   }
   return v+boat(358,192,.818,18)+boat(410,364,.722,-22)
}
let mapInk;
function ornament(){
 if(mapInk)return mapInk;
 let body=rect(0,0,W,H,'#f9e3b9');
 body+=group('opacity=".57"',repeat(15,j=>repeat(12,k=>{
    let x=52*j-9,y=51*k-15;
    let park=(k*5+2*j)%13===0;
    return rect(x,y,45.725,44.5,park?'#91b8a3':'#e7c696',6)+
       rect(x+16,y,3.6,45,'#f8ddb2')+rect(x,y+26.47,46,3.15,'#f8ddb2')
 })));
 body+=walk('M0 182L199 122H480L758-18M-21 325L237 521L368 580M286-6L271 221L87 434L-8 521M537 589L525 379L718 157',null,'#ffedbf',6.2);
 body+=river();
 body+=move(243,262,circle(0,0,72,'#ffc25d')+circle(0,0,64,'#ffd076'));
 body+=group('opacity=".981"',move(471,282,spire(-5,0,66,18)+spire(3,0,102,28)+spire(29,0,136,19)+spire(68,0,78,34)+spire(104,0,53,21))+
     move(259,326,spire(-70,0,63,31,sea)+spire(-48,0,98,22)+spire(29,0,89,19)+spire(8,0,136,21)));
 body+=move(236,326,pearl())+move(550,309,clock(),0,.89);
 body+=move(478,331,houses(),0,.954)+move(173,356,houses(),0,1.213);
 body+=cloud(531,129,.709)+cloud(171,258,.69)+cloud(294,195,.573)+cloud(494,231,.412);
 body+=move(242,408,'<text text-anchor="middle" fill="'+jade+'" font-size="16" font-family="Arial,sans-serif" font-weight="800" letter-spacing="2.141">PUDONG</text>');
 body+=move(524,382,'<text text-anchor="middle" fill="'+jade+'" font-size="16" font-family="Arial,sans-serif" font-weight="800" letter-spacing="1.687">THE BUND</text>');
 body+=group('opacity=".81"',repeat(5,j=>walk('M170 '+(364+j*4.2)+'l'+(91+j*13%41)+' 0M481 '+(339+j*4.2)+'l'+(75+j*23%37)+' 0',null,sea,1.792)));
 body+=group('fill="none"',[[21,paper],[14,jade],[4.29,rail]].map(([w,c])=>'<rect x="137" y="81" width="478" height="401" rx="37" stroke="'+c+'" stroke-width="'+w+'"/>').join(''));
 for(let [x,y,a] of [[280,482,0],[402,482,0],[511,482,0],[302,81,180],[460,81,180]]){
     body+=move(x,y,walk('M-5-5L4 0L-5 5Z',paper),a)
 }
 for(let i=0;i<4;i++)for(let s of [-1,1])body+=move(s>0?615:137,155+i*80,walk('M-5-5L4 0L-5 5Z',paper),-90*s);
 for(let x of [28,W-28])for(let y of [28,H-28])body+=circle(x,y,5.1,'#bb8156')+circle(x,y,2.1,'#f8d298');
 return mapInk='<svg class="dcBase" aria-hidden="true" viewBox="0 0 752 573" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>'
}
export function map17(g,i,book){
 const at=g.tram.p;
 return '<div class="dcMap" role="group" aria-label="十七路环线">'+ornament()+routeStops.map((q,j)=>{
    const [x,y]=coords[j];
    const mark=book.stops.includes(j),bell=book.bells.includes(j);
    return action('d17:stop:'+j,'<b>'+pad(j+1)+'</b><span>'+q.name+'</span>'+ (bell?'<i></i>':''),
      'dcStop edge'+q.edge+(mark?' stamped':'')+(j===i?' current':'')+(j===at.prev.i?' last':''),
      'aria-pressed="'+(i===j)+'" style="--xx:'+(100*x/W)+'%;--yy:'+(100*y/H)+'%" aria-label="第 '+(j+1)+' 站 '+q.name+(mark?' 有站章':'')+(bell?' 有铃票':'')+'"')
 }).join('')+'</div>'
}
