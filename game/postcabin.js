// The owner's postcard, taped to a low sunshade under the left A-pillar.
const teal=0x1b686b,oil=0x093745,coal=0x222335,milk=0xffe2ab,orange=0xff7634,brass=0xad6341,iron=0x56586e;
export function postCabin(g,root,b,l,screen,bar){
   for(let s of [-1,1]){
      let x=s<0?-.519:1.101;
      bar(b,[x,-.188,-.909],[x*.854,.36,-.314],.017,teal,6,.019);
      let a=s<0?-.368:.814;
      b.box(a,-.251,-.594,.312,.129,.184,teal);
      b.box(a,-.201,-.589,.286,.023,.208,milk);
      l.box(a,-.228,-.491,.277,.004,.013,orange);
      for(let j=0;j<3;j++)b.box(a-.089+.094*j,-.159,-.602,.079,.064,.113,j%2?oil:brass)
   }
   for(let t=0;t<12;t++){
      let x=-.417+.129*t;
      b.box(x,-.416,-.517,.123,.194,.033,t%2?oil:teal);
      b.box(x,-.338,-.499,.123,.023,.008,orange);
      b.box(x,-.36,-.5,.123,.012,.009,milk)
   }
   b.box(.371,-.347,-.503,.256,.043,.022,iron);
   for(let j=0;j<8;j++)b.box(.276+j*.029,-.348,-.484,.023,.024,.021,j===5?orange:coal);
   const postcard=screen(480,168,.26,.091);
   const ctx=postcard.ctx;
   ctx.fillStyle='#ffeac0';ctx.fillRect(0,0,480,168);
   for(let j=0;j<=22;j++){
      ctx.fillStyle=j%2?'#ff6150':'#107a80';ctx.fillRect(j*22,0,14,13);ctx.fillRect(j*22,155,14,13)
   }
   ctx.fillStyle='#d63729';ctx.font='italic 900 76px "PingFang SC",Arial,sans-serif';
   ctx.fillText('夜班专递',19,114,308);
   ctx.fillStyle='#122038';ctx.fillRect(345,24,123,118);
   ctx.fillStyle='#ffdb7a';ctx.font='italic 900 58px Arial';ctx.fillText('08',369,91,87);
   ctx.font='800 29px Arial';ctx.fillText('POST',361,126,100);
   postcard.tex.needsUpdate=true;
   postcard.obj.position.set(-.372,-.143,-.536);postcard.obj.rotation.x=-.183;
   b.box(-.371,-.155,-.571,.279,.137,.038,coal);
   for(let x of [-.47,-.266])bar(b,[x,-.21,-.546],[x+.023,-.169,-.534],.007,brass,5);
   root.add(postcard.obj);
   // Small parcel, tied twice, on the passenger side.
   b.box(.574,-.154,-.789,.221,.136,.171,brass);
   b.box(.578,-.147,-.791,.196,.136,.173,0xc78f61);
   for(let x of [.534,.63])b.box(x,-.148,-.791,.013,.146,.179,milk);
   b.box(.577,-.136,-.694,.104,.038,.004,oil);
   l.box(.575,-.137,-.689,.071,.008,.004,orange)
}
