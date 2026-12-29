export const screens=[
   {name:'沪上影业',area:'浦江片场',side:'北立面',x:-205,z:675.61,angle:Math.PI,y:9.374,w:15.94,view:[-211,666.868,Math.PI-.577]},
   {name:'星海剧场',area:'虹口夜街',side:'北立面',x:615,z:101.61,angle:Math.PI,y:9.374,w:15.94,view:[608.8,92.86,Math.PI-.588]},
   {name:'露天双幕',area:'浦江片场',side:'左银幕',x:-301,z:630.96,angle:0,y:8.312,w:15.212,view:[-298,646.8,-.19]},
   {name:'露天双幕',area:'浦江片场',side:'右银幕',x:-273,z:630.96,angle:0,y:8.312,w:15.212,view:[-276,646.8,.19]}
];
export const claps=[
 ['追光片场',8,'阿七'],['四桥逐浪',22,'白露'],['十七路',11,'修叔'],['灯鲤渡',21,'阿七'],
 ['玉兰街拍',10,'白露'],['梧桐夜班车',2,'岑音'],['一篮江风',17,'阿七'],['清晨的菜场',16,'白露'],
 ['散场之后',9,'黑猫摄影组'],['云海里',18,'白露'],['下一站天亮',13,'阿七'],['燕返',15,'阿七']
];
export const styles07=['鎏金','霓虹','白昼','无字'];
export const publicSlot=i=>45+i;
export function cleanLine(str,n=14){
   if(typeof str!=='string')return '';
   return [...str.normalize('NFC').replace(/[\u0000-\u001F<>\u007F-\u009F\u202A-\u202E\u2066-\u2069]/g,'').trim()].slice(0,n).join('')
}
export function oneSheet(i,stock=i){
   let row=claps[stock]||claps[i];
   return {stock,title:row[0],author:row[2],style:[0,1,2,0][i],printed:false,local:false}
}
export function programNotes(data){
   return screens.map((_,i)=>{
      const d=data?.[i];
      if(!d||!Number.isInteger(d.stock)||!claps[d.stock])return oneSheet(i);
      const def=oneSheet(i,d.stock);
      return {stock:d.stock,local:d.local===true,style:Number.isInteger(d.style)&&styles07[d.style]?d.style:def.style,
         title:cleanLine(d.title)||def.title,author:cleanLine(d.author,12),printed:d.printed===true}
   })
}
export const collected=p=>p.silver.flatMap((entry,i)=>entry.local?[publicSlot(i)]:[]);
export const sourceOf=(book,i,entry=book.save.silver[i])=>(entry.local&&book.poster(publicSlot(i)))||window.LANEART[claps[entry.stock][1]];
export function premiereNear(p){
   let d=999,chosen=-1;
   if(p.y<-.7||p.y>2.64||p.air||p.board||p.deck)return -1;
   for(let i=0;i<screens.length;i++){
      const q=screens[i],dz=(p.z-q.z)*Math.cos(q.angle);
      if(dz<.091||dz>(i<2?9.476:17.334)||Math.abs(q.x-p.x)>8.964)continue;
      let a=Math.hypot(q.x-p.x,dz);
      if(a<d){d=a;chosen=i}
   }
   return chosen
}
