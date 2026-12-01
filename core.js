/* Core helpers shared by all modules: i18n, storage, stars & badges, parent progress, sounds, toast, confetti. */
(function(){
'use strict';
var QB=window.QB;
QB.LI={kk:0,ru:1,en:2};
QB.lang='kk';
try{var sv=localStorage.getItem('qb-lang');if(sv&&QB.LI[sv]!==undefined)QB.lang=sv;}catch(e){}
QB.role='';

var U=QB.u={};
U.t=function(k){var v=QB.S[k];return v===undefined?k:v[QB.LI[QB.lang]];};
U.L=function(x){return typeof x==='string'?U.t(x):x[QB.LI[QB.lang]];};
U.fmt=function(s,o){return String(s).replace(/\{(\w+)\}/g,function(m,k){return o[k]!==undefined?o[k]:m;});};
U.$=function(s,r){return (r||document).querySelector(s);};
U.$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
U.shuffle=function(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var x=a[i];a[i]=a[j];a[j]=x;}return a;};
U.rand=function(n){return Math.floor(Math.random()*n);};
U.pick=function(a){return a[U.rand(a.length)];};
U.sample=function(a,n){return U.shuffle(a.slice()).slice(0,n);};
U.range=function(a,b){var r=[];for(var i=a;i<=b;i++)r.push(i);return r;};
U.esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});};
U.cap=function(s){s=String(s);return s.charAt(0).toUpperCase()+s.slice(1);};
U.stars=function(n,max){max=max||3;var s='';for(var i=0;i<max;i++)s+=i<n?'⭐':'☆';return s;};
U.store={
  get:function(k,d){try{var v=localStorage.getItem('qb-'+k);return v===null?d:JSON.parse(v);}catch(e){return d;}},
  set:function(k,v){try{localStorage.setItem('qb-'+k,JSON.stringify(v));}catch(e){}}
};

/* tiny event bus */
var evs={};
QB.on=function(n,f){(evs[n]=evs[n]||[]).push(f);};
QB.emit=function(n,x){(evs[n]||[]).forEach(function(f){try{f(x);}catch(e){console.error(e);}});};

/* ---------- stars + badges ---------- */
QB.BADGES=[[5,'🥉','bd_1'],[15,'🥈','bd_2'],[35,'🥇','bd_3'],[70,'🏆','bd_4'],[120,'👑','bd_5']];
QB.stars={
  n:U.store.get('stars',0),
  add:function(k){
    if(!k)return;var before=this.n;this.n+=k;U.store.set('stars',this.n);
    QB.emit('stars',this.n);
    var nb=QB.BADGES.filter(function(b){return before<b[0]&&QB.stars.n>=b[0];});
    if(nb.length){var b=nb[nb.length-1];setTimeout(function(){QB.toast(b[1]+' '+U.fmt(U.t('toast_badge'),{b:U.t(b[2])}));QB.sfx.play('win');},900);}
  }
};

/* ---------- child age + progress (parents) ---------- */
QB.childAge=function(v){if(v!==undefined){U.store.set('age',v);QB.emit('age',v);}return U.store.get('age',null);};
QB.progress={
  list:function(){return U.store.get('progress',[]);},
  add:function(r){var l=this.list();r.d=Date.now();l.unshift(r);U.store.set('progress',l.slice(0,40));QB.emit('progress');},
  clear:function(){U.store.set('progress',[]);QB.emit('progress');}
};

/* reward from any game: stars for kids, history for parents */
QB.reward=function(game,stars,score,max,label){
  QB.stars.add(stars);
  if(QB.role==='parents'){QB.progress.add({g:game,s:score,m:max,st:stars,l:label||''});}
  if(stars>=3)QB.confetti();
  if(stars>0)QB.toast('+'+stars+' ⭐');
};

/* ---------- sounds (WebAudio, only after a user gesture) ---------- */
var AC=null;
QB.sfx={
  on:U.store.get('snd',true),
  toggle:function(){this.on=!this.on;U.store.set('snd',this.on);return this.on;},
  play:function(type){
    if(!this.on)return;
    try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();}catch(e){return;}
    var seq={ok:[[660,.08],[880,.12]],no:[[220,.16]],win:[[523,.1],[659,.1],[784,.1],[1047,.22]],tap:[[1200,.03]],flip:[[520,.05]]}[type]||[[440,.1]];
    var t0=AC.currentTime;
    seq.forEach(function(s){var o=AC.createOscillator(),gn=AC.createGain();o.type=type==='no'?'sawtooth':'sine';o.frequency.value=s[0];
      gn.gain.setValueAtTime(.0001,t0);gn.gain.exponentialRampToValueAtTime(type==='no'?.08:.16,t0+.01);gn.gain.exponentialRampToValueAtTime(.0001,t0+s[1]);
      o.connect(gn);gn.connect(AC.destination);o.start(t0);o.stop(t0+s[1]+.02);t0+=s[1]*.9;});
  }
};

/* ---------- read aloud (if the device has a voice for the language) ---------- */
QB.speak={
  map:{kk:'kk',ru:'ru',en:'en'},
  voice:function(lang){
    if(!('speechSynthesis' in window))return null;
    var vs=speechSynthesis.getVoices()||[];var p=this.map[lang];
    for(var i=0;i<vs.length;i++){if((vs[i].lang||'').toLowerCase().indexOf(p)===0)return vs[i];}
    return null;
  },
  can:function(lang){return !!this.voice(lang);},
  say:function(text,lang){var v=this.voice(lang);if(!v)return;try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(text);u.voice=v;u.lang=v.lang;u.rate=.9;speechSynthesis.speak(u);}catch(e){}}
};
if('speechSynthesis' in window){try{speechSynthesis.getVoices();speechSynthesis.onvoiceschanged=function(){QB.emit('voices');};}catch(e){}}

/* ---------- toast ---------- */
var tt=null;
QB.toast=function(msg){var el=document.getElementById('toast');if(!el)return;el.textContent=msg;el.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){el.classList.remove('on');},2200);};

/* ---------- confetti ---------- */
QB.confetti=function(){
  if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var c=document.getElementById('confetti');if(!c||!c.getContext)return;
  var ctx=c.getContext('2d'),W=c.width=innerWidth,H=c.height=innerHeight,cols=['#efb94a','#e2836a','#3f7f4a','#6243e0','#25b495','#ff6b6b','#8cbcd6'];
  var ps=[];for(var i=0;i<120;i++)ps.push({x:W/2+(Math.random()-.5)*W*.3,y:H*.35,vx:(Math.random()-.5)*12,vy:-Math.random()*12-4,s:Math.random()*7+4,r:Math.random()*6,vr:(Math.random()-.5)*.3,c:cols[i%cols.length]});
  var t0=performance.now();
  (function f(now){
    ctx.clearRect(0,0,W,H);var alive=now-t0<2600;
    ps.forEach(function(p){p.vy+=.35;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.r);ctx.fillStyle=p.c;ctx.fillRect(-p.s/2,-p.s/3,p.s,p.s*.66);ctx.restore();});
    if(alive)requestAnimationFrame(f);else ctx.clearRect(0,0,W,H);
  })(t0);
};
})();
