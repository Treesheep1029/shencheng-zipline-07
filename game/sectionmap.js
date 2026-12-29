import {floorAt} from './tracery';
const {min,max,hypot,ceil,round}=Math;
export function crossSection(near,points,only=-1){
  let edge=1,dist=0,gates=[],terrain=[],risk=[],top=0,roof=0,sum=0;
  for(let j=0;j<points.length;j++){
    let [x,h,z]=points[j];top=max(h,top);
    if(j>0){
       let [xx,y,zz]=points[j-1];
       let d=hypot(x-xx,z-zz),n=max(1,ceil(d/4));
       sum+=max(0,h-y);
       if(only<0||only===j||only===j-1){
          let blocked=false,highest=0,start=1;
          for(let i=0;i<n;i++){
            const a=i/n,t=floorAt(near,xx+(x-xx)*a,zz+(z-zz)*a);
            roof=max(t,roof);terrain.push([dist+a*d,t]);
            if(t>y+(h-y)*a+.9){
               blocked=true;highest=max(highest,t);start=min(a,start)
            }
          }
          if(blocked)risk.push({gate:j,height:ceil(highest),at:round(start*d)})
       }
       dist+=d
    }
    gates.push([dist,h])
  }
  return {gates,terrain,dist,top,roof,risk,sum}
}
export function sectionHTML(near,points){
    let {gates,terrain,dist,top,roof,risk,sum}=crossSection(near,points);
    let peak=max(26,roof,top)*1.083;
    const x=m=>round(4+432*m/(dist||1)),y=h=>round(64-56*h/peak);
    let slope=gates.map(([m,h],k)=>(k?'L':'M')+x(m)+' '+y(h)).join(' ');
    let shadow=terrain.map(([m,h])=>'H'+x(m)+' V'+y(h)).join(' ')+' H436';
    let rings=gates.map(([m,h])=>'<circle cx="'+x(m)+'" cy="'+y(h)+'" r="2.96"/>').join('');
    const clip=risk.map(({gate})=>{
       let a=gates[gate-1],b=gates[gate];
       return '<path class="climb" d="M'+x(a[0])+' '+y(a[1])+' L'+x(b[0])+' '+y(b[1])+'"/>'
    }).join('');
    return '<div class="windProfile"><small><span>最高门 <b>'+round(top)+' m</b></span><span>累计爬升 <b>'+round(sum)+' m</b></span><i class="'+(risk.length?'warn':'')+'">'+(risk.length?risk.length+' 段可能需要绕楼':'直线无遮挡')+'</i></small>'+
      '<svg viewBox="0 0 440 68" preserveAspectRatio="none" aria-label="楼顶与光门海拔剖面"><path class="ground" d="M4 64 '+shadow+' L436 64 Z"/><path class="gTop" d="'+slope+'"/>'+clip+rings+'</svg></div>'
}
