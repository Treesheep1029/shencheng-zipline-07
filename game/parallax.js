import * as T from 'three';
// Several layers of hand-drawn props on two focal planes, behind glass.
// Keep these separate from the storefront atlas, which also holds all type.
export const furniture={value:null};
export function roomAtlas(){
 if(furniture.value)return;
 const cv=document.createElement('canvas');
 cv.width=1536;cv.height=1152;
 const b=cv.getContext('2d');
 let seed=2246;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const fill=(x,y,w,h,c)=>{b.fillStyle=c;b.fillRect(x,y,w,h)};
 const path=(c,...pts)=>{b.fillStyle=c;b.beginPath();for(let i=0;i<pts.length;i+=2)b.lineTo(pts[i],pts[i+1]);b.closePath();b.fill()};
 const line=(x,y,a,d,col,w=1.7)=>{b.strokeStyle=col;b.lineWidth=w;b.beginPath();b.moveTo(x,y);b.lineTo(a,d);b.stroke()};
 const egg=(x,y,w,h,c,a=0)=>{b.beginPath();b.ellipse(x,y,w,h,a,0,Math.PI*2);b.fillStyle=c;b.fill()};
 const block=(x,y,w,h,r,c)=>{b.fillStyle=c;b.beginPath();b.roundRect(x,y,w,h,r);b.fill()};
 const dark='#242337',plum='#4f4056',yellow='#fff0a4',snow='#fff0cf',blue='#669fbc',maple='#d18166',wood='#83564f';
 function clock(x,y){
    egg(x,y,11,11,plum);egg(x,y,9,9,snow);line(x,y,x+5,y-3,dark);line(x,y,x-3,y-6,dark)
 }
 function plant(x,y,s){
    b.save();b.translate(x,y);b.scale(s,s);
    for(let i=0;i<12;i++){
       let px=(rand()-.5)*32,py=-20-rand()*36;
       line(0,-10,px,py,'#306252',1.42);
       egg(px,py,4.5,11,['#144740','#519376','#6fa997'][i%3],px*.068)
    }
    path(wood,-11,-16,11,-16,7,0,-7,0);fill(-12,-18,24,5,maple);b.restore()
 }
 function shelf(x,y,cols,rows){
    fill(x,y,cols*27+4,rows*17+5,plum);
    for(let k=0;k<cols;k++)for(let n=0;n<rows;n++){
       let X=x+2+k*27,Y=y+n*17+3;
       fill(X,Y,25,15,dark);
       if(rand()>.31){
          for(let j=1;j<20;j+=3){
             let h=7+rand()*7,a=['#a49175','#819ec0','#ddd8c9','#6088a7','#b35d51'][rand()*5|0];
             fill(X+j,Y+15-h,2.74,h,a);fill(X+j,Y+18-h,2.74,.8,plum)
          }
       }else{
          block(X+3,Y+5,19,10,1,'#978696');fill(X+8,Y+7,10,3,snow)
       }
    }
 }
 function rug(x,y,w,h){
    fill(x,y,w,h,dark);fill(x+2,y+2,w-4,h-4,'#f6e5ba');
    let X=x+4,Y=y+4,L=w-8,H=h-8;
    fill(X,Y,L,H,blue);
    egg(X+.27*L,Y+.32*H,H*.173,H*.173,yellow);
    path('#719685',X,Y+H,X+L*.58,Y+.28*H,X+L,Y+.8*H,X+L,Y+H);
    path('#31536e',X,Y+H*.59,X+L*.58,Y+H*.767,X+L,Y+H*.471,X+L,Y+H,X,Y+H)
 }
 function sofa(x,y,hue){
    fill(x+4,y-9,61,8,dark);
    block(x,y-31,69,26,5,hue);block(x+3,y-30,31,20,3,'#ffffff39');block(x+36,y-30,30,20,3,'#ffffff39');
    fill(x+4,y-17,63,9,hue);block(x-3,y-23,10,19,3,hue);block(x+62,y-23,10,19,3,hue);
    path('#ffdb96',x+9,y-21,x+16,y-27,x+26,y-19,x+21,y-14,x+13,y-14)
 }
 function cat(x,y,i){
    const skin=i%2?dark:snow;
    egg(x+1,y-4,9,4,skin);egg(x+7,y-9,5,5,skin);
    path(skin,x+2,y-9,x+2,y-17,x+7,y-12,x+12,y-17,x+12,y-9);
    egg(x+6,y-8,.88,.89,blue);egg(x+9,y-8,.88,.89,blue);
    line(x-6,y-3,x-13,y-4,skin,2.61);line(x-13,y-4,x-16,y-10,skin,2.67)
 }
 function work(x,y){
    fill(x-2,y,62,4,plum);fill(x+1,y+4,2,30,dark);fill(x+52,y+4,4,30,dark);
    fill(x+17,y-7,3,7,plum);
    block(x+3,y-24,33,19,2,dark);fill(x+4,y-23,31,16,'#74e6ff');fill(x+8,y-21,18,13,'#f4f2cb');
    fill(x+11,y-19,12,1,plum);fill(x+11,y-16,9,1,blue);fill(x+11,y-13,14,2,maple);
    block(x+44,y-7,6,7,1,maple)
 }
 function lamp(x,y,i){
    line(x,y,x,y-52,dark,2.5);fill(x-9,y-3,18,3,dark);
    path(i%2?'#f18a52':yellow,x-9,y-58,x+9,y-58,x+15,y-38,x-15,y-38);
    egg(x,y-38,14,2,snow)
 }
 function closet(x,y,w,h,c){
    fill(x,y,w,h,c);fill(x+w/2-1,y,2,h,plum);fill(x,y,w,3,'#ffffff46');
    for(let i of [-1,1])fill(x+w/2+i*4,y+h*.46,2,7,snow)
 }
 const paint=['#d1aa99','#e2bb96','#b1b9c0','#d4ad8c','#747d9a','#d4c6c4','#90a6c0','#8ba5b0'];
 for(let layer of [0,1])for(let i=0;i<24;i++){
    b.save();b.translate((i%8)*192,(Math.floor(i/8)+layer*3)*192);
    b.beginPath();b.rect(0,0,192,192);b.clip();b.scale(1,1.3333);
    if(i%2){b.translate(192,0);b.scale(-1,1)}
    const c=paint[(i*5+Math.floor(i/8))%8];
    if(!layer){
       const wall=b.createLinearGradient(0,0,0,144);
       wall.addColorStop(0,'#737f9d');wall.addColorStop(.15,c);wall.addColorStop(.8,c);wall.addColorStop(1,'#584562');fill(0,0,192,144,wall);
       fill(0,2,192,4,'#6856754d');fill(0,135,192,9,plum);
       const z=i%6;
       if(z===0){shelf(12,30,3,6);clock(146,31);closet(102,81,79,55,wood);plant(162,81,.77)}
       if(z===1){rug(44,23,79,61);sofa(53,137,blue);plant(21,138,1.51);lamp(161,136,i)}
       if(z===2){shelf(74,28,4,6);shelf(-7,64,3,4);clock(36,28)}
       if(z===3){closet(14,20,58,116,'#796e75');rug(87,31,44,60);rug(135,31,44,60);work(100,107)}
       if(z===4){for(let j=0;j<3;j++)work(3+j*64,110);clock(151,32);rug(16,26,101,47)}
       if(z===5){fill(23,26,114,58,plum);fill(27,29,107,51,'#356474');for(let j=0;j<4;j++){line(37,39+j*8,83+rand()*37,39+j*8,snow,1);line(74+j*6,36,74+j*6,64,blue)}plant(163,134,1.54);work(28,105)}
       if(i%4===0){fill(0,0,192,19,'#fff3c845');fill(39,6,108,5,snow)}
    }else{
       if(i%3===0){sofa(82,131,i%2?maple:blue);plant(45,139,.91);lamp(162,139,i)}
       if(i%3===1){work(16,105);work(106,105);plant(87,107,.58)}
       if(i%3===2){fill(7,111,175,6,wood);fill(55,114,25,30,plum);fill(165,115,5,29,wood);cat(55,111,i);plant(140,111,.696)}
       if(i%4!==1){
          const u=22+rand()*117;
          line(u,0,u,31,plum);
          path(plum,u-8,27,u+8,27,u+17,37,u-17,37);
          egg(u,37,16,2,yellow);egg(u,38,4,3,snow)
       }
    }
    b.restore()
 }
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2;
 furniture.value=tex
}

// Intersect in window space with an expanded box. The second painted plane
// stands between the wall and the viewer, so tables hide things behind them.
export const facadeGL=`
uniform sampler2D flatMap;
uniform sampler2D marsh;
vec3 beyondGlass(vec3 d,vec3 n,vec2 right){
   float up=smoothstep(-.08,.77,d.y);
   vec3 sky=mix(fHorizon,mix(fMid,fTop,up*.6),sqrt(up));
   vec3 direction=normalize(d+fCam*vec3(.00016,.00019,.00016));
   float u=atan(direction.z,direction.x)*.15915494+.5+fTime*.0001193;
   float v=asin(clamp(direction.y,-1.,1.))*1.123+.026;
   vec4 cloud=texture2D(marsh,vec2(u,v),.66);
   sky=mix(sky,mix(fMid*.54,fHorizon*.56+vec3(.54,.55,.62)*(1.-fNight),cloud.b),.84*cloud.a*smoothstep(.02,.14,d.y));
   // The reflection on every pane of a street is continuous across the facade.
   // The virtual opposite bank uses long-wavelength, world-locked silhouettes.
   float face=dot(d,n);
   vec3 at=wPoint+d*(36./max(.13,face));
   float along=dot(at.xz,right)+.67*dot(n,wPoint);
   float top=hash(vec2(floor(along/15.),91.527))*.57+.43*hash(vec2(floor(along/36.),4.67));
   float height=14.+top*top*125.;
   float fg=1.-smoothstep(-.17,.26,at.y-height);
   vec2 cell=vec2(along*.55,at.y*.304);
   float light=step(.676,hash(floor(cell)))*step(.17,fract(cell.x))*step(.46,fract(cell.y));
   vec3 blocks=vec3(.034,.093,.204)*(.27+.91*top)+sky*.082;
   blocks+=light*fNight*mix(vec3(.125,.237,.465),vec3(.55,.32,.118),hash(vec2(floor(cell.x),1.)));
   blocks+=.29*lanternGlow(at);
   sky=mix(sky,blocks,fg*(1.-smoothstep(.08,.63,d.y)*.54));
   sky*=vec3(.584,.808,.94)*mix(.84,1.14,up);
   float point=max(.0,dot(d,fDisk));
   sky+=fGlow*(pow(point,31.)*.66+pow(point,247.)*1.72)*(.28+.72*(1.-fNight))*(1.-fRain*.79)*(1.-.73*fg);
   return sky;
}
vec3 throughPane(vec2 pane,float style,float depth,vec4 roomPack,vec3 surfaceSky,float commercial){
    vec3 ray=normalize(wPoint-cameraPosition);
    vec2 right=roomPack.xy/max(.0001,length(roomPack.xy));
    vec3 outFace=vec3(-right.y,0.,right.x);
    vec2 size=vec2(length(roomPack.xy),roomPack.z);
    vec2 start=vec2(.5,.546)+(pane-.5)*vec2(.894,.677);
    float angle=max(.068,-dot(ray,outFace));
    float seed=roomPack.w;
    float z=min(3.65,max(2.06,.705*size.x+1.085*seed));
    vec2 dir=vec2(dot(ray.xz,right),ray.y)*z/(angle*max(size,vec2(.56))*vec2(1.12,1.48));
    vec2 farPos=(step(0.,dir)-start)/(dir+1.e-6);
    float t=max(.0,min(1.,min(farPos.x,farPos.y)));
    vec2 pos=clamp(start+t*dir,0.,1.);
    float id=floor(23.9999*seed);
    vec2 tile=vec2(mod(id,8.),5.-floor(id*.125));

    vec2 spacing=vec2(8.,6.);
    vec3 wall=texture2D(flatMap,(tile+clamp(pos,.013,.987))/spacing).rgb;
    vec3 room=wall*1.34;
    if(t<1.){
       if(farPos.y<farPos.x){
          vec2 m=vec2(pos.x,t);
          if(pos.y>.5){
             room=vec3(.48,.374,.39)*(.79+.32*t);
             vec2 fl=abs(m-vec2(.5,.646));
             float tube=1.-smoothstep(.073,.088,max(fl.x*.244,fl.y));
             room+=vec3(1.66,1.43,.91)*tube+vec3(.32,.242,.178)*exp(-6.1*length(fl));
             room*=1.-.17*step(.96,fract(t*3.));
          }else{
             float plank=fract((m.x+.5)*14.);
             room=vec3(.263,.142,.152)*(.77+.41*plank-.322*step(.92,plank));
             vec2 rf=abs(m-vec2(.5,.617));
             float rug=max(rf.x,rf.y*1.33);
             room=mix(room,vec3(.057,.162,.181)+.399*step(.269,rug),1.-step(.302,rug));
          }
       }else{
          room=mix(vec3(.478,.385,.379),vec3(.264,.297,.422),step(.45,seed))*(.88+.19*t);
          room*=.47+.53*smoothstep(.01,.105,pos.y)*smoothstep(.007,.094,1.-pos.y);
          if(t<.25&&pos.y<.95)room*=vec3(.357,.164,.287)*(.67+.19*cos(t*152.));
          if(t>.51&&t<.795&&pos.y>.408&&pos.y<.797)room=vec3(.154,.113,.146)+.41*wall;
       }
    }
    float midT=.176+.192*fract(12.129*seed);
    vec2 front=start+dir*midT;
    vec4 mid=texture2D(flatMap,(tile-vec2(0.,3.)+clamp(front,.013,.987))/spacing);
    room=mix(room,mid.rgb*1.18,mid.a*smoothstep(midT-.003,midT+.005,t));
    float occupied=smoothstep(.691,.784,fract(seed*13.61));
    float lit=max(step(2.5,style),occupied*step(.284,fract(seed*2.687)));
    vec3 tint=mix(vec3(.43,.695,1.072),vec3(.995,.63,.339),step(.533,fract(seed*4.4)));
    if(style>2.5)tint=vec3(1.297,.683,.297);
    float f=.14+.292*fract(34.67*seed);
    room*=mix(vec3(.56,.757,.915),tint,.84*lit+.1);
    room*=mix(f+lit*.38,.058+lit*1.863,fNight);
    room+=lit*vec3(.128,.038,.019)*(1.-t);
    float a=abs(.5-pane.x);
    vec2 outer=min(pane,1.-pane);
    float strip=min(min(outer.x-.036,outer.y-.044),a-.017);
    strip=min(strip,abs(pane.y-.771)-.012);
    if((style>.5&&style<1.5)||fract(seed*23.97)>.888){
       float blind=step(.923-.639*fract(seed*3.47),pane.y);
       vec3 cloth=vec3(.39,.302,.253)*(.51+.38*fract(pane.y*22.))*(.91+lit*.55-.43*fNight);
       room=mix(room,cloth,.873*blind);
    }
    vec3 env=surfaceSky;
    if(commercial<.5)env=beyondGlass(reflect(ray,outFace),outFace,right);
    float fresnel=pow(clamp(1.-angle,.0,1.),2.6);
    float amount=mix(.518,.37,fNight)-lit*(.185+.059*fNight);
    if(commercial>.5){
       amount=mix(.734,.489,fNight)-lit*(.158+.127*fNight);
       room*=mix(vec3(.818,.988,1.139),vec3(.971,.962,.847),lit);
       room+=vec3(.009,.034,.054);
    }
    vec3 color=mix(room,env,amount+(.93-amount)*fresnel);
    color+=vec3(.022,.059,.084)*(1.-lit*.561);
    color*=mix(.62,1.,smoothstep(.0,.099,strip));
    float edge=max(.0035,.68*fwidth(strip));
    vec3 frame=vec3(.022,.037,.073)+.061*env+.042*step(-.005,strip);
    float sheen=1.-smoothstep(.025,.063,abs(pane.x-pane.y*.486-.14));
    color+=vec3(.043,.061,.091)*sheen*(.26+.74*fresnel);
    return mix(frame,color,smoothstep(-edge,edge,strip));
}
`;
