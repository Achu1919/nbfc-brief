/* glass.js: Liquid Glass chrome for NBFC Brief (WebGL2). Glass is chrome, content is paper.
   Surfaces: the top bar (#tp), the bottom tab bar (#tabbar) with a travelling glass lens, the search field (#sxF)
   with a droplet clear button, and rolling drum digits on Key numbers and Gold & LTV figures.
   The engine (lg-engine.js) is a vanilla build of bilalgursen/liquid-glass, MIT, (c) 2026 Bilal Abdullah Gürşen;
   see /LICENSES/liquid-glass-MIT.txt. It loads after the page has painted, so the first paint never waits for it.
   Fallbacks, in order:
   - forced colours, prefers-reduced-transparency, ?glass=off: no WebGL glass (reduced transparency: solid bars, glass.css)
   - no WebGL2, or the GPU context is lost: today's CSS / SVG backdrop glass stays (.lg layers), untouched
   - prefers-reduced-motion: the engine holds every spring at its target (the lens jumps), drums do not roll
   State for tests: window.NBGlass.mode = 'pending' | 'webgl' | 'css' | 'solid' | 'off'. */
(function(){'use strict';
var D=document,H=D.documentElement,mm=function(q){return window.matchMedia?matchMedia(q):{matches:false,addEventListener:function(){}};};
var RT=mm('(prefers-reduced-transparency: reduce)'),FC=mm('(forced-colors: active)'),RM=mm('(prefers-reduced-motion: reduce)'),MOB=mm('(max-width: 899.98px)');
var off=/[?&]glass=off\b/.test(location.search+location.hash);
var G=window.NBGlass={mode:'pending',views:{},rolls:0};
function setMode(m){G.mode=m;H.dataset.glass=m;}
setMode(off?'off':RT.matches?'solid':FC.matches?'css':'pending');
/* Fallback-only CSS glass stays as it is: the tab bar's old sliding blob returns when the lens is off. */
var LG=null,E=null,css=false;
function cssOnce(){if(css)return;css=true;var st=D.createElement('style');st.id='lg-css';st.textContent=LG.GLASS_CSS;D.head.appendChild(st);}
function canvasIn(host,first){var c=D.createElement('canvas');c.setAttribute('aria-hidden','true');c.className='lg-cv';
  c.style.cssText='position:absolute;z-index:-1;max-width:none;pointer-events:none;width:0;height:0';
  if(first)host.insertBefore(c,host.firstChild);else host.appendChild(c);return c;}
/* Chrome glass: clear, frosted enough that its own text always reads (checked >= 4.5:1 over light and dark pages).
   slack: the picture of the page is taken 320 px taller each way, so a scroll reads it from a new place and does
   not picture the page again on every frame; a fling past that room takes one new picture, and one more when it settles. */
var BAR={material:'clear',tint:.8,blur:10,swell:false,pull:false,slack:{y:320,fixedWidth:true},
  optics:{saturation:1.7,outlineColor:'#000000',outlineAlpha:.07,outlineWidth:.85,rim:.8,mirror:.3,inner:.6,reflection:.5,caustic:.4,shadow:.55,
    dark:{tint:.8,tintColor:'#101216',outlineColor:'#ffffff',outlineAlpha:.08}}};
/* the search field: GlassInput's field material (OPTICS in glass-input.tsx), with the droplet clear button */
var FIELD={material:'clear',tint:.62,blur:4,swell:false,pull:false,droplet:'merged',
  optics:{outlineColor:'#000000',outlineAlpha:.13,outlineWidth:.85,inner:.25,reflection:.25,caustic:.25,rim:.75,mirror:.25,saturation:2,shadow:1.74,shadowSoftness:4.17,shadowOffset:1.82,shadowFlush:true,
    dark:{tint:.6,tintColor:'#121418',outlineColor:'#ffffff',outlineAlpha:.12}}};
function mountLayer(key,host,o){if(!host||G.views[key])return G.views[key];host.setAttribute('data-glass-host','');
  var h=LG.mountGlassLayer(canvasIn(host,true),o);h.host=host;G.views[key]=h;return h;}
function unmount(key){var h=G.views[key];if(!h)return;try{h.destroy();}catch(e){}  if(h.host){h.host.querySelectorAll(':scope>canvas.lg-cv').forEach(function(x){x.remove();});h.host.removeAttribute('data-glass-host');}delete G.views[key];}
/* ---- tab bar: glass bar + the travelling lens (GlassLens). Mobile layout only: on wide screens the tabs sit in the top bar. ---- */
function hlMove(tb){var act=tb.querySelector('a[aria-current=page]');
  tb.querySelectorAll('[data-glass-highlight]').forEach(function(s){if(s.parentNode!==act)s.remove();});
  if(act&&!act.querySelector('[data-glass-highlight]')){var s=D.createElement('span');s.setAttribute('data-glass-highlight','');s.setAttribute('aria-hidden','true');s.className='lg-hl';act.insertBefore(s,act.firstChild);}
  return act;}
var tabMO=null;
function mountTabs(){var tb=D.getElementById('tabbar');if(!tb||G.views.tabs)return;
  tb.querySelectorAll('a').forEach(function(a){a.setAttribute('data-glass-option','');a.setAttribute('draggable','false');});
  var bar=mountLayer('tabs',tb,BAR);var act=hlMove(tb);
  var lc=canvasIn(tb,false);lc.style.zIndex='30';
  var lens=LG.mountGlassLens(lc,{value:act?act.dataset.tab:null,orientation:'horizontal'});bar.lens=lens;bar.lensCanvas=lc;
  H.classList.add('lgw-tabs');lens.sync(false);
  tabMO=new MutationObserver(function(){var a=hlMove(tb);G.tab=a?a.dataset.tab:null;lens.sync(true);});
  tabMO.observe(tb,{subtree:true,attributes:true,attributeFilter:['aria-current']});}
function unmountTabs(){var tb=D.getElementById('tabbar'),v=G.views.tabs;if(!v)return;if(tabMO){tabMO.disconnect();tabMO=null;}
  try{v.lens.destroy();}catch(e){}H.classList.remove('lgw-tabs');tb.querySelectorAll('[data-glass-highlight]').forEach(function(s){s.remove();});unmount('tabs');}
/* ---- search field: the clear button pinches off the field's end as a droplet while there is text ---- */
function mountSearch(){var f=D.getElementById('sxF'),x=D.getElementById('sxX'),q=D.getElementById('sxq');
  if(!f||!x||!q){if(G.views.search&&!D.body.contains(G.views.search.host))unmount('search');return;}
  if(G.views.search&&G.views.search.host===f)return;if(G.views.search)unmount('search');
  x.setAttribute('data-glass-drop','');if(!f.querySelector('.lg-gap')){var g=D.createElement('span');g.className='lg-gap';g.setAttribute('aria-hidden','true');f.insertBefore(g,x);}
  var h=mountLayer('search',f,Object.assign({},FIELD,{droplet:q.value?'apart':'merged'}));
  function sync(){var out=!!q.value;f.toggleAttribute('data-out',out);h.setDroplet(out?'apart':'merged');}
  q.addEventListener('input',function(){requestAnimationFrame(sync);});x.addEventListener('click',function(){requestAnimationFrame(sync);});
  q.addEventListener('keydown',function(e){if(e.key==='Escape')requestAnimationFrame(sync);});sync();}
/* ---- rolling drum digits: Key numbers (Markets, Read) and Gold & LTV. The figure stays one text for screen
   readers (.sr); the drums are aria-hidden. Not a live region. From the value the same row showed before
   (switching dates), else from zeros (opening an edition). ---- */
var last={};
function rowKey(el){var tr=el.closest('tr'),sec=el.closest('section'),nm=tr&&tr.querySelector('.nm');return (sec&&sec.getAttribute('aria-labelledby')||'')+'|'+(nm?nm.textContent.trim():'');}
function numOf(t){var n=parseFloat(String(t).replace(/[^\d.\-]/g,''));return isFinite(n)?n:0;}
function rolls(root){if(!LG||!LG.rollTo)return;var els=(root||D).querySelectorAll('#app .tc .v.num');var seen={};
  els.forEach(function(el){if(el.dataset.roll!=null)return;var t=el.textContent.trim();if(!/\d/.test(t)||t.length>18)return;
    var k=rowKey(el);if(seen[k])k+='#'+Object.keys(seen).length;seen[k]=1;
    var from=last[k]!=null?last[k]:t.replace(/\d/g,'0');last[k]=t;el.dataset.roll=k;el.textContent='';
    var sr=D.createElement('span');sr.className='sr';sr.textContent=t;el.appendChild(sr);
    try{LG.rollTo(el,t,numOf(t),true,from);G.rolls++;}catch(e){el.textContent=t;}});}
/* ---- holding still: the glass never works while the page scrolls or the lead slider glides ----
   A scroll does not change the glass, only what lies behind it. Taking a new picture of the page on the frames of a
   fling (or drawing the bars while the slider springs) took main-thread time from the scroll and the glide. So the
   engine's frame loop is parked (engine.hold) while the page scrolls, while a finger is on the page, while the slider
   moves, and while the page is hidden: the bars keep the frame they last drew. Once the scroll has ended (scrollend) it is let go when the main
   thread is next free, and draws once, taking one picture of where the page came to rest. Idle, the engine sleeps
   by itself (it runs only while something on the glass moves). */
var HS={scroll:false,slide:false,touch:false,hidden:D.hidden},relT=0,relI=0,scrT=0;G.held=false;G.holds=0;
var ric=window.requestIdleCallback||function(f){return setTimeout(f,50);},cic=window.cancelIdleCallback||clearTimeout;
function holdSync(){if(!E||!E.hold)return;var on=HS.scroll||HS.slide||HS.touch||HS.hidden;
  if(on){if(relT){clearTimeout(relT);relT=0;}if(relI){cic(relI);relI=0;}if(!G.held){G.held=true;G.holds++;E.hold(true);}return;}
  /* let go 350 ms after the last scroll, swipe or glide has ended, when the main thread is next free: a run of quick
     flicks while reading costs one new picture at the end, not one per flick */
  if(G.held&&!relT&&!relI)relT=setTimeout(function(){relT=0;relI=ric(function(){relI=0;if(HS.scroll||HS.slide||HS.touch||HS.hidden)return;G.held=false;E.hold(false);},{timeout:200});},350);}
function watchHold(){
  var hasEnd='onscrollend' in window;
  function scrolled(){if(!HS.scroll){HS.scroll=true;holdSync();}
    /* no scrollend (older WebViews): the scroll has ended once none has come for 150 ms */
    if(!hasEnd){clearTimeout(scrT);scrT=setTimeout(ended,150);}}
  function ended(){if(HS.scroll){HS.scroll=false;holdSync();}}
  addEventListener('scroll',scrolled,{passive:true});if(hasEnd)addEventListener('scrollend',ended,{passive:true});
  D.addEventListener('visibilitychange',function(){HS.hidden=D.hidden;holdSync();});
  /* a finger on the page (not on the glass): it is about to scroll or tap a story, so the rims do not light up toward
     it. Lighting them drew the bars and pictured the page again at the very start of a swipe, which cost the swipe
     its fling. Presses on the bars, tabs and search field still light and press their glass. */
  addEventListener('pointerdown',function(e){if(e.pointerType==='mouse')return;var t=e.target;
    if(t&&t.closest&&t.closest('[data-glass-host]'))return;HS.touch=true;holdSync();},{passive:true,capture:true});
  function lift(){if(HS.touch){HS.touch=false;holdSync();}}
  /* (not on pointercancel: that comes as the page starts to pan, with the finger still down) */
  addEventListener('pointerup',lift,{passive:true,capture:true});addEventListener('touchend',lift,{passive:true,capture:true});addEventListener('touchcancel',lift,{passive:true,capture:true});
  var app=D.getElementById('app');
  if(app)new MutationObserver(function(){var m=!!app.querySelector('.pslider[data-moving=true],.pslider[data-dragging=true]');
    if(m!==HS.slide){HS.slide=m;holdSync();}}).observe(app,{subtree:true,attributes:true,attributeFilter:['data-moving','data-dragging']});
  holdSync();}
/* ---- start ---- */
function chrome(){if(!E)return;cssOnce();
  mountLayer('top',D.getElementById('tp'),BAR);
  if(MOB.matches)mountTabs();
  MOB.addEventListener('change',function(){if(MOB.matches)mountTabs();else unmountTabs();});
  setMode('webgl');H.classList.add('lgw');watchHold();
  /* the theme changes the glass's tint and what lies behind: read colours again */
  new MutationObserver(function(){for(var k in G.views)try{G.views[k].poke();}catch(e){}}).observe(H,{attributes:true,attributeFilter:['data-theme']});
  /* the GPU context is gone: each view's lost() has dropped data-glass-ready, so the CSS glass shows again.
     Back to the CSS look for the rest of the visit: the old tab blob returns, the search field keeps its plain button. */
  var tp=D.getElementById('tp'),was=false;
  new MutationObserver(function(){var r=tp.hasAttribute('data-glass-ready');
    if(was&&!r&&G.mode==='webgl'){setMode('css');H.classList.remove('lgw');unmountTabs();unmount('search');}was=was||r;}).observe(tp,{attributes:true,attributeFilter:['data-glass-ready']});}
function watchApp(){var app=D.getElementById('app');if(!app)return;var t=0;
  function run(){t=0;if(G.mode==='webgl')mountSearch();rolls(app);}
  new MutationObserver(function(){if(!t)t=requestAnimationFrame(run);}).observe(app,{childList:true});run();}
function boot(){if(!window.LiquidGlass){setMode(G.mode==='pending'?'css':G.mode);return;}LG=window.LiquidGlass;
  if(G.mode==='pending'){try{E=LG.getGlassEngine();}catch(e){E=null;}if(E)chrome();else setMode('css');}
  watchApp();
  RT.addEventListener('change',function(){location.reload();});}
function load(){var s=D.createElement('script');s.src='/lg-engine.js';s.async=true;s.onload=boot;s.onerror=function(){if(G.mode==='pending')setMode('css');};D.head.appendChild(s);}
/* The engine's first frames compile its shaders and picture the page: started only once the page has been left alone
   for a moment (no touch, scroll, key or slider glide for 700 ms), so that work never lands on a gesture. */
var lastIn=0;['pointerdown','touchstart','wheel','keydown','scroll'].forEach(function(t){addEventListener(t,function(){lastIn=performance.now();},{passive:true,capture:true});});
function quiet(){return performance.now()-lastIn>700&&!D.querySelector('.pslider[data-moving=true],.pslider[data-dragging=true]');}
function later(){(window.requestIdleCallback||function(f){setTimeout(f,60);})(function go(){if(quiet())load();else setTimeout(function(){(window.requestIdleCallback||setTimeout)(go,{timeout:900});},250);},{timeout:900});}
if(off){}else if(D.readyState==='complete')later();else addEventListener('load',later,{once:true});
})();
