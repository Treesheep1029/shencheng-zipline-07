import * as T from 'three';
import {Batch,random} from './scenery';
import {TAU,ellipse,cyl,halo,mat} from './atelier';
import {booths,deckGarden,colorsS as C,deckHeight} from './skydeck';
import {bodyAlloy,flower,trim} from './cruiser';
import {person} from './people';
import {contactShadow} from './wardrobe';
const {sin,cos,abs,hypot,PI,min,max,floor,atan2}=Math;
const {ink,night,marine,sea,foam,sun,cream,bone,wood,oak,peach,rose,dark,red,brass,glint,bronze,light,white,cyan}=C;
const sides=[-1,1];
const letters=['FLOWERS','PORTRAITS','BOOKS','TEAHOUSE','ARCADE','RECORDS','HAITANG    ·    SKY   ARCADE','THE    GRAND    PROMENADE'];
const plaques=[...booths.map(q=>q.name),'海棠号','云间夜市'];
const colors=['#a81937','#115465','#162840','#af331d','#872344','#134477','#571836','#971d39'];
const catchphrases=['花开堪折','一瞬成诗','云中借阅','茶暖人间','手上功夫','今晚放歌','海棠号','乘风而行'];
function lettering(parent){
   const c=document.createElement('canvas');c.width=2048;c.height=1024;
   const ctx=c.getContext('2d');ctx.textAlign='center';ctx.textBaseline='middle';
   const silk='#ffedbe',gild='#e6a652',rose='#ff9c7b';
   for(let i=0;i<8;i++){
      let x=(i%2)*1024,y=(i>>1)*256;
      ctx.save();ctx.translate(x,y);
      ctx.fillStyle='#211831';ctx.fillRect(0,0,1024,256);
      ctx.fillStyle=colors[i];ctx.fillRect(6,4,802,248);
      ctx.strokeStyle=gild;ctx.lineWidth=5;
      ctx.strokeRect(14,12,786,232);
      ctx.lineWidth=2;ctx.strokeStyle=silk;
      ctx.strokeRect(23,21,768,214);
      for(let s of sides)for(let k=0;k<3;k++){
         let n=28-k*6;ctx.fillStyle=k===1?gild:silk;
         let a=407+302*s+21*k*s;
         ctx.beginPath();ctx.moveTo(a-n*.63,121);ctx.lineTo(a,87-k*5);
         ctx.lineTo(a+n*.46,121);ctx.lineTo(a,155+k*5);ctx.closePath();ctx.fill()
      }
      let font='"Songti SC","Noto Serif SC","Microsoft YaHei",serif';
      ctx.font='900 124px '+font;ctx.fillStyle=silk;
      let row=[...plaques[i]];
      row.forEach((c,k)=>ctx.fillText(c,406+(k-(row.length-1)*.5)*(row.length===3?164:132),100,128));
      ctx.font='800 34px Arial';ctx.fillStyle=rose;
      ctx.fillText(letters[i].split('').join(' '),409,203,594);
      ctx.fillStyle=i%2?'#e96a39':'#f1bb6c';ctx.fillRect(821,5,194,246);
      ctx.strokeStyle='#241631';ctx.lineWidth=3;ctx.strokeRect(829,12,178,232);
      ctx.fillStyle='#372037';ctx.font='900 76px '+font;
      [...catchphrases[i]].forEach((f,j)=>ctx.fillText(f,880+(j%2)*77,76+(j>>1)*94,75));
      ctx.restore()
   }
   const tex=new T.CanvasTexture(c);tex.anisotropy=4;tex.colorSpace=T.SRGBColorSpace;
   const p=[],uv=[],idx=[];
   const add=(i,pt,w,h,small=false)=>{
       let u=(i%2)*.5,v=1-(i>>1)*.25,t=p.length/3;
       let x=u+(small?823:11)/2048,z=u+(small?1013:804)/2048;
       p.push(...pt(-w*.5,-h*.5),...pt(w*.5,-h*.5),...pt(w*.5,h*.5),...pt(-w*.5,h*.5));
       uv.push(x,v-.246,z,v-.246,z,v-.005,x,v-.005);idx.push(t,t+1,t+2,t,t+2,t+3)
   };
   function batch(){
      let geo=new T.BufferGeometry();geo.setIndex(idx);
      geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
      let m=new T.MeshLambertMaterial({side:T.DoubleSide,map:tex,emissive:0xfff6e4,emissiveMap:tex,emissiveIntensity:.711});
      parent.add(new T.Mesh(geo,m))
   }
   return {add,batch}
}
function shop(k,b,g,h,gl,font){
   // Right across the shop sign, up, then toward the back of the stall.
   const {x,z,i,side:s,c,roof}=k;
   const at=(a,y,w)=>[x+s*w,y,z+s*a];
   const box=(b,a,y,v,w,h,d,c)=>b.box(...at(a,y,v),d,h,w,c);
   const rail=(b,a,y,v,u,t,q,r,c)=>trim(b,at(a,y,v),at(u,t,q),r,c,6);
   const elm=0xba693f;
   box(b,0,.159,.143,7.071,.318,4.551,marine);
   box(b,0,.322,.165,6.952,.036,4.484,oak);
   box(b,0,1.73,2.213,6.933,3.163,.196,roof);
   box(b,0,2.136,2.092,6.729,.13,.227,brass);
   for(let t of sides){
      box(b,t*3.231,1.36,.314,.197,2.498,3.69,oak);
      box(b,t*3.227,1.61,.038,.231,1.859,3.27,roof);
      for(let w of [-1.636,2.044]){
         let u=t*3.372;
         cyl(b,...at(u,.072,w),3.837,.161,red,9,.172);
         for(let v of [.144,.391,.836,2.436,2.721,3.243]){
            cyl(h,...at(u,v,w),.096,.193,v===.836?dark:brass,8,.189)
         }
         rail(h,u,2.031,w,u-.72*t,3.24,w,.091,brass)
      }
      for(let a of [-1,0,1])box(h,t*3.471,1.28,a*.787,.051,1.947,.058,brass)
   }
   for(let j=0;j<16;j++){
      let a=(j-7.5)*.399;
      let odd=j%2;
      for(let [v,height] of [[1.314,.996],[2.318,.831]]){
         box(h,a,v,2.096,.387,height,.034,odd?oak:wood);
         box(gl,a,v,2.072,.241,height-.118,.033,odd?0xf89d64:0xffbe7e)
      }
   }
   // Folded counter with screen-printed panels, kick plate, drawer pulls.
   box(b,0,.697,-1.363,6.611,.774,1.024,red);
   for(let v of [.413,.841,1.03])box(h,0,v,-1.896,6.655,.057,.093,brass);
   for(let j=-3;j<=3;j++){
      box(h,j*.91,.66,-1.907,.832,.47,.046,j%2?roof:c);
      box(h,j*.91,.773,-1.946,.193,.047,.087,cream)
   }
   box(b,0,1.086,-1.501,6.828,.157,1.318,bronze);
   box(h,0,1.183,-1.499,6.764,.041,1.25,elm);
   box(g,0,1.045,-2.171,6.641,.041,.035,light);
   for(let i of [0,1])box(h,0,1.221+i*.751,1.514,6.421,.074,.909,oak);
   // A bowed fabric awning with individually piped gores and scallops.
   for(let j=0;j<18;j++){
      let u=(j-9)*.411,v=u+.411,col=j%4>=2?cream:c;
      let point=(a,k,d=0)=>{
         let y=4.066-Math.pow(k,1.87)*.957+.029+.03*sin(PI*k);
         return at(a,y+d,-.973-k*1.647)
      };
      for(let l=0;l<6;l++){
         let r=l/6,t=(l+1)/6;
         b.face(point(u,r),point(v,r),point(v,t),point(u,t),col)
      }
      let a=3.089;
      for(let l=0;l<4;l++){
         let t=l/4,v=(l+1)/4;
         let q=(t,d=0)=>at(u+.411*t,a-.19-.113*sin(t*PI)+d,-2.637);
         b.face(point(u+.411*t,1),point(u+.411*v,1),q(v),q(t),col);
         h.face(q(t),q(v),q(v,.034),q(t,.034),brass)
      }
   }
   // Tiered roof. Store signs face the central avenue.
   for(let [y,w,d,v,h0,col] of [[3.344,7.44,4.322,.386,.291,roof],[3.503,7.71,4.611,.386,.136,brass],[3.736,7.33,4.283,.386,.318,c],[3.923,7.61,4.469,.386,.14,roof],[4.081,7.221,4.149,.386,.204,c]]){
      box(b,0,y,v,w,h0,d,col)
   }
   for(let j=0;j<17;j++){
      let p=(j-8)*.418;
      rail(h,p,4.181,-1.51,p,4.181,2.386,.069,j%4===0?brass:roof)
   }
   box(b,0,4.236,-1.801,5.269,1.576,.226,brass);
   box(b,0,4.236,-1.911,5.118,1.477,.086,ink);
   font.add(i,(u,v)=>at(u,4.236+v,-1.967),5.049,1.422);
   for(let t of sides){
      box(h,t*2.674,4.24,-1.786,.193,1.731,.329,glint);
      let p=(w,y)=>at(t*w,y,-1.917);
      b.face(p(2.56,3.568),p(3.622,4.019),p(3.868,4.831),p(2.527,4.502),c);
      trim(g,p(2.781,4.272),p(3.621,4.583),.043,sun);
      trim(g,p(2.781,3.992),p(3.427,4.224),.029,light);
      box(h,t*2.919,1.454,-2.199,.654,.873,.073,oak);
      font.add(i,(u,v)=>at(t*2.919+u,1.454+v,-2.249),.597,.79,true);
      // Round lanterns and tassels swing visually against the dark stall.
      let u=t*3.282,dep=-2.446;
      cyl(h,...at(u,1.88,dep),1.214,.018,brass,5);
      let y=2.534;
      ellipse(g,...at(u,y,dep),.233,.373,.233,i%2===0?0xff7144:light,12,8);
      for(let a of [-1,1])cyl(b,...at(u,y+a*.337-.04,dep),.082,.127,bronze,8);
      for(let j=0;j<6;j++)halo(h,...at(u,y-.237+j*.0949,dep),.235*max(.734,sqrtUnit(1-((j-2.5)*.26)**2)),.009,0xe14829,14);
      cyl(h,...at(u,1.846,dep),.28,.047,red,6,.029)
   }
   for(let j=-5;j<=5;j++)ellipse(g,...at(.431*j,2.929,-2.472),.046,.072,.046,white,6,4);
   wares(i,h,gl,at,box,k)
}
const sqrtUnit=t=>Math.sqrt(max(0,t));
function wares(i,h,gl,at,box,k){
   const rng=random(31119+73*i),pal=[red,sea,sun,dark,foam,brass,bone,0x3967b0];
   const one=()=>pal[floor(rng()*pal.length)];
   const pot=(x,y,z,r,n=6)=>{
      cyl(h,...at(x,y,z),r*1.609,r*.746,one(),9,r);
      cyl(h,...at(x,y+r*1.431,z),r*.282,r*1.034,brass,9);
      cyl(h,...at(x,y+r*1.661,z),.017,r*.908,oak,9);
      for(let j=0;j<n;j++){
         let a=j*TAU/n+1.32,b=rng()*.982;
         let u=x+r*sin(a)*1.062,v=z+r*cos(a),top=y+r*(3.56+b);
         trim(h,at(x,y+r*1.56,z),at(u,top,v),.013,0x428e5c,4);
         ellipse(h,...at(u,top,v),r*.622,r*.462,r*.611,[0xff6688,0xffd667,0xffa885,0xffefeb][j%4],5,3)
      }
   };
   const stack=(x,y,z,n)=>{
      for(let j=0;j<n;j++){
         let w=.281+rng()*.206,x0=x+rng()*.045,p=y+.029+j*.069;
         box(h,x0,p,z,w,.073,.279,one());
         box(h,x0,p,z-.021,w-.042,.047,.258,cream)
      }
   };
   const tea=(x,y,z,c,r=.084)=>{
      cyl(h,...at(x,y,z),.028,r*1.41,c,8,r*1.591);
      cyl(h,...at(x,y+.029,z),r*1.17,r*.641,c,9,r);
      cyl(h,...at(x,y+.03+r*1.144,z),.009,r*.881,0x7a3b28,9)
   };
   let y=1.218;
   for(let side of sides){
      let u=(p,v=0)=>side*(p+v);
      let z=-1.594;
      if(i===0){
         for(let n=0;n<4;n++)pot(u(.826+.562*n),y,n%2?-1.33:-1.683,.151+.078*rng())
      }
      if(i===1){
         for(let n=0;n<3;n++){
            let p=u(.941+n*.727);
            box(h,p,y+.143,z,.473,.262,.224,n%2?brass:ink);
            box(h,p,y+.256,z,.496,.044,.238,glint);
            box(h,p-.07,y+.338,z,.196,.075,.137,night);
            trim(h,at(p,y+.138,z),at(p,y+.138,z-.211),.114,ink,10);
            trim(h,at(p,y+.138,z-.223),at(p,y+.138,z-.236),.126,brass,12);
            trim(gl,at(p,y+.138,z-.241),at(p,y+.138,z-.256),.063,sea,8)
         }
         stack(u(1.661),y,-1.993,2)
      }
      if(i===2)for(let n=0;n<4;n++)stack(u(.83+.553*n),y,z+(n%2?-.206:.113),3+floor(6*rng()));
      if(i===3){
        for(let j=0;j<5;j++){
           let x=u(.834+j*.38);
           tea(x,y,z-.26,j%2?0xb7efdc:bone);
           tea(x+.164,y,z+.122,0xf3d497,.122)
        }
        let p=u(2.663);
        ellipse(h,...at(p,y+.27,z),.231,.248,.23,sea,10,6);
        cyl(h,...at(p,y+.48,z),.039,.133,brass,8);
        trim(h,at(p,y+.21,z),at(p+.383,y+.466,z),.065,sea,6);
        halo(h,...at(p-.228,y+.273,z),.143,.034,brass,12,'x')
      }
      if(i===4){
         let a=u(1.967);
         box(h,a,y+.31,z,1.372,.641,.673,k.roof);
         box(h,a,y+.328,z-.351,1.234,.524,.046,ink);
         for(let j=0;j<9;j++)for(let v=0;v<4;v++){
            if(rng()<.451)box(gl,a+(j-4)*.128,y+.148+v*.119,z-.381,.12,.111,.025,[sun,0xff5171,cyan,0xc37aff][v])
         }
         box(h,a,y+.11,z-.483,1.512,.211,.332,k.c);
         let t=at(a-.39,y+.23,z-.511);
         cyl(h,...t,.151,.028,ink,6);ellipse(gl,t[0],t[1]+.186,t[2],.074,.074,.074,rose,9,4);
         for(let j=0;j<3;j++)cyl(gl,...at(a+.062+j*.148,y+.233,z-.539),.033,.062,j?light:cyan,7)
      }
      if(i===5){
          let a=u(1.491);
          box(h,a,y+.111,z,.911,.203,.726,marine);
          cyl(h,...at(a,y+.231,z),.068,.323,ink,22);
          for(let j=0;j<4;j++)halo(h,...at(a,y+.307,z),.201+j*.033,.006,0x314459,24);
          cyl(h,...at(a,y+.312,z),.013,.101,rose,12);
          trim(h,at(a-.399,y+.38,z+.262),at(a-.2,y+.34,z-.118),.018,bone);
          let f=u(2.361);
          box(h,f,y+.341,z,.479,.693,.621,wood);
          for(let p of [.215,.483]){
             trim(h,at(f,y+p,z-.304),at(f,y+p,z-.353),.127,ink,11);
             trim(h,at(f,y+p,z-.357),at(f,y+p,z-.363),.051,brass,9)
          }
      }
   }
   for(let j=0;j<13;j++){
     let x=(j-6)*.479,z=1.431;
     if(i===0&&j%2)pot(x,1.259,z,.157,4);
     else if(i===3)tea(x,1.261,z,one(),.141);
     else stack(x,1.269,z,2+floor(rng()*4));
     let color=one();
     box(h,x,2.212,z,.376,.391,.208,color);
     box(h,x,2.179,z-.117,.294,.099,.011,bone);
     box(h,x,2.353,z-.118,.265,.039,.014,glint)
   }
}
function crabapples(b,g,h){
   const rng=random(38321);
   for(let [j,[x,z]] of deckGarden.entries()){
      let full=j<4;
      const soil=full?1.211:1.1;
      for(let [y,ht,r,c] of [[.021,.39,.961,marine],[.196,.321,.977,sea],[.474,.139,1,brass],[.583,.083,.93,oak]]){
         cyl(b,x,y,z,ht,r*soil,c,13)
      }
      for(let s=0;s<9;s++){
         let a=s*TAU/9+x,dx=sin(a),dz=cos(a);
         let pt=(d,y,w=0)=>[x+d*dx+w*dz,y,z+d*dz-w*dx];
         h.face(pt(.651,.684),pt(.948,.896,-.228),pt(1.272,1.021),pt(1.047,.862,.155),s%3?0x3e8364:0x769546);
         h.face(pt(.656,.664),pt(.853,.969,-.18),pt(.929,1.362),pt(.864,.992,.19),s%2?0x356b54:0x92af58)
      }
      let angle=x>0?.21:-.21,dz=sin(j*5.64)*.623;
      let n=full?6:4,stem=[x,.62,z],size=full?1:.763;
      let l=[x+angle,1.91*size+.26,z+.281*dz],joint=[x-angle*.48,3.12*size,z+dz*.692];
      trim(b,stem,l,.142*size,0x6d3b39);trim(b,l,joint,.109*size,0x653437);
      for(let f=0;f<n;f++){
         let a=TAU*f/n,r=size*(1.231+rng()*.488);
         let u=x+cos(a)*r,y=(2.763+rng()*1.161)*size+.82,v=z+sin(a)*r;
         let leaf=[u,y,v],v1=[x+(u-x)*.368,y-.903,z+(v-z)*.39];
         trim(b,f%2?joint:l,v1,.084*size,0x7e403c);
         trim(b,v1,leaf,.053*size,0x75383c);
         ellipse(b,u,y,v,size*1.242,size*.777,size*1.118,(i,w)=>w>1?0xb53e5a:0xea5261,7,4);
         for(let k=0;k<9;k++){
           let t=rng()*TAU,px=u+cos(t)*size*.922,pz=v+sin(t)*size*.879,py=y+size*(.857-rng()*.9);
           let c=[0xff7381,0xff927f,0xffbdd2,0xfd7b91,0xffa19f][floor(rng()*5)];
           ellipse(h,px,py,pz,.583*size,.499*size,.54*size,c,5,3);
           if(k%3===0)ellipse(g,px,py-.281,pz,.101,.115,.098,light,4,3)
         }
         if(f%3===0){
           let drop=full?1.556:1.297;
           let p=(t)=>[u,y-t,v];
           trim(h,p(.28),p(drop),.022,dark);
           ellipse(g,...p(drop),.157,.311,.157,rose,8,5);
           for(let t of [-1,1])cyl(h,...p(drop+.271*t),.061,.1,brass,7);
           trim(h,p(drop+.314),p(drop+.578),.029,glint)
         }
      }
   }
   // Swags and opal lights span the shop cornices.
   for(let i of [-1,1])for(let j of [-1,1]){
     let spot=k=>[i*(5.92+2.028*k),5.135-1.417*sin(k*PI),j*(3.029+4.231*k)];
     for(let t=0;t<9;t++){
        trim(h,spot(t/9),spot((t+1)/9),.021,night);
        let pt=spot((t+.5)/9);pt[1]-=.117;
        ellipse(g,...pt,.119,.145,.119,t%2?light:0xff9865,6,4)
     }
   }
}
function host(model,store,root){
   let me=person(model+1),desk=!!store.side;
   let {x,z,side:s}=store;
   me.position.set(x-s*.196,desk?.341:deckHeight(x,z)+.034,z);
   me.rotation.y=s*PI*.5;
   let shadow=contactShadow();me.add(shadow);root.add(me);
   let {bones,arms,head}=me.userData.joints;
   let y0=me.position.y;
   return (t,p,hidden=false)=>{
      me.visible=!hidden;
      if(hidden)return;
      let dx=p.x-me.position.x,dz=p.z-z,d=hypot(dx,dz);
      me.userData.level(d<17.421);
      let tau=t+model*.741;
      me.userData.walk(0,0,tau);
      let look=d<8?atan2(-s*dz,-s*dx):.163*sin(tau*.48);
      bones[head].rotation.y-=min(.651,max(-.651,look))*.788;
      bones[head].rotation.x+=.037*sin(tau*1.652);
      let hi=max(.01,min(1,2.57+1.7*cos(.847*tau)))*(d<6?1:.04);
      bones[arms[1][0]].rotation.set(.355+.49*hi,-.128, .184+.798*hi);
      bones[arms[1][1]].rotation.set(.537+1.116*hi,-.261,.088+hi*(.31+.351*sin(4.761*tau)));
      me.position.y=y0+.004*sin(t*2.76)
   }
}
function petals(root){
   let geo=new T.BufferGeometry(),n=164,points=new Float32Array(n*3),colors=new Float32Array(n*3),rng=random(707);
   let data=[];
   const attr=new T.BufferAttribute(points,3);geo.setAttribute('position',attr);
   for(let i=0;i<n;i++){
      let a=deckGarden[floor(rng()*deckGarden.length)];
      data.push([a[0]+6.83*(rng()-.5),a[1]+rng()*2,2.612+rng()*2.168,.126+.089*rng(),rng()*133]);
      new T.Color(i%3===0?0xffefa9:i%2?0xff6689:0xffc1c8).toArray(colors,i*3)
   }
   geo.setAttribute('color',new T.BufferAttribute(colors,3));
   let m=new T.PointsMaterial({vertexColors:true,size:.108,transparent:true,depthWrite:false,opacity:.926});
   let layer=new T.Points(geo,m);layer.frustumCulled=false;root.add(layer);
   return t=>{
      for(let i=0;i<n;i++){
         let [x,z,h,s,p]=data[i],v=(t*s+p)%1;
         attr.setXYZ(i,x+sin(t*2+p)*.382-3.413*v*(x>0?1:-1),h*(1-v)+sin(4.14*t+p)*.071,z+v*(8+sin(p)*3.24))
      }
      attr.needsUpdate=true
   }
}
function banner(b,g,font){
  for(let j of sides){
     // Stern and bow marquees face their respective approaches.
     for(let x of sides)trim(b,[3.517*x,4.41,j*.661],[3.517*x,6.982,j*.661],.087,brass);
     b.box(0,5.944,j*.968,3.41,.898,.142,brass);
     font.add(j<0?7:6,(u,v)=>[u*j,5.941+v,j*1.055],3.326,.817);
     let X=j*23.836;
     b.box(X,-1.962,1.916,.25,3.407,11.542,brass);
     font.add(6,(u,v)=>[X+j*.19,-1.967+v,1.913-u*j],11.244,3.201);
     for(let k of sides){
        let p=(u,v)=>[X+j*.18,-1.981+v,1.913-j*k*u];
        for(let z=-1;z<=1;z++){
            b.face(p(5.773,z*.881-.288),p(8.771-abs(z),z*.621-.083),p(9.29-abs(z),z*.682+.193),p(5.773,z*.881+.261),brass);
            g.face(p(5.861,z*.881-.161),p(8.821-abs(z),z*.65-.043),p(9.086-abs(z),z*.65+.061),p(5.942,z*.881+.144),light)
        }
     }
  }
}
export function skymart(root){
   let m=bodyAlloy(),b=new Batch(),g=new Batch(),h=new Batch(),gl=new Batch(),close=new T.Group();
   const font=lettering(root),staff=[];
   for(let k of booths){shop(k,b,g,h,gl,font);staff.push(host(k.vendor,k,close))}
   crabapples(b,g,h);banner(b,g,font);font.batch();
   root.add(b.mesh(m,true),g.mesh(mat.lamp,false),close);
   close.add(h.mesh(m,true),gl.mesh(mat.lamp,false));
   let fall=petals(close);
   return (t,d,p,hide)=>{
      close.visible=d<131;
      if(!close.visible)return;
      for(let fn of staff)fn(t,p,hide||d>91);
      fall(t)
   }
}
