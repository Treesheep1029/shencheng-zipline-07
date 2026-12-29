// Scope hidden cursor to gameplay across macOS and Windows (including
// touch-capable Windows laptops and WebGL hardware-cursor quirks).
// HUD buttons and map/photo/drawing canvases keep their native pointers.
const HIDDEN_CURSOR='url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'1\' height=\'1\'/%3E") 0 0, none';
export function worldCursor(play,hide,pause,look,showHint=()=>true,inDialogue=()=>false){
   let wanted=false,locked=false,wasHidden=false,denied=false,request=0;
   let mouse=!window.matchMedia?.('(pointer: coarse)').matches;
   let lastPointer=null,capture=null,hover=null,menuTap=null,deferred=false;
   const owns=()=>document.pointerLockElement===play;
   const hint=document.body?.appendChild?.(document.createElement('div'));
   if(hint){
      hint.id='lockHint';
      hint.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:max(5px,1vh);z-index:9;pointer-events:none;white-space:nowrap;padding:3px 11px;border-radius:4px;background:#0c1226bc;color:#fff;font:500 clamp(11px,.9vw,14px)/1.5 system-ui,sans-serif;letter-spacing:.04em';
   }
   function apply(hidden){
      if(wasHidden!==hidden){
         if(hidden)play.style.cursor='none';
         play.style.cursor=hidden?HIDDEN_CURSOR:'';
         document.documentElement?.classList?.toggle('playCursorHidden',hidden);
         document.body?.classList?.toggle('playCursorHidden',hidden);
         wasHidden=hidden
      }
      if(hint){
         const visible=hidden&&mouse&&!owns()&&showHint();
         if(hint.hidden===visible)hint.hidden=!visible;
         if(visible){
            const text=denied||!play.requestPointerLock?'晃动鼠标转视角 · 屏幕两侧持续转向 · Esc 暂停':'晃动鼠标转视角 · 点击画面锁鼠 · Esc 暂停';
            if(hint.textContent!==text)hint.textContent=text
         }
      }
   }
   function release(id){
      if(id===capture)capture=null;
      if(id!=null&&play.hasPointerCapture?.(id))play.releasePointerCapture(id)
   }
   function end(id){
      request++;deferred=wanted=locked=false;lastPointer=hover=null;
      if(owns())document.exitPointerLock?.();
      release(id??capture)
   }
   function sync(dt=0){
      const hidden=!document.hidden&&!!hide();
      if(!hidden&&(wanted||owns()))end();
      if(!hidden||!mouse||owns())hover=null;
      apply(hidden);
      // A story may open on a dialogue panel. Only try the queued lock
      // when gameplay actually resumes, including after automatic playback.
      if(deferred){
         if(!mouse||document.hidden||!hidden&&!inDialogue())deferred=false;
         else if(hidden&&dt>0){deferred=false;lock()}
      }
      if(hover&&dt>0){
         // Both games draw the canvas across the viewport. Mouse position
         // uses CSS pixels, independent of the WebGL render scale and DPR.
         const width=window.innerWidth||play.clientWidth;
         const edge=width*.07,x=hover.x;
         if(width>0&&(x<edge||x>width-edge)){
            // A HUD control may have appeared under a stationary pointer.
            if(document.elementFromPoint&&document.elementFromPoint(x,hover.y)!==play)hover=null;
            else{
               const t=Math.min(1,1-Math.min(x,width-x)/edge);
               look((x<edge?-1:1)*350*t*t*Math.min(.08,dt),0,true)
            }
         }
      }
      return hidden
   }
   function refused(token){
      if(token!==request||!wanted||owns())return;
      wanted=false;denied=true;sync()
   }
   function lock(){
      // A legacy browser may silently ignore a file:// lock request. Every
      // subsequent canvas click is a fresh chance to acquire it.
      if(!mouse||document.hidden||!hide()||owns()||!play.requestPointerLock)return;
      const token=++request;
      wanted=true;
      try{play.requestPointerLock()?.catch(()=>refused(token))}catch{refused(token)}
   }
   // Remember the pre-click menu state during capture, then wait for the
   // menu action to finish bubbling before requesting lock. This stays
   // inside the user gesture and leaves story dialogs and HUD clicks alone.
   document.addEventListener('click',e=>{
      menuTap=(!hide()&&e.button===0&&e.target?.closest?.('button,[data-act]')&&
         (e.pointerType?e.pointerType==='mouse':mouse&&!e.sourceCapabilities?.firesTouchEvents))?e:null
   },true);
   window.addEventListener('click',e=>{
      if(menuTap===e){
         menuTap=null;mouse=true;deferred=inDialogue();
         if(!deferred)lock()
      }
   });
   function begin(e){
      mouse=e.pointerType==='mouse'||e.type==='mousedown';
      if(!sync()||owns())return;
      if(mouse){
         // Do not capture the mouse. Keep HUD hit testing live even when
         // the browser refuses pointer lock and a cable is held down.
         hover={x:e.clientX,y:e.clientY};
         if(e.button===0)lock()
      }else{
         capture=e.pointerId;
         play.setPointerCapture?.(capture)
      }
   }
   function move(e){
      if(e.pointerType&&e.pointerType!=='mouse')return false;
      if(e.sourceCapabilities?.firesTouchEvents||document.hidden||!hide())return true;
      if(!owns()){
         if(e.target&&e.target!==play){hover=null;return true}
         mouse=true;
         const x=e.clientX,y=e.clientY,prev=hover;
         if(!Number.isFinite(x+y))return true;
         hover={x,y};
         if(prev&&(prev.x!==x||prev.y!==y))look(x-prev.x,y-prev.y);
         return true
      }
      if(!wanted)return true;
      const dx=e.movementX||0,dy=e.movementY||0;
      // Chromium may send both events for the same hardware delta.
      if(e.type==='mousemove'){
         const p=lastPointer;lastPointer=null;
         if(p&&p.movementX===dx&&p.movementY===dy&&Math.abs(e.timeStamp-p.timeStamp)<2)return true
      }else lastPointer=e;
      if(dx||dy)look(dx,dy);
      return true
   }
   const leave=()=>{hover=null};
   play.addEventListener('pointerleave',leave);
   play.addEventListener('mouseleave',leave);
   play.addEventListener('mousemove',move);
   for(const type of ['pointermove','mousemove']){
      document.addEventListener(type,e=>{if(e.target!==play)move(e)})
   }
   // Some engines deliver only MouseEvents once locked. The existing
   // pointerdown gesture owns the button until up, so it cannot fire twice.
   play.addEventListener('mousedown',e=>{
      if(wanted&&owns())play.onpointerdown(e)
   });
   document.addEventListener('pointerlockerror',()=>refused(request));
   document.addEventListener('pointerlockchange',()=>{
      if(owns()){
         if(!wanted||!hide()||document.hidden)end();
         else{locked=true;denied=false;release(capture)}
      }else if(locked){
         // Escape can be consumed by the browser without a key event.
         wanted=locked=false;lastPointer=null;
         if(hide())pause()
      }
      sync()
   });
   document.addEventListener('visibilitychange',()=>sync());
   document.addEventListener('pointerdown',e=>{
      if(e.pointerType==='mouse'||e.pointerType==='touch')mouse=e.pointerType==='mouse';
      if(!mouse||e.target!==play)leave()
   },true);
   document.addEventListener('keydown',e=>{
      if(e.code==='Escape')deferred=false;
      if(/^Key[WASD]$/.test(e.code))mouse=true
   },true);
   play.addEventListener('pointerenter',()=>sync());
   sync();
   return {begin,release,end,sync,owns,move,get enabled(){return mouse}}
}
