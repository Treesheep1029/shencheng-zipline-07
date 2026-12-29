import {period,walkBegin,walkEnd} from './walkclock';
// LED faces are read in world metres so the lights in windows and on
// wet roads show the same countdown as the nearest signal.
export const signalLib=`
float barLamp(vec2 p,vec2 a,vec2 b){
   vec2 s=b-a;
   return length(p-a-s*clamp(dot(p-a,s)/max(dot(s,s),.00001),0.,1.));
}
float timerLamp(vec2 p,int number,float aa){
   int mask=number==0?63:number==1?6:number==2?91:number==3?79:number==4?102:
      number==5?109:number==6?125:number==7?7:number==8?127:111;
   float y=p.y;
   float r=length(vec2(max(abs(p.x)-.084,0.),min(abs(y-.256),abs(y+.256))+2.));
   if((mask&1)>0)r=min(r,barLamp(p,vec2(-.091,.259),vec2(.091,.259)));
   if((mask&2)>0)r=min(r,barLamp(p,vec2(.108,.03),vec2(.108,.231)));
   if((mask&4)>0)r=min(r,barLamp(p,vec2(.108,-.03),vec2(.108,-.231)));
   if((mask&8)>0)r=min(r,barLamp(p,vec2(-.091,-.259),vec2(.091,-.259)));
   if((mask&16)>0)r=min(r,barLamp(p,vec2(-.108,-.03),vec2(-.108,-.231)));
   if((mask&32)>0)r=min(r,barLamp(p,vec2(-.108,.03),vec2(-.108,.231)));
   if((mask&64)>0)r=min(r,barLamp(p,vec2(-.091,0.),vec2(.091,0.)));
   return 1.-smoothstep(.023-aa,.031+aa,r);
}
float walkerLamp(vec2 p,bool moving,float aa,float t){
   float amount=moving?.103:.034;
   float dx=moving?sin(t*8.)*.071:0.;
   float d=length(p-vec2(.011,.219))-.067;
   d=min(d,barLamp(p,vec2(.012,.104),vec2(-.016,-.071))-.042);
   for(int k=0;k<2;k++){
       float side=k==0?1.:-1.;
       d=min(d,barLamp(p,vec2(-.016,-.063),vec2((amount+dx)*side,-.248))-.033);
       d=min(d,barLamp(p,vec2(.011,.088),vec2((amount-dx+.056)*side,moving?.012:-.076))-.027);
   }
   return 1.-smoothstep(-aa,aa,d);
}
`;
export const signals=`
   bool east=diffuseColor.r>.5,special=diffuseColor.g>.5;
   vec2 node=floor((wPoint.xz+41.)/82.);
   vec2 inner=wPoint.xz-node*82.;
   float clock=fTime+(node.x+node.y)*2.+330.;
   float cycle=special?mod(clock+11.*(2.*node.x-node.y),${period.toFixed(1)}):mod(clock,16.);
   bool pause=cycle>=48.;
   float phase=mod(cycle+(east?8.:0.),16.);
   float section=phase<6.37?0.:phase<8.?1.:2.;
   float left=section<.5?6.37-phase:section<1.5?8.-phase:16.-phase;
   if(special&&section>1.5&&cycle>=40.&&!east)left+=22.;
   if(pause){section=2.;left=${period.toFixed(1)}-cycle+(east?8.:0.);}
   vec3 stopColour=vec3(3.95,.061,.007),walkColour=vec3(.017,2.65,1.06);
   vec3 led=section<.5?walkColour:section<1.5?vec3(3.42,1.337,.023):stopColour;
   float anchor=east?inner.y:inner.x;
   float dir=east?sign(wPoint.x-cameraPosition.x):sign(cameraPosition.z-wPoint.z);
   float aa=clamp(max(fwidth(wPoint.y),fwidth(anchor))*.6,.003,.17);
   vec3 bg=vec3(.009,.016,.031);
   if(wPoint.y<.09){
      float r=length(inner);
      float wave=.5+.5*cos(r*1.613-fTime*6.182);
      bool walking=cycle>=${walkBegin}&&cycle<${walkEnd};
      outgoingLight=walking?walkColour*(.43+wave*1.468):vec3(.612,.401,.134);
      if(cycle>=48.&&cycle<${walkBegin})outgoingLight+=vec3(1.05,.267,.097)*wave;
   }else if(wPoint.y<4.){
      bool walking=special?cycle>=${walkBegin}&&cycle<${walkEnd}:phase<5.83;
      float intensity=(walking&&(special?cycle>65.88:phase>4.38))?.61+.39*step(0.,sin(fTime*16.)):1.;
      vec2 p=vec2((anchor-sign(anchor)*9.72)*dir,wPoint.y-2.578);
      outgoingLight=bg+(walking?walkColour:stopColour)*intensity*walkerLamp(p,walking,aa,fTime);
   }else{
      float centre=abs(anchor)>6.005?7.674:4.36;
      vec2 p=vec2((anchor-sign(anchor)*centre)*dir,wPoint.y-5.794);
      float uv=clamp(floor((p.x+1.47)/.674),0.,2.);
      float r=length(vec2(p.x+1.147-.674*uv,p.y));
      float rim=1.-smoothstep(.251-aa,.279+aa,r);
      float edge=1.-smoothstep(.215-aa,.238+aa,r);
      float on=step(abs(2.-uv-section),.5);
      float shine=1.-smoothstep(.085,.301,r);
      vec2 mesh=fract(p*38.)-.5;
      float chips=mix(1.,1.077-.261*smoothstep(.326,.49,length(mesh)),1.-smoothstep(.006,.019,aa));
      outgoingLight=bg+vec3(.038,.051,.064)*rim+edge*mix(-vec3(.019),led*(.79+.48*shine)*chips,on);
      vec2 q=p-vec2(1.014,0.);
      int seconds=int(clamp(ceil(left),1.,99.));
      float printLamp=timerLamp(q+vec2(.201,0.),seconds/10,aa)+timerLamp(q-vec2(.201,0.),seconds%10,aa);
      outgoingLight+=printLamp*led*.806;
   }
`;
