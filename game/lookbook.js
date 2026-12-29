import {collections,hair,palette,inkCSS,hats,bags} from './fashion';
import {saveFile} from './design';
import {cast} from './story';
import {themes} from './flightwear';
// Miniature illustrations on the sample cards. All paths are original.
const ink='#20223c',milk='#fff8e6',tan='#a46447',brown='#794237',ice='#8cf5f0',rose='#ff826e';
const path=(d,c='none',st=ink,w=1.6)=>'<path fill="'+c+'" stroke="'+st+'" stroke-width="'+w+'" d="'+d+'"/>';
const dot=(x,y,r,c,k=ink,w=1.43)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+k+'" stroke-width="'+w+'"/>';
const both=h=>h+'<g transform="translate(80) scale(-1 1)">'+h+'</g>';
const star=(x,y,r,c)=>'<g transform="translate('+x+' '+y+') scale('+r/10+')">'+path('M0 -10 2 -3 9 -3 4 1 6 8 0 4 -6 8 -4 1 -9 -3 -2 -3Z',c,ink,1.2)+'</g>';
const cuts=(id,p,t,a,k)=>{
   const long=id===2||id===5||id===6;
   const body=long?'M22 17H58L56 36L64 62L45 64L40 52L35 64L16 62L24 36Z':'M20 16L32 10H48L60 16L57 37L59 55L55 60H25L21 55L23 37Z';
   let base=both(path('M28 14L18 16Q10 18 9 27L5 53L16 55L24 34L29 27Z',id===7?milk:p)+path('M6 47L18 49L16 56L5 54Z',k)+path('M12 29L21 32','none',t,3.7))+path(body,p);
   base+=path('M30 11Q40 22 50 11L43 8H36Z',k);
   if(id===0||id===1){
      base+=both(path('M27 14L30 45M27 45L25 55','none',k,4)+path('M31 29H37V39L32 37Z',k)+path('M23 27H30V32H23Z',t));
      base+=path('M40 18L40 56M22 55L58 55','none',k,3.1);
      base+=path(id?'M21 17L28 7 39 11 51 7 59 17 53 23 41 17 28 23Z':'M23 7L39 13L55 7L56 19L39 24L24 18Z',id?milk:p);
      base+=path('M28 15L39 19 52 14','none',id?k:t,1.4);
      if(!id)base+=path('M51 17Q61 11 75 7L72 12L77 16L55 23Z',p)
   }
   if(id===2){
      base+=path('M34 6L47 6L48 14L27 31L27 60','none',k,3.4)+path('M33 6H47V14H33Z',k);
      base+=both(path('M10 41L16 42 21 52L4 56Z',p)+path('M15 52L8 54','none',k,3));
      for(let i=0;i<3;i++)base+=path('M'+(44-i*7)+' '+(13+i*5)+'l5 6','none',t,1.818);
      base+=star(49,31,6,k)+star(34,44,4,t)+star(51,56,5,k)
   }
   if(id===3){
      base+=path('M18 16Q25 6 31 5H48L62 16L54 26L42 29L25 25Z',k);
      base+=path('M19 18L34 16L46 19L62 15L58 28L40 25L23 28Z',p);
      base+=path('M24 34L40 45 56 34V41L40 52L24 41Z',k)+path('M25 30L40 41L56 30','none',a,2.6)+path('M40 28L40 58','none',t,2.3);
      base+=both(path('M8 36L18 38','none',a,2))
   }
   if(id===4){
      base+=path('M26 11L40 19L54 11L60 17L40 37L19 16Z',k)+path('M29 11H51L40 26Z',milk);
      base+=path('M23 16L40 32L57 16','none',milk,1.6)+path('M35 27H45L43 35L50 47L43 44L40 36L35 46L30 49L37 34Z',t);
      base+=path('M22 53L58 53V60H22Z',k)
   }
   if(id===5){
      base+=both(path('M30 38L25 60M25 48L35 48M23 53H35M33 11L31 32','none',brown,1));
      base+=path('M31 11H48L41 33Z',milk)+path('M39 11L43 12L42 26L40 28Z',k);
      base+=both(path('M31 9L22 19L28 20L25 24L40 35Z',p)+dot(35,29,1.421,t,k,.7));
      base+=path('M24 37H56V42H24Z',k)+path('M36 37H44V42H36Z',t)
   }
   if(id===6){
      base+=both(path('M25 16L11 10L7 23L13 29L24 26Z',t)+path('M10 20L20 24L25 21L22 32L10 28Z',p));
      base+=path('M27 11L40 19 53 11L56 22L40 29L24 21Z',k);
      base+=dot(40,31,12,t)+dot(40,31,8,p)+star(40,31,7,a);
      base+=both(path('M23 42L38 43L32 59L21 55Z',p,t,2.4)+dot(28,49,3.1,k,t,1))
   }
   if(id===7){
      base+=path('M32 9L40 18L48 9M22 55H58','none',k,6)+path('M32 9L40 18L48 9M22 55H58','none',milk,1.34);
      base+=both(path('M26 46L32 39','none',k,3)+path('M10 24L20 27','none',p,3));
      base+=path('M44 23H54L48 35','none',milk,4)+star(31,29,5,t);
      for(let i=0;i<5;i++)base+=dot(39,25+i*6,1.32,milk,k,.6)
   }
   if(id===8){
      base+=path('M28 15H52V24L58 30L55 54L40 59L25 54L22 30L28 24Z',k);
      base+=both(path('M10 16L21 9 34 10 25 24 16 30 6 26Z',p)+path('M23 23L39 28V40L22 33Z',p)+path('M25 37L39 44V52L25 46Z',p)+path('M10 21H20','none',a,3.4));
      base+=dot(40,26,9,t)+dot(40,26,5,a)
   }
   if(id!==6)base+=path('M7 51L14 53M66 53L73 51','none',t,1.41);
   return base
};
function hatArt(i,p,t,a,k){
   const ear=dot(17,39,9,p)+dot(17,39,5,k)+dot(17,39,1.8,a);
   switch(i){
      case 1:case 11:
         return (i===1?path('M8 28H72V39H8Z',brown):'')+path('M11 27L23 34H57L70 26','none',ink,2.74)+
            both(dot(24,35,14,i===1?t:brown)+dot(24,35,11,i===1?'#3b667f':milk)+path('M17 33L23 28M21 35L24 32','none',i===1?ice:'#a7cecc',2.21))
      case 2:
         return path('M13 56L61 13M17 57L65 15','none',tan,2.5)+path('M44 31Q46 12 31 7Q24 22 44 31M45 34Q58 44 70 31Q57 22 45 34','#359c6a')+
            path('M47 31V49M54 34V55','none',tan)+dot(47,51,3,a)+dot(54,56,4,t)+
            Array.from({length:6},(_,j)=>'<g transform="rotate('+60*j+' 37 31)">'+path('M37 31Q22 17 37 9Q52 17 37 31Z',milk)+'</g>').join('')+dot(37,31,6,t)
      case 3:
         return path('M4 18L40 23L76 18L72 41L42 49L35 49L8 41Z',k)+path('M9 24L40 29L71 24L68 39L39 43L12 39Z',p,a,2.1)+
         both(path('M27 30L23 38M21 29L17 36','none',ice,3))
      case 4:
         return path('M19 41Q22 50 40 47Q46 46 63 61L59 54 69 55 55 42Z',k)+path('M9 19Q40 3 71 19L67 38H13Z',milk)+path('M13 32Q39 38 67 32L64 46Q40 49 16 46Z',k)+
            dot(40,31,10,t)+dot(40,31,8,k)+path('M40 26V35M37 28H43M35 33Q40 39 45 33','none',milk)
      case 5:
         return path('M17 39L20 17L32 15L42 20L53 16L59 17L64 39Z',p)+path('M18 31L63 31L65 44L15 44Z',k)+
         path('M7 36L40 39L73 36L69 45L39 51L10 45Z',p)+path('M57 38Q58 11 71 10L68 19Z',milk)
      case 6:
         return both(path('M32 35Q24 2 12 8T8 22L14 12Q24 14 28 32Z',k)+dot(20,38,7,p,t,2)+path('M19 45L15 58M24 43L24 55','none',t,3))+
            path('M19 43L24 30L40 23L56 30L61 43V52H19Z',p)+dot(40,28,8,p,t,3)+path('M20 45H59','none',t,5)+star(40,43,8,a)
      case 7:
         return path('M10 42Q15 11 38 12Q63 13 65 42Q39 48 10 42Z',p)+path('M11 42Q44 37 64 42L74 48Q48 58 11 42Z',k)+
              path('M36 12Q47 18 44 39','none',ink,1.06)+star(54,32,7,t)
      case 8:
         return both(path('M10 10L27 38L17 48L4 19L15 28Z',p)+ear+path('M14 36L21 41','none',a,2.3))+path('M17 41Q40 3 63 41','none',k,2.54)
      case 9:
         return both(path('M16 31L11 6L33 18Z',k)+path('M17 25L15 13L25 19Z',rose))+path('M15 36Q40 -1 65 36','none',k,5)+both(ear)
      case 10:
         return path('M18 34L31 57L48 57L62 34','none',tan,2)+path('M4 39L40 12L76 39Q36 54 4 39Z','#c77940')+
            path('M8 36L40 14L72 36Q40 44 8 36Z','#ffd383')+path('M10 37L70 37M26 38L40 13L54 38M40 13V39','none',brown,1.34)
   }
}
function bagArt(i,p,t,a,k){
   let base=path('M29 16V9H51V16M32 13L26 52Q20 55 18 40M49 13L54 52Q62 53 62 39','none',ink,3.661);
   switch(i){
     case 1:return base+path('M13 15H67V55H13Z',tan)+path('M18 18H62V43H18Z',milk)+path('M18 21L40 37L62 21','none',brown,2)+both(path('M24 15V50','none',brown,4))+dot(40,35,5,rose)
     case 2:return base+path('M7 17H73V53H7Z',milk)+path('M7 28H73V48H7Z',k)+dot(44,37,18,ink)+dot(44,37,14,'#227485')+dot(44,37,10,k)+dot(40,32,4,ice)+path('M11 23H22','none',rose,3)
     case 3:return base+path('M17 11H63L60 52 55 59H25L20 52Z',k)+path('M20 19H60V50H20Z',p)+both(path('M27 12V55','none',k,4))+path('M31 23L40 28L49 23M31 32L40 37L49 32M31 41L40 46L49 41','none',a,4);
     case 4:return base+path('M18 21H62L67 58H13Z',k)+dot(40,31,23,'#ee7628')+path('M40 9V53M17 31H63M27 13Q42 31 27 49M53 13Q38 31 53 49M13 32L33 57H49L67 32','none',ink,2)+star(40,54,6,t)
     case 5:return path('M23 18H57V42H23Z',k)+both(path('M18 15L27 7 34 15 33 49H16Z',p)+path('M18 18H35M19 24H34M17 42H33','none',k,4)+path('M19 24H32M21 34H31','none',a,3)+path('M18 47H33V53H18Z',t)+path('M18 54L26 63L33 54Z',a))
     case 6:return path('M22 47L16 61L33 60L39 56L56 62L62 48Q78 41 69 28L63 39L61 33L62 9L48 16L34 17L18 10L20 26Q10 37 22 47Z','#f8a135')+dot(39,41,14,milk,milk)+both(dot(31,30,2.5,ink)+path('M12 38L24 36M13 43L24 40','none',brown))+path('M35 38L39 40L44 38M35 49H43','none',ink,1.85)+dot(40,51,5,t)
     case 7:return path('M20 58L54 20','none',brown,4)+dot(48,28,21,milk,tan,3)+path('M34 44L39 13M35 44L63 24M37 45L57 45','none',tan,1)+star(44,30,8,p)+star(56,22,6,t)
     case 8:return path('M15 36H65V58H15Z',tan)+path('M13 39H67M13 55H67','none',brown,3)+path('M24 36Q17 32 18 17L46 8L64 28L27 26L30 36Z',t)+dot(53,19,16,t)+dot(53,19,11,brown)+dot(53,19,5,ink)+star(40,47,8,t)
   }
}
export function sample(tab,i,role,tones){
   if(tab===3){
      const c=inkCSS(hair[i][1]??(role?0x16bfc9:0x212147));
      return '<em class="atLocks" style="--dye:'+c+'"></em>'
   }
   let fill=tab===0?collections[i].dye.map(inkCSS):tones.map(inkCSS);
   const shape=!i&&tab?path('M27 20L53 46M27 46L53 20','none','#9c806a',3):
     [cuts,hatArt,bagArt][tab](i,...fill);
   return '<svg class="atSample" aria-hidden="true" viewBox="0 0 80 69" stroke-linecap="round" stroke-linejoin="round">'+shape+'</svg>'
}


export function photograph(g,stage,options,actor,code,done){
   const pair=options.paired;
   const {renderer,cam}=g,w=pair?2304:1440,h=pair?1440:1710;
   let look=collections[code.id],colors=palette(code,actor,themes[g.book.save.theme]).slice(1);
   const card=document.createElement('canvas');
   card.width=w+108;card.height=h+412;
   const c=card.getContext('2d');
   c.fillStyle='#faf2de';c.fillRect(0,0,card.width,card.height);
   try{
      renderer.setPixelRatio(1);
      renderer.setSize(w,h,false);cam.aspect=w/h;
      stage.frame(0,{...options,area:{x:.5,y:.5,w:1,h:.964}},true);
      c.drawImage(renderer.domElement,54,130,w,h)
   }finally{g.resize()}
   const dark='#11343d',red='#a43c31',font='"PingFang SC","Microsoft YaHei",sans-serif';
   function write(x,y,text,size=36,color=dark,bold=700,align='left',width=1332){
      c.font=bold+' '+size+'px '+font;
      c.textAlign=align;c.fillStyle=color;c.fillText(text,x,y,width)
   }
   function line(x1,y1,x2,y2,q=2,col=red){
      c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);
      c.lineWidth=q;c.strokeStyle=col;c.stroke()
   }
   c.strokeStyle=dark;c.lineWidth=4;c.strokeRect(24,24,w+60,h+364);
   c.strokeStyle=red;c.lineWidth=2;c.strokeRect(34,34,w+40,h+344);
   write(65,101,'申  城  飞  索    /    海 派 衣 橱',42);
   write(w+43,100,pair?'ATELIER   07       ✳       DUET':'ATELIER   07       ✳       No. 0'+(code.id+1),38,red,780,'right');
   line(706,84,w-578,84,3);
   if(pair){
      line(w*.5+54,h+161,w*.5+54,h+348,2.5,dark);
      for(let i=0;i<2;i++){
         let x=76+i*w*.5;
         const suit=options.worn[i],design=collections[suit.id],tones=palette(suit,i,themes[g.book.save.theme]).slice(1);
         write(x,h+225,cast[i].name+'　/　'+design.name,59,dark,860,'left',623);
         write(x,h+293,design.source+'　·　'+(suit.scarf?'双尾围巾':'无围巾'),32,red,750);
         write(x,h+346,[suit.hat?hats[suit.hat]:'原装',suit.bag?bags[suit.bag]:'轻装',hair[suit.hair][0]].join('   ·   '),33,dark,574);
         for(let j=0;j<4;j++){
            let ox=x+661+123*j,oy=h+236;
            c.fillStyle=inkCSS(tones[j]);c.beginPath();c.arc(ox,oy,46,0,Math.PI*2);c.fill();
            c.strokeStyle=dark;c.lineWidth=2.15;c.stroke();
            write(ox,oy+89,inkCSS(tones[j]).toUpperCase(),22,dark,720,'center',112)
         }
      }
   }else{
   write(72,h+240,look.name,86,dark,850,'left',601);
   write(72,h+302,cast[actor].name+'   /   '+look.source+'   /   '+(code.scarf?'双尾围巾':'无围巾'),34,red,710);
   write(72,h+354,[code.hat?hats[code.hat]:'原装',code.bag?bags[code.bag]:'轻装',hair[code.hair][0]].join('   ·   '),34,dark,570);
   for(let i=0;i<4;i++){
      const x=w-517+i*141,y=h+232;
      c.fillStyle=inkCSS(colors[i]);c.beginPath();c.arc(x,y,55,0,Math.PI*2);c.fill();
      c.strokeStyle=dark;c.lineWidth=1.85;c.stroke();
      write(x,y+98,inkCSS(colors[i]).toUpperCase(),25,dark,670,'center',126)
   }
   }
   card.toBlob(blob=>{
      if(blob)saveFile(blob,pair?'申城飞索·海派双人照.png':'申城飞索·造型照·'+cast[actor].name+'·'+look.name+'.png');
      done(!!blob)
   },'image/png');
   g.sound.fx('camera',.58)
}

