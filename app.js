/* App: routing (role × topic), i18n, themes, v1 experiments, parents tools, speech topic.
   URL hash: #welcome · #<role> · #<role>/<topic>   (roles: school, parents, students, teachers; topics: perception, thinking, speech) */
(function(){
'use strict';
var QB=window.QB,U=QB.u;
var t=U.t,L=U.L,fmt=U.fmt,$=U.$,$$=U.$$,shuffle=U.shuffle,esc=U.esc;
function fmtS(ms){return (ms/1000).toFixed(1);}
var NS='http://www.w3.org/2000/svg';
var reduce=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);

var TERMS=['perception','sensation','objectification','apperception','constancy','illusion','agnosia','hallucination'];
var CASES=[['c1','illusion'],['c2','hallucination'],['c3','agnosia'],['c4','constancy'],['c5','apperception']];
var OPTS=['illusion','hallucination','agnosia','constancy','apperception'];
var revealed={};
function renderGloss(){$('#gl').innerHTML=TERMS.map(function(id){return '<div><dt>'+t('term_'+id)+'</dt><dd>'+t('def_'+id)+'</dd></div>';}).join('');}
function renderReveal(){$$('.reveal').forEach(function(b){b.textContent=revealed[b.dataset.r]?t('btn_hide'):t('btn_check');b.setAttribute('aria-expanded',revealed[b.dataset.r]?'true':'false');});}
var TK_TERMS=['thinking','analysis','synthesis','abstraction','fixedness','mentalset','divergent','priming','zpd','insight'];
var TK_CASES=[['kc1','fixedness'],['kc2','mentalset'],['kc3','divergent'],['kc4','insight'],['kc5','analysis']];
var TK_OPTS=['analysis','fixedness','mentalset','divergent','insight'];
/* ---------- from v1: figures ---------- */
function cr(p){var d='';for(var i=0;i<p.length-1;i++){var p0=p[i-1]||p[i],p1=p[i],p2=p[i+1],p3=p[i+2]||p2;
  var c1=[p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6],c2=[p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6];
  d+='C'+c1[0].toFixed(1)+' '+c1[1].toFixed(1)+' '+c2[0].toFixed(1)+' '+c2[1].toFixed(1)+' '+p2[0].toFixed(1)+' '+p2[1].toFixed(1);}return d;}
var VW=[[80,22],[66,44],[50,66],[54,92],[34,124],[47,138],[40,152],[47,162],[40,172],[52,188],[42,206],[62,232],[56,256],[78,288],[82,298]];
var VL=VW.map(function(q){return [150-q[0],q[1]];});
var VR=VL.map(function(q){return [300-q[0],q[1]];}).reverse();
var VD='M'+VL[0][0]+' '+VL[0][1]+cr(VL)+'L'+VR[0][0]+' '+VR[0][1]+cr(VR)+'Z';
function vaseSVG(cls){return '<svg class="fig '+cls+'" viewBox="0 0 300 320" role="img" data-ai="d1t"><rect class="v-bg" width="300" height="320"/><path class="v-vase" d="'+VD+'"/></svg>';}
function hermannSVG(){var s='<svg class="fig" viewBox="0 0 310 260" role="img" data-ai="d2t"><rect width="310" height="260" fill="#8c8c8c"/>';
  for(var i=0;i<6;i++)for(var j=0;j<5;j++)s+='<rect x="'+(10+50*i)+'" y="'+(10+50*j)+'" width="40" height="40" fill="#000"/>';
  for(var a=1;a<6;a++)for(var b=1;b<5;b++)s+='<circle cx="'+(5+50*a)+'" cy="'+(5+50*b)+'" r="6.5" fill="#fff"/>';
  return s+'</svg>';}
function cafeSVG(){var s='<svg class="fig" viewBox="0 0 320 216" role="img" data-ai="d3t"><rect width="320" height="216" fill="#f2f2f2"/>';
  for(var r=0;r<6;r++){var off=(r%2)*20;for(var x=-80+off;x<320;x+=80)s+='<rect x="'+x+'" y="'+(r*36)+'" width="40" height="36" fill="#111"/>';}
  for(var m=1;m<6;m++)s+='<rect x="0" y="'+(m*36-1.5)+'" width="320" height="3" fill="#8a8a8a"/>';
  s+='<g class="guides">';for(var g=1;g<6;g++)s+='<line x1="0" x2="320" y1="'+(g*36)+'" y2="'+(g*36)+'" stroke="#ff2d95" stroke-width="2"/>';
  return s+'</g></svg>';}
function mullerSVG(){var f=function(x,y,dx){return '<path d="M'+(x+dx)+' '+(y-14)+'L'+x+' '+y+'L'+(x+dx)+' '+(y+14)+'" fill="none" stroke="#f1e4b8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';};
  var s='<svg class="fig" viewBox="0 0 320 150" role="img" data-ai="d4t"><rect width="320" height="150" fill="#0b0b14"/>';
  s+='<line x1="60" y1="42" x2="260" y2="42" stroke="#f1e4b8" stroke-width="3"/>'+f(60,42,-16)+f(260,42,16);
  s+='<line x1="60" y1="108" x2="260" y2="108" stroke="#f1e4b8" stroke-width="3"/>'+f(60,108,16)+f(260,108,-16);
  s+='<g class="guides"><line x1="60" x2="60" y1="8" y2="142" stroke="#ff2d95" stroke-width="2" stroke-dasharray="5 4"/><line x1="260" x2="260" y1="8" y2="142" stroke="#ff2d95" stroke-width="2" stroke-dasharray="5 4"/></g>';
  return s+'</svg>';}

/* ---------- from v1: generic practice (matching + cases) and quiz ---------- */
function makePractice(c){
  var M,C={i:0,pick:null};
  function newMatch(){var ids=shuffle(c.terms.slice()).slice(0,5);M={ids:ids,defs:shuffle(ids.slice()),done:{},n:0,sel:null,miss:0,wrong:null};renderMatch();}
  function renderMatch(){
    var col=function(kind,list){return '<div class="mcol">'+list.map(function(id){
      var cls='mchip';if(M.done[id])cls+=' ok';else if(M.sel&&M.sel.k===kind&&M.sel.id===id)cls+=' sel';
      if(M.wrong&&M.wrong.k===kind&&M.wrong.id===id)cls+=' bad';
      return '<button type="button" class="'+cls+'" data-k="'+kind+'" data-id="'+id+'"'+(M.done[id]?' disabled':'')+'>'+(kind==='t'?t(c.tp+id):t(c.dp+id))+'</button>';}).join('')+'</div>';};
    $(c.match).innerHTML='<div class="mgrid">'+col('t',M.ids)+col('d',M.defs)+'</div>';
    $(c.score).textContent=fmt(t('match_score'),{a:M.n,b:M.ids.length,m:M.miss})+(M.n===M.ids.length?' · '+t('match_done'):'');
  }
  function renderCase(){
    var cs=c.cases[C.i],ans=cs[1],ok=C.pick===ans;
    var h='<p class="case-n">'+fmt(t('case_n'),{a:C.i+1,b:c.cases.length})+'</p><p class="case-t">'+t(cs[0])+'</p><p class="case-q">'+t(c.caseQ)+'</p><div class="opts">';
    c.opts.forEach(function(o){var k='opt';if(C.pick===o)k+=(o===ans?' right':' wrong');h+='<button type="button" class="'+k+'" data-o="'+o+'"'+(ok?' disabled':'')+'>'+t(c.tp+o)+'</button>';});
    h+='</div><div class="fb" aria-live="polite">'+(C.pick?(ok?'<strong>'+t('case_ok')+'</strong> '+t(c.tp+ans)+': '+t(c.dp+ans):t('case_no')):'')+'</div>';
    if(ok)h+='<button type="button" class="btn" data-next="1">'+t('case_next')+'</button>';
    $(c.caseEl).innerHTML=h;
  }
  $(c.match).addEventListener('click',function(e){var b=e.target.closest('.mchip');if(!b||b.disabled)return;
    var k=b.dataset.k,id=b.dataset.id;M.wrong=null;
    if(!M.sel||M.sel.k===k){M.sel=(M.sel&&M.sel.id===id)?null:{k:k,id:id};}
    else if(M.sel.id===id){M.done[id]=true;M.n++;M.sel=null;}
    else{M.miss++;M.wrong={k:k,id:id};M.sel=null;}
    renderMatch();
    var nb=$(c.match+' [data-k="'+k+'"][data-id="'+id+'"]:not([disabled])');if(nb)nb.focus();});
  $(c.newBtn).addEventListener('click',newMatch);
  $(c.caseEl).addEventListener('click',function(e){
    if(e.target.dataset.next){C={i:(C.i+1)%c.cases.length,pick:null};renderCase();return;}
    var b=e.target.closest('.opt');if(!b||b.disabled)return;C.pick=b.dataset.o;renderCase();
    var nx=$(c.caseEl+' [data-next]');if(nx)nx.focus();});
  newMatch();renderCase();
  return {render:function(){renderMatch();renderCase();}};
}
function makeQuiz(sel,data){
  var Z={i:0,pick:null,score:0,done:false},box=$(sel),n=data.length;
  function render(){
    if(Z.done){var m=Z.score>=7?'quiz_hi':(Z.score>=5?'quiz_mid':'quiz_lo');
      box.innerHTML='<h3>'+t('quiz_res_h')+'</h3><p class="score">'+Z.score+' / '+n+'</p><p>'+t(m)+'</p><button type="button" class="btn" data-a="retry">'+t('quiz_retry')+'</button>';return;}
    var q=data[Z.i],ans=Z.pick!==null;
    var h='<div class="qhead"><span>'+fmt(t('quiz_n'),{a:Z.i+1,b:n})+'</span><span class="bar"><i style="width:'+((Z.i+(ans?1:0))/n*100)+'%"></i></span></div><p class="qtext">'+L(q.q)+'</p><div class="opts col">';
    q.o.forEach(function(o,j){var k='opt';if(ans){if(j===q.a)k+=' right';else if(j===Z.pick)k+=' wrong';}h+='<button type="button" class="'+k+'" data-j="'+j+'"'+(ans?' disabled':'')+'>'+L(o)+'</button>';});
    h+='</div><div class="fb" aria-live="polite">'+(ans?'<strong>'+(Z.pick===q.a?t('quiz_right'):t('quiz_wrong'))+'.</strong> '+L(q.e):'')+'</div>';
    if(ans)h+='<button type="button" class="btn" data-a="next">'+(Z.i===n-1?t('quiz_finish'):t('quiz_next'))+'</button>';
    box.innerHTML=h;
  }
  box.addEventListener('click',function(e){
    var a=e.target.dataset.a;
    if(a==='retry'){Z={i:0,pick:null,score:0,done:false};render();return;}
    if(a==='next'){if(Z.i===n-1){Z.done=true;QB.reward("quiz",Z.score>=7?3:(Z.score>=5?2:1),Z.score,n);}else{Z.i++;Z.pick=null;}render();return;}
    var b=e.target.closest('.opt');if(!b||b.disabled||Z.pick!==null)return;
    Z.pick=parseInt(b.dataset.j,10);if(Z.pick===data[Z.i].a)Z.score++;render();
    var nx=box.querySelector('[data-a="next"]');if(nx)nx.focus();});
  render();
  return {render:render};
}

/* ---------- from v1: nine dots, Stroop, ten uses, priming ---------- */
/* ---------- nine dots ---------- */
var ND_SOL=[[0,0,3,0],[3,0,0,3],[0,3,0,0],[0,0,2,2]];
var ND={step:0,hint:false};
function nx(c){return 90+70*c;}
function nineSVG(kind){
  var s='<svg class="fig nd-'+kind+'" viewBox="0 0 390 390" role="img" data-ai="'+(kind==='pad'?'k_nd_aria':'k_fig_cap')+'"><rect width="390" height="390" fill="#0b0b14"/>';
  if(kind!=='pad')ND_SOL.forEach(function(l){s+='<path class="nd-line" pathLength="1" d="M'+nx(l[0])+' '+nx(l[1])+'L'+nx(l[2])+' '+nx(l[3])+'"/>';});
  for(var r=0;r<3;r++)for(var c=0;c<3;c++)s+='<circle cx="'+nx(c)+'" cy="'+nx(r)+'" r="9" fill="#f1e4b8"/>';
  if(kind==='pad')s+='<g id="nd-user"></g><g id="nd-sl"></g>';
  return s+'</svg>';
}
function ndUpdate(){
  var sl=$('#nd-sl');if(!sl)return;
  var h='';for(var i=0;i<ND.step;i++){var l=ND_SOL[i];h+='<path class="nd-sl" d="M'+nx(l[0])+' '+nx(l[1])+'L'+nx(l[2])+' '+nx(l[3])+'"/>';}
  sl.innerHTML=h;
  $('#nd-hint').textContent=t('k_nd_hint');
  $('#nd-clear').textContent=t('k_nd_clear');
  $('#nd-sol').textContent=t(ND.step===0?'k_nd_sol':(ND.step===4?'k_nd_again':'k_nd_next'));
  var m=[];
  if(ND.hint)m.push(t('k_nd_hint1'));
  if(ND.step>0)m.push(fmt(t('k_nd_line'),{a:ND.step,b:4}));
  if(ND.step===4)m.push(t('k_nd_done'));
  var box=$('#nd-msg');box.innerHTML=m.join('<br>');box.hidden=!m.length;
}
function ndWire(){
  var pad=$('#nd-pad'),svg=pad.querySelector('svg'),cur=null;
  function pt(e){var r=svg.getBoundingClientRect();return [((e.clientX-r.left)*390/r.width).toFixed(1),((e.clientY-r.top)*390/r.height).toFixed(1)];}
  svg.addEventListener('pointerdown',function(e){
    e.preventDefault();try{svg.setPointerCapture(e.pointerId);}catch(err){}
    var p=pt(e);cur=document.createElementNS(NS,'path');cur.setAttribute('class','nd-user');cur.setAttribute('d','M'+p[0]+' '+p[1]+'L'+p[0]+' '+p[1]);
    $('#nd-user').appendChild(cur);});
  svg.addEventListener('pointermove',function(e){if(!cur)return;var p=pt(e);cur.setAttribute('d',cur.getAttribute('d')+'L'+p[0]+' '+p[1]);});
  function end(){cur=null;}
  svg.addEventListener('pointerup',end);svg.addEventListener('pointercancel',end);
  $('#nd-hint').addEventListener('click',function(){ND.hint=!ND.hint;ndUpdate();});
  $('#nd-sol').addEventListener('click',function(){ND.step=(ND.step+1)%5;ndUpdate();});
  $('#nd-clear').addEventListener('click',function(){$('#nd-user').innerHTML='';ND.step=0;ND.hint=false;ndUpdate();});
}

/* ---------- Stroop ---------- */
var INK=['#ff5a5f','#4aa3ff','#3ddc84','#ffd23f'];
var STW=['st_w1','st_w2','st_w3','st_w4'];
var ST={1:{s:'idle',items:null,v:0,err:0},2:{s:'idle',items:null,v:0,err:0},run:0,t0:0,iv:null};
function stGen(ph){
  var inks=shuffle([0,1,2,3,0,1,2,3,0,1,2,3]);
  return inks.map(function(ink){
    if(ph===1)return {ink:ink};
    var w;do{w=Math.floor(Math.random()*4);}while(w===ink);
    return {ink:ink,w:w};});
}
function stPhase(ph){
  var p=ST[ph],other=ST[ph===1?2:1],busy=ST.run&&ST.run!==ph;
  var h='<div class="ph"><h4>'+t('k_st_ph'+ph)+'</h4><p class="muted">'+t('k_st_i'+ph)+'</p>';
  if(p.s==='idle'){
    h+='<div class="stim stim-empty">'+t('k_st_ready')+'</div><div class="stbar"><button type="button" class="btn" data-a="start" data-ph="'+ph+'"'+(busy?' disabled':'')+'>'+t('k_st_start')+'</button></div>';
  }else{
    h+='<div class="stim"><div class="sgrid">'+p.items.map(function(it){
      return ph===1?'<span class="sitem"><i style="background:'+INK[it.ink]+'"></i></span>':'<span class="sitem" style="color:'+INK[it.ink]+'">'+t(STW[it.w])+'</span>';}).join('')+'</div></div>';
    h+='<div class="stbar"><output class="tm" id="st-time-'+ph+'">'+(p.s==='run'?'0.0':fmtS(p.v))+' '+t('sec')+'</output>';
    if(p.s==='run')h+='<button type="button" class="btn" data-a="stop" data-ph="'+ph+'">'+t('k_st_stop')+'</button>';
    else h+='<span class="errc">'+t('k_st_err')+': <button type="button" data-a="err-" data-ph="'+ph+'" aria-label="-1">−</button><output>'+p.err+'</output><button type="button" data-a="err+" data-ph="'+ph+'" aria-label="+1">+</button></span><button type="button" class="btn ghost" data-a="reset" data-ph="'+ph+'">'+t('k_st_redo')+'</button>';
    h+='</div>';
  }
  return h+'</div>';
}
function stRender(){
  var h=stPhase(1)+stPhase(2);
  if(ST[1].s==='done'&&ST[2].s==='done'){
    var d=(ST[2].v-ST[1].v)/1000;
    h+='<div class="result"><p>'+fmt(t('k_st_res'),{a:fmtS(ST[1].v),b:fmtS(ST[2].v),e1:ST[1].err,e2:ST[2].err,d:(d>0?'+':'')+d.toFixed(1)})+'</p><p>'+t('k_st_why')+'</p></div>';
  }
  $('#st').innerHTML=h;
}
function stWire(){
  $('#st').addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b||b.disabled)return;
    var a=b.dataset.a,ph=parseInt(b.dataset.ph,10),p=ST[ph];
    if(a==='start'){if(ST.run)return;p.items=stGen(ph);p.s='run';p.err=0;ST.run=ph;ST.t0=performance.now();
      clearInterval(ST.iv);ST.iv=setInterval(function(){var el=$('#st-time-'+ST.run);if(el)el.textContent=fmtS(performance.now()-ST.t0)+' '+t('sec');},100);}
    else if(a==='stop'){p.v=performance.now()-ST.t0;p.s='done';ST.run=0;clearInterval(ST.iv);}
    else if(a==='reset'){if(ST.run)return;p.s='idle';p.items=null;p.v=0;p.err=0;}
    else if(a==='err+'){p.err++;}
    else if(a==='err-'){p.err=Math.max(0,p.err-1);}
    stRender();
  });
}

/* ---------- ten uses ---------- */
var US_OBJ=['k_obj1','k_obj2','k_obj3'];
var US_CAT=['k_cat1','k_cat2','k_cat3','k_cat4','k_cat5'];
var US={obj:0,ideas:[],left:180,iv:null};
function usClock(){var m=Math.floor(US.left/60),s=US.left%60;return (m<10?'0':'')+m+':'+(s<10?'0':'')+s;}
function usShell(){
  var keep=($('#us-in')||{}).value||'';
  var h='<label class="lbl" for="us-obj">'+t('k_us_obj')+'</label><div class="usrow"><select id="us-obj">'+US_OBJ.map(function(k,i){return '<option value="'+i+'"'+(i===US.obj?' selected':'')+'>'+t(k)+'</option>';}).join('')+'</select><output class="tm" id="us-tm">'+usClock()+'</output><button type="button" class="btn ghost" id="us-timer">'+t(US.iv?'k_us_stop':'k_us_start')+'</button></div>';
  h+='<form id="us-form" class="usrow"><input type="text" id="us-in" autocomplete="off" maxlength="80" placeholder="'+t('k_us_ph')+'" aria-label="'+t('k_us_ph')+'"><button class="btn" type="submit">'+t('k_us_add')+'</button></form><div id="us-out"></div>';
  $('#us').innerHTML=h;$('#us-in').value=keep;usList();
}
function usList(){
  var out=$('#us-out');if(!out)return;
  var n=US.ideas.length,cats={},uni=0,det=0;
  US.ideas.forEach(function(x){if(x.c!=='')cats[x.c]=1;if(x.u)uni++;if(x.d)det++;});
  var met=function(v,k){return '<div class="metric"><b>'+v+'</b><span>'+t('k_m'+k)+'</span><small>'+t('k_m'+k+'s')+'</small></div>';};
  var h='<div class="metrics">'+met(n+' / 10',1)+met(Object.keys(cats).length,2)+met(uni,3)+met(det,4)+'</div>';
  if(!n)h+='<p class="muted">'+t('k_us_empty')+'</p>';
  else h+='<ul class="ideas">'+US.ideas.map(function(x,i){
    return '<li class="idea"><span class="itxt">'+esc(x.t)+'</span><select data-idx="'+i+'" data-f="c" aria-label="'+t('k_cat0')+'"><option value="">'+t('k_cat0')+'</option>'+US_CAT.map(function(k,j){return '<option value="'+j+'"'+(x.c===String(j)?' selected':'')+'>'+t(k)+'</option>';}).join('')+'</select>'
      +'<label><input type="checkbox" data-idx="'+i+'" data-f="u"'+(x.u?' checked':'')+'>'+t('k_uniq')+'</label><label><input type="checkbox" data-idx="'+i+'" data-f="d"'+(x.d?' checked':'')+'>'+t('k_detail')+'</label><button type="button" class="rm" data-rm="'+i+'" aria-label="'+t('k_del')+'">×</button></li>';}).join('')+'</ul>';
  out.innerHTML=h;
}
function usWire(){
  var box=$('#us');
  box.addEventListener('submit',function(e){e.preventDefault();
    var inp=$('#us-in'),v=inp.value.trim();if(!v)return;
    US.ideas.push({t:v,c:'',u:false,d:false});inp.value='';usList();inp.focus();});
  box.addEventListener('change',function(e){var el=e.target;
    if(el.id==='us-obj'){US.obj=parseInt(el.value,10);return;}
    var i=el.dataset.idx;if(i===undefined)return;var x=US.ideas[i];if(!x)return;
    if(el.dataset.f==='c')x.c=el.value;else x[el.dataset.f]=el.checked;usList();});
  box.addEventListener('click',function(e){
    var rm=e.target.closest('[data-rm]');
    if(rm){US.ideas.splice(parseInt(rm.dataset.rm,10),1);usList();return;}
    if(e.target.id==='us-timer'){
      if(US.iv){clearInterval(US.iv);US.iv=null;e.target.textContent=t('k_us_start');return;}
      US.left=180;$('#us-tm').textContent=usClock();e.target.textContent=t('k_us_stop');
      US.iv=setInterval(function(){US.left--;var tm=$('#us-tm'),tb=$('#us-timer');
        if(US.left<=0){clearInterval(US.iv);US.iv=null;US.left=0;if(tm)tm.textContent=t('k_us_timeup');if(tb)tb.textContent=t('k_us_start');}
        else if(tm)tm.textContent=usClock();},1000);}
  });
}

/* ---------- priming ---------- */
var PR_WORDS=['k_w1','k_w2','k_w3','k_w4','k_w5'];
var PR={shown:false,b:{s:'idle',v:0},a:{s:'idle',v:0},run:null,t0:0,iv:null};
function prRender(){
  var h='<div class="stim">'+(PR.shown?PR_WORDS.map(function(k){return '<span class="chipw">'+t(k)+'</span>';}).join(''):'<span class="stim-empty" style="display:block">'+t('k_pr_hidden')+'</span>')+'</div>';
  h+='<div class="tools"><button type="button" class="btn ghost" data-a="words">'+t(PR.shown?'k_pr_hide':'k_pr_show')+'</button></div>';
  h+='<p class="muted">'+t('k_pr_how')+'</p>';
  ['b','a'].forEach(function(k){var w=PR[k];
    h+='<div class="wrow"><span>'+t('k_pr_'+k)+'</span><output class="tm" id="pr-t-'+k+'">'+(w.s==='idle'?'0.0':fmtS(w.v))+' '+t('sec')+'</output><button type="button" class="btn'+(w.s==='run'?'':' ghost')+'" data-a="w" data-k="'+k+'">'+t(w.s==='idle'?'k_pr_start':(w.s==='run'?'k_pr_stop':'k_pr_reset'))+'</button></div>';});
  if(PR.b.s==='done'&&PR.a.s==='done'){var d=(PR.a.v-PR.b.v)/1000;
    h+='<div class="result"><p>'+fmt(t('k_pr_res'),{b:fmtS(PR.b.v),a:fmtS(PR.a.v),d:(d>0?'+':'')+d.toFixed(1)})+'</p><p>'+t('k_pr_cav')+'</p></div>';}
  $('#pr').innerHTML=h;
}
function prWire(){
  $('#pr').addEventListener('click',function(e){
    var b=e.target.closest('button');if(!b)return;
    if(b.dataset.a==='words'){PR.shown=!PR.shown;prRender();return;}
    if(b.dataset.a!=='w')return;
    var k=b.dataset.k,w=PR[k];
    if(w.s==='idle'){if(PR.run)return;w.s='run';PR.run=k;PR.t0=performance.now();clearInterval(PR.iv);
      PR.iv=setInterval(function(){var el=$('#pr-t-'+PR.run);if(el)el.textContent=fmtS(performance.now()-PR.t0)+' '+t('sec');},100);}
    else if(w.s==='run'){w.v=performance.now()-PR.t0;w.s='done';PR.run=null;clearInterval(PR.iv);}
    else{w.s='idle';w.v=0;}
    prRender();
  });
}

/* =====================================================================
   v2
   ===================================================================== */
var ROLES=['school','parents','students','teachers'];
var TOPICS=['perception','thinking','speech'];
var TOPIC_KEY={perception:'title',thinking:'k_title',speech:'sp_title'};
var TOPIC_ICON={perception:'👁️',thinking:'💡',speech:'🗣️'};
var TCODE={p:'perception',t:'thinking',s:'speech'};
var THEME={'':'#fbf6ea',parents:'#fbf6ea',school:'#f3f9ff',students:'#f5eee0',teachers:'#141b3a'};
var role=U.store.get('role','');if(ROLES.indexOf(role)<0)role='';
var view='landing',topic=null;
QB.role=role;

/* ---------- texts ---------- */
function irKey(el){var map={};el.getAttribute('data-ir').split(';').forEach(function(p){var kv=p.split(':');map[kv[0]]=kv[1];});return map[role]||map.students;}
function applyTexts(){
  document.documentElement.lang=QB.lang;
  $$('[data-i]').forEach(function(el){el.innerHTML=t(el.getAttribute('data-i'));});
  $$('[data-ir]').forEach(function(el){el.innerHTML=t(irKey(el));});
  $$('[data-ai]').forEach(function(el){el.setAttribute('aria-label',t(el.getAttribute('data-ai')));});
  $$('[data-lang]').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.lang===QB.lang?'true':'false');});
  $('#snd').setAttribute('aria-label',t('snd'));
  document.title=(view==='topic'?t(TOPIC_KEY[topic])+' · ':'')+t('brand');
}
function renderAll(){
  applyTexts();
  renderReveal();P.render();PQ.render();renderGloss();
  KP.render();KQ.render();renderGloss2();ndUpdate();stRender();usShell();prRender();
  SPP.render();SPQ.render();renderGloss3();
  renderParents();renderLinks();renderArcade();renderBadges();renderFacts();renderArtic();
  JP.render();VC.render();QB.renderGames();buildNav();
  QB.emit('render');
}

/* ---------- role, views, nav ---------- */
function applyRole(){
  var r=view==='landing'?'':role;
  document.body.dataset.role=r;
  document.body.dataset.view=view;
  var mt=document.querySelector('meta[name="theme-color"]');if(mt)mt.setAttribute('content',THEME[r]);
  $$('[data-for]').forEach(function(el){el.hidden=!(role&&el.dataset.for.split(' ').indexOf(role)>=0);});
  $$('#roles .role-btn').forEach(function(b){b.setAttribute('aria-current',view!=='landing'&&b.dataset.role===role?'true':'false');});
  $('#stars').hidden=!(view!=='landing'&&(role==='school'||role==='parents'));
}
var artCache={};
function scene(r){return artCache[r]||(artCache[r]=QB.art.scene(r));}
function showView(){
  $('#landing').hidden=view!=='landing';
  $('#rolehome').hidden=view!=='home';
  TOPICS.forEach(function(k){$('#topic-'+k).hidden=!(view==='topic'&&topic===k);});
  if(view==='home'){$('#rh-art').innerHTML=scene(role);}
  if(view==='topic'){var ha=$('#topic-'+topic+' [data-heroart]');if(ha&&ha.dataset.r!==role){ha.innerHTML=scene(role);ha.dataset.r=role;}}
}
function buildNav(){
  var n=$('#topnav');
  if(view==='landing'){n.hidden=true;n.innerHTML='';return;}
  n.hidden=false;
  var h='<a class="tp" href="#'+role+'"'+(view==='home'?' aria-current="page"':'')+'>🏠 '+t('nav_home')+'</a>';
  TOPICS.forEach(function(k){h+='<a class="tp" href="#'+role+'/'+k+'"'+(view==='topic'&&topic===k?' aria-current="page"':'')+'>'+TOPIC_ICON[k]+' '+t(TOPIC_KEY[k])+'</a>';});
  if(view==='topic'){
    h+='<span class="sep"></span>';
    $$('#topic-'+topic+' [data-nav]').forEach(function(s){if(!s.hidden)h+='<a href="#'+s.id+'">'+t(s.dataset.nav)+'</a>';});
  }
  n.innerHTML=h;
}
function hashFor(){return view==='landing'?'#welcome':(view==='home'?'#'+role:'#'+role+'/'+topic);}
function go(r,tp,sec,push){
  if(r&&ROLES.indexOf(r)>=0){role=r;QB.role=r;U.store.set('role',r);}
  if(tp==='landing'){view='landing';topic=null;}
  else if(tp&&TOPICS.indexOf(tp)>=0){if(!role){role='students';QB.role=role;}view='topic';topic=tp;}
  else{view=role?'home':'landing';topic=null;}
  applyRole();showView();applyTexts();buildNav();renderLinks();renderParents();QB.emit('route',{role:role,view:view,topic:topic});
  if(push){try{history.pushState(null,'',hashFor());}catch(e){}}
  if(sec){var el=document.getElementById(sec);if(el){setTimeout(function(){el.scrollIntoView({behavior:'auto',block:'start'});},30);return;}}
  window.scrollTo(0,0);
}
function route(){
  var h=decodeURIComponent((location.hash||'').replace(/^#/,''));
  if(!h){go(role||null,role?null:'landing');return;}
  if(h==='welcome'||h==='home'){go(null,'landing');return;}
  var p=h.split('/');
  if(ROLES.indexOf(p[0])>=0){go(p[0],p[1]||null,p[2]||null);return;}
  if(TOPICS.indexOf(p[0])>=0){go(role||'students',p[0]);return;}
  var el=document.getElementById(h);
  if(el){var v=el.closest('.view');if(v&&v.id.indexOf('topic-')===0){go(role||'students',v.id.slice(6),h);return;}if(v&&v.id==='rolehome'){go(role||'students',null,h);return;}}
  go(role||null,role?null:'landing');
}

/* ---------- parents tools ---------- */
function ageLabel(n){return n<=4?t('age_u34'):t('age_u');}
function fillAgePicks(root){
  var a=QB.childAge();
  $$('[data-agepick]',root).forEach(function(el){el.innerHTML=QB.AGES.map(function(n){return '<button type="button" data-age="'+n+'" aria-pressed="'+(a===n)+'">'+n+'<small>'+ageLabel(n)+'</small></button>';}).join('');});
}
QB.fillAgePicks=fillAgePicks;
function renderNorms(){
  var a=QB.childAge();
  $$('[data-norms]').forEach(function(el){var pre=QB.NORM_PREFIX[el.dataset.norms];
    el.innerHTML=QB.AGES.map(function(n){return '<div class="norm'+(a===n?' cur':'')+'"><div class="na">'+n+'<small>'+ageLabel(n)+'</small></div><ul>'+U.range(1,5).map(function(i){return '<li>'+t(pre+n+'_'+i)+'</li>';}).join('')+'</ul></div>';}).join('');});
}
function ckAns(tp,a){return U.store.get('ck-'+tp+'-'+a,[null,null,null,null,null]);}
function renderCheck(el){
  var tp=el.dataset.check,pre=QB.NORM_PREFIX[tp],a=QB.childAge();
  var h='<div class="gbar"><span class="lbl">'+t('ck_age')+'</span><div class="agepick" data-agepick></div></div>';
  if(!a){el.innerHTML=h+'<p class="muted" style="margin-top:10px">'+t('pa_age_hint')+'</p>';fillAgePicks(el);return;}
  var ans=ckAns(tp,a);
  h+='<ul class="checklist">'+U.range(1,5).map(function(i){return '<li class="ci"><span>'+t(pre+a+'_'+i)+'</span><div class="tri" role="group">'+[2,1,0].map(function(v){return '<button type="button" data-ck="'+(i-1)+'" data-v="'+v+'" aria-pressed="'+(ans[i-1]===v)+'">'+t(v===2?'ck_yes':(v===1?'ck_some':'ck_no'))+'</button>';}).join('')+'</div></li>';}).join('')+'</ul>';
  var n=ans.filter(function(x){return x!==null;}).length,sum=ans.reduce(function(s,x){return s+(x||0);},0);
  h+='<div class="gbar" style="margin-top:12px"><span class="gstat">'+fmt(t('ck_prog'),{a:n,b:5})+'</span><span class="sp"></span><button type="button" class="btn sm ghost" data-ckreset="1">'+t('ck_reset')+'</button></div>';
  if(n===5){
    var r=sum/10,c=r>=.8?'g':(r>=.5?'y':'o'),col={g:'var(--good)',y:'var(--accent2)',o:'var(--accent3)'}[c];
    h+='<div class="verdict '+c+'"><span class="vi">'+({g:'🌟',y:'🌱',o:'🩺'})[c]+'</span><b>'+t('ck_'+c)+'</b><span>'+t('ck_'+c+'_p')+'</span></div>';
    h+='<div class="meter" style="margin-top:10px"><i style="width:'+(r*100)+'%;background:'+col+'"></i></div>';
    h+='<div class="cta"><button type="button" class="btn sm" data-cksave="1">'+t('ck_save')+'</button></div>';
  }
  el.innerHTML=h;fillAgePicks(el);
}
function renderTips(){
  $$('[data-tips]').forEach(function(el){el.innerHTML=QB.TIPS[el.dataset.tips].map(function(x){return '<div class="tip"><span class="te">'+x[0]+'</span><div><h3>'+t(x[1]+'t')+'</h3><p>'+t(x[1])+'</p></div></div>';}).join('');});
  $$('[data-flags]').forEach(function(el){var f=QB.FLAGS[el.dataset.flags],who=f[f.length-1];
    el.innerHTML='<h3>🚩 '+t('rf_h')+'</h3><ul>'+f.slice(0,-1).map(function(k){return '<li>'+t(k)+'</li>';}).join('')+'</ul><p class="note">'+t(who)+'</p>';});
}
function progLabel(r){
  if(r.g==='ck')return '📋|'+t('ck_kind')+' · '+t(TOPIC_KEY[TCODE[r.t]]||'')+' · '+r.l+' '+ageLabel(+r.l);
  if(r.g.indexOf('vc_')===0)return '🎤|'+t('vc_kind')+' · '+t({vc_name:'vc_t1',vc_rep:'vc_t2',vc_desc:'vc_t3'}[r.g])+(r.l!==''&&r.l!==undefined?' · '+r.l+(r.g==='vc_desc'?' '+t('w_words'):''):'');
  if(r.g==='quiz')return '📝|'+t('nav_test');
  var d=QB.GAMES[r.g];return d?d.icon+'|'+t(d.t)+(r.l?' · '+r.l:''):'⭐|'+r.g;
}
function renderProgress(){
  var list=QB.progress.list();
  $$('[data-progress]').forEach(function(el){
    if(!list.length){el.innerHTML='<p class="empty">'+t('pr_empty')+'</p>';return;}
    el.innerHTML=list.slice(0,8).map(function(r){var lb=progLabel(r).split('|'),d=new Date(r.d);
      var meter=r.m>0?'<div class="meter pm"><i style="width:'+Math.round(r.s/r.m*100)+'%;background:var(--accent)"></i></div>':'<span>'+U.stars(r.st||0)+'</span>';
      return '<div class="pr"><span class="pe">'+lb[0]+'</span><div><div>'+esc(lb[1])+'</div><div class="pd">'+d.toLocaleDateString(QB.lang==='en'?'en-GB':(QB.lang==='ru'?'ru-RU':'kk-KZ'))+(r.m>0?' · '+r.s+' / '+r.m:'')+'</div></div>'+meter+'</div>';}).join('')+
      '<div><button type="button" class="btn sm ghost" data-prclear="1">'+t('pr_clear')+'</button></div>';
  });
}
function renderTod(){
  var all=[].concat(QB.TIPS.s,QB.TIPS.p,QB.TIPS.t),d=new Date(),i=(d.getFullYear()*372+d.getMonth()*31+d.getDate())%all.length,x=all[i];
  var el=$('#tod');if(el)var tt=t(x[1]+'t');el.innerHTML=x[0]+' <b>'+tt+(/[?!.]$/.test(tt)?'':'.')+'</b> '+t(x[1]);
}
function renderParents(){
  fillAgePicks(document);renderNorms();$$('[data-check]').forEach(renderCheck);renderTips();renderProgress();renderTod();
}
function renderFacts(){
  $$('[data-facts]').forEach(function(el){el.innerHTML=QB.FACTS[el.dataset.facts].map(function(k){return '<button type="button" class="fact" aria-expanded="false"><span class="fq">'+t(k+'q')+'</span><span class="fa">'+t(k+'a')+'</span></button>';}).join('');});
}
var AR={};
function renderArtic(){
  var el=$('#artic');if(!el)return;
  el.innerHTML=QB.ARTIC.map(function(a,i){var s=AR[i]||{};return '<div class="art"><div class="ae">'+a[0]+'</div><h3>'+t(a[1]+'t')+'</h3><p>'+t(a[1])+'</p><span class="chip">'+fmt(t(a[2]==='h'?'ar_hold':'ar_reps'),{n:a[3]})+'</span><div class="cnt" data-cnt="'+i+'">'+(s.done?t('ar_done'):'')+'</div><button type="button" class="btn sm" data-ar="'+i+'">▶ '+t('g_start')+'</button></div>';}).join('');
}
function runArtic(i){
  var a=QB.ARTIC[i],c=$('[data-cnt="'+i+'"]'),n=a[2]==='h'?a[3]:1,step=0;
  AR[i]={run:true};c.textContent=a[2]==='h'?a[3]:'1 / '+a[3];
  var iv=setInterval(function(){step++;
    if(a[2]==='h'){var left=a[3]-step;c.textContent=left>0?left:t('ar_done');QB.sfx.play('tap');if(left<=0)done();}
    else{if(step>=a[3]){c.textContent=t('ar_done');done();}else{c.textContent=(step+1)+' / '+a[3];QB.sfx.play('tap');}}
  },1000);
  function done(){clearInterval(iv);AR[i]={done:true};QB.sfx.play('ok');QB.stars.add(1);}
}

/* ---------- links, arcade, badges ---------- */
function linkCard(id){
  var l=QB.LINKS[id];
  return '<div class="lcard" data-emo="'+l.emo+'"><span class="gtags" style="margin:0"><span class="tag">'+t(l.tag)+'</span>'+(l.lang?'<span class="tag">'+t(l.lang)+'</span>':'')+(l.aud?'<span class="tag">'+t(l.aud)+'</span>':'')+'</span><h3>'+esc(l.title)+'</h3><p class="src">'+esc(l.src)+'</p><p>'+t(l.p)+'</p><a class="btn" href="'+l.url+'" target="_blank" rel="noopener">'+t(l.btn)+' ↗</a></div>';
}
function renderLinks(){
  $$('[data-links]').forEach(function(el){var set=(QB.LINKSETS[el.dataset.links]||{})[role]||[];el.innerHTML=set.map(linkCard).join('');});
}
var ARCADE=[['schulte','perception'],['spot','perception'],['memory','perception'],['shadows','perception'],['odd','thinking'],['pattern','thinking'],['hanoi','thinking'],['numlogic','thinking'],['twister','speech'],['anagram','speech'],['chain','speech'],['firstsound','speech']];
function renderArcade(){
  var el=$('#arcade-list');if(!el)return;
  el.innerHTML=ARCADE.map(function(x){var d=QB.GAMES[x[0]];return '<a class="arc" href="#school/'+x[1]+'" data-jump="game-'+x[0]+'" data-jt="'+x[1]+'"><span class="ae">'+d.icon+'</span><b>'+t(d.t)+'</b><span>'+TOPIC_ICON[x[1]]+' '+t(TOPIC_KEY[x[1]])+'</span></a>';}).join('');
}
function renderBadges(){
  var el=$('#badges');if(!el)return;var n=QB.stars.n;
  el.innerHTML='<span class="badge">⭐ '+n+'</span>'+QB.BADGES.map(function(b){return '<span class="badge'+(n>=b[0]?'':' off')+'"><span class="be">'+b[1]+'</span>'+t(b[2])+' · '+b[0]+'⭐</span>';}).join('');
}

/* ---------- speech: practice, quiz, glossary ---------- */
function renderGloss3(){$('#s-gl').innerHTML=QB.SP_TERMS.map(function(id){return '<div><dt>'+t('st_'+id)+'</dt><dd>'+t('sd_'+id)+'</dd></div>';}).join('');}

/* =====================================================================
   init
   ===================================================================== */
$('#defs').innerHTML=QB.art.defs();
$('#logo').innerHTML=QB.art.logo();
$('#land-sky').innerHTML=QB.art.landing();
$$('[data-art]').forEach(function(el){el.innerHTML=QB.art.scene(el.dataset.art);});

/* v1 figures */
$('#herofig').innerHTML=vaseSVG('vm-vase');
$('#fig1').innerHTML=vaseSVG('');
$('#fig2').innerHTML=hermannSVG();
$('#fig3').innerHTML=cafeSVG();
$('#fig4').innerHTML=mullerSVG();
$('#home-fig-p').innerHTML=vaseSVG('vm-vase');
$('#home-fig-t').innerHTML=nineSVG('solved');
$('#home-fig-s').innerHTML=QB.art.speech();
$('#s-herofig').innerHTML=QB.art.speech();
$('#t-herofig').innerHTML=nineSVG('hero');
$('#nd-pad').innerHTML=nineSVG('pad');
if(!reduce){
  var heroSvg=$('#herofig svg');setInterval(function(){heroSvg.classList.toggle('vm-vase');heroSvg.classList.toggle('vm-faces');},3400);
  var hs=$('#t-herofig svg');setInterval(function(){hs.classList.toggle('solved');},3800);
}else{$('#t-herofig svg').classList.add('solved');}

var P=makePractice({terms:TERMS,cases:CASES,opts:OPTS,tp:'term_',dp:'def_',caseQ:'case_q',match:'#match',score:'#match-score',newBtn:'#match-new',caseEl:'#case'});
var PQ=makeQuiz('#quizbox',QB.QZ);
var KP=makePractice({terms:TK_TERMS,cases:TK_CASES,opts:TK_OPTS,tp:'kt_',dp:'kd_',caseQ:'k_case_q',match:'#t-match',score:'#t-match-score',newBtn:'#t-match-new',caseEl:'#t-case'});
var KQ=makeQuiz('#t-quizbox',QB.TK_QZ);
var SPP=makePractice({terms:QB.SP_MATCH,cases:QB.SP_CASES,opts:QB.SP_OPTS,tp:'st_',dp:'sd_',caseQ:'s_case_q',match:'#s-match',score:'#s-match-score',newBtn:'#s-match-new',caseEl:'#s-case'});
var SPQ=makeQuiz('#s-quizbox',QB.SP_QZ);
function renderGloss2(){$('#t-gl').innerHTML=TK_TERMS.map(function(id){return '<div><dt>'+t('kt_'+id)+'</dt><dd>'+t('kd_'+id)+'</dd></div>';}).join('');}
stRender();usShell();prRender();
ndWire();stWire();usWire();prWire();
QB.mountGames(document);
var JP=QB.jeopardy($('#jp'));
var VC=QB.voiceCheck($('#voice'));
QB.on('stars',function(n){$('#stars-n').textContent=n;var s=$('#stars');s.classList.remove('bump');void s.offsetWidth;s.classList.add('bump');renderBadges();});
QB.on('progress',renderProgress);
QB.on('age',function(){fillAgePicks(document);renderNorms();$$('[data-check]').forEach(renderCheck);});
QB.on('voices',function(){QB.renderGames();});
$('#stars-n').textContent=QB.stars.n;
$('#snd').textContent=QB.sfx.on?'🔊':'🔈';

/* ---------- events ---------- */
$$('[data-lang]').forEach(function(b){b.addEventListener('click',function(){QB.lang=b.dataset.lang;try{localStorage.setItem('qb-lang',QB.lang);}catch(e){}renderAll();});});
$('#snd').addEventListener('click',function(){var on=QB.sfx.toggle();this.textContent=on?'🔊':'🔈';this.setAttribute('aria-pressed',on);});
$('#stars').addEventListener('click',function(){go(role,null,role==='school'?'arcade':'pa-hub',true);});

function tabs(attr,prefix,n){
  $$('['+attr+']').forEach(function(b){b.addEventListener('click',function(){
    $$('['+attr+']').forEach(function(x){x.setAttribute('aria-selected',x===b?'true':'false');});
    for(var i=1;i<=n;i++)$('#'+prefix+i).hidden=(String(i)!==b.getAttribute(attr));
  });});
}
tabs('data-tab','p',4);tabs('data-ttab','kp',4);tabs('data-stab','sp',5);

$('#vasectl').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
  var svg=$('#fig1 svg');svg.classList.remove('vm-vase','vm-faces');if(b.dataset.vm)svg.classList.add(b.dataset.vm);
  $$('#vasectl button').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});});
$$('.reveal').forEach(function(b){b.addEventListener('click',function(){
  var r=b.dataset.r;revealed[r]=!revealed[r];$('#ex'+r).hidden=!revealed[r];
  var fb=$('#fig'+r);if(fb)fb.classList.toggle('on',!!revealed[r]);renderReveal();});});

document.addEventListener('click',function(e){
  /* parents widgets */
  var ab=e.target.closest('[data-age]');
  if(ab){QB.childAge(+ab.dataset.age);return;}
  var ck=e.target.closest('[data-ck]');
  if(ck){var box=ck.closest('[data-check]'),tp=box.dataset.check,a=QB.childAge(),ans=ckAns(tp,a);ans[+ck.dataset.ck]=+ck.dataset.v;U.store.set('ck-'+tp+'-'+a,ans);QB.sfx.play('tap');renderCheck(box);return;}
  var cr=e.target.closest('[data-ckreset]');
  if(cr){var bx=cr.closest('[data-check]');U.store.set('ck-'+bx.dataset.check+'-'+QB.childAge(),[null,null,null,null,null]);renderCheck(bx);return;}
  var cs=e.target.closest('[data-cksave]');
  if(cs){var bx2=cs.closest('[data-check]'),a2=QB.childAge(),an=ckAns(bx2.dataset.check,a2);QB.progress.add({g:'ck',t:bx2.dataset.check,s:an.reduce(function(s,x){return s+(x||0);},0),m:10,l:String(a2)});QB.toast(t('ck_saved'));cs.disabled=true;cs.textContent=t('ck_saved');return;}
  if(e.target.closest('[data-prclear]')){QB.progress.clear();return;}
  var fa=e.target.closest('.fact');
  if(fa){fa.setAttribute('aria-expanded',fa.getAttribute('aria-expanded')==='true'?'false':'true');QB.sfx.play('flip');return;}
  var ar=e.target.closest('[data-ar]');
  if(ar){runArtic(+ar.dataset.ar);return;}

  /* navigation */
  var a=e.target.closest('a[href^="#"]');if(!a)return;
  var h=a.getAttribute('href').slice(1);
  if(a.dataset.go==='landing'){e.preventDefault();go(null,'landing',null,true);return;}
  if(a.classList.contains('role-btn')){e.preventDefault();go(a.dataset.role,view==='topic'?topic:null,null,true);return;}
  if(a.classList.contains('rolecard')){e.preventDefault();go(a.dataset.r,null,null,true);return;}
  if(a.dataset.jump){e.preventDefault();var tp2=a.dataset.jt||(h.indexOf('/')>=0?h.split('/')[1]:h);go(role,tp2,a.dataset.jump,true);return;}
  var p=h.split('/');
  if(ROLES.indexOf(p[0])>=0){e.preventDefault();go(p[0],p[1]||null,null,true);return;}
  if(TOPICS.indexOf(p[0])>=0){e.preventDefault();go(role||'students',p[0],null,true);return;}
  var el=h?document.getElementById(h):null;
  if(el){e.preventDefault();el.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});}
});
window.addEventListener('popstate',route);
window.addEventListener('hashchange',route);

/* header hides on scroll down (small screens), shows on scroll up */
var lastY=0,hd=$('#hd');
window.addEventListener('scroll',function(){
  var y=window.scrollY;if(window.innerWidth>=980){hd.classList.remove('hide');lastY=y;return;}
  if(y>lastY+10&&y>160)hd.classList.add('hide');else if(y<lastY-10||y<80)hd.classList.remove('hide');
  lastY=y;
},{passive:true});

renderAll();
route();
})();
