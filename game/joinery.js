import {oak,linen,reed,paper,metal,glass,light,groove,shade,tau,cream,ivory,ink,red,pine,oldGold} from './setwork';
import {contents,swatches} from './homedata';
const {PI,cos,sin}=Math,half=PI/2;
const darkOak=0x673c38,beech=0xc98356,peach=0xffbf8b,gold=0xf9b55b;
export function furnishOne(k,f,print,id,swatch=0){
 const c=swatches[swatch],lo=shade(c,.531),hi=shade(c,1.45),sides=[-1,1];
 const {box,pad,glow,ring,rod,egg,cyl,cable,dark,at}=k;
 const {plant,books,cup,table,sofa}=f;
 const {board}=print;
 const {w,d}=contents[id];
 const rim=(x,y,z,r,s,b)=>ring(x,y,z,r,s,b,metal,0,half);
 function buttonEye(x,y,z,r=.019){
    egg(x,y,z,r*.763,r,r*.522,ink,glass);egg(x+.261*r,y+.47*r,z+.541*r,.221*r,.237*r,.116*r,ivory,light)
 }
 function stuffed(x,y,z,s,t){
    at(x,y,z,0,()=>{
       egg(0,.285*s,0,.278*s,.324*s,.23*s,t,linen);
       egg(0,.293*s,.076*s,.225*s,.227*s,.195*s,cream,linen);
       egg(0,.681*s,0,.335*s,.304*s,.261*s,t,linen);
       for(let a of sides){
          egg(.136*a*s,1.01*s,.028*s,.092*s,.269*s,.074*s,t,linen,0,0,-.166*a);
          egg(.136*a*s,1.017*s,.077*s,.072*s,.232*s,.043*s,peach,linen,0,0,-.166*a);
          buttonEye(.119*a*s,.662*s,.243*s,.027*s);
          egg(.178*a*s,.607*s,.221*s,.064*s,.031*s,.031*s,0xff9089,linen);
          egg(.257*a*s,.285*s,.098*s,.078*s,.134*s,.095*s,t,linen,0,0,a*.38);
          egg(.153*a*s,.105*s,.152*s,.137*s,.106*s,.166*s,t,linen);
          egg(.046*a*s,.581*s,.263*s,.058*s,.049*s,.038*s,ivory,linen);
          egg(.078*a*s,.412*s,.237*s,.086*s,.059*s,.024*s,red,linen,0,0,a*.27)
       }
       egg(0,.615*s,.295*s,.026*s,.019*s,.019*s,0xaf5748)
    })
 }
 function paw(x,y,z,s,b){
    egg(x,y,z,s*.49,s*.069,s*.416,b,linen);
    for(let j=-1.5;j<=1.5;j++)egg(x+sin(j*.746)*s*.644,y,z-cos(j*.746)*s*.606,s*.229,s*.056,s*.215,b,linen)
 }
 if(id===0){
    sofa(0,0,w,0,c);
    // Throw draped over the end.
    pad(-.674,.526,.184,.458,.043,.587,.021,cream);
    pad(-.674,.359,.484,.457,.339,.046,.019,cream);
    for(let j=0;j<5;j++)box(-.674,.22+.031*j,.508,.438,.013,.012,j%2?red:lo,linen)
 }else if(id===1){
    dark(0,.052,1.313,1.561,.868);
    pad(0,.221,0,1.826,.341,2.146,.067,darkOak,oak);
    pad(0,.591,-.974,1.922,1.08,.184,.076,beech,oak);
    pad(0,.683,-.867,1.771,.751,.163,.075,c);
    pad(0,.458,.041,1.789,.264,2.049,.125,ivory);
    pad(0,.601,.283,1.859,.274,1.631,.126,c);
    pad(0,.775,-.217,1.867,.158,.399,.072,hi);
    pad(0,.722,.782,1.869,.076,.411,.035,lo);
    for(let s of sides){
       pad(.429*s,.698,-.617,.752,.252,.373,.116,ivory,linen,.038*s,.14,s*.061);
       for(let j=0;j<4;j++)box(.884*s,.529,.164+j*.237,.022,.025,.204,lo,linen)
    }
    for(let j=-5;j<=5;j++)box(j*.153,.764,.782,.031,.012,.397,hi,linen);
    stuffed(.518,.791,-.316,.401,0xe4ac7b)
 }else if(id===2){
    dark(0,0,.731,.791,.658);
    for(let j=0;j<3;j++){
       let x=cos(j*2.094),z=sin(j*2.094);
       rod([x*.356,.021,z*.356],[x*.211,.399,z*.211],.035,.055,darkOak,oak)
    }
    cyl(0,.421,0,.099,.472,.509,c,oak,30);
    cyl(0,.469,0,.019,.501,.504,beech,oak,32);
    rim(0,.483,0,.484,.01,oldGold);
    cup(-.213,.478,.037,ivory,true);
    cyl(.124,.494,.037,.028,.144,.181,pine,0,22);
    for(let j=0;j<3;j++)egg(.124+.078*cos(2.09*j),.542,.037+.074*sin(2.09*j),.068,.053,.072,gold,0,0,0,0,1.19);
    box(.026,.497,-.296,.306,.034,.146,c,paper,.146);
    box(.026,.516,-.296,.263,.009,.123,ivory,paper,.146)
 }else if(id===3){
    dark(0,0,.793,.791,.679);
    pad(0,.084,0,.981,.154,1.023,.059,lo);
    for(let [x,z,y,r] of [[-.254,-.24,1.662,.095],[.198,.21,.684,.104],[.322,-.22,1.174,.077]]){
       cyl(x,y*.5,z,y,r,r,cream,reed);
       for(let j=.131;j<y;j+=.104)rim(x,j,z,r,.008,beech);
    }
    for(let [x,y,z,w,d] of [[.112,.644,.168,.745,.731],[.104,1.184,-.153,.731,.656],[-.136,1.628,-.07,.682,.692]]){
       pad(x,y,z,w,.138,d,.064,c);pad(x,y+.061,z,w*.939,.086,d*.958,.041,hi)
    }
    egg(.114,.937,.177,.308,.294,.31,c,linen);
    egg(.114,.914,.323,.239,.223,.199,ink,linen);
    ring(.114,.92,.455,.196,.026,cream,linen);
    cable([[-.369,1.603,.171],[-.382,1.343,.221],[-.407,1.089,.268]],.008,ivory,linen);
    egg(-.407,1.039,.268,.081,.087,.081,red,linen)
 }else if(id===4||id===16){
    dark(0,0,.829,.767,.679);
    for(let s of sides)for(let a of sides)rod([s*.339,.017,a*.313],[s*.286,.341,a*.276],.039,.058,beech,oak);
    pad(0,.383,.006,.916,.312,.941,.144,c);
    pad(0,.733,-.351,.979,.651,.224,.109,lo,linen,0,-.291);
    for(let s of sides)pad(.411*s,.53,-.024,.185,.441,.883,.089,lo,linen,0,-.051);
    if(id===16){
       egg(0,.823,-.186,.306,.231,.133,peach,linen);
       for(let j=-1.5;j<1.51;j++)egg(j*.219,.924+.205*cos(j*.924),-.219,.104,.129,.099,0xffad85,linen,0,0,-.413*j)
    }else pad(-.093,.752,-.105,.467,.489,.186,.089,cream,linen,-.167,-.219,.316)
 }else if(id===5){
    table(0,0,.745,.938,.693,darkOak);
    pad(0,.826,0,.821,.169,.581,.044,c,oak);
    cyl(0,.937,.049,.034,.207,.218,ink,glass,32);
    cyl(0,.957,.049,.016,.061,.061,red);
    rod([.226,.951,-.202],[.141,.988,.042],.023,.012,oldGold,metal);
    cable([[-.312,.896,-.191],[-.322,1.194,-.201],[-.226,1.307,-.069],[-.152,1.306,.048]],.034,oldGold,metal,4);
    rod([-.21,1.31,-.011],[-.077,1.33,.171],.052,.199,gold,metal,18);
    rod([-.087,1.331,.166],[-.069,1.332,.196],.194,.219,beech,metal,18);
    rod([-.065,1.332,.199],[-.057,1.332,.205],.178,.18,darkOak,metal,18);
    for(let s of sides)egg(.314*s,.824,.302,.039,.039,.007,oldGold,metal)
 }else if(id===6){
    dark(0,0,.51,.453,.737);
    cyl(0,.049,0,.079,.266,.238,ink,metal,18);
    cyl(0,.829,0,1.578,.031,.021,oldGold,metal);
    cyl(0,1.649,0,.427,.316,.226,ivory,light,24,2.127);
    for(let j=0;j<5;j++)rim(0,1.472+.087*j,0,.309-.018*j,.012,j%2?beech:c);
    for(let j=0;j<12;j++)rod([.319*cos(j*PI/6),1.434,.319*sin(j*PI/6)],[.23*cos(j*PI/6),1.874,.23*sin(j*PI/6)],.009,.007,c,oak,5)
 }else if(id===7||id===12){
    plant(0,0,0,id===7?1.09:.948,c,id===7);
    if(id===12)for(let j=0;j<11;j++)egg(.283*cos(2.39*j),.627+.412*(j%4)/4,.297*sin(2.39*j),.077,.077,.077,j%2?gold:0xff8e38,0,0,0,0,1.648)
 }else if(id===8){
    dark(0,0,.96,.626,.762);
    pad(0,.413,0,1.472,.774,.604,.051,c,oak);
    box(0,.812,0,1.48,.053,.624,beech,oak);
    for(let j=-1;j<=1;j++){
       box(j*.477,.412,.309,.446,.717,.029,lo,groove);
       rod([j*.477,.592,.333],[j*.477,.592,.367],.036,.034,oldGold,metal)
    }
    books(-.332,.844,0,.508,.231,.274);plant(.438,.841,.009,.386,ivory)
 }else if(id===9||id===10){
    let a=0xede0bd,b=shade(c,.811);
    if(id===9){
       box(0,.006,0,w,.012,d,b,linen);
       for(let s of sides){
          for(let j of [.052,.112,.164]){
             box(0,.014,s*(d*.5-j),w-.101,.004,.023,a,linen);
             box(s*(w*.5-j),.013,0,.019,.004,d-.104,a,linen)
          }
          for(let j=0;j<38;j++)box((j-18.5)*.087,.009,s*(d*.5+.032),.061,.009,.083,ivory,linen);
          for(let m=-6;m<=6;m++)box(m*.211,.014,s*1.317,.081,.005,.081,hi,linen,-.785)
       }
       for(let j=-3;j<=3;j++)for(let t=-2;t<=2;t++){
          let x=j*.391,z=t*.406;
          egg(x,.013,z,.119,.006,.059,a,linen);
          egg(x-.141,.012,z,.052,.006,.069,hi,linen);
          egg(x+.064,.019,z,.019,.004,.019,b)
       }
    }else{
       cyl(0,.006,0,.011,1.167,1.167,b,linen,56);
       for(let j of [1.123,1.054,.97,.74])rim(0,.012,0,j,.012,ivory);
       paw(0,.011,.12,.361,ivory);
       for(let j=0;j<14;j++)box(.851*cos(j*tau/14),.014,.851*sin(j*tau/14),.104,.007,.097,hi,linen,-j*tau/14+.781)
    }
 }else if(id===11){
    dark(0,0,.541,.536,.582);
    pad(0,.148,0,.714,.259,.695,.127,c);
    for(let j of sides)for(let s of sides)egg(j*.159,.271,s*.148,.031,.012,.031,lo)
 }else if(id===13){dark(0,0,.54,.54);stuffed(0,.012,0,.748,c)}
 else if(id===14){
    table(0,0,.759,1.486,.804,c);books(-.427,.761,-.196,.456,.361,.226);
    cup(.479,.762,.093,ivory);box(.099,.773,.107,.399,.02,.24,ivory,paper,.149);
    for(let j=-3;j<=3;j++)box(.084,.786,.106+j*.027,.247,.004,.006,beech,paper)
 }else if(id===15){
    dark(0,0,.684,.592);box(0,.299,0,.807,.56,.719,beech,paper);
    egg(0,.277,.344,.237,.245,.044,ink);
    for(let s of sides){
      box(.211*s,.721,0,.514,.029,.731,c,paper,0,0,-.651*s);
      box(.321*s,.213,.369,.042,.256,.021,cream,paper);
    }
    board(0,.514,.381,.262,.09,'07 宅急便',cream,ink)
 }else if(id===17){
    dark(0,0,.622,.614);cyl(0,.08,0,.146,.392,.36,darkOak,oak,25);
    for(let j=0;j<3;j++){
       let a=j*tau/3;rod([.301*cos(a),.148,.301*sin(a)],[.041*cos(a),1.369,.041*sin(a)],.037,.016,cream,metal)
    }
    for(let [y,r] of [[.626,.235],[1.379,.172],[1.853,.082]]){
       egg(0,y,0,r,r,r,c,glass);rim(0,y,0,r,.019,ivory);
       glow(0,y+.041,0,r*2,.016,r*.376,0xff7884,2.1)
    }
    cyl(0,1.652,0,.941,.052,.012,red,metal);
    egg(0,2.114,0,.023,.027,.026,0xff8168,light)
 }else if(id===18){
    dark(0,0,.466,.439);
    for(let a of sides)rod([a*.216,.071,.128],[0,.531,-.138],.026,.02,ink,metal);
    at(0,.056,0,0,()=>{
       egg(0,.233,0,.254,.239,.094,c,glass);
       for(let a of sides)egg(.126*a,.391,.023,.101,.191,.037,c,glass,0,0,a*.173);
       box(0,.759,.026,.084,.869,.054,darkOak,oak);
       pad(0,1.229,.039,.118,.184,.079,.034,c,oak);
       for(let j=-2;j<=2;j++)box(j*.016,.752,.103,.006,1.09,.006,oldGold,metal);
       for(let y of [.233,.332,.416])box(0,y,.086,.159,.033,.044,cream,metal)
    },-.142,.087)
 }else if(id===19){
    dark(0,0,.69,.468);cyl(0,.097,0,.174,.307,.268,darkOak,oak);
    rod([0,.141,0],[0,1.829,0],.021,.016,oldGold,metal);
    for(let s of sides){
       box(.258*s,1.423,.018,.684,.523,.066,c,linen,0,0,.386*s);
       box(.297*s,1.423,.063,.449,.29,.026,ivory,light,0,0,.386*s,1.719);
       egg(.339*s,1.437,.073,.077,.077,.022,red);
       cable([[.18*s,1.183,.012],[.39*s,.968,.125],[.342*s,.733,.097],[.51*s,.561,.063]],.031,c,linen)
    }
    pad(0,1.383,.081,.117,.964,.108,.054,oldGold,metal);
 }else if(id===20){
    dark(0,0,.63,.51);cyl(0,.21,0,.388,.243,.357,c,reed);
    for(let j=0;j<23;j++){
       let a=j*2.39,x=.593*sin(a),z=.474*cos(a),y=1.173+j*.043;
       let end=[x,y,z];cable([[0,.34,0],[x*.321,.704,z*.34],[x*.639,y-.481,z*.703],end],.017,beech,oak);
       egg(x,y-.089,z,.086,.107,.093,j%2?peach:0xff5364,light,0,0,0,1.68);
       ring(x,y-.106,z,.087,.009,oldGold,metal,0,half)
    }
 }else if(id===21){
    dark(0,0,.941,.897);rim(0,.059,0,.603,.056,beech);
    cable([[0,.05,-.582],[0,1.153,-.617],[0,1.947,-.385],[0,2.073,0]],.044,beech,oak,6);
    rod([0,2.057,0],[0,1.798,0],.022,.024,oldGold,metal);
    for(let j=0;j<12;j++)ring(0,1.124,0,.654,.018,j%3?beech:oldGold,reed,j*PI/12,0,PI*1.232,PI*.88);
    ring(0,1.06,.168,.622,.043,c,linen);
    pad(0,.582,.034,1.013,.237,.888,.113,c);
    pad(0,.884,-.327,.719,.72,.21,.094,ivory,linen,0,-.103,.128)
 }
}
