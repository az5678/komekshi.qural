/* Voice: browser speech recognition (Web Speech API) + fuzzy matching + the parents' microphone check.
   Recognition runs in the browser (Chrome sends audio to Google); nothing is stored by the site.
   If the browser has no recognition (Firefox, some in-app browsers), every task falls back to manual marking. */
(function(){
'use strict';
var QB=window.QB,U=QB.u,t=U.t,fmt=U.fmt;
var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
var V=QB.voice={supported:!!SR,LANGS:{kk:'kk-KZ',ru:'ru-RU',en:'en-US'}};

/* ---------- text helpers ---------- */
V.norm=function(s){
  s=String(s||'').toLowerCase().replace(/ё/g,'е');
  try{s=s.replace(/[^\p{L}\s]/gu,' ');}catch(e){s=s.replace(/[0-9.,!?;:"'«»()\-–—]/g,' ');}
  return s.replace(/\s+/g,' ').trim();
};
V.tokens=function(s){var n=V.norm(s);return n?n.split(' '):[];};
function lev(a,b){
  if(a===b)return 0;var m=a.length,n=b.length;if(!m)return n;if(!n)return m;
  var p=new Array(n+1),c=new Array(n+1),i,j;for(j=0;j<=n;j++)p[j]=j;
  for(i=1;i<=m;i++){c[0]=i;for(j=1;j<=n;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));}var x=p;p=c;c=x;}
  return p[n];
}
V.sim=function(a,b){a=V.norm(a);b=V.norm(b);if(!a||!b)return 0;return 1-lev(a,b)/Math.max(a.length,b.length);};
/* score one token against one accepted form (whole word or stem) */
function tokScore(tok,form,excl){
  var f=V.norm(form);if(!f||!tok)return 0;
  if(excl&&excl.some(function(x){return tok.indexOf(V.norm(x))===0;}))return 0;
  if(tok===f)return 1;
  if(tok.indexOf(f)===0&&tok.length<=f.length+(f.length<=2?3:4))return f.length<=2?.9:.97;
  if(f.length<=2)return 0;
  return 1-lev(tok,f)/Math.max(tok.length,f.length);
}
/* best match of any recognised alternative against accepted forms → {score, heard} */
V.match=function(alts,forms,excl){
  var best={score:0,heard:''};
  (alts||[]).forEach(function(a){
    var toks=V.tokens(a);if(toks.length>1)toks.push(toks.join(''));
    toks.forEach(function(tok){forms.forEach(function(f){var s=tokScore(tok,f,excl);if(s>best.score)best={score:s,heard:tok};});});
  });
  if(!best.heard&&alts&&alts[0])best.heard=V.norm(alts[0]);
  return best;
};
V.grade=function(s){return s>=.8?'y':(s>=.55?'m':'n');};
/* align a target phrase with what was heard → per-word results + accuracy */
V.align=function(target,heard){
  var tw=V.tokens(target),hw=V.tokens(heard),p=0,res=[];
  tw.forEach(function(w){
    var bi=-1,bs=0;for(var k=p;k<Math.min(hw.length,p+4);k++){var s=V.sim(w,hw[k]);if(s>bs){bs=s;bi=k;}}
    if(bs>=.72){res.push(1);p=bi+1;}else res.push(0);
  });
  var ok=res.reduce(function(a,b){return a+b;},0);
  return {words:res,acc:tw.length?ok/tw.length:0};
};

/* ---------- recognition session ----------
   o: {lang, continuous, maxMs, onInterim(text), onStart(), onEnd({text, alts, error, t0, t1})}
   continuous mode auto-restarts after pauses (Safari/Android stop early) until maxMs or stop(). */
V.listen=function(o){
  var stopped=false,ended=false,finals=[],alts=[],error=null,t0=0,t1=0,started=performance.now(),rec=null,timer=null;
  function textNow(interim){return (finals.join(' ')+' '+(interim||'')).trim();}
  function finish(){
    if(ended)return;ended=true;clearTimeout(timer);
    if(!alts.length&&finals.length)alts=[finals.join(' ')];
    o.onEnd&&o.onEnd({text:finals.join(' ').trim(),alts:alts,error:error,t0:t0||started,t1:t1||performance.now()});
  }
  function start(){
    try{rec=new SR();}catch(e){error='unsupported';finish();return;}
    rec.lang=V.LANGS[o.lang]||o.lang;rec.interimResults=true;rec.continuous=!!o.continuous;rec.maxAlternatives=5;
    rec.onresult=function(e){
      if(!t0)t0=performance.now();
      var interim='';
      for(var i=e.resultIndex;i<e.results.length;i++){
        var r=e.results[i];
        if(r.isFinal){
          var tx=r[0].transcript.trim();
          var last=finals[finals.length-1];
          if(last&&V.norm(tx).indexOf(V.norm(last))===0)finals[finals.length-1]=tx;else if(tx)finals.push(tx);
          if(!o.continuous){for(var j=0;j<r.length;j++)alts.push(r[j].transcript);}
          t1=performance.now();
        }else interim+=r[0].transcript;
      }
      o.onInterim&&o.onInterim(textNow(interim));
    };
    rec.onerror=function(e){
      var c=e.error;
      if(c==='no-speech'||c==='aborted')return;
      error=(c==='not-allowed'||c==='service-not-allowed')?'mic':(c==='network'?'net':(c==='language-not-supported'?'lang':c));
    };
    rec.onend=function(){
      var elapsed=performance.now()-started;
      if(o.continuous&&!stopped&&!error&&elapsed<(o.maxMs||60000)-400){start();return;}
      finish();
    };
    try{rec.start();o.onStart&&o.onStart();}catch(e){error='start';finish();}
  }
  start();
  timer=setTimeout(function(){ctl.stop();},o.maxMs||(o.continuous?60000:7000));
  var ctl={stop:function(){stopped=true;try{rec&&rec.stop();}catch(e){finish();}setTimeout(finish,1500);}};
  return ctl;
};
V.errText=function(err){return err==='mic'?t('vc_mic_denied'):(err==='net'?t('vc_err_net'):(err==='lang'?t('vc_err_lang'):t('vc_nothing')));};

/* ============================================================
   Parents' microphone check UI (three tasks)
   ============================================================ */
QB.voiceCheck=function(el){
  var S={task:'name',lang:U.store.get('vc-lang',QB.lang),i:0,list:[],res:[],state:'idle',heard:'',show:false,group:0,ctl:null,descr:null,left:60,iv:null,manualNamed:{}};
  var GR={y:'✓',m:'≈',n:'✗'};
  function lab(g){return {y:t('vc_yes'),m:t('vc_close'),n:t('vc_no')}[g];}
  function words(){
    if(S.task==='name')return U.sample(QB.VOCAB,8).map(function(v){var f=v[S.lang];return {e:v.e,w:f[0],forms:f};});
    var gr=QB.REPEAT[S.lang][S.group]||QB.REPEAT[S.lang][0];
    return gr[1].map(function(x){return {e:x[1],w:x[0],forms:[x[0]]};});
  }
  function reset(){stop();S.i=0;S.res=[];S.state='idle';S.heard='';S.show=S.task==='repeat';S.list=words();S.descr=null;S.manualNamed={};render();}
  function stop(){if(S.ctl){S.ctl.stop();S.ctl=null;}clearInterval(S.iv);}
  function langPick(){
    return '<span class="langpick">'+t('vc_lang')+' '+['kk','ru','en'].map(function(l){return '<button type="button" data-vl="'+l+'" aria-pressed="'+(S.lang===l)+'">'+({kk:'KZ',ru:'RU',en:'EN'})[l]+'</button>';}).join('')+'</span>';
  }
  function render(){
    var h='<div class="vtabs" role="tablist">'+['name','repeat','describe'].map(function(k,i){return '<button type="button" role="tab" data-vt="'+k+'" aria-selected="'+(S.task===k)+'">'+['🖼️ ','🔁 ','💬 '][i]+t('vc_t'+(i+1))+'</button>';}).join('')+'</div>';
    h+='<div class="gbar">'+langPick()+'</div>';
    if(!V.supported)h+='<p class="notice">'+t('vc_unsupported')+'</p>';
    h+='<p class="muted">'+t({name:'vc_t1d',repeat:'vc_t2d',describe:'vc_t3d'}[S.task])+'</p>';
    if(S.task==='describe')h+=describeHTML();else h+=wordsHTML();
    el.innerHTML=h;
    if(QB.fillAgePicks)QB.fillAgePicks(el);
  }
  function micBtn(on){
    return '<button type="button" class="mic'+(on?' on':'')+'" data-a="mic" aria-label="'+(on?t('vc_stop'):t('vc_tap'))+'">'+(on?'■':'🎤')+'<small>'+(on?t('vc_listening'):t('vc_tap'))+'</small></button>';
  }
  /* ---- name / repeat ---- */
  function wordsHTML(){
    var h='';
    if(S.task==='repeat'){
      h+='<div class="gbar"><span class="lbl">'+t('vc_group')+'</span><div class="levels">'+QB.REPEAT[S.lang].map(function(g,i){return '<button type="button" data-vg="'+i+'" aria-pressed="'+(S.group===i)+'">'+g[0]+'</button>';}).join('')+'</div></div>';
    }
    if(S.i>=S.list.length)return h+summaryHTML();
    var w=S.list[S.i],r=S.res[S.i];
    h+='<div class="gbar"><span class="gstat">'+fmt(t('vc_word_n'),{a:S.i+1,b:S.list.length})+'</span><span class="sp"></span>'+(S.task==='name'?'<button type="button" class="btn sm ghost" data-a="showw">'+t('vc_show_word')+'</button>':'')+'</div>';
    h+='<div class="vstage"><div class="vshow"><div class="vemo">'+w.e+'</div><div class="vword'+(S.show||r?'':' hidew')+'">'+U.esc(w.w)+'</div></div>';
    if(V.supported)h+=micBtn(S.state==='listen');
    h+='</div>';
    if(V.supported)h+='<div class="heard">'+(S.heard?'<i>'+t('vc_heard')+'</i> '+U.esc(S.heard):'<i>'+t('vc_wait')+'</i>')+'</div>';
    if(r){
      h+='<div class="vres"><button type="button" class="'+r+'" data-a="cycle">'+GR[r]+' '+lab(r)+'</button></div>';
      if(r==='m')h+='<p class="small">'+t('vc_close_p')+'</p>';
      h+='<p class="small">'+t('vc_override')+'</p>';
    }else if(!V.supported){
      h+='<p><b>'+t('vc_manual_q')+'</b></p><div class="vres"><button type="button" class="y" data-mark="y">✓ '+t('vc_yes')+'</button><button type="button" class="m" data-mark="m">≈ '+t('vc_close')+'</button><button type="button" class="n" data-mark="n">✗ '+t('vc_no')+'</button></div>';
    }
    h+='<div class="tools2"><button type="button" class="btn sm" data-a="next"'+(r?'':' disabled')+'>'+t('g_next')+' →</button><button type="button" class="btn sm ghost" data-a="skip">'+t('g_skip')+'</button></div>';
    return h;
  }
  function counts(){var c={y:0,m:0,n:0};S.res.forEach(function(r){if(r)c[r]++;});return c;}
  function summaryHTML(){
    var c=counts(),tot=S.list.length,st=c.y>=tot-1?3:(c.y+c.m>=tot/2?2:1);
    return '<div class="win"><div class="wst">'+U.stars(st)+'</div><h4>'+t('vc_done_h')+'</h4><p>'+fmt(t('vc_done'),c)+'</p>'+
      '<div class="vres" style="justify-content:center">'+S.list.map(function(w,i){var r=S.res[i]||'n';return '<span class="'+r+'" style="border:2px solid;border-radius:999px;padding:3px 10px;font-weight:800">'+w.e+' '+GR[r]+'</span>';}).join('')+'</div>'+
      '<button type="button" class="btn sm" data-a="again">'+t('vc_again')+'</button></div>';
  }
  function finishWords(){
    var c=counts(),tot=S.list.length,st=c.y>=tot-1?3:(c.y+c.m>=tot/2?2:1);
    QB.sfx.play('win');
    QB.reward(S.task==='name'?'vc_name':'vc_rep',st,c.y,tot,S.task==='repeat'?QB.REPEAT[S.lang][S.group][0]:'');
  }
  function listenWord(){
    var w=S.list[S.i];S.state='listen';S.heard='';render();
    S.ctl=V.listen({lang:S.lang,continuous:false,maxMs:6500,
      onInterim:function(x){S.heard=x;var hd=el.querySelector('.heard');if(hd)hd.innerHTML='<i>'+t('vc_heard')+'</i> '+U.esc(x);},
      onEnd:function(r){
        S.ctl=null;S.state='idle';
        if(r.error&&r.error!=='no-speech'&&!r.text){S.heard='';render();var hd=el.querySelector('.heard');if(hd)hd.innerHTML='⚠️ '+V.errText(r.error);return;}
        if(!r.text&&!r.alts.length){render();var hd2=el.querySelector('.heard');if(hd2)hd2.innerHTML='⚠️ '+t('vc_nothing');return;}
        var m=V.match(r.alts.length?r.alts:[r.text],w.forms);
        S.heard=r.text||m.heard;S.res[S.i]=V.grade(m.score);
        QB.sfx.play(S.res[S.i]==='y'?'ok':(S.res[S.i]==='n'?'no':'tap'));
        render();
      }});
  }
  /* ---- describe ---- */
  function describeHTML(){
    var age=QB.childAge();
    var h='<div class="scene">'+QB.art.park()+QB.SCENE.map(function(o,i){var got=S.descr&&S.descr.named[i]||S.manualNamed[i];return '<span class="se'+(got?' got':'')+'" data-so="'+i+'" style="left:'+o.x+'%;top:'+o.y+'%">'+o.e+'</span>';}).join('')+'</div>';
    if(!age)h+='<p class="notice">'+t('vc_need_age')+'</p><div class="agepick" data-agepick></div>';
    if(V.supported){
      h+='<div class="gbar" style="justify-content:center">'+micBtn(S.state==='listen')+(S.state==='listen'?'<span class="gstat" style="margin-left:18px">⏱ <span data-left>'+S.left+'</span> '+t('g_sec')+'</span>':'')+'</div>';
      h+='<div class="heard" style="margin-top:14px">'+(S.heard?U.esc(S.heard):'<i>'+t('vc_wait')+'</i>')+'</div>';
    }
    if(S.descr||(!V.supported&&Object.keys(S.manualNamed).length))h+=describeResult(age);
    return h;
  }
  function describeResult(age){
    var d=S.descr||{words:null,unique:null,named:S.manualNamed,secs:null};
    var named=Object.keys(d.named).filter(function(k){return d.named[k];}).length,norm=QB.SCENE_NORM[age]||null;
    var met=function(v,k){return '<div class="metric"><b>'+v+'</b><span>'+t(k)+'</span></div>';};
    var h='<div class="metrics" style="margin-top:14px">'+(d.words!==null?met(d.words,'vc_m_words')+met(d.unique,'vc_m_unique'):'')+met(named+' / '+QB.SCENE.length,'vc_m_named')+(d.secs!==null?met(d.secs+' '+t('g_sec'),'vc_m_time'):'')+'</div>';
    if(norm){
      var ok=named>=norm[0]&&(d.words===null||d.words>=norm[1]);
      h+='<div class="verdict '+(ok?'g':'y')+'"><span class="vi">'+(ok?'🌟':'🌱')+'</span><b>'+t(ok?'vc_ok':'vc_guide_h')+'</b><span>'+t('vc_g'+age)+(ok?'':' '+t('vc_low'))+'</span></div>';
    }
    h+='<div class="tools2" style="margin-top:12px"><button type="button" class="btn sm ghost" data-a="again">'+t('vc_again')+'</button></div>';
    return h;
  }
  function analyse(text,secs){
    var toks=V.tokens(text),uniq={};toks.forEach(function(x){uniq[x]=1;});
    var named={};
    QB.SCENE.forEach(function(o,i){var forms=o[S.lang]||[],ex=o['n'+S.lang]||null;
      named[i]=toks.some(function(tk){return forms.some(function(f){return tokScore(tk,f,ex)>=.85;});});});
    return {words:toks.length,unique:Object.keys(uniq).length,named:named,secs:secs};
  }
  function listenDescribe(){
    S.state='listen';S.heard='';S.descr=null;S.left=60;render();
    clearInterval(S.iv);S.iv=setInterval(function(){S.left--;var e=el.querySelector('[data-left]');if(e)e.textContent=S.left;if(S.left<=0)clearInterval(S.iv);},1000);
    var started=performance.now();
    S.ctl=V.listen({lang:S.lang,continuous:true,maxMs:60000,
      onInterim:function(x){S.heard=x;var hd=el.querySelector('.heard');if(hd)hd.textContent=x;},
      onEnd:function(r){
        clearInterval(S.iv);S.ctl=null;S.state='idle';
        if(!r.text){render();var hd=el.querySelector('.heard');if(hd)hd.innerHTML='⚠️ '+V.errText(r.error);return;}
        S.heard=r.text;S.descr=analyse(r.text,Math.round((performance.now()-started)/1000));
        var n=Object.keys(S.descr.named).filter(function(k){return S.descr.named[k];}).length;
        var age=QB.childAge(),norm=QB.SCENE_NORM[age]||[5,25];
        var st=(n>=norm[0]&&S.descr.words>=norm[1])?3:(n>=Math.ceil(norm[0]/2)?2:1);
        QB.sfx.play('win');QB.reward('vc_desc',st,n,QB.SCENE.length,S.descr.words);
        render();
      }});
  }
  /* ---- events ---- */
  el.addEventListener('click',function(e){
    var b=e.target.closest('button,[data-so]');if(!b)return;
    if(b.dataset.vt){stop();S.task=b.dataset.vt;S.group=0;reset();return;}
    if(b.dataset.vl){stop();S.lang=b.dataset.vl;U.store.set('vc-lang',S.lang);S.group=0;reset();return;}
    if(b.dataset.vg){stop();S.group=+b.dataset.vg;reset();return;}
    if(b.dataset.so!==undefined&&!V.supported&&S.task==='describe'){var i=+b.dataset.so;S.manualNamed[i]=!S.manualNamed[i];render();return;}
    if(b.dataset.age){return;}
    var a=b.dataset.a;
    if(b.dataset.mark){S.res[S.i]=b.dataset.mark;render();return;}
    if(a==='mic'){
      if(S.state==='listen'){stop();return;}
      if(S.task==='describe')listenDescribe();else listenWord();return;
    }
    if(a==='showw'){S.show=!S.show;render();return;}
    if(a==='cycle'){var o=['y','m','n'];S.res[S.i]=o[(o.indexOf(S.res[S.i])+1)%3];render();return;}
    if(a==='next'||a==='skip'){stop();if(a==='skip')S.res[S.i]=S.res[S.i]||'n';S.i++;S.heard='';S.show=S.task==='repeat';S.state='idle';
      if(S.i>=S.list.length)finishWords();render();return;}
    if(a==='again'){reset();return;}
  });
  QB.on('age',function(){if(S.task==='describe')render();});
  reset();
  return {render:render};
};
})();
