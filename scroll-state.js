(() => {
  let scrolling=false, finishTimer=0, idleTask=0;
  const pending=new Set();
  const requestIdle=window.requestIdleCallback ? callback=>requestIdleCallback(callback,{timeout:1000}) : callback=>setTimeout(callback,32);
  const cancelIdle=window.cancelIdleCallback || clearTimeout;
  function flush() {
    idleTask=0;
    if(scrolling||document.hidden)return;
    for(const callback of [...pending]){pending.delete(callback);callback();if(scrolling)break;}
  }
  function schedule(){if(!scrolling&&!idleTask&&pending.size)idleTask=requestIdle(flush);}
  function finish(){
    clearTimeout(finishTimer);
    if(scrolling){scrolling=false;delete document.documentElement.dataset.scrolling;document.dispatchEvent(new CustomEvent('fori:scroll',{detail:false}));}
    schedule();
  }
  function begin(){
    if(!scrolling){scrolling=true;document.documentElement.dataset.scrolling='true';document.dispatchEvent(new CustomEvent('fori:scroll',{detail:true}));}
    if(idleTask){cancelIdle(idleTask);idleTask=0;}
    clearTimeout(finishTimer);finishTimer=setTimeout(finish,180);
  }
  window.foriMotion={get scrolling(){return scrolling;},whenIdle(callback){pending.add(callback);schedule();return()=>pending.delete(callback);}};
  window.addEventListener('scroll',begin,{passive:true});
  window.addEventListener('wheel',begin,{passive:true});
  window.addEventListener('touchmove',event=>{if(!event.target.closest?.('.heart-canvas'))begin();},{passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)finish();else schedule();});
})();
