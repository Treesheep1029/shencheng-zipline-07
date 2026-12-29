import * as T from 'three';
import {ink,oldGold,ivory,paper,metal,oak,tau} from './setwork';
const {PI,sin,cos}=Math;
const hex=c=>'#'+c.toString(16).padStart(6,'0');
const type='-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif';
const fonts=['Arial Black,Arial,'+type,type,'Georgia,"Songti SC",serif'];
function text(p,t,x,y,w,h,c,font=0,weight=850,align='center'){
   p.textAlign=align;p.textBaseline='middle';p.font=weight+' '+h+'px '+fonts[font];p.fillStyle=hex(c);p.fillText(t,x,y,w)
}
export function paperShop(k){
 const {at,box,addMesh,own,r}=k;
 function sign(x,y,z,w,h,draw,yaw=0,pitch=0,roll=0,strength=1,res=512){
   let cv=document.createElement('canvas');
   cv.width=res;cv.height=Math.min(1024,Math.max(60,Math.round(h/w*res)));
   let p=cv.getContext('2d');
   let tex=own(new T.CanvasTexture(cv));
   tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
   draw(p,cv.width,cv.height,()=>tex.needsUpdate=true);
   let mat=own(new T.MeshBasicMaterial({map:tex,transparent:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
   mat.color.setScalar(strength);
   const mesh=new T.Mesh(own(new T.PlaneGeometry(w,h)),mat);
   addMesh(mesh,x,y,z,yaw,pitch,roll);return {p,tex,cv,mesh}
 }
 function board(x,y,z,w,h,title,back,col,yaw=0,pitch=0,tilt=0,power=1,sub='',fn=1,clip=512){
    return sign(x,y,z,w,h,(p,W,H)=>{
       p.fillStyle=hex(back);p.fillRect(0,0,W,H);
       p.lineWidth=Math.max(1,.026*H);p.strokeStyle=hex(col);
       p.strokeRect(.05*H,.05*H,W-.1*H,H*.9);
       text(p,title,W*.5,H*(sub?.399:.53),W-H*.311,H*(sub?.469:.704),col,fn);
       if(sub)text(p,sub,W*.5,H*.752,W-H*.37,H*.164,col,0,660)
    },yaw,pitch,tilt,power,clip)
 }
 function poster(x,y,z,w,h,n,title,line,bg,accent,turn=0,yaw=0,frame=true){
    at(x,y,z,yaw,()=>{
       if(frame){
          box(0,0,-.039,w+.093,h+.092,.064,ink,oak);
          box(0,0,-.009,w+.054,h+.055,.014,oldGold,metal)
       }
       sign(0,0,.005,w,h,(p,W,H)=>{
          p.fillStyle=hex(bg);p.fillRect(0,0,W,H);
          let cx=W*.49,cy=H*.399;
          p.save();p.beginPath();p.rect(W*.083,H*.058,W*.834,H*.634);p.clip();
          if(n%4===0){
             p.fillStyle=hex(accent);p.beginPath();p.arc(cx,cy,W*.382,0,tau);p.fill();
             for(let i=0;i<23;i++){
                let x1=i*W/23;
                p.fillStyle=i%4?hex(ink):hex(ivory);p.fillRect(x1,H*.38+H*r()*.22,W/26,H*.55)
             }
             p.strokeStyle=hex(ivory);p.lineWidth=4;
             for(let i=0;i<3;i++){p.beginPath();p.ellipse(cx,cy,W*.59,H*(.09+.022*i),-.32,0,tau);p.stroke()}
          }else if(n%4===1){
             for(let i=10;i>0;i--){
                p.beginPath();p.arc(cx,cy,W*.042*i,0,tau);p.fillStyle=hex(i%2?accent:ink);p.fill()
             }
             p.beginPath();p.arc(cx,cy,W*.159,0,tau);p.fillStyle=hex(ivory);p.fill();
             text(p,'07',cx,cy+.012*H,W*.31,H*.141,ink,0,960)
          }else if(n%4===2){
             let bg=p.createLinearGradient(0,0,0,H);
             bg.addColorStop(.05,'#ba3956');bg.addColorStop(.47,'#ffba56');bg.addColorStop(.88,'#b989ff');
             p.fillStyle=bg;p.fillRect(0,0,W,H);
             p.fillStyle=hex(ivory);p.beginPath();p.arc(W*.68,H*.29,W*.176,0,tau);p.fill();
             p.fillStyle=hex(ink);
             for(let i=0;i<24;i++){
                let left=i*W/24,h1=(.311+.121*sin(.625*i)+r()*.104)*H;
                p.fillRect(left,H-h1,W/23,h1)
             }
             let px=W*.354,py=H*.18;
             p.strokeStyle=hex(ink);p.lineWidth=5;
             for(let q of [-1,1]){
                p.beginPath();p.moveTo(px+q*39,H*.65);p.lineTo(px,py);p.stroke();
             }
             for(let i=0;i<3;i++){
                p.beginPath();p.arc(px,py+(i*.128+.061)*H,12+i*14,0,tau);p.fill()
             }
          }else{
             p.translate(W*.5,H*.37);
             for(let i=0;i<17;i++){
               p.rotate(.37);
               p.beginPath();p.ellipse(0,W*.22,W*.063,W*.197,0,0,tau);p.fillStyle=hex(i%2?accent:ivory);p.fill()
             }
             p.fillStyle=hex(ink);p.beginPath();p.arc(0,0,W*.179,0,tau);p.fill();
             text(p,'FM',0,6,W*.27,H*.127,ivory,0,950)
          }
          p.restore();
          text(p,title,W*.49,H*.803,W*.826,H*.146,ivory,n%3);
          text(p,line,W*.49,H*.922,W*.814,H*.044,accent,0);
          p.fillStyle=hex(ivory);p.fillRect(.085*W,H*.715,.829*W,2);
          for(let i=0;i<6100;i++){p.fillStyle=i%2?'#fff4de12':'#08092519';p.fillRect(r()*W,r()*H,r()*3+.41,r()*2+.5)}
       },0,0,0,.71,400);
       if(!frame)for(let s of [-1,1])box(w*s*.393,h*.472,.009,.116,.036,.007,0xb09a71,paper,0,0,.47*s)
    },0,turn)
 }
 function snapshot(x,y,z,w,h,i,yaw=0,pitch=0,tilt=0,power=.78){
    return sign(x,y,z,w,h,(p,W,H,redraw)=>{
       p.fillStyle='#fff1c8';p.fillRect(0,0,W,H);
       let image=new Image();
       image.onload=()=>{p.drawImage(image,W*.027,H*.037,W*.946,H*.867);redraw()};
       if(typeof i==='string')image.src=i;
       else if(window.SCENES?.[i])image.src=window.SCENES[i]
    },yaw,pitch,tilt,power,w<.4?256:w<.94?512:900)
 }
 function note(x,y,z,col,roll,word=''){
    return sign(x,y,z,.168,.146,(p,W,H)=>{
      p.fillStyle=hex(col);p.fillRect(0,0,W,H);p.fillStyle='#37233698';p.fillRect(13,10,W-26,19);
      if(word)text(p,word,W/2,H*.396,W*.82,H*.209,ink,1,710);
      p.fillStyle='#3f3358b0';
      for(let i=0;i<4;i++)p.fillRect(22,H*.574+i*H*.081,W*(.311+.447*r()),4)
    },0,0,roll,.93,182)
 }
 return {sign,board,poster,snapshot,note}
}
