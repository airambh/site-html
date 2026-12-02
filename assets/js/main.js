(function(){
  var root=document.getElementById('ai'); if(!root) return;
  root.classList.add('js');
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine=window.matchMedia('(pointer: fine)').matches;
  var $=function(s,c){return (c||root).querySelector(s)}, $$=function(s,c){return Array.prototype.slice.call((c||root).querySelectorAll(s))};

  if(!/Mac|iP(hone|ad|od)/.test(navigator.platform||navigator.userAgent)) $$('[data-mod]').forEach(function(k){k.textContent='Ctrl K'});

  /* mobile menu */
  var mbtn=$('.mbtn'), navEl=$('.nav');
  function setMenu(open){navEl.classList.toggle('open',open);if(mbtn){mbtn.setAttribute('aria-expanded',open?'true':'false');mbtn.setAttribute('aria-label',open?'Close menu':'Open menu')}}
  if(mbtn){
    mbtn.addEventListener('click',function(){setMenu(!navEl.classList.contains('open'))});
    $$('.links a').forEach(function(a){a.addEventListener('click',function(){setMenu(false)})});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&navEl.classList.contains('open')){setMenu(false);mbtn.focus()}});
    window.addEventListener('resize',function(){if(window.innerWidth>1000) setMenu(false)});
  }

  /* scroll progress + sticky header */
  var prog=$('.prog'), nav=$('.nav'), ticking=false;
  function onScroll(){
    var d=document.documentElement, max=d.scrollHeight-window.innerHeight, y=window.pageYOffset;
    prog.style.transform='scaleX('+(max>0?Math.min(1,y/max):0)+')';
    nav.classList.toggle('stuck',y>24); ticking=false;
  }
  window.addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true}); onScroll();

  /* in-page navigation, offset for the sticky header */
  function jump(sel){
    var t=sel==='#top'?root:$(sel); if(!t) return false;
    var off=sel==='#top'?0:(nav?nav.offsetHeight:0);
    var y=Math.max(0,t.getBoundingClientRect().top+window.pageYOffset-off+1);
    try{window.scrollTo({top:y,behavior:reduce?'auto':'smooth'})}catch(_){window.scrollTo(0,y)}
    if(history.replaceState&&sel!=='#top') history.replaceState(null,'',sel);
    return true;
  }
  root.addEventListener('click',function(e){
    var a=e.target.closest('a[href^="#"]'); if(!a||a.getAttribute('href').length<2) return;
    if(jump(a.getAttribute('href'))) e.preventDefault();
  });

  /* reveal on scroll, with staggered children */
  $$('[data-stagger]').forEach(function(p){Array.prototype.forEach.call(p.children,function(c,i){c.setAttribute('data-r','');c.style.setProperty('--d',(i*80)+'ms')})});
  var io=new IntersectionObserver(function(es){es.forEach(function(e){
    if(!e.isIntersecting) return; var el=e.target; el.classList.add('in'); io.unobserve(el);
    el.dispatchEvent(new CustomEvent('ai:reveal'));
    setTimeout(function(){el.style.setProperty('--d','0ms');el.classList.add('done')},1600);
  })},{threshold:.18,rootMargin:'0px 0px -6% 0px'});
  $$('[data-r],.pipe,.chart').forEach(function(el){io.observe(el)});

  /* cursor-aware edge light on cards and hero */
  function track(el){el.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect();el.style.setProperty('--mx',(e.clientX-r.left)+'px');el.style.setProperty('--my',(e.clientY-r.top)+'px')})}
  if(fine){ $$('.card').forEach(track); track($('.hero')); }

  /* slight tilt on the hero terminal */
  var stage=$('.hero .stage'), tilt=$('.hero .tilt');
  if(fine&&!reduce&&stage){
    stage.addEventListener('pointermove',function(e){var r=stage.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;tilt.style.transform='rotateY('+(x*5)+'deg) rotateX('+(-y*5)+'deg)'});
    stage.addEventListener('pointerleave',function(){tilt.style.transform=''});
  }

  /* terminal playback (replayable) */
  function play(term){
    var lines=$$('.ln',term), rp=$('[data-replay]',term);
    term._run=(term._run||0)+1; var run=term._run;
    if(reduce){lines.forEach(function(l){l.classList.add('on')});return}
    lines.forEach(function(l){l.classList.remove('on')});
    if(rp) rp.hidden=true;
    var caret=term._caret||(term._caret=document.createElement('span')); caret.className='caret'; var i=0;
    (function next(){
      if(run!==term._run) return;
      if(i>=lines.length){if(rp) rp.hidden=false;return}
      var l=lines[i++]; l.classList.add('on'); l.appendChild(caret);
      var t=$('[data-type]',l);
      if(t){var full=t.getAttribute('data-type'),k=0;t.textContent='';
        (function tick(){if(run!==term._run)return;t.textContent=full.slice(0,++k); if(k<full.length) setTimeout(tick,30+Math.random()*45); else setTimeout(next,450)})();
      } else setTimeout(next,+(l.getAttribute('data-wait')||170));
    })();
  }
  $$('[data-play]').forEach(function(t){
    var host=t.closest('[data-r]')||t;
    host.addEventListener('ai:reveal',function(){setTimeout(function(){play(t)},350)},{once:true});
    var rp=$('[data-replay]',t); if(rp) rp.addEventListener('click',function(){play(t)});
  });

  /* incident trace: steps light up from incident back to prompt */
  var steps=$$('.trace li'), tTimer=null;
  function traceTo(n,animate){
    clearTimeout(tTimer);
    if(!animate||reduce){steps.forEach(function(s,i){s.classList.toggle('lit',i<=n)});return}
    var i=0; steps.forEach(function(s){s.classList.remove('lit')});
    (function step(){steps[i].classList.add('lit'); if(i++<n) tTimer=setTimeout(step,420)})();
  }
  steps.forEach(function(s,i){$('button',s).addEventListener('click',function(){traceTo(i,true)})});
  var loop=$('.loop'); if(loop) loop.addEventListener('ai:reveal',function(){setTimeout(function(){traceTo(steps.length-1,true)},500)},{once:true});

  /* blast radius explorer */
  var R=[64,118,172,226], NS='http://www.w3.org/2000/svg', rip=$('.radar .rip');
  var COL=['#6FD6A4','#8EC5FF','#FFD37A','#FF9A9A'];
  var SVC=[[['checkout-ui',-35]],[['checkout-api',205],['cart',25]],[['orders',145],['payments',245],['invoices',325],['notifications',60]],[['auth',105],['gateway',195],['billing',285],['search',12]]];
  var CAP=['1 service · 1 team','3 services · 1 team','7 services · 4 teams','11 services · every team'];
  var FILES=['checkout-ui/Button.tsx','orders/api/list.ts','date-utils/format.ts','core/auth/session.ts'];
  var rings=$$('.radar .ring').sort(function(a,b){return a.getAttribute('data-t')-b.getAttribute('data-t')});
  SVC.forEach(function(list,t){list.forEach(function(s){
    var rr=R[t]-(t?27:24), rad=s[1]*Math.PI/180, x=250+rr*Math.cos(rad), y=250+rr*Math.sin(rad), right=Math.cos(rad)>=0;
    var g=document.createElementNS(NS,'g'); g.setAttribute('class','dt');
    g.innerHTML='<line x1="250" y1="250" x2="'+x.toFixed(1)+'" y2="'+y.toFixed(1)+'" stroke="'+COL[t]+'" stroke-opacity=".28"/><circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="4.5" fill="'+COL[t]+'"/><text x="'+(x+(right?9:-9)).toFixed(1)+'" y="'+(y+3.5).toFixed(1)+'" text-anchor="'+(right?'start':'end')+'">'+s[0]+'</text>';
    rings[t].appendChild(g);
  })});
  var chgs=$$('.chg'), tiers=$$('.tier'), tierBox=$('.tiers'), rf=$('.rf'), rs=$('.rs'), cur=-1, auto=null, user=false, timers=[];
  function activate(t){
    if(t===cur) return; cur=t;
    timers.forEach(clearTimeout); timers=[];
    chgs.forEach(function(b,i){b.setAttribute('aria-pressed',i===t?'true':'false')});
    tierBox.classList.add('live'); tiers.forEach(function(x,i){x.classList.toggle('on',i===t)});
    rf.textContent=FILES[t]; rs.textContent=CAP[t];
    rings.forEach(function(g){g.classList.remove('lit','act')});
    if(reduce){rings.forEach(function(g,i){g.classList.toggle('lit',i<=t);g.classList.toggle('act',i===t)});return}
    for(var i=0;i<=t;i++)(function(i){timers.push(setTimeout(function(){rings[i].classList.add('lit');if(i===t)rings[i].classList.add('act')},i*230))})(i);
    if(rip.animate) rip.animate([{transform:'scale(0)',opacity:.9},{transform:'scale('+(R[t]/226)+')',opacity:0}],{duration:400+t*260,easing:'cubic-bezier(.3,.6,.3,1)'});
  }
  function stop(){if(auto){clearInterval(auto);auto=null}}
  chgs.forEach(function(b,i){
    b.addEventListener('click',function(){user=true;stop();activate(i)});
    if(fine) b.addEventListener('pointerenter',function(){user=true;stop();activate(i)});
  });
  activate(2);
  $$('[data-thread]').forEach(function(b){b.addEventListener('click',function(){user=true;stop();activate(+b.getAttribute('data-thread'))})});
  var bio=new IntersectionObserver(function(es){es.forEach(function(e){
    if(e.isIntersecting&&!user&&!reduce&&!auto){var n=0;cur=-1;activate(0);auto=setInterval(function(){activate(++n%4)},3000)}
    else if(!e.isIntersecting) stop();
  })},{threshold:.35});
  bio.observe($('#blast'));

  /* chart hover */
  var P=[[60,148],[122,142],[184,151],[245,139],[307,145],[369,148],[431,136],[493,142],[555,145],[616,118],[678,94],[740,76]];
  var csvg=$('.chart svg'), hit=$('.chart .hit'), cross=$('.chart .cross'), cx=$('.chart .cx'), cd=$('.chart .cd'), tt=$('.chart .tt'), tx=$('.chart .tx');
  function show(e){
    var pt=csvg.createSVGPoint(); pt.x=e.clientX; pt.y=e.clientY; var m=csvg.getScreenCTM(); if(!m) return; var p=pt.matrixTransform(m.inverse());
    var best=0; P.forEach(function(q,i){if(Math.abs(q[0]-p.x)<Math.abs(P[best][0]-p.x)) best=i});
    var q=P[best], w=11-best, out=q[1]<130;
    cx.setAttribute('x1',q[0]);cx.setAttribute('x2',q[0]);cd.setAttribute('cx',q[0]);cd.setAttribute('cy',q[1]);
    cd.setAttribute('stroke',out?'#F2B25C':'#fff');
    tx.textContent=(w===0?'This week':w+'w ago')+' · '+(out?'above range':'in range');
    var k=Math.min(1.9,Math.max(1,420/csvg.clientWidth)), tw=168*k, th=28*k;
    var bx=Math.min(Math.max(q[0]-tw/2,40),760-tw), by=q[1]-th-14<20?q[1]+14:q[1]-th-14;
    tt.setAttribute('transform','translate('+bx+','+by+') scale('+k+')'); cross.classList.add('on');
  }
  hit.addEventListener('pointermove',show); hit.addEventListener('pointerdown',show);
  hit.addEventListener('pointerleave',function(){cross.classList.remove('on')});

  /* count up */
  $$('[data-count]').forEach(function(el){
    var host=el.closest('[data-r]'), end=+el.getAttribute('data-count');
    host.addEventListener('ai:reveal',function(){
      if(reduce) return; var t0=null; el.textContent='0+';
      (function f(ts){if(!t0)t0=ts;var k=Math.min(1,(ts-t0)/1400),v=Math.round(end*(1-Math.pow(1-k,3)));el.textContent=v+'+';if(k<1)requestAnimationFrame(f)})(performance.now());
    },{once:true});
  });

  /* active header link */
  var links=$$('.links a'), map={};
  links.forEach(function(a){var h=a.getAttribute('href');if(h.charAt(0)==='#') map[h.slice(1)]=a});
  var nio=new IntersectionObserver(function(es){es.forEach(function(e){
    if(e.isIntersecting){links.forEach(function(a){a.classList.remove('on')}); if(map[e.target.id]) map[e.target.id].classList.add('on')}
  })},{rootMargin:'-45% 0px -50% 0px'});
  $$('section[id]').forEach(function(s){nio.observe(s)});

  /* quick navigation (Cmd/Ctrl K) */
  var ITEMS=[['Blast radius','#blast'],['Where it works','#tools'],['The shift','#how'],['When production breaks','#incident'],['Principles','#principles'],['For engineering leaders','#leaders'],['Your team against its own normal','#metrics'],['Questions from standup','#standup'],['FAQ','#faq'],['Why us','#why'],['Get in touch','#contact'],['Email founders@airambh.com','mailto:founders@airambh.com?subject=Hello%20AIrambh']];
  var ck=$('.cmdk'), inp=$('input',ck), ul=$('ul',ck), sel=0, shown=[], lastFocus=null;
  function render(){
    var q=inp.value.trim().toLowerCase();
    shown=ITEMS.filter(function(it){return !q||it[0].toLowerCase().indexOf(q)>-1});
    sel=Math.min(sel,Math.max(0,shown.length-1));
    ul.innerHTML=shown.length?shown.map(function(it,i){return '<li role="option" data-i="'+i+'" class="'+(i===sel?'sel':'')+'" aria-selected="'+(i===sel)+'">'+it[0]+'<small>'+(it[1].indexOf('mailto')===0?'email':'section')+'</small></li>'}).join(''):'<li style="cursor:default">No matches</li>';
    var s=$('li.sel',ul); if(s){var lt=s.offsetTop,lb=lt+s.offsetHeight; if(lt<ul.scrollTop) ul.scrollTop=lt-8; else if(lb>ul.scrollTop+ul.clientHeight) ul.scrollTop=lb-ul.clientHeight+8;}
  }
  function open(){lastFocus=document.activeElement;ck.classList.add('open');inp.value='';sel=0;render();setTimeout(function(){inp.focus()},10)}
  function close(){ck.classList.remove('open');if(lastFocus&&lastFocus.focus){try{lastFocus.focus({preventScroll:true})}catch(_){}}}
  function go(i){var it=shown[i]; if(!it) return; close();
    if(it[1].indexOf('mailto')===0) window.location.href=it[1]; else jump(it[1]);
  }
  $$('[data-cmdk]').forEach(function(b){b.addEventListener('click',open)});
  ck.addEventListener('click',function(e){if(e.target===ck) close()});
  ul.addEventListener('click',function(e){var li=e.target.closest('li[data-i]'); go(li?+li.getAttribute('data-i'):sel)});
  ul.addEventListener('pointermove',function(e){var li=e.target.closest('li[data-i]'); if(!li) return; var i=+li.getAttribute('data-i'); if(i===sel) return; sel=i; $$('li',ul).forEach(function(x,j){x.classList.toggle('sel',j===i);x.setAttribute('aria-selected',j===i)})});
  inp.addEventListener('input',function(){sel=0;render()});
  document.addEventListener('keydown',function(e){
    if((e.metaKey||e.ctrlKey)&&(e.key==='k'||e.key==='K')){e.preventDefault();ck.classList.contains('open')?close():open();return}
    if(!ck.classList.contains('open')) return;
    if(e.key==='Escape'){e.preventDefault();close()}
    else if(e.key==='ArrowDown'){e.preventDefault();sel=(sel+1)%Math.max(1,shown.length);render()}
    else if(e.key==='ArrowUp'){e.preventDefault();sel=(sel-1+shown.length)%Math.max(1,shown.length);render()}
    else if(e.key==='Enter'){e.preventDefault();go(sel)}
    else if(e.key==='Tab'){e.preventDefault();inp.focus()}
  });
})();
