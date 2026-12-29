import {paperCanvas,supplies} from './windfall';
import {songs,sleeve} from './playlist';
import {arms} from './marketplay';
const {floor,sin,max,min,PI}=Math;
const paper='#fff3da',ink='#442a31',lineGold='#ffd879',leaf='#66eacc',bed='#153e45';
const petals=['#ff6f80','#ffb955','#cd95fa','#ff8fa7'];
const SC=' "Songti SC",STSong,SimSun,serif';
export function tileArt(canvas,s,soft,portrait=false){
   const {id}=s;
   const flip=portrait&&id===1;
   const w=flip?s.h:s.w,h=flip?s.w:s.h;
   const index=i=>flip?i%s.w*w+floor(i/s.w):i;
   let W=flip?542:id===1?797:id===5&&s.level<2?635:551;
   let H=flip?677:id===1?479:id===5&&s.level===0?426:W*h/w;
   let dx=W/w,dy=H/h,t=min(dx,dy),px=t*.01;
   const c=paperCanvas(canvas,W,H);
   const {box,disk,line,oval,text,petal,grad,chain}=supplies(c);
   let changed=true;
   let pic;
   if(id===1){pic=new Image();pic.onload=()=>{changed=true};pic.src=window.MART[[11,12,1][s.level]]}
   const colors=['#fde7b6','#e3d0b3','#ffd29c','#fbe9bc'];
   let vinyl=id===5?songs.map((_,i)=>{
      let im=new Image();im.onload=()=>{changed=true};im.src=sleeve(i);return im
   }):[];
   let spin=Array(w*h).fill(0),open=Array(w*h).fill(0);
   function connect(i,x,y,wet,tm){
      let k=s.tiles[i],rot=s.rot[i];
      const focus=i===s.source;
      if(Math.abs(rot-spin[i])>.003)changed=true;
      spin[i]+=soft?rot-spin[i]:(rot-spin[i])*.28;
      c.save();c.translate(x,y);c.scale(px,px);
      box(-48.8,-48.8,97.6,97.6,8,wet?grad(-50,-50,40,60,'#216961','#19464e'):grad(-50,-51,54,63,'#4e3e48','#3a2939'),wet?'#53ceab5c':'#a4866575',1.03);
      for(let x of [-39,39])for(let y of [-39,39])disk(x,y,2.17,wet?'#91e1be77':'#e4ac8073');
      c.save();c.rotate((spin[i]-rot)*PI*.5);
      for(let j=0;j<4;j++){
         if(k&arms[j]){
            line(0,0,0,-49,'#1c1823',19);
            line(0,0,0,-49,'#b17d4f',15.41);
            line(0,0,0,-49,wet?'#286e68':'#453440',12.13);
            if(wet){
               line(0,0,0,-49,leaf,7);
               for(let u=0;u<2;u++)disk(0,-48+((tm*22+u*21+4*i)%42),1.9,paper)
            }
            box(-9,-45,18,6,1.51,lineGold,'#a87143',1);
            if(!wet)line(0,-26,0,-35,'#bc868472',3)
         }
         c.rotate(PI*.5)
      }
      c.restore();
      disk(0,0,21,wet?'#143a40':'#2c2032','#a86a44',2.61);
      if(focus){
         disk(0,0,22,'#23b2d6',paper,2);
         c.beginPath();c.moveTo(0,-15);c.bezierCurveTo(-3,-9,-11,-4,-10,3);c.bezierCurveTo(-8,17,10,15,10,4);c.bezierCurveTo(10,-2,5,-8,0,-15);
         c.fillStyle='#eafffb';c.fill();line(5,3,3,7,'#67dfff',2)
      }else if(arms.includes(k)){
         c.save();c.rotate(i*1.23);
         oval(0,-13,9,22,wet?'#57ac71':'#7c6a6a');oval(-13,5,22,8,wet?'#79c36b':'#95816a');
         let size=wet?24.97:14.31;
         petal(0,0,size+.62,wet?'#fbdf8d':'#b89c82',-.156+tm*.177,5);
         petal(0,0,size,wet?petals[s.hue[i]]:'#695569',tm*.177,5);
         c.restore();if(wet)disk(0,0,6.2,'#ffd348','#fff4c1',1.24)
      }else{
         disk(0,0,14.5,null,wet?'#63ffd8':'#b7845f',2);
         petal(0,0,wet?10:7,wet?'#8aebd8':'#b98065',i*.6)
      }
      if(wet&&focus)disk(0,0,29+sin(tm*3)*2,null,'#b9ffff5e',2.1);
      c.restore()
   }
   function image(i,x,y){
      let k=s.reveal?i:s.tiles[i],match=s.tiles[i]===i,held=s.held===i;
      let sx=index(k)%w,sy=floor(index(k)/w),e=held?5:1;
      c.save();
      if(pic?.complete&&pic.naturalWidth){
         const sw=min(pic.width,pic.height*W/H),sh=min(pic.height,pic.width*H/W);
         c.drawImage(pic,(pic.width-sw)*.5+sx*sw/w,(pic.height-sh)*.5+sy*sh/h,sw/w,sh/h,x+e,y+e,dx-e*2,dy-e*2)
      }
      else box(x+e,y+e,dx-e*2,dy-e*2,2,ink);
      if(!s.reveal){
         box(x+e,y+e,dx-e*2,dy-e*2,2,null,held?'#ffd760':match?leaf:'#fff9e566',held?5:match?4:1);
         if(match){disk(x+17,y+17,11,bed,leaf,1);chain([[x+11,y+16],[x+16,y+21],[x+23,y+13]],null,leaf,3)}
         if(s.numbers){box(x+dx-43,y+5,36,28,5,'#231427d6');text(index(k)+1,x+dx-25,y+19,17,'white')}
      }
      c.restore()
   }
   function block(i,x,y,tm){
      let n=s.chosen.indexOf(i),set=n>=0,start=i===s.answer[0],first=start&&!s.count;
      c.save();c.translate(x,y);c.scale(px,px);let red='#b8322e';
      box(-45,-41,90,90,5,'#84453a','#391e26',1.27);
      let layer=first||set?set&&n===s.count-1?'#892937':start?red:'#204955':colors[(i*37+floor(i/w))%4];
      box(-45,-47,90,90,6,layer,first||set?lineGold:'#bf7750',1.7);
      box(-40,-42,80,80,2,null,first||set?'#fff3c37e':'#b64b335e',1.2);
      for(let j of [-1,1])for(let l of [-1,1])disk(34*j,34*l-2,1.73,first||set?lineGold:'#a14b30a3');
      text(s.tiles[i],0,-1,48,first||set?paper:ink,'900',SC);
      if(set){
         disk(30,-32,12,'#f0c275',ink,1.49);text(n+1,30,-31,14,ink);
         if(n<s.count-1){
            let delta=s.chosen[n+1]-i;
            c.rotate((delta===1?0:delta===-1?2:delta>0?1:-1)*.5*PI);
            chain([[32,-5],[45,0],[32,5]],lineGold)
         }
      }
      c.restore()
   }
   function record(i,x,y,tm){
      let k=s.tiles[i],song=songs[k],color=song.tone;
      let is=s.saved.has(i)||s.duo.includes(i),active=s.active===i,matched=s.saved.has(i);
      let diff=+is-open[i];
      if(Math.abs(diff)>.004)changed=true;
      open[i]+=soft?diff:diff*.364;
      let up=open[i]>.5;
      c.save();c.translate(x,y);c.scale(px*max(.036,Math.abs(open[i]*2-1)),px);
      let cover=vinyl[k];
      box(-46,-44,92,91,5,up?'#f3ebd8':'#112b47',matched?leaf:up?color:'#99def26e',1.46);
      if(up){
         if(cover.complete&&cover.naturalWidth>0){
            let w=min(cover.width,cover.height);
            c.drawImage(cover,(cover.width-w)*.5,(cover.height-w)*.5,w,w,-43,-41,86,69)
         }
         box(-43,-41,86,69,0,'#04051c4f');
         box(-43,28,86,15,0,matched?'#9cf7cf':'#fce8bb');
         text(song.title,0,36,song.title.length>6?9:10.62,ink,'900');
         c.save();c.translate(0,-7);c.rotate(active?tm*1.97:0);
         disk(0,0,29.98,'#15132ce3',color,1.39);
         for(let j=0;j<5;j++)disk(0,0,15+2.92*j,null,'#c7d2ff5e',.57);
         disk(0,0,13.724,color,paper,1);petal(0,0,9,ink,k*.27,4+k%4);disk(0,0,2.203,paper);
         c.restore();
         if(matched){disk(-33,-31,8,bed,leaf,1);chain([[-37,-31],[-34,-28],[-29,-34]],null,leaf,1.8)}
      }else{
         box(-42,-40,84,82,2,null,'#4394af8a',1);
         disk(0,-2,32.21,'#201937','#428299',1.3);
         for(let j=0;j<6;j++)disk(0,-2,18+2.23*j,null,'#7bcfe937',.65);
         disk(0,-2,16.1,'#213f65','#fad090',1.75);
         text((i+1+'').padStart(2,'0'),0,-1,14.7,paper,'900','monospace');
         for(let i of [-1,1])line(i*37,-33,i*29,-33,lineGold,2);
         text('H T    0 7',0,35.6,5.63,lineGold)
      }
      c.restore()
   }
   let pause=0;
   function draw(dt=.017,force=false){
      if(!changed&&!s.dirty&&!force&&((id===1||id===2)||soft||pause<.034)){pause+=dt;return}
      pause=0;changed=false;let tm=soft?0:s.age;
      c.clearRect(0,0,W,H);
      for(let i=0;i<w*h;i++){
         let x=index(i)%w*dx,y=floor(index(i)/w)*dy,u=x+dx*.5,v=y+dy*.5;
         if(id===0)connect(i,u,v,s.wet.has(i),tm);
         if(id===1)image(i,x,y);
         if(id===2)block(i,u,v,tm);
         if(id===5)record(i,u,v,tm)
      }
      if(!s.reveal)for(let i of new Set([s.at,s.lit,s.wrong])){
         if(i<0)continue;
         let x=index(i)%w*dx,y=floor(index(i)/w)*dy;
         let ns=id===5?(dx-t)*.5:0,ny=id===5?(dy-t)*.5:0;
         let color=s.wrong===i?'#ff4b51':s.lit===i?'#fffc44':'#fffdd9';
         if(!s.keypad&&i===s.at&&i!==s.lit&&i!==s.wrong)continue;
         if(i===s.lit||i===s.wrong)box(x+2+ns,y+2+ny,dx-4-2*ns,dy-4-2*ny,t*.049,color+'33',color,3.1*px);
         for(let j of [0,1])for(let k of [0,1]){
            let a=x+dx*j+(ns+px*4)*(j?-1:1),b=y+dy*k+(ny+px*4)*(k?-1:1);
            let pts=[[a+16*px*(j?-1:1),b],[a,b],[a,b+16*px*(k?-1:1)]];
            chain(pts,null,'#170827bb',px*6);chain(pts,null,color,px*3.75)
         }
      }
   }
   return {draw,flip,pick(e){
      let rect=canvas.getBoundingClientRect(),x=floor((e.clientX-rect.left)/rect.width*w),y=floor((e.clientY-rect.top)/rect.height*h);
      return x>=0&&y>=0&&x<w&&y<h?(flip?x*h+y:y*w+x):-1
   }}
}
