/* Games. Each game: {icon, t, d, topic, age, init(body, api) → {render}}. Mounted into <div class="game" data-game="id">. */
(function(){
'use strict';
var QB=window.QB,U=QB.u,t=U.t,fmt=U.fmt,esc=U.esc;
var G=QB.GAMES={};
var now=function(){return performance.now();};
var sec=function(ms){return (ms/1000).toFixed(1);};

/* ---------- shared bits ---------- */
function levels(list,cur){return '<div class="levels">'+list.map(function(l){return '<button type="button" data-lv="'+l[0]+'" aria-pressed="'+(String(l[0])===String(cur))+'">'+(l[1].indexOf('g_')===0?t(l[1]):l[1])+'</button>';}).join('')+'</div>';}
var LV3=[['e','g_easy'],['m','g_med'],['h','g_hard']];
var LV2=[['e','g_easy'],['h','g_hard']];
function stat(label,val,attr){return '<span class="gstat"'+(attr?' '+attr:'')+'>'+(label?'<small>'+label+'</small> ':'')+val+'</span>';}
function win(stars,text){
  return '<div class="win"><div class="wst">'+U.stars(stars)+'</div><h4>'+t('g_win')+'</h4><p>'+(text||'')+'</p><p class="small">'+fmt(t('g_win_p'),{s:stars})+'</p><button type="button" class="btn sm" data-a="again">'+t('g_again')+'</button></div>';
}
function startScreen(extra){return '<div class="screen" style="display:grid;place-items:center;gap:10px;padding:34px 14px;text-align:center">'+(extra||'')+'<button type="button" class="btn warm" data-a="start">▶ '+t('g_start')+'</button></div>';}
function flash(el,cls,ms){if(!el)return;el.classList.add(cls);setTimeout(function(){el.classList.remove(cls);},ms||400);}
function scoreStars(score,max){var r=score/max;return r>=.95?3:(r>=.7?2:(r>0?1:0));}

/* ============ PERCEPTION ============ */

/* Schulte table */
G.schulte={icon:'🔢',t:'g_schulte_t',d:'g_schulte_d',topic:'title',age:'5+',init:function(b,g){
  var S={n:U.store.get('sch-n',4),nums:[],next:1,t0:0,iv:null,st:'idle',miss:0,res:0,rec:false};
  if(QB.role==='parents'&&!U.store.get('sch-n'))S.n=3;
  var TH={3:[7,14],4:[18,32],5:[32,58]};
  function best(){return U.store.get('sch-best-'+S.n,null);}
  function start(){S.nums=U.shuffle(U.range(1,S.n*S.n));S.next=1;S.miss=0;S.st='run';S.t0=now();clearInterval(S.iv);S.iv=setInterval(function(){var e=b.querySelector('[data-tm]');if(e)e.textContent=sec(now()-S.t0)+' '+t('g_sec');},100);render();}
  function finish(){
    clearInterval(S.iv);S.res=(now()-S.t0)/1000;var th=TH[S.n],st=S.res<=th[0]?3:(S.res<=th[1]?2:1);if(S.miss>3)st=Math.max(1,st-1);
    var bs=best();S.rec=!bs||S.res<bs;if(S.rec){U.store.set('sch-best-'+S.n,+S.res.toFixed(1));}
    S.st='win';S.stars=st;QB.sfx.play('win');render();g.done(st,Math.round(S.res),0,S.n+'×'+S.n+' · '+S.res.toFixed(1)+' '+t('g_sec'));
  }
  function render(){
    var bs=best(),h='<div class="gbar">'+levels([[3,'3×3'],[4,'4×4'],[5,'5×5']],S.n)+'<span class="sp"></span>'+stat(t('g_best'),bs?bs+' '+t('g_sec'):'—')+'</div>';
    if(S.st==='idle')h+=startScreen('<div style="font-size:2.4rem">🎯</div>');
    else if(S.st==='run'){
      h+='<div class="gbar"><span class="sch-next">'+t('g_schulte_next')+' <b data-nx>'+S.next+'</b></span><span class="sp"></span>'+stat('','0.0','data-tm')+stat(t('g_miss'),'<span data-ms>'+S.miss+'</span>')+'</div>';
      h+='<div class="sch" style="grid-template-columns:repeat('+S.n+',minmax(0,1fr))">'+S.nums.map(function(n){return '<button type="button" data-n="'+n+'"'+(n<S.next?' class="done"':'')+'>'+n+'</button>';}).join('')+'</div>';
    }else h+=win(S.stars||1,'⏱ '+S.res.toFixed(1)+' '+t('g_sec')+(S.rec?' · 🏅 '+t('g_record'):''));
    b.innerHTML=h;
  }
  b.addEventListener('click',function(e){
    var x=e.target.closest('button');if(!x)return;
    if(x.dataset.lv){S.n=+x.dataset.lv;U.store.set('sch-n',S.n);S.st='idle';clearInterval(S.iv);render();return;}
    if(x.dataset.a==='start'||x.dataset.a==='again'){start();return;}
    if(x.dataset.n&&S.st==='run'){
      var n=+x.dataset.n;
      if(n===S.next){x.classList.add('done');S.next++;QB.sfx.play('tap');var nx=b.querySelector('[data-nx]');if(nx)nx.textContent=Math.min(S.next,S.n*S.n);if(S.next>S.n*S.n)finish();}
      else if(n>S.next){S.miss++;flash(x,'bad',300);QB.sfx.play('no');var ms=b.querySelector('[data-ms]');if(ms)ms.textContent=S.miss;}
    }
  });
  render();return {render:render};
}};

/* Spot the difference (procedurally generated, endless levels) */
G.spot={icon:'🔍',t:'g_spot_t',d:'g_spot_d',topic:'title',age:'4+',init:function(b,g){
  var LV=[[4,3,3],[4,3,4],[5,4,5],[5,4,6],[6,4,7]];
  var S={lv:0,A:[],B:[],diffs:[],found:{},miss:0,t0:0,st:'idle'};
  function make(){
    var c=LV[Math.min(S.lv,LV.length-1)],cols=c[0],rows=c[1],k=c[2],n=cols*rows;
    S.cols=cols;S.rows=rows;
    S.A=[];for(var i=0;i<n;i++)S.A.push({e:Math.random()<.78?U.pick(QB.SPOT):null,jx:(Math.random()-.5)*.35,jy:(Math.random()-.5)*.35,f:''});
    S.B=S.A.map(function(c){return {e:c.e,jx:c.jx,jy:c.jy,f:''};});
    var idx=U.sample(U.range(0,n-1),k);S.diffs=idx;S.found={};S.miss=0;
    idx.forEach(function(i){
      var a=S.A[i],bb=S.B[i];
      if(!a.e){bb.e=U.pick(QB.SPOT);return;}
      var ty=U.pick(['rep','rep','del','hue','big']);
      if(ty==='rep'){var e;do{e=U.pick(QB.SPOT);}while(e===a.e);bb.e=e;}
      else if(ty==='del')bb.e=null;
      else if(ty==='hue')bb.f='filter:hue-rotate(150deg) saturate(1.6);';
      else bb.f='transform:translate(-50%,-50%) scale(1.6);';
    });
    S.st='run';S.t0=now();
  }
  function pic(cells,side){
    var w=100/S.cols,hh=100/S.rows;
    return '<div class="spic" data-side="'+side+'">'+cells.map(function(c,i){
      var x=(i%S.cols+.5+c.jx)*w,y=(Math.floor(i/S.cols)+.5+c.jy)*hh;
      var st='left:'+x.toFixed(1)+'%;top:'+y.toFixed(1)+'%;transform:translate(-50%,-50%);'+c.f;
      return c.e?'<span class="cell" style="'+st+'">'+c.e+'</span>':'';
    }).join('')+S.diffs.filter(function(i){return S.found[i];}).map(function(i){return ring(i);}).join('')+'</div>';
  }
  function ring(i){var w=100/S.cols,hh=100/S.rows,c=S.A[i];return '<span class="ring" style="left:'+((i%S.cols+.5+c.jx)*w-w*.42).toFixed(1)+'%;top:'+((Math.floor(i/S.cols)+.5+c.jy)*hh-hh*.42).toFixed(1)+'%;width:'+(w*.84).toFixed(1)+'%;height:'+(hh*.84).toFixed(1)+'%"></span>';}
  function render(){
    var nf=Object.keys(S.found).length;
    var h='<div class="gbar">'+stat(t('g_level'),S.lv+1)+(S.st==='run'?stat(t('g_found'),nf+' / '+S.diffs.length)+stat(t('g_miss'),S.miss):'')+'</div>';
    if(S.st==='idle')h+=startScreen('<div style="font-size:2.4rem">🔍</div>');
    else if(S.st==='run')h+='<div class="spot">'+pic(S.A,'a')+pic(S.B,'b')+'</div>';
    else h+=win(S.stars,'')+'';
    if(S.st==='win')h=h.replace('data-a="again">'+t('g_again'),'data-a="nextlv">'+t('g_next')+' → '+t('g_level')+' '+(S.lv+2));
    b.innerHTML=h;
  }
  b.addEventListener('click',function(e){
    var x=e.target.closest('button');
    if(x){if(x.dataset.a==='start'||x.dataset.a==='again'){make();render();}else if(x.dataset.a==='nextlv'){S.lv++;make();render();}return;}
    var p=e.target.closest('.spic');if(!p||S.st!=='run')return;
    var r=p.getBoundingClientRect(),cx=(e.clientX-r.left)/r.width,cy=(e.clientY-r.top)/r.height;
    var col=Math.floor(cx*S.cols),row=Math.floor(cy*S.rows),i=row*S.cols+col;
    var hit=-1;S.diffs.forEach(function(d){if(S.found[d])return;var c=S.A[d],dx=(d%S.cols+.5+c.jx)/S.cols-cx,dy=(Math.floor(d/S.cols)+.5+c.jy)/S.rows-cy;if(Math.abs(dx)<.6/S.cols&&Math.abs(dy)<.6/S.rows)hit=d;});
    if(hit<0&&S.diffs.indexOf(i)>=0&&!S.found[i])hit=i;
    if(hit>=0){S.found[hit]=true;QB.sfx.play('ok');
      if(Object.keys(S.found).length===S.diffs.length){S.st='win';S.stars=S.miss<=1?3:(S.miss<=3?2:1);QB.sfx.play('win');render();g.done(S.stars,S.diffs.length,S.diffs.length,t('g_level')+' '+(S.lv+1));return;}
      render();
    }else{S.miss++;QB.sfx.play('no');var m=document.createElement('span');m.className='miss';m.textContent='❌';m.style.left=(cx*100-3)+'%';m.style.top=(cy*100-5)+'%';p.appendChild(m);setTimeout(function(){m.remove();},700);
      var ms=b.querySelectorAll('.gstat')[2];if(ms)ms.innerHTML='<small>'+t('g_miss')+'</small> '+S.miss;}
  });
  render();return {render:render};
}};

/* Memory pairs */
G.memory={icon:'🃏',t:'g_memory_t',d:'g_memory_d',topic:'title',age:'3+',init:function(b,g){
  var S={p:QB.role==='parents'?6:8,cards:[],up:[],got:{},moves:0,lock:false,st:'idle',t0:0};
  function start(){var em=U.sample(QB.MEMO,S.p);S.cards=U.shuffle(em.concat(em));S.up=[];S.got={};S.moves=0;S.lock=false;S.st='run';S.t0=now();render();}
  function render(){
    var h='<div class="gbar">'+levels([[6,'6'],[8,'8'],[10,'10']],S.p)+'<span class="sp"></span>'+(S.st==='run'?stat(t('g_moves'),'<span data-mv>'+S.moves+'</span>'):'')+'</div>';
    if(S.st==='idle')h+=startScreen('<div style="font-size:2.4rem">🃏</div>');
    else if(S.st==='run'){var cols=S.p===10?5:4;h+='<div class="mem" style="grid-template-columns:repeat('+cols+',minmax(0,1fr))">'+S.cards.map(function(c,i){return '<button type="button" data-c="'+i+'" aria-label="card '+(i+1)+'" class="'+(S.got[i]?'up got':(S.up.indexOf(i)>=0?'up':''))+'"><span class="bk"></span><span class="fc">'+c+'</span></button>';}).join('')+'</div>';}
    else h+=win(S.stars,t('g_moves')+': '+S.moves);
    b.innerHTML=h;
  }
  b.addEventListener('click',function(e){
    var x=e.target.closest('button');if(!x)return;
    if(x.dataset.lv){S.p=+x.dataset.lv;S.st='idle';render();return;}
    if(x.dataset.a==='start'||x.dataset.a==='again'){start();return;}
    if(x.dataset.c===undefined||S.lock)return;
    var i=+x.dataset.c;if(S.got[i]||S.up.indexOf(i)>=0)return;
    x.classList.add('up');S.up.push(i);QB.sfx.play('flip');
    if(S.up.length===2){
      S.moves++;var mv=b.querySelector('[data-mv]');if(mv)mv.textContent=S.moves;
      var a=S.up[0],c=S.up[1];
      if(S.cards[a]===S.cards[c]){S.got[a]=S.got[c]=true;S.up=[];QB.sfx.play('ok');
        b.querySelector('[data-c="'+a+'"]').classList.add('got');x.classList.add('got');
        if(Object.keys(S.got).length===S.cards.length){S.st='win';S.stars=S.moves<=S.p*1.5?3:(S.moves<=S.p*2.2?2:1);setTimeout(function(){QB.sfx.play('win');render();g.done(S.stars,S.p,S.moves,S.p+' · '+S.moves+' '+t('g_moves'));},500);}
      }else{S.lock=true;setTimeout(function(){b.querySelectorAll('[data-c="'+a+'"],[data-c="'+c+'"]').forEach(function(el){el.classList.remove('up');});S.up=[];S.lock=false;},800);}
    }
  });
  render();return {render:render};
}};

/* Find the shadow */
G.shadows={icon:'🌑',t:'g_shadows_t',d:'g_shadows_d',topic:'title',age:'3–6',init:function(b,g){
  var S={lv:'e',r:0,N:8,score:0,first:true,opts:[],target:null,st:'idle'};
  function round(){var n=S.lv==='e'?3:4;S.opts=U.sample(QB.SHADOWS,n);S.target=U.pick(S.opts);S.first=true;}
  function start(){S.r=0;S.score=0;S.st='run';round();render();}
  function render(){
    var h='<div class="gbar">'+levels(LV2,S.lv)+'<span class="sp"></span>'+(S.st==='run'?stat(t('g_round'),(S.r+1)+' / '+S.N)+stat('⭐',S.score):'')+'</div>';
    if(S.st==='idle')h+=startScreen('<div style="font-size:2.4rem;filter:brightness(0)">🦒</div>');
    else if(S.st==='run')h+='<div class="target"><span class="big">'+S.target+'</span><p class="prompt">'+t('g_shadows_q')+'</p></div><div class="picks">'+S.opts.map(function(o){return '<button type="button" class="pick" data-o="'+o+'"><span class="sil">'+o+'</span></button>';}).join('')+'</div>';
    else h+=win(S.stars,S.score+' / '+S.N);
    b.innerHTML=h;
  }
  b.addEventListener('click',function(e){
    var x=e.target.closest('button');if(!x)return;
    if(x.dataset.lv){S.lv=x.dataset.lv;S.st='idle';render();return;}
    if(x.dataset.a==='start'||x.dataset.a==='again'){start();return;}
    if(!x.dataset.o||S.st!=='run'||S.busy)return;
    if(x.dataset.o===S.target){x.classList.add('right');x.querySelector('.sil').classList.remove('sil');QB.sfx.play('ok');if(S.first)S.score++;S.busy=true;
      setTimeout(function(){S.busy=false;S.r++;if(S.r>=S.N){S.st='win';S.stars=scoreStars(S.score,S.N)||1;QB.sfx.play('win');render();g.done(S.stars,S.score,S.N);}else{round();render();}},750);}
    else{S.first=false;flash(x,'wrong');QB.sfx.play('no');}
  });
  render();return {render:render};
}};

/* Colours and shapes (ages 3–5) */
var COLORS={red:'#e53935',yellow:'#fbc02d',blue:'#1e88e5',green:'#43a047',orange:'#fb8c00',purple:'#8e24aa'};
var SHAPES={circle:'<circle cx="50" cy="50" r="40"/>',square:'<rect x="14" y="14" width="72" height="72" rx="6"/>',triangle:'<path d="M50 10L92 86H8Z"/>',oval:'<ellipse cx="50" cy="50" rx="44" ry="28"/>'};
G.colors={icon:'🎨',t:'g_colors_t',d:'g_colors_d',topic:'title',age:'3–5',init:function(b,g){
  var S={lv:'e',r:0,N:8,score:0,first:true,opts:[],target:null,st:'idle'};
  function round(){
    var cs=S.lv==='e'?['red','yellow','blue','green']:Object.keys(COLORS),ss=S.lv==='e'?['circle','square','triangle']:Object.keys(SHAPES),n=S.lv==='e'?4:6;
    var all=[];cs.forEach(function(c){ss.forEach(function(s){all.push([c,s]);});});
    S.opts=U.sample(all,n);S.target=U.pick(S.opts);S.first=true;
  }
  function prompt(){var c=t('col_'+S.target[0]),s=t('shp_'+S.target[1]);return U.cap(fmt(t('g_colors_q'),{c:c,s:s}));}
  function start(){S.r=0;S.score=0;S.st='run';round();render();}
  function render(){
    var h='<div class="gbar">'+levels(LV2,S.lv)+'<span class="sp"></span>'+(S.st==='run'?stat(t('g_round'),(S.r+1)+' / '+S.N)+stat('⭐',S.score):'')+'</div>';
    if(S.st==='idle')h+=startScreen('<div style="font-size:2.4rem">🔴🟦🔺</div>');
    else if(S.st==='run'){
      h+='<p class="prompt">'+esc(prompt())+(QB.speak.can(QB.lang)?' <button type="button" class="iconbtn" data-a="say" aria-label="🔊">🔊</button>':'')+'</p>';
      h+='<div class="picks">'+S.opts.map(function(o,i){return '<button type="button" class="pick" data-i="'+i+'" aria-label="'+t('col_'+o[0])+' '+t('shp_'+o[1])+'"><svg class="shape" viewBox="0 0 100 100" fill="'+COLORS[o[0]]+'">'+SHAPES[o[1]]+'</svg></button>';}).join('')+'</div>';
    }else h+=win(S.stars,S.score+' / '+S.N);
    b.innerHTML=h;
  }
  b.addEventListener('click',function(e){
    var x=e.target.closest('button');if(!x)return;
    if(x.dataset.lv){S.lv=x.dataset.lv;S.st='idle';render();return;}
    if(x.dataset.a==='start'||x.dataset.a==='again'){start();return;}
    if(x.dataset.a==='say'){QB.speak.say(prompt(),QB.lang);return;}
    if(x.dataset.i===undefined||S.st!=='run'||S.busy)return;
    var o=S.opts[+x.dataset.i];
    if(o===S.target){x.classList.add('right');QB.sfx.play('ok');if(S.first)S.score++;S.busy=true;
      setTimeout(function(){S.busy=false;S.r++;if(S.r>=S.N){S.st='win';S.stars=scoreStars(S.score,S.N)||1;QB.sfx.play('win');render();g.done(S.stars,S.score,S.N);}else{round();render();}},700);}
    else{S.first=false;flash(x,'wrong');QB.sfx.play('no');}
  });
  render();return {render:render};
}};

/* ============ THINKING ============ */

/* Odd one out */
G.odd={icon:'🧺',t:'g_odd_t',d:'g_odd_d',topic:'k_title',age:'4–7',init:function(b,g){
  var S={lv:'e',r:0,N:8,score:0,first:true,items:[],odd:null,cat:'',st:'idle',solved:false};
  var keys=Object.keys(QB.CATS);
  function round(){
    var A,B;
    if(S.lv==='h'){var p=U.pick(QB.CAT_NEAR);if(Math.random()<.5){A=p[0];B=p[1];}else{A=p[1];B=p[0];}}
    else{do{A=U.pick(keys);B=U.pick(keys);}while(A===B||QB.CAT_NEAR.some(function(p){return (p[0]===A&&p[1]===B)||(p[0]===B&&p[1]===A);}));}
    var three=U.sample(QB.CATS[A],3);S.odd=U.pick(QB.CATS[B]);S.cat=A;S.items=U.shuffle(three.concat([S.odd]));S.first=true;S.solved=false;
  }
  function start(){S.r=0;S.score=0;S.st='run';round();render();}
  function render(){
    var h='<div class="gbar">'+levels(LV2,S.lv)+'<span class="sp"></span>'+(S.st==='run'?stat(t('g_round'),(S.r+1)+' / '+S.N)+stat('⭐',S.score):'')+'</div>';
    if(S.st==='idle')h+=startScreen('<div style="font-size:2.2rem">🍎🍐🍊🚗</div>');
    else if(S.st==='run'){
      h+='<div class="picks">'+S.items.map(function(o){return '<button type="button" class="pick'+(S.solved&&o===S.odd?' right':'')+'" data-o="'+o+'"'+(S.solved?' disabled':'')+'>'+o+'</button>';}).join('')+'</div>';
      h+='<p class="gmsg'+(S.solved?' ok':'')+'" style="text-align:center">'+(S.solved?fmt(t('g_odd_expl'),{x:S.odd,c:t('cat_'+S.cat)}):'')+'</p>';
      if(S.solved)h+='<div style="text-align:center"><button type="button" class="btn sm" data-a="next">'+t('g_next')+' →</button></div>';
    }else h+=win(S.stars,S.score+' / '+S.N);
    b.innerHTML=h;
  }
  b.addEventListener('click',function(e){
    var x=e.target.closest('button');if(!x)return;
    if(x.dataset.lv){S.lv=x.dataset.lv;S.st='idle';render();return;}
    if(x.dataset.a==='start'||x.dataset.a==='again'){start();return;}
    if(x.dataset.a==='next'){S.r++;if(S.r>=S.N){S.st='win';S.stars=scoreStars(S.score,S.N)||1;QB.sfx.play('win');render();g.done(S.stars,S.score,S.N);}else{round();render();}return;}
    if(!x.dataset.o||S.solved)return;
    if(x.dataset.o===S.odd){if(S.first)S.score++;S.solved=true;QB.sfx.play('ok');render();}
    else{S.first=false;flash(x,'wrong');QB.sfx.play('no');}
  });
  render();return {render:render};
}};

/* What comes next (patterns) */
G.pattern={icon:'🔁',t:'g_pattern_t',d:'g_pattern_d',topic:'k_title',age:'4–7',init:function(b,g){
  var T={e:['AB','AAB','ABB'],m:['ABC','AABB','ABB'],h:['ABAC','AABC','ABCB','ABCD']};
  var S={lv:'e',r:0,N:8,score:0,first:true,seq:[],ans:'',opts:[],st:'idle',solved:false};
  function round(){
    var tpl=U.pick(T[S.lv]),letters='ABCD'.slice(0,new Set(tpl.split('')).size);
    var pool=U.pick(Object.keys(QB.CATS)),em=U.sample(QB.CATS[pool].length>=5?QB.CATS[pool]:QB.CATS.fruit,4);
    var map={};letters.split('').forEach(function(l,i){map[l]=em[i];});
    var len=S.lv==='e'?6:7;S.seq=[];for(var i=0;i<len;i++)S.seq.push(map[tpl[i%tpl.length]]);
    S.ans=map[tpl[len%tpl.length]];
    var others=em.filter(function(x){return x!==S.ans;});S.opts=U.shuffle([S.ans].concat(others.slice(0,2)));S.first=true;S.solved=false;
  }
  function start(){S.r=0;S.score=0;S.st='run';round();render();}
  function render(){
    var h='<div class="gbar">'+levels(LV3,S.lv)+'<span class="sp"></span>'+(S.st==='run'?stat(t('g_round'),(S.r+1)+' / '+S.N)+stat('⭐',S.score):'')+'</div>';
    if(S.st==='idle')h+=startScreen('<div style="font-size:2.2rem">🔴🔵🔴🔵❓</div>');
    else if(S.st==='run'){
      h+='<p class="prompt">'+t('pat_q')+'</p><div class="seqrow">'+S.seq.map(function(x){return '<span class="it">'+x+'</span>';}).join('')+'<span class="it q">'+(S.solved?S.ans:'?')+'</span></div>';
      h+='<div class="picks">'+S.opts.map(function(o){return '<button type="button" class="pick'+(S.solved&&o===S.ans?' right':'')+'" data-o="'+o+'"'+(S.solved?' disabled':'')+'>'+o+'</button>';}).join('')+'</div>';
      if(S.solved)h+='<div style="text-align:center"><button type="button" class="btn sm" data-a="next">'+t('g_next')+' →</button></div>';
    }else h+=win(S.stars,S.score+' / '+S.N);
    b.innerHTML=h;
  }
  b.addEventListener('click',function(e){
    var x=e.target.closest('button');if(!x)return;
    if(x.dataset.lv){S.lv=x.dataset.lv;S.st='idle';render();return;}
    if(x.dataset.a==='start'||x.dataset.a==='again'){start();return;}
    if(x.dataset.a==='next'){S.r++;if(S.r>=S.N){S.st='win';S.stars=scoreStars(S.score,S.N)||1;QB.sfx.play('win');render();g.done(S.stars,S.score,S.N);}else{round();render();}return;}
    if(!x.dataset.o||S.solved)return;
    if(x.dataset.o===S.ans){if(S.first)S.score++;S.solved=true;QB.sfx.play('ok');render();}
    else{S.first=false;flash(x,'wrong');QB.sfx.play('no');}
  });
  render();return {render:render};
}};

/* Story order */
G.story={icon:'🐣',t:'g_story_t',d:'g_story_d',topic:'k_title',age:'3–6',init:function(b,g){
  var S={list:[],r:0,score:0,seq:[],shown:[],placed:0,err:false,st:'idle'};
  function round(){S.seq=S.list[S.r];S.shown=U.shuffle(S.seq.map(function(x,i){return i;}));if(S.shown.every(function(v,i){return v===i;}))S.shown.reverse();S.placed=0;S.err=false;}
  function start(){S.list=U.shuffle(QB.STORIES.slice());S.r=0;S.score=0;S.st='run';round();render();}
  function render(){
    var N=S.list.length||QB.STORIES.length;
    var h='<div class="gbar">'+(S.st==='run'?stat(t('g_round'),(S.r+1)+' / '+N)+stat('⭐',S.score):'')+'</div>';
    if(S.st==='idle')h+=startScreen('<div style="font-size:2.2rem">🥚 → 🐣 → 🐔</div>');
    else if(S.st==='run'){
      h+='<p class="prompt">'+t('story_q')+'</p><div class="seqrow">'+S.seq.map(function(x,i){return '<span class="it'+(i<S.placed?'':' q')+'">'+(i<S.placed?x:(i+1))+'</span>';}).join('<span aria-hidden="true">→</span>')+'</div>';
      h+='<div class="picks">'+S.shown.map(function(i){return '<button type="button" class="pick" data-i="'+i+'"'+(i<S.placed?' disabled style="opacity:.25"':'')+'>'+S.seq[i]+'</button>';}).join('')+'</div>';
    }else h+=win(S.stars,S.score+' / '+N);
    b.innerHTML=h;
  }
  b.addEventListener('click',function(e){
    var x=e.target.closest('button');if(!x)return;
    if(x.dataset.a==='start'||x.dataset.a==='again'){start();return;}
    if(x.dataset.i===undefined||S.st!=='run'||S.busy)return;
    var i=+x.dataset.i;
    if(i===S.placed){S.placed++;QB.sfx.play('tap');
      if(S.placed===S.seq.length){if(!S.err)S.score++;QB.sfx.play('ok');render();S.busy=true;
        setTimeout(function(){S.busy=false;S.r++;if(S.r>=S.list.length){S.st='win';S.stars=scoreStars(S.score,S.list.length)||1;QB.sfx.play('win');render();g.done(S.stars,S.score,S.list.length);}else{round();render();}},900);}
      else render();
    }else{S.err=true;flash(x,'wrong');QB.sfx.play('no');}
  });
  render();return {render:render};
}};

/* Tower of Hanoi */
G.hanoi={icon:'🗼',t:'g_hanoi_t',d:'g_hanoi_d',topic:'k_title',age:'7+',init:function(b,g){
  var COL=['#ef8f7a','#efb94a','#7fc97f','#6aa9e9','#a78bfa','#f472b6'];
  var S={n:3,pegs:[],sel:null,moves:0,st:'run'};
  function start(){S.pegs=[U.range(1,S.n).reverse(),[],[]];S.sel=null;S.moves=0;S.st='run';render();}
  function render(){
    var min=Math.pow(2,S.n)-1;
    var h='<div class="gbar">'+levels([[3,fmt(t('g_disks'),{n:3})],[4,fmt(t('g_disks'),{n:4})],[5,fmt(t('g_disks'),{n:5})]],S.n)+'<span class="sp"></span>'+stat(t('g_moves'),S.moves)+stat('',fmt(t('g_hanoi_min'),{n:min}))+'</div>';
    if(S.st==='win'){h+=win(S.stars,t('g_moves')+': '+S.moves+' · '+fmt(t('g_hanoi_min'),{n:min}));b.innerHTML=h;return;}
    h+='<div class="han">'+S.pegs.map(function(p,i){return '<button type="button" class="peg'+(S.sel===i?' sel':'')+'" data-p="'+i+'" aria-label="'+(i+1)+'">'+p.map(function(d){return '<span class="disk" style="width:'+(26+d/S.n*70)+'%;background:'+COL[d-1]+'"></span>';}).join('')+'</button>';}).join('')+'</div>';
    h+='<div style="text-align:center"><button type="button" class="btn sm ghost" data-a="again">↺ '+t('g_again')+'</button></div>';
    b.innerHTML=h;
  }
  b.addEventListener('click',function(e){
    var x=e.target.closest('button');if(!x)return;
    if(x.dataset.lv){S.n=+x.dataset.lv;start();return;}
    if(x.dataset.a==='again'){start();return;}
    if(x.dataset.p===undefined||S.st!=='run')return;
    var p=+x.dataset.p;
    if(S.sel===null){if(S.pegs[p].length){S.sel=p;QB.sfx.play('tap');}render();return;}
    if(S.sel===p){S.sel=null;render();return;}
    var from=S.pegs[S.sel],to=S.pegs[p],d=from[from.length-1];
    if(!to.length||to[to.length-1]>d){to.push(from.pop());S.moves++;QB.sfx.play('flip');}else{QB.sfx.play('no');}
    S.sel=null;
    if(S.pegs[2].length===S.n){var min=Math.pow(2,S.n)-1;S.stars=S.moves<=min?3:(S.moves<=min*1.5?2:1);S.st='win';QB.sfx.play('win');render();g.done(S.stars,min,S.moves,fmt(t('g_disks'),{n:S.n})+' · '+S.moves+' '+t('g_moves'));return;}
    render();
  });
  start();return {render:render};
}};

/* Number logic */
G.numlogic={icon:'🔢',t:'g_numlogic_t',d:'g_numlogic_d',topic:'k_title',age:'9+',init:function(b,g){
  var S={lv:'e',r:0,N:10,score:0,streak:0,seq:[],ans:0,opts:[],st:'idle',picked:null};
  function gen(d){
    var a=U.rand(9)+1,k,s=[],i;
    var types=d===0?['add','add','sub','mul2']:(d===1?['add','alt','mul2','sq','inc']:['alt','fib','mul3','sq1','inc','sub2']);
    var ty=U.pick(types);
    if(ty==='add'){k=U.rand(5)+2;for(i=0;i<6;i++)s.push(a+k*i);}
    else if(ty==='sub'){k=U.rand(4)+2;a=k*6+U.rand(10);for(i=0;i<6;i++)s.push(a-k*i);}
    else if(ty==='mul2'){a=U.rand(3)+1;for(i=0;i<6;i++)s.push(a*Math.pow(2,i));}
    else if(ty==='mul3'){a=U.rand(2)+1;for(i=0;i<6;i++)s.push(a*Math.pow(3,i));}
    else if(ty==='alt'){var p=U.rand(5)+2,q=U.rand(3)+1;s.push(a);for(i=1;i<6;i++)s.push(s[i-1]+(i%2?p:-q));}
    else if(ty==='sq'){a=U.rand(3)+1;for(i=0;i<6;i++)s.push((a+i)*(a+i));}
    else if(ty==='sq1'){a=U.rand(3)+1;for(i=0;i<6;i++)s.push((a+i)*(a+i)+1);}
    else if(ty==='inc'){s.push(a);for(i=1;i<6;i++)s.push(s[i-1]+i);}
    else if(ty==='fib'){s=[a,a+U.rand(3)+1];for(i=2;i<6;i++)s.push(s[i-1]+s[i-2]);}
    else{k=U.rand(3)+2;a=100+U.rand(30);for(i=0;i<6;i++)s.push(a-k*i*i);}
    return s;
  }
  function round(){
    var d={e:0,m:1,h:2}[S.lv]+(S.r>=6?1:0);d=Math.min(d,2);
    var s=gen(d);S.seq=s.slice(0,5);S.ans=s[5];
    var diff=Math.max(1,Math.abs(s[5]-s[4])),set={};set[S.ans]=1;var opts=[S.ans];
    var cands=U.shuffle([S.ans+1,S.ans-1,S.ans+2,S.ans-2,S.ans+diff,S.ans-diff,s[4]+Math.round(diff/2),S.ans+10,S.ans*2]);
    cands.forEach(function(c){if(opts.length<4&&!set[c]&&c>=0){set[c]=1;opts.push(c);}});
    S.opts=U.shuffle(opts);S.picked=null;
  }
  function start(){S.r=0;S.score=0;S.streak=0;S.st='run';round();render();}
  function render(){
    var h='<div class="gbar">'+levels(LV3,S.lv)+'<span class="sp"></span>'+(S.st==='run'?stat(t('g_round'),(S.r+1)+' / '+S.N)+stat('🔥',S.streak):'')+'</div>';
    if(S.st==='idle')h+=startScreen('<div style="font:600 1.8rem var(--display)">2 · 4 · 8 · 16 · ?</div>');
    else if(S.st==='run'){
      h+='<p class="prompt">'+t('nl_q')+'</p><div class="nlseq">'+S.seq.map(function(x){return '<span>'+x+'</span>';}).join('')+'<span class="q">'+(S.picked!==null?S.ans:'?')+'</span></div>';
      h+='<div class="optrow">'+S.opts.map(function(o){var c='';if(S.picked!==null){if(o===S.ans)c='right';else if(o===S.picked)c='wrong';}return '<button type="button" class="'+c+'" data-o="'+o+'"'+(S.picked!==null?' disabled':'')+'>'+o+'</button>';}).join('')+'</div>';
      if(S.picked!==null)h+='<div style="text-align:center"><button type="button" class="btn sm" data-a="next">'+t('g_next')+' →</button></div>';
    }else h+=win(S.stars,S.score+' / '+S.N);
    b.innerHTML=h;
  }
  b.addEventListener('click',function(e){
    var x=e.target.closest('button');if(!x)return;
    if(x.dataset.lv){S.lv=x.dataset.lv;S.st='idle';render();return;}
    if(x.dataset.a==='start'||x.dataset.a==='again'){start();return;}
    if(x.dataset.a==='next'){S.r++;if(S.r>=S.N){S.st='win';S.stars=scoreStars(S.score,S.N)||1;QB.sfx.play('win');render();g.done(S.stars,S.score,S.N);}else{round();render();}return;}
    if(x.dataset.o===undefined||S.picked!==null)return;
    S.picked=+x.dataset.o;if(S.picked===S.ans){S.score++;S.streak++;QB.sfx.play('ok');}else{S.streak=0;QB.sfx.play('no');}render();
  });
  render();return {render:render};
}};

/* ============ SPEECH ============ */

/* Kinds of speech sorter */
G.sorter={icon:'🗂️',t:'g_sorter_t',d:'g_sorter_d',topic:'sp_title',age:null,init:function(b,g){
  var BK=[['dlg','💬'],['mon','🎤'],['wr','✍️'],['in','🤫']],ANS=['dlg','mon','wr','in','dlg','mon','wr','in','dlg','mon','wr','in'];
  var S={order:[],i:0,score:0,pick:null,st:'idle'};
  function start(){S.order=U.shuffle(U.range(1,12));S.i=0;S.score=0;S.pick=null;S.st='run';render();}
  function render(){
    var h='<div class="gbar">'+(S.st==='run'?stat('',(S.i+1)+' / 12')+stat('⭐',S.score):'')+'</div>';
    if(S.st==='idle')h+=startScreen('<div style="font-size:2.2rem">💬 🎤 ✍️ 🤫</div>');
    else if(S.st==='run'){
      var k=S.order[S.i],ans=ANS[k-1];
      h+='<div class="sortcard">'+t('so'+k)+'</div><div class="buckets">'+BK.map(function(bk){var c='';if(S.pick){if(bk[0]===ans)c='right';else if(bk[0]===S.pick)c='wrong';}return '<button type="button" class="'+c+'" data-b="'+bk[0]+'"'+(S.pick?' disabled':'')+'><span class="be">'+bk[1]+'</span>'+t('so_'+bk[0])+'</button>';}).join('')+'</div>';
      if(S.pick){h+='<p class="gmsg '+(S.pick===ans?'ok':'no')+'">'+(S.pick===ans?t('g_right'):t('g_wrong'))+'</p><p class="expl">'+t('so_'+ans)+': '+t('so_'+ans+'_d')+'</p><div><button type="button" class="btn sm" data-a="next">'+t('g_next')+' →</button></div>';}
    }else h+=win(S.stars,S.score+' / 12');
    b.innerHTML=h;
  }
  b.addEventListener('click',function(e){
    var x=e.target.closest('button');if(!x)return;
    if(x.dataset.a==='start'||x.dataset.a==='again'){start();return;}
    if(x.dataset.a==='next'){S.i++;S.pick=null;if(S.i>=12){S.st='win';S.stars=scoreStars(S.score,12)||1;QB.sfx.play('win');render();g.done(S.stars,S.score,12);}else render();return;}
    if(!x.dataset.b||S.pick)return;
    S.pick=x.dataset.b;var ok=S.pick===ANS[S.order[S.i]-1];if(ok)S.score++;QB.sfx.play(ok?'ok':'no');render();
  });
  render();return {render:render};
}};

/* Tongue-twister challenge (voice) */
G.twister={icon:'👅',t:'g_twister_t',d:'g_twister_d',topic:'sp_title',age:'5+',init:function(b,g){
  var V=QB.voice;
  var S={lang:QB.lang,i:0,st:'idle',heard:'',res:null,ctl:null};
  function list(){return QB.TWISTERS[S.lang];}
  function text(){return list()[S.i%list().length];}
  function best(){return U.store.get('tw-best-'+S.lang,0);}
  function render(){
    var h='<div class="gbar"><span class="langpick">'+t('tw_lang')+' '+['kk','ru','en'].map(function(l){return '<button type="button" data-tl="'+l+'" aria-pressed="'+(S.lang===l)+'">'+({kk:'KZ',ru:'RU',en:'EN'})[l]+'</button>';}).join('')+'</span><span class="sp"></span>'+stat(t('g_best'),best())+'</div>';
    var words=text().split(' ');
    h+='<div class="twtext">'+words.map(function(w,i){var c='';if(S.res)c=S.res.words[i]?' y':' n';return '<span class="w'+c+'">'+esc(w)+'</span>';}).join(' ')+'</div>';
    if(V.supported){
      h+='<div class="gbar" style="justify-content:center;padding:6px 0 18px"><button type="button" class="mic'+(S.st==='listen'?' on':'')+'" data-a="mic">'+(S.st==='listen'?'■':'🎤')+'<small>'+(S.st==='listen'?t('vc_listening'):t('vc_tap'))+'</small></button></div>';
      h+='<div class="heard">'+(S.heard?'<i>'+t('vc_heard')+'</i> '+esc(S.heard):'<i>'+t('vc_wait')+'</i>')+'</div>';
      if(S.res)h+='<div class="metrics">'+'<div class="metric"><b>'+Math.round(S.res.acc*100)+'%</b><span>'+t('tw_acc')+'</span></div><div class="metric"><b>'+S.res.secs+'</b><span>'+t('g_time')+', '+t('g_sec')+'</span></div><div class="metric"><b>'+S.res.pts+'</b><span>'+t('g_score')+'</span></div><div class="metric"><b>'+U.stars(S.res.st)+'</b><span>⭐</span></div></div>';
    }else{
      h+='<p class="notice">'+t('vc_unsupported')+'</p><p><b>'+t('tw_self')+'</b></p><div class="vres"><button type="button" class="y" data-self="2">😀 '+t('tw_self_y')+'</button><button type="button" class="m" data-self="0">😅 '+t('tw_self_n')+'</button></div>';
    }
    h+='<div><button type="button" class="btn sm ghost" data-a="new">🔀 '+t('tw_new')+'</button></div>';
    b.innerHTML=h;
  }
  function listen(){
    S.st='listen';S.heard='';S.res=null;render();
    S.ctl=V.listen({lang:S.lang,continuous:false,maxMs:12000,
      onInterim:function(x){S.heard=x;var hd=b.querySelector('.heard');if(hd)hd.innerHTML='<i>'+t('vc_heard')+'</i> '+esc(x);},
      onEnd:function(r){
        S.ctl=null;S.st='idle';
        var heard=r.text||(r.alts[0]||'');
        if(!heard){render();var hd=b.querySelector('.heard');if(hd)hd.innerHTML='⚠️ '+V.errText(r.error);return;}
        var best=null;(r.alts.length?r.alts:[heard]).forEach(function(a){var al=V.align(text(),a);if(!best||al.acc>best.acc){best=al;best.h=a;}});
        var secs=Math.max(.5,(r.t1-r.t0)/1000),wps=V.tokens(text()).length/secs;
        var pts=Math.round(best.acc*70+Math.min(wps/3,1)*30*best.acc);
        var st=pts>=88?3:(pts>=68?2:(pts>=40?1:0));
        S.heard=best.h;S.res={words:best.words,acc:best.acc,secs:secs.toFixed(1),pts:pts,st:st};
        if(pts>U.store.get('tw-best-'+S.lang,0)){U.store.set('tw-best-'+S.lang,pts);if(st)QB.toast('🏅 '+t('g_record'));}
        QB.sfx.play(st>=2?'win':(st?'ok':'no'));render();
        if(st)g.done(st,pts,100,text());
      }});
  }
  b.addEventListener('click',function(e){
    var x=e.target.closest('button');if(!x)return;
    if(x.dataset.tl){S.lang=x.dataset.tl;S.i=0;S.res=null;S.heard='';render();return;}
    if(x.dataset.a==='new'){S.i=(S.i+1)%list().length;S.res=null;S.heard='';render();return;}
    if(x.dataset.a==='mic'){if(S.st==='listen'){S.ctl&&S.ctl.stop();return;}listen();return;}
    if(x.dataset.self!==undefined){var st=+x.dataset.self;QB.sfx.play(st?'ok':'no');if(st)g.done(st,1,1,text());S.i=(S.i+1)%list().length;render();}
  });
  render();return {render:render};
}};

/* Scrambled word */
G.anagram={icon:'🔤',t:'g_anagram_t',d:'g_anagram_d',topic:'sp_title',age:'7+',init:function(b,g){
  var S={lv:'e',r:0,N:8,score:0,word:'',tiles:[],placed:[],hint:0,st:'idle',state:''};
  function pool(){var w=QB.ANAGRAM[QB.lang];return w.filter(function(x){var n=x.length;return S.lv==='e'?n<=4:(S.lv==='m'?n>=5&&n<=6:n>=7);});}
  function round(){
    var p=pool();S.word=U.pick(p);if(S.used&&S.used.indexOf(S.word)>=0&&p.length>S.used.length)return round();
    S.used=(S.used||[]).concat([S.word]);
    var letters=S.word.split(''),sh;do{sh=U.shuffle(letters.slice());}while(sh.join('')===S.word&&letters.length>1&&new Set(letters).size>1);
    S.tiles=sh.map(function(c,i){return {c:c,id:i};});S.placed=[];S.hint=0;S.state='';
  }
  function start(){S.r=0;S.score=0;S.used=[];S.st='run';round();render();}
  function render(){
    var h='<div class="gbar">'+levels(LV3,S.lv)+'<span class="sp"></span>'+(S.st==='run'?stat(t('g_round'),(S.r+1)+' / '+S.N)+stat('⭐',S.score):'')+'</div>';
    if(S.st==='idle')h+=startScreen('<div style="font:900 1.8rem var(--sans);letter-spacing:.2em">'+({kk:'Ө С З',ru:'Ч Е Р Ь',en:'D W R O'})[QB.lang]+'</div>');
    else if(S.st==='run'){
      var used={};S.placed.forEach(function(id){used[id]=1;});
      h+='<div class="slots'+(S.state?' '+S.state:'')+'">'+S.word.split('').map(function(c,i){var id=S.placed[i];return '<span>'+(id!==undefined?esc(S.tiles[id].c):'')+'</span>';}).join('')+'</div>';
      h+='<div class="tiles">'+S.tiles.map(function(tl){return '<button type="button" data-t="'+tl.id+'"'+(used[tl.id]||S.state==='ok'?' disabled':'')+'>'+esc(tl.c)+'</button>';}).join('')+'</div>';
      h+='<div class="tools2" style="justify-content:center"><button type="button" class="btn sm ghost" data-a="back">⌫</button><button type="button" class="btn sm ghost" data-a="hint">💡 '+t('g_hint')+'</button><button type="button" class="btn sm ghost" data-a="skip">'+t('g_skip')+' →</button></div>';
    }else h+=win(S.stars,S.score+' / '+S.N);
    b.innerHTML=h;
  }
  function next(){S.r++;if(S.r>=S.N){S.st='win';S.stars=scoreStars(S.score,S.N)||1;QB.sfx.play('win');render();g.done(S.stars,S.score,S.N);}else{round();render();}}
  function check(){
    var w=S.placed.map(function(id){return S.tiles[id].c;}).join('');
    if(w===S.word){S.state='ok';if(!S.hint)S.score++;QB.sfx.play('ok');render();setTimeout(next,900);}
    else{S.state='no';QB.sfx.play('no');render();setTimeout(function(){S.state='';render();},500);}
  }
  b.addEventListener('click',function(e){
    var x=e.target.closest('button');if(!x)return;
    if(x.dataset.lv){S.lv=x.dataset.lv;S.st='idle';render();return;}
    if(x.dataset.a==='start'||x.dataset.a==='again'){start();return;}
    if(S.st!=='run'||S.state==='ok')return;
    if(x.dataset.t!==undefined){S.placed.push(+x.dataset.t);QB.sfx.play('tap');if(S.placed.length===S.word.length)check();else render();return;}
    if(x.dataset.a==='back'){if(S.placed.length>S.hint)S.placed.pop();render();return;}
    if(x.dataset.a==='skip'){S.state='ok';S.placed=[];var used={};S.word.split('').forEach(function(c){for(var i=0;i<S.tiles.length;i++){if(!used[i]&&S.tiles[i].c===c){used[i]=1;S.placed.push(i);break;}}});render();setTimeout(next,1100);return;}
    if(x.dataset.a==='hint'){S.hint=Math.min(S.hint+1,S.word.length-1);S.placed=[];var u={};for(var k=0;k<S.hint;k++){var c=S.word[k];for(var i=0;i<S.tiles.length;i++){if(!u[i]&&S.tiles[i].c===c){u[i]=1;S.placed.push(i);break;}}}render();}
  });
  render();return {render:render};
}};

/* Word chain vs computer (typed or voice) */
G.chain={icon:'🔗',t:'g_chain_t',d:'g_chain_d',topic:'sp_title',age:'6+',init:function(b,g){
  var V=QB.voice;
  var S={lang:QB.lang,log:[],used:{},need:'',mine:0,st:'idle',left:30,iv:null,msg:'',msgc:'',ctl:null,listening:false};
  function dict(){return QB.CHAIN[S.lang].split(' ');}
  function nrm(w){w=String(w||'').toLowerCase().trim();if(S.lang==='ru')w=w.replace(/ё/g,'е');return w.replace(/[^a-zа-яәғқңөұүһі]/g,'');}
  function last(w){var sk=QB.CHAIN_SKIP[S.lang];for(var i=w.length-1;i>=0;i--){if(sk.indexOf(w[i])<0)return w[i];}return w[w.length-1];}
  function start(){
    S.log=[];S.used={};S.mine=0;S.st='run';S.msg='';
    var w=U.pick(dict());add(w,false);tick();render();
  }
  function add(w,me){S.log.push({w:w,me:me});S.used[nrm(w)]=1;S.need=last(nrm(w));if(me)S.mine++;}
  function tick(){clearInterval(S.iv);S.left=30;S.iv=setInterval(function(){S.left--;var e=b.querySelector('[data-left]');if(e)e.textContent=S.left;if(S.left<=0){clearInterval(S.iv);end(false,t('ch_timeup'));}},1000);}
  function end(won,msg){
    clearInterval(S.iv);S.st='over';S.msg=msg;S.msgc=won?'ok':'no';
    var st=S.mine>=10?3:(S.mine>=5?2:(S.mine>=2?1:0));if(won)st=Math.max(st,2);
    var bs=U.store.get('ch-best-'+S.lang,0);if(S.mine>bs)U.store.set('ch-best-'+S.lang,S.mine);
    QB.sfx.play(won?'win':'no');render();if(st)g.done(st,S.mine,0,S.mine+' '+t('ch_words'));
  }
  function submit(raw){
    var w=nrm(raw);
    if(w.length<2){S.msg=t('ch_short');S.msgc='no';render();return;}
    if(w[0]!==S.need){S.msg=fmt(t('ch_bad'),{l:S.need.toUpperCase()});S.msgc='no';QB.sfx.play('no');render();return;}
    if(S.used[w]){S.msg=t('ch_used');S.msgc='no';QB.sfx.play('no');render();return;}
    var known=dict().some(function(x){return nrm(x)===w;});
    add(w,true);S.msg=known?t('g_right'):t('ch_unknown');S.msgc='ok';QB.sfx.play('ok');clearInterval(S.iv);render();
    setTimeout(function(){
      if(S.st!=='run')return;
      var c=dict().filter(function(x){var n=nrm(x);return n[0]===S.need&&!S.used[n];});
      if(!c.length){end(true,t('ch_pc_lost'));return;}
      add(U.pick(c),false);S.msg='';tick();render();var inp=b.querySelector('input');if(inp)inp.focus();
    },700);
  }
  function render(){
    var h='<div class="gbar"><span class="langpick">'+t('tw_lang')+' '+['kk','ru','en'].map(function(l){return '<button type="button" data-cl="'+l+'" aria-pressed="'+(S.lang===l)+'">'+({kk:'KZ',ru:'RU',en:'EN'})[l]+'</button>';}).join('')+'</span><span class="sp"></span>'+stat(t('g_best'),U.store.get('ch-best-'+S.lang,0))+'</div>';
    if(S.st==='idle'){h+=startScreen('<div style="font-size:2rem">🗣️ → 🔗 → 🏆</div>');b.innerHTML=h;return;}
    h+='<div class="chainlog">'+S.log.map(function(x){var w=esc(x.w);return '<span class="'+(x.me?'me':'')+'">'+w.slice(0,-1)+'<b>'+w.slice(-1)+'</b></span>';}).join('')+'</div>';
    if(S.st==='run'){
      h+='<div class="gbar"><span class="need">'+t('ch_need')+' <b>'+esc(S.need)+'</b></span><span class="sp"></span>'+stat('⏱','<span data-left>'+S.left+'</span>')+stat(t('ch_words'),S.mine)+'</div>';
      h+='<form class="usrow" data-f="1"><input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="24" placeholder="'+t('ch_ph')+'" aria-label="'+t('ch_ph')+'"><button class="btn sm" type="submit">'+t('ch_send')+'</button>'+(V.supported?'<button type="button" class="iconbtn" data-a="mic" aria-label="🎤" style="'+(S.listening?'background:#e23b3b;color:#fff':'')+'">🎤</button>':'')+'</form>';
    }
    h+='<p class="gmsg '+S.msgc+'">'+esc(S.msg)+'</p>';
    if(S.st==='over')h+='<div><button type="button" class="btn sm" data-a="start">'+t('ch_new')+'</button></div>';
    b.innerHTML=h;
  }
  b.addEventListener('submit',function(e){e.preventDefault();var inp=b.querySelector('input');if(inp&&inp.value.trim()){var v=inp.value;submit(v);}});
  b.addEventListener('click',function(e){
    var x=e.target.closest('button');if(!x)return;
    if(x.dataset.cl){S.lang=x.dataset.cl;clearInterval(S.iv);S.st='idle';render();return;}
    if(x.dataset.a==='start'||x.dataset.a==='again'){start();var inp=b.querySelector('input');if(inp)inp.focus();return;}
    if(x.dataset.a==='mic'){
      if(S.listening){S.ctl&&S.ctl.stop();return;}
      S.listening=true;render();
      S.ctl=V.listen({lang:S.lang,continuous:false,maxMs:6000,onEnd:function(r){
        S.listening=false;S.ctl=null;
        var cand=null;(r.alts.length?r.alts:[r.text]).forEach(function(a){V.tokens(a).forEach(function(tk){var w=nrm(tk);if(!cand&&w[0]===S.need&&!S.used[w])cand=w;});});
        if(!cand){var f=V.tokens(r.text||r.alts[0]||'')[0];if(f)cand=f;}
        if(cand&&S.st==='run')submit(cand);else{S.msg=r.error?V.errText(r.error):t('vc_nothing');S.msgc='no';render();}
      }});
    }
  });
  render();return {render:render};
}};

/* First sound */
G.firstsound={icon:'🅰️',t:'g_firstsound_t',d:'g_firstsound_d',topic:'sp_title',age:'5–7',init:function(b,g){
  var S={lv:'e',r:0,N:8,score:0,first:true,opts:[],target:null,letter:'',st:'idle',solved:false};
  function w(v){return v[QB.lang][0];}
  function round(){
    var n=S.lv==='e'?3:4,tries=0;
    do{var pick=U.sample(QB.VOCAB,n),ls={};var ok=pick.every(function(v){var l=w(v)[0];if(ls[l])return false;ls[l]=1;return true;});tries++;}while(!ok&&tries<50);
    S.opts=pick;S.target=U.pick(pick);S.letter=w(S.target)[0].toUpperCase();S.first=true;S.solved=false;
  }
  function q(){return fmt(t('g_fs_q'),{l:S.letter});}
  function start(){S.r=0;S.score=0;S.st='run';round();render();}
  function render(){
    var h='<div class="gbar">'+levels(LV2,S.lv)+'<span class="sp"></span>'+(S.st==='run'?stat(t('g_round'),(S.r+1)+' / '+S.N)+stat('⭐',S.score):'')+'</div>';
    if(S.st==='idle')h+=startScreen('<div style="font-size:2.2rem">🅰️ 🐱 🍎</div>');
    else if(S.st==='run'){
      h+='<p class="prompt">'+esc(q())+(QB.speak.can(QB.lang)?' <button type="button" class="iconbtn" data-a="say">🔊</button>':'')+'</p>';
      h+='<div class="picks">'+S.opts.map(function(v,i){return '<button type="button" class="pick'+(S.solved&&v===S.target?' right':'')+'" data-i="'+i+'" style="flex-direction:column;'+(S.solved?'display:flex;align-items:center;justify-content:center;':'')+'"'+(S.solved?' disabled':'')+'>'+v.e+(S.solved?'<small style="font:800 .8rem var(--sans)">'+esc(w(v))+'</small>':'')+'</button>';}).join('')+'</div>';
      if(S.solved)h+='<div style="text-align:center"><button type="button" class="btn sm" data-a="next">'+t('g_next')+' →</button></div>';
    }else h+=win(S.stars,S.score+' / '+S.N);
    b.innerHTML=h;
  }
  b.addEventListener('click',function(e){
    var x=e.target.closest('button');if(!x)return;
    if(x.dataset.lv){S.lv=x.dataset.lv;S.st='idle';render();return;}
    if(x.dataset.a==='start'||x.dataset.a==='again'){start();return;}
    if(x.dataset.a==='say'){QB.speak.say(q(),QB.lang);return;}
    if(x.dataset.a==='next'){S.r++;if(S.r>=S.N){S.st='win';S.stars=scoreStars(S.score,S.N)||1;QB.sfx.play('win');render();g.done(S.stars,S.score,S.N);}else{round();render();}return;}
    if(x.dataset.i===undefined||S.solved)return;
    if(S.opts[+x.dataset.i]===S.target){if(S.first)S.score++;S.solved=true;QB.sfx.play('ok');render();}
    else{S.first=false;flash(x,'wrong');QB.sfx.play('no');}
  });
  render();return {render:render};
}};

/* ---------- mount ---------- */
var mounted=[];
QB.mountGames=function(root){
  U.$$('[data-game]',root).forEach(function(el){
    if(el._g)return;var id=el.dataset.game,def=G[id];if(!def)return;
    el.id=el.id||'game-'+id;
    el.innerHTML='<div class="ghead"><div class="gicon">'+def.icon+'</div><div><h3></h3><p></p><div class="gtags"></div></div></div><div class="gbody"></div>';
    var body=el.querySelector('.gbody');
    var api={done:function(stars,score,max,label){QB.reward(id,stars,score,max,label);}};
    var inst=def.init(body,api);
    el._g={def:def,inst:inst,head:function(){
      el.querySelector('h3').textContent=t(def.t);el.querySelector('.ghead p').textContent=t(def.d);
      el.querySelector('.gtags').innerHTML='<span class="chip">'+t(def.topic)+'</span>'+(def.age?'<span class="chip">'+fmt(t('g_age'),{a:def.age})+'</span>':'');
    }};
    el._g.head();mounted.push(el);
  });
};
QB.renderGames=function(){mounted.forEach(function(el){el._g.head();if(el._g.inst&&el._g.inst.render)el._g.inst.render();});};

/* ---------- Jeopardy-style quiz board (teachers) ---------- */
QB.jeopardy=function(el){
  var CATS=[['title',QB.QZ],['k_title',QB.TK_QZ],['sp_title',QB.SP_QZ]],PICK=[0,2,4,5,7],VAL=[100,200,300,400,500];
  var S=U.store.get('jp',null)||{teams:[{n:'',s:0},{n:'',s:0}],used:{}};
  var Q=null;
  function save(){U.store.set('jp',S);}
  function tname(i){return S.teams[i].n||fmt(t('jp_team'),{n:i+1});}
  function render(){
    var h='<div class="teams">'+S.teams.map(function(tm,i){return '<span class="team"><input type="text" data-tn="'+i+'" value="'+esc(tm.n)+'" placeholder="'+esc(fmt(t('jp_team'),{n:i+1}))+'" aria-label="team"><b>'+tm.s+'</b></span>';}).join('')+(S.teams.length<4?'<button type="button" class="btn sm ghost" data-a="add">'+t('jp_add')+'</button>':'')+'<button type="button" class="btn sm ghost" data-a="reset">↺ '+t('jp_reset')+'</button></div>';
    h+='<div class="jpgrid" style="grid-template-columns:repeat(3,minmax(0,1fr))">'+CATS.map(function(c){return '<div class="jpcat">'+t(c[0])+'</div>';}).join('');
    for(var r=0;r<5;r++)CATS.forEach(function(c,ci){var k=ci+'-'+r;h+='<button type="button" class="jpcell" data-q="'+k+'"'+(S.used[k]?' disabled':'')+'>'+VAL[r]+'</button>';});
    h+='</div>';
    if(Object.keys(S.used).length===15){var best=0;S.teams.forEach(function(tm,i){if(tm.s>S.teams[best].s)best=i;});h+='<div class="win" style="margin-top:12px"><h4>'+fmt(t('jp_winner'),{t:esc(tname(best))})+'</h4></div>';}
    if(Q)h+=modal();
    el.innerHTML=h;
  }
  function modal(){
    var c=CATS[Q.c],q=c[1][PICK[Q.r]],L=U.L;
    var h='<div class="jpq" role="dialog" aria-modal="true"><div class="card"><p class="eyebrow">'+t(c[0])+' · '+VAL[Q.r]+'</p><p class="qtext" style="margin-top:8px">'+L(q.q)+'</p><div class="opts col">'+q.o.map(function(o,j){return '<div class="opt'+(Q.show&&j===q.a?' right':'')+'">'+'ABCD'[j]+'. '+L(o)+'</div>';}).join('')+'</div>';
    if(!Q.show)h+='<div class="cta"><button type="button" class="btn" data-a="show">'+t('jp_show')+'</button><button type="button" class="btn ghost" data-a="close">'+t('jp_close')+'</button></div>';
    else h+='<p class="fb"><b>'+t('jp_answer')+'</b> '+L(q.e)+'</p><p class="lbl" style="margin-top:12px">'+t('jp_who')+'</p><div class="cta" style="margin-top:8px">'+S.teams.map(function(tm,i){return '<button type="button" class="btn sm" data-award="'+i+'">'+esc(tname(i))+' +'+VAL[Q.r]+'</button>';}).join('')+'<button type="button" class="btn sm ghost" data-award="-1">'+t('jp_nobody')+'</button></div>';
    return h+'</div></div>';
  }
  el.addEventListener('input',function(e){var i=e.target.dataset.tn;if(i!==undefined){S.teams[+i].n=e.target.value;save();}});
  el.addEventListener('click',function(e){
    var x=e.target.closest('button');
    if(!x){if(e.target.classList.contains('jpq')){Q=null;render();}return;}
    if(x.dataset.a==='add'){S.teams.push({n:'',s:0});save();render();return;}
    if(x.dataset.a==='reset'){S.used={};S.teams.forEach(function(tm){tm.s=0;});save();render();return;}
    if(x.dataset.q){var p=x.dataset.q.split('-');Q={c:+p[0],r:+p[1],show:false};render();return;}
    if(x.dataset.a==='show'){Q.show=true;render();return;}
    if(x.dataset.a==='close'){Q=null;render();return;}
    if(x.dataset.award!==undefined){var i=+x.dataset.award;if(i>=0){S.teams[i].s+=VAL[Q.r];QB.sfx.play('ok');}S.used[Q.c+'-'+Q.r]=1;Q=null;save();render();
      if(Object.keys(S.used).length===15){QB.sfx.play('win');QB.confetti();}}
  });
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&Q){Q=null;render();}});
  render();return {render:render};
};
})();
