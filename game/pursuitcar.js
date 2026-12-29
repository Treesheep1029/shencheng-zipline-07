// JG-84, the second unit's two-seat camera car. Longitudinal dimensions
// are measured aft from the centre of the car, with the nose at negative Z.
import * as T from 'three';
import {Batch,flat,lerp,clamp} from './scenery';
import {enamel} from './lacquer';
import {style} from './look';
import {ellipse,halo} from './atelier';
import {person} from './people';
import {sitInCab,panes} from './wutong';
const {abs,sin,cos,min,max,PI,sqrt}=Math,tau=PI*2;
const rubber=0x111323,black=0x181829,ink=0x31283a,iron=0x5d5561,alum=0xc2b5af,cream=0xffebc2,brass=0xd18b43,glint=0xffde84,bronze=0xa35720,
  ruby=0xf82823,orange=0xff872a,ice=0xfffbe5,plum=0x7d1223,blue=0x8abfe5,leather=0x84302c;
const bodyMat=style(new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x514457,shininess:74}),'car');
const bulb=style(flat.clone(),'carLight');
const mix=(p,q,t)=>p.map((v,i)=>lerp(v,q[i],t));
const length=2.328,rear=2.273,front=-1.372,back=1.316;
const radius=.3445,arch=.394;
const pipe=(o,a,b,r,c,n=6,r1=r)=>o.rod(...a,...b,r,r1,c,n);
function seam(b,p,r,color,n=6){
   for(let i=1;i<p.length;i++)pipe(b,p[i-1],p[i],r,color,n)
}
function strip(b,a,z,col){
   for(let i=1;i<a.length;i++)b.face(a[i-1],a[i],z[i],z[i-1],typeof col==='function'?col(i):col)
}
// The fourth column is the inner shoulder crease. The final pair define
// the cambered bonnet, the window line and the rear engine deck.
const stations=[
 [-2.328,.815,.526,.669,.568,.571],
 [-2.237,.958,.579,.809,.604,.593],
 [-1.97,1.011,.679,.883,.698,.651],
 [-1.589,1.043,.786,.936,.777,.717],
 [-1.265,1.028,.814,.896,.805,.756],
 [-1.024,.991,.779,.858,.801,.804],
 [-.624,.946,.742,.835,.829,.843],
 [.263,.958,.747,.861,.851,.858],
 [.563,.992,.772,.877,.858,.86],
 [1.026,1.069,.874,.934,.899,.884],
 [1.54,1.068,.92,.922,.966,.923],
 [1.907,1.046,.938,.912,.973,.936],
 [2.174,1.003,.921,.916,.949,.923],
 [2.273,.948,.878,.858,.906,.906]
];
function section(z){
   let i=1;while(i<stations.length-1&&z>stations[i][0])i++;
   const a=stations[i-1],b=stations[i];
   return mix(a,b,clamp((z-a[0])/(b[0]-a[0]),0,1))
}
function outline(z,s){
   const [,w,y,inner,line,h]=section(z);
   const dx=min(abs(z-front),abs(z-back));
   const flare=dx<arch?.043+sqrt(max(0,arch*arch-dx*dx))*.025:.021;
   const y0=radius+sqrt(max(0,arch*arch-dx*dx));
   const bottom=dx<arch+.00005?y0:.163;
   const a=max(y,bottom+.034),b=max(line,a+.012);
   return [[s*(w+flare-.037),bottom,z],[s*(w+flare-.005),lerp(bottom,a,.396),z],
     [s*(w+flare),lerp(bottom,a,.802),z],[s*w,a,z],[s*inner,b,z],[0,h,z]]
}
function runningBoards(body,trim,lamp,paint,bonnet){
   const deep=new T.Color(paint).multiplyScalar(.524);
   let zs=stations.map(v=>v[0]);
   for(let z of [front,back]){
      for(let j=0;j<=20;j++)zs.push(z-arch*cos(j/20*PI));
      zs.push(z-arch-.0011,z+arch+.0011)
   }
   zs=[...new Set(zs)].sort((a,b)=>a-b);
   for(let s of [-1,1]){
      let outlines=zs.map(z=>outline(z,s));
      for(let i=1;i<outlines.length;i++){
         const a=outlines[i-1],b=outlines[i];
         for(let j=0;j<5;j++){
            // Leave a well for the seats and the flat black engine cover.
            if(j===4&&zs[i]>-1.024&&zs[i-1]<1.907)continue;
            const metal=zs[i]<=-1.024?bonnet:body;
            metal.face(a[j],b[j],b[j+1],a[j+1],j===0?deep:paint)
         }
         let va=a[0],vb=b[0];
         trim.face(va,vb,[s*.71,vb[1]-.042,vb[2]],[s*.71,va[1]-.042,va[2]],rubber)
      }
      for(let z0 of [front,back]){
         let lip=[],inner=[],side=[];
         for(let i=0;i<=20;i++){
            const z=z0-arch*cos(PI*i/20),y=radius+arch*sin(PI*i/20);
            const w=section(z)[1];
            lip.push([s*(w+.061),y,z]);
            inner.push([s*(w+.025),y-.014,z]);
            side.push([s*.715,y-.015,z])
         }
         strip(trim,inner,side,rubber);strip(trim,lip,inner,black);
         seam(trim,lip,.0131,ink,5);
         const flange=lip.map(([x,y,z])=>[x-.014*s,y+.026,z+.019*(z-z0)]);
         strip(body,lip,flange,paint);
         seam(trim,flange,.0059,iron,4)
      }
      // Side intakes sit below a continuous black waist moulding.
      const sill=(x,y,z)=>[s*x,y,z];
      trim.face(sill(.989,.276,-.946),sill(1.067,.247,.922),sill(1.059,.13,.922),sill(1.006,.128,-.946),rubber);
      body.face(sill(1.01,.156,-.964),sill(1.073,.142,.929),sill(1.074,.204,.933),sill(1.017,.22,-.964),paint);
      seam(trim,[sill(1.024,.189,-.927),sill(1.08,.177,.913)],.009,brass);
      for(let h=0;h<5;h++){
         const y=.283+h*.057,z=.463-h*.053;
         trim.face(sill(.996,y,z),sill(1.078,y+.027,.947),sill(1.074,y+.077,.949),sill(.998,y+.05,z-.042),rubber);
         pipe(trim,sill(1.013,y+.006,z),sill(1.082,y+.036,.931),.013,iTone(h),4,.011)
      }
      let right=z=>section(z)[1]+.028;
      let join=(y,z,a=.0)=>sill(right(z)+a,y,z);
      const panel=[join(.762,-.808),join(.584,-.773),join(.284,-.711),join(.26,.287),join(.607,.669,.013),join(.871,.895,.018)];
      seam(trim,panel,.009,ink,5);
      seam(trim,[join(.671,.296,.023),join(.685,.539,.023)],.022,black,6);
      seam(trim,[join(.692,.303,.023),join(.705,.522,.024)],.008,brass,5);
      lamp.box(s*1.04,.473,-1.877,.023,.062,.189,orange);
      for(let z of [-1.957,.948]){
         let l=z<0?.311:.394;
         seam(trim,[sill(1.049,.397,z),sill(1.09,.39,z+l*.29)],.015,brass)
      }
      const gaps=[[-2.227,front-arch-.014],[front+arch+.018,back-arch-.037],[back+arch+.026,2.144]];
      for(let [a,b] of gaps){
         let path=Array.from({length:8},(_,i)=>{let z=lerp(a,b,i/7);return join(.409+.038*(z+1)/3,z,.012)});
         seam(trim,path,.023,rubber,5);
         seam(trim,path.map(([x,y,z])=>[x+s*.008,y+.034,z]),.007,glint,5)
      }
   }
   trim.box(0,.181,0,1.76,.123,3.773,black);
   trim.box(0,.13,0,1.492,.087,4.164,ink)
}
function iTone(i){return i===4?alum:i%2?iron:brass}
function nose(b,k,g,color){
   const blackLip=new T.Color(color).multiplyScalar(.477);
   const front=(x,y,z=-length)=>[x,y,z];
   k.box(0,.289,-2.216,1.796,.302,.213,rubber);
   k.box(0,.403,-2.312,1.722,.045,.14,black);
   for(let s of [-1,1]){
      let edge=outline(-length,s);
      b.face(edge[2],edge[3],edge[4],edge[5],color);
      b.face(edge[2],edge[5],[0,.401,-length],[s*.812,.394,-length],color);
      b.face([0,.398,-2.351],[0,.436,-length-.018],front(s*.827,.436,-2.34),front(s*.861,.393,-2.349),blackLip);
      k.face(front(s*.431,.194,-2.356),front(s*.859,.19,-2.352),[s*.949,.347,-2.223],front(s*.446,.356,-2.347),ink);
      b.face(front(s*.867,.139,-2.396),front(s*.862,.219,-2.365),front(s*.986,.267,-2.181),front(s*.974,.134,-2.218),color);
      const lip=front(s*.917,.171,-2.378),chin=front(s*.872,.376,-2.332);
      b.face(lip,chin,edge[2],edge[0],blackLip);
      b.face(lip,edge[0],front(s*.981,.135,-2.198),front(s*1.014,.129,-2.156),color);
      b.face(lip,front(s*.857,.196,-2.377),front(s*.847,.358,-2.347),chin,color);
      k.face(front(s*.921,.122,-2.376),lip,front(s*1.014,.129,-2.156),null,rubber);
      b.face(front(s*.491,.184,-2.39),front(s*.412,.176,-2.38),front(s*.481,.38,-2.357),front(s*.53,.381,-2.351),color);
      b.face(front(s*.939,.147,-2.37),front(0,.133,-2.395),front(0,.181,-2.39),front(s*.912,.202,-2.381),color);
      k.face(front(s*.918,.116,-2.379),front(0,.112,-2.448),front(0,.14,-2.429),front(s*.906,.15,-2.399),black);
      k.face(front(s*.921,.122,-2.376),front(0,.117,-2.448),front(0,.116,-2.152),front(s*1.012,.123,-2.153),rubber);
      seam(k,[front(0,.136,-2.451),front(s*.911,.146,-2.406),front(s*1.019,.128,-2.175)],.0092,bronze);
      for(let j=0;j<3;j++){
         const y=.218+j*.043;
         k.box(s*.686,y,-2.358,.292,.019,.053,j===2?iron:ink)
      }
      g.box(s*.681,.473,-2.348,.277,.054,.025,orange);
      g.box(s*.447,.469,-2.342,.152,.047,.021,ice);
      for(let j=0;j<4;j++)k.box(s*(.578+j*.058),.473,-2.367,.008,.065,.01,bronze);
      k.rod(s*.213,.358,-2.372,s*.341,.359,-2.372,.019,.019,alum,6);
      k.box(s*.24,.5,-2.333,.18,.035,.038,black);
      // Flush air extractors and pins on either side of the hood.
      const seamH=(z,x)=>{let row=section(z);return [s*x,lerp(row[5],row[4],x/row[3])+.007,z]};
      seam(k,[-2.24,-2.02,-1.691,-1.298,-1.033].map(z=>seamH(z,.327+(z+2.24)*.074)),.009,ink,5);
      for(let j=0;j<5;j++){
         const z=-1.568+j*.061;
         const a=seamH(z,.315),d=seamH(z,.179+.012*j);
         pipe(k,a,d,.022,black,5,.016)
      }
      for(let z of [-2.122,-1.113]){
         const pt=seamH(z,.291);
         pipe(k,pt,[pt[0],pt[1]+.008,pt[2]],.029,brass,9);
         pipe(k,[pt[0]-.018,pt[1]+.009,pt[2]],[pt[0]+.018,pt[1]+.009,pt[2]],.0067,alum,5)
      }
   }
   for(let x=-.392;x<.407;x+=.065)k.box(x,.281,-2.343,.013,.146,.065,iron);
   for(let i=0;i<3;i++)k.box(0,.205+i*.069,-2.378,.877,.01,.011,i===0?alum:ink);
   k.box(0,.498,-2.338,.194,.083,.031,rubber);
   for(let s of [-1,1])pipe(g,[0,.478,-2.359],[s*.075,.527,-2.359],.009,glint,4);
   halo(k,0,.631,-2.036,.04,.011,brass,18)
}
function lampUnit(s,color){
   const pivot=new T.Group(),b=new Batch(),e=new Batch(),k=new Batch();
   pivot.position.set(s*.649,.724,-1.694);
   const edge=x=>s*x;
   const p=(x,y,z)=>[edge(x),y,z];
   b.face(p(-.193,0,.014),p(-.192,.007,-.435),p(.196,.003,-.442),p(.203,.023,.01),color);
   b.face(p(-.192,.007,-.435),p(.196,.003,-.442),p(.195,-.034,-.443),p(-.192,-.032,-.439),color);
   for(let d of [-1,1]){
      k.face(p(d*.195,-.023,.02),p(d*.192,-.023,-.435),p(d*.192,-.269,-.39),null,black);
      pipe(k,p(d*.196,.006,.008),p(d*.196,0,-.443),.008,ink,4)
   }
   const lens=(u,v,d=0)=>[u,v,-.434-v*.222-d];
   const rect=(a,b,y,h,c,q,d=0)=>q.face(lens(a,y,d),lens(b,y,d),lens(b,y+h,d),lens(a,y+h,d),c);
   rect(-.2,.2,-.278,.258,black,k);
   rect(-.18,.18,-.256,.207,brass,k,.006);
   rect(-.167,.167,-.242,.183,glint,e,.012);
   rect(-.139,.139,-.23,.153,ice,e,.017);
   for(let j=0;j<6;j++){
      let x=-.13+j*.05;
      rect(x,x+.006,-.24,.173,cream,e,.021)
   }
   pivot.add(b.mesh(bodyMat),k.mesh(bodyMat));
   let emit=e.mesh(bulb,false);pivot.add(emit);
   return {pivot,emit}
}
function tail(b,k,g,stop,color){
   const z=rear;
   k.box(0,.497,z-.066,1.862,.562,.151,black);
   k.box(0,.593,z+.012,1.809,.394,.051,rubber);
   b.box(0,.412,z+.013,1.93,.126,.1,color);
   b.box(0,.856,z-.021,1.898,.088,.074,color);
   const deep=new T.Color(color).multiplyScalar(.467);
   for(let d of [-1,1]){
      k.box(d*.816,.692,z+.028,.169,.171,.058,ink);
      b.box(d*.903,.615,z,.086,.387,.121,color);
      b.face([d*.917,.914,2.198],[d*1.017,.938,2.143],[d*.957,.873,z+.038],[d*.602,.906,z+.017],color);
      k.box(d*.674,.588,z+.061,.429,.193,.071,plum);
      g.box(d*.806,.599,z+.119,.121,.14,.027,orange);
      for(let i=0;i<2;i++){
         const y=.576+i*.159,x=d*.55;
         stop.box(x,y,z+.096,.422,.101,.03,ruby);
         g.box(x,y+.023,z+.119,.4,.026,.016,0xff6034);
         for(let j=0;j<6;j++){
            let u=d*(.368+j*.066);
            k.box(u,y,z+.124,.011,.114,.019,plum)
         }
      }
      stop.box(d*.176,.789,z+.064,.34,.042,.033,ruby);
      k.box(d*.642,.265,z+.035,.335,.157,.068,ink);
      for(let s of [-1,1]){
         const x=d*.651+s*.092,y=.26;
         pipe(k,[x,y,z-.079],[x,y,z+.183],.079,iron,14,.07);
         halo(k,x,y,z+.18,.072,.012,alum,18,'z');
         k.box(x,y,z+.133,.101,.105,.031,rubber)
      }
      b.face([d*.956,.413,z+.024],[d*.822,.423,z+.047],[d*.846,.161,z+.071],[d*.971,.164,z-.006],color);
      b.face([d*.78,.162,z+.06],[d*.978,.151,z+.018],[d*.853,.093,z+.017],[d*.729,.111,z+.052],deep);
      k.box(d*.631,.953,2.137,.062,.187,.105,iron);
      pipe(k,[d*.638,.92,1.966],[d*.752,1.054,2.201],.03,black);
      b.face([d*1.035,.996,2.024],[d*1.035,1.13,2.24],[d*1.036,1.133,2.342],[d*1.037,1.008,2.314],color)
   }
   for(let x=-.435;x<.44;x+=.145){
      k.face([x,.315,z+.065],[x,.323,z-.18],[x,.08,z-.09],[x,.121,z+.147],iron)
   }
   k.box(0,.31,z+.074,1.063,.061,.07,rubber);
   k.box(0,.356,z+.063,1.84,.061,.08,ink);
   g.box(0,.421,z+.076,1.799,.017,.025,orange);
   // A full width aerofoil floats on two struts above the engine louvers.
   b.face([-1.045,1.047,2.054],[1.045,1.047,2.054],[1.034,1.086,2.287],[-1.034,1.086,2.287],color);
   b.box(0,1.058,2.294,2.089,.053,.035,color);
   k.box(0,1.019,2.084,2.031,.044,.079,black);
   stop.box(0,1.043,2.319,.626,.027,.031,0xff2018);
   for(let j=0;j<9;j++){
      const a=.79+j*.127,wide=.648+.025*j;
      const y=1.169-(a-.789)*.203;
      k.face([-wide,y,a],[wide,y,a],[wide+.021,y-.019,a+.093],[-wide-.021,y-.019,a+.093],j%2?ink:black);
      pipe(k,[-wide,y+.013,a],[wide,y+.013,a],.019,j===0?brass:iron,5)
   }
   k.box(0,.824,1.873,1.662,.185,.27,black)
}
let reg;
function licensePlate(root){
   if(!reg){
      const c=document.createElement('canvas');c.width=600;c.height=168;
      const g=c.getContext('2d');
      g.fillStyle='#fdd771';g.fillRect(0,0,600,168);
      g.fillStyle='#191a35';g.fillRect(8,8,584,152);
      g.font='850 116px "PingFang SC",sans-serif';g.textBaseline='middle';g.textAlign='center';g.fillStyle='#ffeccb';
      g.fillText('沪·JG 84',300,92,530);
      const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
      reg=new T.MeshBasicMaterial({map:tex})
   }
   const p=new T.Mesh(new T.PlaneGeometry(.559,.156),reg);
   p.position.set(0,.636,rear+.091);root.add(p)
}
function cabin(b,k,g,glass,color){
   const deep=new T.Color(color).multiplyScalar(.59);
   const wind=(i,j)=>{
      const s=i*2-1,w=1-s*s,m=sin(PI*j);
      return [s*lerp(.849,.721,j),lerp(.804+.029*w,1.159+.034*w,j)+m*.056,
        lerp(-1.087-.142*w,-.297-.059*w,j)-m*.035]
   };
   // Curvature varies continuously across the glass to catch the city lights.
   for(let i=0;i<12;i++)for(let j=0;j<4;j++){
      let a=i/12,t=j/4,w=1/12;
      glass.face(wind(a,t),wind(a+w,t),wind(a+w,t+.25),wind(a,t+.25),blue)
   }
   for(let j of [0,1]){
      const path=Array.from({length:13},(_,i)=>wind(i/12,j));
      seam(k,path,.022,rubber,6);
      if(!j){
         const boot=path.map(([x,y,z])=>[x,y-.013,z-.092]);
         strip(k,path,boot,black);
         for(let s of [-1,1]){
             let i=s<0?.11:.52;
             pipe(k,wind(i,.027),wind(i+.33,.083),.014,iron)
         }
      }
   }
   const windTop=Array.from({length:13},(_,i)=>wind(i/12,1));
   const roofLine=(x,z,h,bulge)=>[x,h+(1-x*x/.522)*bulge,z];
   const roof=windTop.map(([x])=>roofLine(x,.271,1.182,.037));
   const hatch=windTop.map(([x])=>roofLine(x,.748,1.142,.029));
   strip(b,windTop,roof,color);strip(b,roof,hatch,color);
   seam(k,hatch,.022,rubber);
   for(let d of [-1,1]){
      const pt=(x,y,z)=>[d*x,y,z];
      const foot=wind(d>0?1:0,0),top=wind(d>0?1:0,1);
      const rim=Array.from({length:6},(_,i)=>wind(d>0?1:0,i/5));
      seam(k,rim,.043,black,6);
      seam(b,rim.map(([x,y,z])=>[x+.023*d,y+.011,z+.035]),.033,color,5);
      const a=pt(.732,1.183,.317),q=pt(.739,1.152,.742),r=pt(.851,.857,.652);
      const c=pt(.882,.886,1.172),u=pt(.831,.841,-.55),corner=pt(.857,.828,-.92);
      seam(b,[top,a,q],.04,color);
      seam(k,[foot,corner,u,r,c],.037,black);
      glass.face(foot,top,a,u,0x78aadf);glass.face(u,a,q,r,0x7193bf);
      glass.face(q,r,c,null,blue);
      seam(k,[pt(.846,.861,.449),pt(.731,1.179,.376)],.043,black,5);
      seam(k,[pt(.868,.842,-.721),pt(.855,.924,-.712),pt(.819,.945,-.784)],.017,brass);
      const pillar=[foot,corner,u,r,c,pt(.89,.946,1.5),pt(.878,.941,1.959)];
      const rail=pillar.map(([x,y,z])=>outline(z,d)[4]);
      strip(b,pillar,rail,color);
      seam(k,rail,.011,ink,4);
      b.face(q,c,pt(.939,.932,1.743),pt(.832,1.065,1.277),color);
      b.face(pt(.832,1.065,1.277),pt(.939,.932,1.743),pt(.874,.94,1.957),pt(.793,.972,1.787),deep);
      b.face(hatch[d>0?12:0],q,pt(.832,1.065,1.277),pt(.786,.965,1.987),color);
      seam(k,[q,c],.017,rubber);
      const fins=[pt(.749,1.177,.731),pt(.819,1.101,1.235),pt(.928,.954,1.942)];
      seam(b,fins,.044,color,6);
      // Body-coloured, offset aero mirrors.
      pipe(k,pt(.854,.865,-.754),pt(1.035,.96,-.687),.036,ink,7);
      ellipse(b,d*1.069,.973,-.71,.161,.073,.099,color,11,6);
      k.box(d*1.064,.97,-.634,.229,.083,.034,iron);
      k.box(d*1.067,.968,-.612,.173,.063,.018,blue);
      g.box(d*1.187,.968,-.737,.043,.019,.096,orange);
      // Two bolstered bucket seats and the headrest cutouts.
      k.box(d*.407,.397,.242,.558,.114,.582,leather);
      k.box(d*.414,.624,.503,.557,.514,.193,ink);
      k.box(d*.414,.663,.398,.429,.485,.067,leather);
      k.box(d*.409,.976,.541,.352,.203,.138,rubber);
      for(let j of [-1,1]){
         k.box(d*.41+.121*j,.927,.498,.037,.164,.026,brass);
         pipe(k,pt(.412+d*j*.243,.421,.152),pt(.413+d*j*.2,.869,.411),.081,ink,7)
      }
   }
   k.box(0,.665,-.706,1.684,.251,.466,rubber);
   k.box(0,.726,-.499,1.54,.076,.151,ink);
   g.box(.327,.726,-.418,.598,.012,.011,orange);
   k.box(0,.424,.043,.239,.326,1.082,black);
   k.box(0,.611,.072,.122,.103,.193,brass);
   k.box(0,.671,.081,.103,.066,.131,ink);
   k.box(0,.704,.696,1.591,.652,.124,black);
   k.box(0,.841,1.259,1.602,.112,1.149,black);
   k.box(0,.765,1.875,1.494,.273,.496,ink);
   k.box(0,1.083,-.314,.311,.094,.045,black);
   k.box(0,1.083,-.284,.295,.078,.031,alum);
   pipe(k,[0,1.115,-.332],[0,1.187,-.237],.014,rubber)
}
let wheel;
function deepDish(){
   if(wheel)return wheel;
   const b=new Batch(),N=28;
   const pt=(x,r,t)=>[x,r*cos(t),r*sin(t)];
   let profile=[[-.153,.21],[-.148,.311],[-.129,.338],[-.092,radius],[.092,radius],[.121,.338],[.149,.302],[.15,.241],[.159,.227],[.126,.215],[.119,.193],[.083,.178],[.083,.062],[.161,.054],[.166,.018]];
   const tones=[black,rubber,rubber,rubber,black,rubber,rubber,brass,glint,bronze,ink,black,iron,brass];
   for(let i=0;i<N;i++)for(let j=0;j<profile.length-1;j++){
      const a=tau*i/N,c=tau*(i+1)/N,f=(j,t)=>pt(...profile[j],t);
      b.face(f(j,a),f(j,c),f(j+1,c),f(j+1,a),tones[j])
   }
   for(let d of [-1,1])halo(b,.149*d,0,0,.281,.007,ink,N,'x');
   for(let n=0;n<13;n++){
      const t=tau*n/13;
      for(let d of [-1,1]){
         const a=pt(.149,.052,t),u=pt(.151,.11,t+d*.066),v=pt(.132,.196,t+d*.203);
         const q=pt(.139,.051,t+d*.071),r=pt(.136,.106,t+d*.152),w=pt(.125,.208,t+d*.261);
         b.face(a,u,r,q,brass);b.face(u,v,w,r,d<0?brass:glint);
         b.face(v,u,pt(.104,.11,t+d*.066),pt(.122,.199,t+d*.226),bronze)
      }
      const f=pt(.151,.216,t);
      pipe(b,f,pt(.164,.216,t),.008,cream,5)
   }
   for(let j=0;j<6;j++){
      const t=tau*j/6;
      pipe(b,pt(.161,.041,t),pt(.185,.041,t),.011,black,6)
   }
   pipe(b,[.157,0,0],[.191,0,0],.029,ruby,11,.024);
   halo(b,.173,0,0,.048,.008,glint,16,'x');
   wheel=b.mesh(bodyMat).geometry;
   return wheel
}
export function projectorCar(color,wrap,ground){
   const root=new T.Group(),body=new Batch(),trim=new Batch(),lamp=new Batch(),brake=new Batch(),glass=new Batch();
   const coat=enamel(color,11,wrap),stop=style(flat.clone(),'carLight');
   const wheels=[],pops=[];
   const hood=new T.Group(),lid=new Batch(),frontTrim=new Batch();
   runningBoards(body,trim,lamp,color,lid);
   nose(lid,frontTrim,lamp,color);
   hood.add(lid.mesh(coat),frontTrim.mesh(bodyMat));root.add(hood);
   cabin(body,trim,lamp,glass,color);
   tail(body,trim,lamp,brake,color);
   licensePlate(root);
   for(let d of [-1,1]){
      const eye=lampUnit(d,color);pops.push(eye);hood.add(eye.pivot);
      for(let z of [front,back]){
         const wide=z>0?1.091:1.005;
         const tire=new T.Mesh(deepDish(),bodyMat);
         tire.position.set(d*(z>0?.912:.886),radius,z);
         tire.scale.x=wide*d;tire.rotation.order='YXZ';tire.castShadow=true;
         wheels.push(tire);root.add(tire)
      }
   }
   const wind=glass.mesh(panes,false);wind.renderOrder=3;
   root.add(body.mesh(coat),trim.mesh(bodyMat),lamp.mesh(bulb,false),brake.mesh(stop,false),wind,ground(.90,-front,back,2.235));
   const rim=new Batch();
   halo(rim,0,0,0,.151,.018,rubber,24,'z');
   for(let j=0;j<3;j++){
      const t=j*tau/3;
      pipe(rim,[0,0,0],[.146*sin(t),-.146*cos(t),0],.016,j===0?brass:iron)
   }
   rim.box(0,0,0,.053,.043,.054,ruby);
   const wheel=rim.mesh(bodyMat);wheel.position.set(-.426,.718,-.268);wheel.rotation.x=-.456;root.add(wheel);
   const character=person(0);root.add(character);
   const u=root.userData;
   const invisible=[];
   u.seated=inside=>{
      if(inside){
         for(let o of root.children)if(o!==hood&&o.visible){invisible.push(o);o.visible=false}
      }else{
         for(let o of invisible)o.visible=true;
         invisible.length=0
      }
   };
   u.rider=character;u.dress=k=>coat.userData.dress(k);
   let spin=0,state=1,last=-1,open=true;
   function tilt(){
      const v=state*state*(3-2*state);
      for(let {pivot,emit} of pops){pivot.rotation.x=-.254+.661*v;emit.visible=v>.127}
   }
   u.lightState=()=>state;
   u.flick=()=>{open=!open;return open};
   u.lenses=v=>{open=!!v;state=open?1:0;tilt()};
   u.update=(distance,steer,braking,t,driving)=>{
      const dt=last<0?0:clamp(t-last,0,.097);last=t;
      state=clamp(state+dt*(open?2.672:-2.536),0,1);tilt();
      spin=(spin-distance/radius)%tau;
      for(let w of wheels){w.rotation.x=spin;if(w.position.z<0)w.rotation.y=-steer*.422}
      stop.color.setScalar(braking?2.867:.783);wheel.rotation.z=-steer*1.388;
      character.visible=!!driving;
      if(driving){
         sitInCab(character,t,true,steer);
         character.scale.multiplyScalar(.844);
         character.position.set(-.409,.373,.16);
         const {bones,spine,head,legs}=character.userData.joints;
         // Lower hip point and long pedal box. Keep both heels above the sill.
         for(let [thigh,shin,foot] of legs){
            bones[thigh].rotation.x+=.239;
            bones[shin].rotation.x+=.623;
            bones[foot].rotation.x-=.38
         }
         bones[spine].rotation.x+=.101;bones[head].rotation.x-=.101
      }
   };
   u.dress(wrap);u.update(0,0,false,0,false);
   return root
}
