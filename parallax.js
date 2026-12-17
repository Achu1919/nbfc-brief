/* NBFC Brief · parallax lead-stories slider. Built from the approved demo. Vanilla port of the ObsidianUI Parallax Slider
   (https://www.obsidianui.dev/docs/parallax-slider): endless strip, drag with glide-to-stop, images drifting against the
   motion inside their frames (parallax .2, landscape zoom 1.3), arrow keys, reduced-motion fallback. Wheel is OFF.
   Artwork is our own SVG per topic (no publisher photos). NBPS.html(cards, h) -> markup; a MutationObserver wakes it up. */
(function(){
/* DRAG_THRESHOLD is real pointer travel in px (same 10 px rule as the whole-card tap in app.js). The glide is the site's Glide spring
   (response .40, damping .86, ~292 ms) integrated by elapsed time, so a 240 Hz screen settles as fast as a 60 Hz one. */
var MOUSE_DRAG=2,TOUCH_DRAG=1.5,DRAG_THRESHOLD=10,SETTLE_MS=200,LEAD=2,COPIES=6,PARALLAX=.2,ZOOM=1.3,RATIO=2,SPR_W=2*Math.PI/.40,SPR_Z=.86,MAX_DT=.05;
/* ---- artwork: 800x400 abstract scenes, one per topic; palettes are fixed so shared gradient ids stay valid ---- */
var PAL={gold:['#F3C969','#9A6417'],markets:['#7FA0EE','#2F4FA3'],regulation:['#A29BEA','#4A3F9E'],'muthoot-fincorp':['#58D1B0','#17705C'],
  peers:['#F08FA8','#9A3556'],results:['#8BD0F2','#276C93'],ratings:['#F3C969','#9A6417'],deals:['#58D1B0','#17705C'],'asset-quality':['#F59A6B','#9E3F1D'],desk:['#8EA6E0','#253F84'],'ai-tech':['#A9ADF5','#3E3F9E'],_:['#9AA6C4','#3B4668']};
function pal(c){return PAL[c]||PAL._;}
function defs(){var o='<svg class="ps-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>';
  Object.keys(PAL).forEach(function(k){var p=PAL[k];
    o+='<linearGradient id="psb-'+k+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0F1218"/><stop offset=".55" stop-color="#171C29"/><stop offset="1" stop-color="'+p[1]+'" stop-opacity=".55"/></linearGradient>'+
       '<linearGradient id="psf-'+k+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+p[0]+'"/><stop offset="1" stop-color="'+p[1]+'"/></linearGradient>'+
       '<radialGradient id="psg-'+k+'" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="'+p[0]+'" stop-opacity=".55"/><stop offset="1" stop-color="'+p[0]+'" stop-opacity="0"/></radialGradient>';});
  return o+'</defs></svg>';}
function art(k){var p=pal(k),K=PAL[k]?k:'_',s='<svg viewBox="0 0 800 400" width="100%" height="100%" aria-hidden="true" focusable="false"><rect width="800" height="400" fill="url(#psb-'+K+')"/>'+
    '<circle cx="560" cy="150" r="230" fill="url(#psg-'+K+')"/><circle cx="120" cy="360" r="170" fill="url(#psg-'+K+')" opacity=".6"/>',a=p[0],i,x;
  if(k==='gold'){ /* stacked ingots */
    [[250,250,300],[190,170,300],[330,170,300],[260,92,260]].forEach(function(r,n){x=r[0];s+='<path d="M'+(x+18)+' '+r[1]+'h'+(r[2]-36)+'l30 64H'+(x-12)+'z" fill="url(#psf-gold)" opacity="'+(.95-n*.12)+'"/><path d="M'+(x+18)+' '+r[1]+'h'+(r[2]-36)+'" stroke="#FFF3CF" stroke-opacity=".6" stroke-width="3"/>';});
    s+='<circle cx="640" cy="110" r="46" fill="none" stroke="'+a+'" stroke-width="3" opacity=".7"/><circle cx="640" cy="110" r="28" fill="none" stroke="'+a+'" stroke-width="2" opacity=".5"/>';}
  else if(k==='markets'||k==='results'){ /* soft waves + columns, no data implied */
    for(i=0;i<14;i++){var h=70+((i*53)%140);s+='<rect x="'+(60+i*52)+'" y="'+(400-h)+'" width="26" height="'+h+'" rx="6" fill="'+a+'" opacity="'+(.10+i*.014)+'"/>';}
    s+='<path d="M0 290C90 270 140 190 230 210S380 300 470 230 620 90 800 120" fill="none" stroke="'+a+'" stroke-width="5" stroke-linecap="round"/><path d="M0 330C100 300 170 250 260 262S410 330 500 270 640 150 800 180" fill="none" stroke="'+a+'" stroke-width="2.5" opacity=".5"/>';}
  else if(k==='regulation'){ /* pillars + arch */
    s+='<path d="M170 150 400 60l230 90z" fill="'+a+'" opacity=".85"/>';
    for(i=0;i<5;i++)s+='<rect x="'+(205+i*86)+'" y="172" width="38" height="140" rx="7" fill="'+a+'" opacity="'+(.78-i*.08)+'"/>';
    s+='<rect x="170" y="330" width="460" height="22" rx="8" fill="'+a+'" opacity=".6"/><rect x="150" y="360" width="500" height="14" rx="6" fill="'+a+'" opacity=".35"/>';}
  else if(k==='muthoot-fincorp'||k==='deals'){ /* overlapping coin rings + shield outline */
    for(i=0;i<5;i++)s+='<circle cx="'+(250+i*80)+'" cy="205" r="'+(110-i*8)+'" fill="none" stroke="'+a+'" stroke-width="'+(4-i*.4)+'" opacity="'+(.85-i*.12)+'"/>';
    s+='<path d="M400 110 480 142v62c0 50-32 86-80 104-48-18-80-54-80-104v-62z" fill="url(#psf-'+K+')" opacity=".9"/><path d="M360 208l30 30 52-62" fill="none" stroke="#0F1218" stroke-opacity=".6" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>';}
  else if(k==='peers'){ /* connected nodes */
    var N=[[150,250,26],[300,140,40],[430,260,32],[560,120,26],[690,240,44],[240,330,18],[540,330,22]],E=[[0,1],[1,2],[2,3],[3,4],[1,3],[2,4],[0,5],[2,6],[5,2]];
    E.forEach(function(e){s+='<line x1="'+N[e[0]][0]+'" y1="'+N[e[0]][1]+'" x2="'+N[e[1]][0]+'" y2="'+N[e[1]][1]+'" stroke="'+a+'" stroke-opacity=".45" stroke-width="2.5"/>';});
    N.forEach(function(n,j){s+='<circle cx="'+n[0]+'" cy="'+n[1]+'" r="'+n[2]+'" fill="url(#psf-peers)" opacity="'+(.95-j*.06)+'"/><circle cx="'+n[0]+'" cy="'+n[1]+'" r="'+(n[2]+10)+'" fill="none" stroke="'+a+'" stroke-opacity=".35"/>';});}
  else if(k==='ratings'){ s+='<path d="M400 60l50 106 116 14-86 80 24 114-104-58-104 58 24-114-86-80 116-14z" fill="url(#psf-ratings)" opacity=".9"/><circle cx="400" cy="210" r="170" fill="none" stroke="'+a+'" stroke-opacity=".3" stroke-width="3"/>'; }
  else if(k==='asset-quality'){ s+='<path d="M400 70 600 330H200z" fill="none" stroke="'+a+'" stroke-width="5" stroke-linejoin="round" opacity=".9"/><path d="M400 130 535 310H265z" fill="'+a+'" opacity=".2"/><rect x="390" y="170" width="20" height="90" rx="10" fill="'+a+'"/><circle cx="400" cy="290" r="12" fill="'+a+'"/>'; }
  else if(k==='ai-tech'){ /* processor chip with circuit traces and nodes */
    var T=[[300,118,300,60],[400,118,400,44],[500,118,500,60],[300,282,300,344],[400,282,400,356],[500,282,500,344],[268,160,150,160],[268,240,150,240],[532,160,650,160],[532,240,650,240]];
    T.forEach(function(t){s+='<path d="M'+t[0]+' '+t[1]+'L'+t[2]+' '+t[3]+'" stroke="'+a+'" stroke-width="4" stroke-linecap="round" opacity=".6"/><circle cx="'+t[2]+'" cy="'+t[3]+'" r="9" fill="'+a+'" opacity=".85"/>';});
    s+='<path d="M150 160 90 100M650 240l60 60" stroke="'+a+'" stroke-width="4" stroke-linecap="round" opacity=".4"/><circle cx="90" cy="100" r="7" fill="'+a+'" opacity=".6"/><circle cx="710" cy="300" r="7" fill="'+a+'" opacity=".6"/>';
    s+='<rect x="268" y="118" width="264" height="164" rx="26" fill="url(#psf-ai-tech)" opacity=".92"/><rect x="330" y="160" width="140" height="80" rx="12" fill="#0F1218" fill-opacity=".45"/>';
    s+='<path d="M356 200h22l14-26 18 52 14-26h22" fill="none" stroke="#EEF0FF" stroke-opacity=".85" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>';}
  else if(k==='desk'){ /* stacked pages and a trail to the desk */
    s+='<rect x="250" y="86" width="270" height="196" rx="16" fill="'+a+'" opacity=".22" transform="rotate(-8 385 184)"/>'+
       '<rect x="270" y="98" width="270" height="196" rx="16" fill="url(#psf-desk)" opacity=".96"/>';
    for(i=0;i<5;i++)s+='<rect x="300" y="'+(128+i*28)+'" width="'+(i?190:140)+'" height="10" rx="5" fill="#0B1020" opacity=".32"/>';
    s+='<path d="M580 210h90m0 0-24-24M670 210l-24 24" fill="none" stroke="'+a+'" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>';}
  else { for(i=0;i<6;i++)s+='<circle cx="'+(180+i*90)+'" cy="'+(200+((i%2)?-40:40))+'" r="'+(60+i*8)+'" fill="none" stroke="'+a+'" opacity=".4" stroke-width="3"/>'; }
  return s+'</svg>';}
/* ---- markup ---- */
function html(cs,h){cs=(cs||[]).filter(function(c){return c&&c.t&&!/no new update/i.test(c.t);}).slice(0,5);if(cs.length<2)return '';
  var esc=h.esc,desk=h.desk||'',slides=function(readable){return cs.map(function(c,i){var hub=h.HUB[c.cat],src=(c.src||[])[0],
    inner='<span class="ps-frame"><span class="ps-img" data-focus="50% 50%">'+art(c.cat)+'</span><span class="ps-scrim"></span>'+
      '<span class="ps-top"><span class="ps-chip">'+(c.cat?h.hubIcon(c.cat,13):'')+'<span>'+esc(hub?hub.n:'News')+'</span></span>'+(i===0?'<span class="ps-chip ps-kick">Top story</span>':'')+'</span>'+
      '<span class="ps-cap"><span class="ps-h">'+esc(c.t)+'</span>'+(src&&src.l?'<span class="ps-src">'+esc(src.l)+'</span>':'')+'</span></span>';
    return '<div class="ps-slide" data-ps-slide role="group"'+(readable?' aria-roledescription="slide" aria-label="'+(i+1)+' of '+(cs.length+(desk?1:0))+': '+esc(c.t)+'"':' aria-hidden="true"')+'>'+
      (c.href?'<a class="ps-link" href="'+esc(c.href)+'" draggable="false"'+(readable?'':' tabindex="-1"')+'>'+inner+'</a>':'<span class="ps-link">'+inner+'</span>')+'</div>';}).join('')+
    (desk?function(){var inner='<span class="ps-frame ps-frame-end"><span class="ps-img" data-focus="50% 50%">'+art('desk')+'</span><span class="ps-scrim"></span>'+
      '<span class="ps-top"><span class="ps-chip"><span>News desk</span></span></span>'+
      '<span class="ps-cap"><span class="ps-h">All of today’s news</span><span class="ps-src">Open News desk <span aria-hidden="true">→</span></span></span></span>';
      return '<div class="ps-slide ps-end" data-ps-slide data-ps-end role="group"'+(readable?' aria-roledescription="slide" aria-label="'+(cs.length+1)+' of '+(cs.length+1)+': All of today’s news. Open News desk"':' aria-hidden="true"')+'>'+
        '<a class="ps-link" href="'+esc(desk)+'" draggable="false"'+(readable?'':' tabindex="-1"')+'>'+inner+'</a></div>';}():'');};
  var t='';for(var k=0;k<COPIES;k++)t+=slides(k===LEAD);
  return '<section class="pslider" aria-labelledby="h-ps" data-moving="false" data-dragging="false" data-st>'+defs()+
    '<div class="sec" data-st><h2 id="h-ps">Lead stories</h2><span class="aside ps-head-aside">'+(desk?'<a class="ps-desk" href="'+esc(desk)+'">News desk →</a>':'')+'<span class="ps-hint">Drag to browse</span></span></div>'+
    '<div class="ps-viewport" role="group" aria-roledescription="carousel" aria-label="Lead stories. Drag to browse, or press Tab then the arrow keys. The last slide opens the News desk."><div class="ps-track">'+t+'</div></div></section>';}
/* ---- behaviour (port of the ObsidianUI effect) ---- */
function init(root){if(root.dataset.ready)return;root.dataset.ready='1';
  var vp=root.querySelector('.ps-viewport'),track=root.querySelector('.ps-track'),sl=[].slice.call(track.children),count=sl.length/COPIES,
    imgs=sl.map(function(s){return s.querySelector('.ps-img');}),room=imgs.map(function(){return {l:0,r:0};}),
    mq=matchMedia('(prefers-reduced-motion: reduce)'),ac=new AbortController(),sg={signal:ac.signal},
    S={cur:0,tgt:0,v:0,t:0,w:0,sw:0,sh:0,off:0,pitch:0,seq:0,last:0,moving:false,frame:0,ptr:null,px:0,x0:0,y0:0,dragged:false,reduce:mq.matches},timer=0;
  function setMoving(m){if(m===S.moving)return;S.moving=m;root.dataset.moving=String(m);}
  function wrap(){if(!S.seq)return;while(S.cur>-S.seq){S.cur-=S.seq;S.tgt-=S.seq;}while(S.cur<-S.seq*4){S.cur+=S.seq;S.tgt+=S.seq;}}
  function paintImg(i){var d=S.cur+S.off+i*S.pitch+S.sw/2-S.w/2;if(Math.abs(d)>S.w/2+S.sw+500)return;
    var drift=S.reduce?0:d*-PARALLAX,sh=Math.max(-room[i].r,Math.min(room[i].l,drift));imgs[i].style.transform='translate3d('+sh+'px,0,0)';}
  function paint(){track.style.transform='translate3d('+S.cur+'px,0,0)';for(var i=0;i<imgs.length;i++)paintImg(i);}
  function fit(i){var fw=S.sw,fh=S.sh;if(!fw||!fh)return;var w=Math.max(fw,fh*RATIO)*ZOOM,hh=Math.max(fh,fw/RATIO)*ZOOM,f=(imgs[i].dataset.focus||'50% 50%').split(' ').map(function(x){return parseFloat(x)/100;}),fx=f[0],fy=f[1];
    var st=imgs[i].style;st.width=w+'px';st.height=hh+'px';st.left=(fw-w)*fx+'px';st.top=(fh-hh)*fy+'px';room[i]={l:(w-fw)*fx,r:(w-fw)*(1-fx)};paintImg(i);}
  function step(now){if(!root.isConnected){ac.abort();return;}S.frame=0;var dt=Math.min(MAX_DT,Math.max(0,((now||performance.now())-S.t)/1000)),gap0=S.tgt-S.cur;S.t=now||performance.now();
    if(S.reduce){S.cur=S.tgt;S.v=0;}
    else{var n=Math.max(1,Math.ceil(dt/.004)),h=dt/n;for(var i=0;i<n;i++){S.v+=(SPR_W*SPR_W*(S.tgt-S.cur)-2*SPR_Z*SPR_W*S.v)*h;S.cur+=S.v*h;}
      if(Math.abs(S.tgt-S.cur)<.05&&Math.abs(S.v)<1){S.cur=S.tgt;S.v=0;}}
    wrap();var recent=performance.now()-S.last<SETTLE_MS;setMoving(S.dragged||Math.abs(S.tgt-S.cur)>=.5||recent);paint();
    if(S.cur!==S.tgt||recent||S.dragged||S.ptr!==null)S.frame=requestAnimationFrame(step);else setMoving(false);}
  function tick(){if(!S.frame){S.t=performance.now();S.frame=requestAnimationFrame(step);}}
  function nudge(a){S.tgt+=a;S.last=performance.now();tick();}
  function measure(){if(!vp.clientWidth)return;var pp=S.pitch;S.w=vp.clientWidth;S.sw=sl[0].offsetWidth;S.sh=sl[0].offsetHeight;S.off=sl[0].offsetLeft;
    S.pitch=sl.length>1?sl[1].offsetLeft-sl[0].offsetLeft:S.sw;S.seq=S.pitch*count;if(!S.seq)return;
    if(pp){S.cur*=S.pitch/pp;S.tgt*=S.pitch/pp;}else S.cur=S.tgt=-count*LEAD*S.pitch;wrap();paint();imgs.forEach(function(_,i){fit(i);});}
  new ResizeObserver(measure).observe(vp);
  /* no wheel handler on purpose: the strip never catches page scroll */
  vp.addEventListener('pointerdown',function(e){if(e.button!==0||S.ptr!==null)return;clearTimeout(timer);S.ptr=e.pointerId;S.px=S.x0=e.clientX;S.y0=e.clientY;S.dragged=false;S.last=performance.now();});
  vp.addEventListener('click',function(e){if(!S.dragged)return;e.preventDefault();e.stopPropagation();},true);
  /* one keyboard stop per card (the strip itself is not a stop): Tab reaches each card, the arrows move to the previous or next one.
     Only the readable copy is focusable; the view shows whichever copy of the card is nearest, so the strip never rewinds. */
  function readable(r){return sl[LEAD*count+r];}
  function centre(i){var r=((i%count)+count)%count,best=0,bd=1e12;for(var m=0;m<COPIES;m++){var t=S.w/2-(S.off+(r+m*count)*S.pitch+S.sw/2),dd=Math.abs(t-S.cur);if(dd<bd){bd=dd;best=t;}}
    S.tgt=best;S.last=performance.now();tick();}
  vp.addEventListener('keydown',function(e){if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;var s=e.target.closest&&e.target.closest('[data-ps-slide]'),i=s?sl.indexOf(s):-1;if(i<0)return;
    e.preventDefault();var r=((i%count)+(e.key==='ArrowRight'?1:-1)+count)%count,a=readable(r).querySelector('a');if(a){a.focus({preventScroll:true});centre(r);}});
  vp.addEventListener('focusin',function(e){vp.scrollLeft=0;var s=e.target.closest&&e.target.closest('[data-ps-slide]'),i=s?sl.indexOf(s):-1;if(i<0)return;
    if(e.target.matches&&e.target.matches(':focus-visible'))centre(i);});
  /* a press only becomes a drag after 10 px of travel; until then it can still be a tap. The strip then catches up with the finger. */
  window.addEventListener('pointermove',function(e){if(e.pointerId!==S.ptr)return;
    if(!S.dragged){if(Math.abs(e.clientX-S.x0)<=DRAG_THRESHOLD&&Math.abs(e.clientY-S.y0)<=DRAG_THRESHOLD)return;S.dragged=true;root.dataset.dragging='true';S.px=S.x0;}
    var d=(e.clientX-S.px)*(e.pointerType==='mouse'?MOUSE_DRAG:TOUCH_DRAG);S.px=e.clientX;nudge(d);},sg);
  function up(e){if(e.pointerId!==S.ptr)return;S.ptr=null;root.dataset.dragging='false';if(!S.dragged)return;timer=setTimeout(function(){S.dragged=false;tick();},100);}
  window.addEventListener('pointerup',up,sg);window.addEventListener('pointercancel',up,sg);
  mq.addEventListener('change',function(){S.reduce=mq.matches;paint();},sg);
  root.__ps={nudge:nudge,state:S};}
function scan(){var l=document.querySelectorAll('.pslider:not([data-ready])');for(var i=0;i<l.length;i++)init(l[i]);}
new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true});
window.NBPS={html:html,init:init,scan:scan};
})();
