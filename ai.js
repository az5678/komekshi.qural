/* AI assistant: 10 tools + adaptive learning engine.
   Uses the Claude artifact `sample` capability when the page runs inside Claude;
   exercises, analysis and the adaptive engine also work without it. */
(function(){
'use strict';
var QB=window.QB,U=QB.u,t=U.t,esc=U.esc,fmt=U.fmt;
function L3(a){return a[QB.LI[QB.lang]];}
function $(s,r){return (r||document).querySelector(s);}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
function el(html){var d=document.createElement('div');d.innerHTML=html.trim();return d.firstChild;}

/* =====================================================================
   Claude connection
   ===================================================================== */
var sample=null,aiState='wait',imgLimits=null,backend=null;
/* 1) inside Claude: the artifact `sample` capability; 2) on Netlify (or any host with the function): /api/ai */
var API_URL=new URL('api/ai',document.baseURI).href;
function probeServer(){
  if(!/^https?:$/.test(location.protocol))return Promise.resolve(false);
  var c=new AbortController(),tm=setTimeout(function(){c.abort();},7000);
  return fetch(API_URL,{method:'GET',signal:c.signal,cache:'no-store'}).then(function(r){return r.ok?r.json():null;})
    .then(function(j){clearTimeout(tm);if(j&&j.ok){backend='server';imgLimits={maxCount:5};return true;}return false;})
    .catch(function(){clearTimeout(tm);return false;});
}
var ready=((window.claude&&typeof window.claude.use==='function')?window.claude.use('sample').catch(function(){return null;}):Promise.resolve(null))
  .then(function(s){
    if(s){sample=s;backend='sample';
      if(s.limits)s.limits().then(function(l){imgLimits=l&&l.images?l.images:null;}).catch(function(){});
      return true;}
    return probeServer();
  }).then(function(ok){aiState=ok?'ok':'off';paintStatus();return ok;});
var LANGNAME={kk:'Kazakh (қазақ тілі). Use correct Kazakh Cyrillic spelling',ru:'Russian',en:'English'};
var ROLECTX={
  school:'a school pupil aged about 8-14: short sentences, everyday examples, friendly tone',
  parents:'a parent of a child aged 3-7: practical, warm, no jargon',
  students:'a university student of psychology and pedagogy: accurate terms, names of scholars, clear structure',
  teachers:'a teacher or educator: practical classroom use, methodology, assessment',
  '':'a curious adult learner'
};
function langLine(){return 'Write the whole answer in '+LANGNAME[QB.lang]+'.';}
function who(){return ROLECTX[QB.role||'']||ROLECTX[''];}
function errMsg(e){
  var c=e&&e.code;
  if(c==='not_available')return t('ai_off');
  if(c==='not_granted'||c==='sampling_disabled'||c==='not_declared'||c==='capability_disabled'){aiState='denied';paintStatus();return t('ai_denied');}
  if(c==='rate_limited')return t('ai_err_rate');
  if(c==='refused')return t('ai_err_refused');
  if(c==='prompt_too_large')return t('ai_err_big');
  if(c==='invalid_json')return t('ai_err_json');
  return t('ai_err');
}
function blobToB64(b){return new Promise(function(res,rej){var fr=new FileReader();fr.onload=function(){var u=String(fr.result);res({mime:(u.match(/^data:([^;]+)/)||[])[1]||'image/jpeg',data:u.slice(u.indexOf(',')+1)});};fr.onerror=rej;fr.readAsDataURL(b);});}
function parseJSONLoose(t){
  t=String(t||'').trim();
  try{return JSON.parse(t);}catch(e){}
  var m=t.match(/```(?:json)?\s*([\s\S]*?)```/);if(m){try{return JSON.parse(m[1]);}catch(e){}}
  var a=t.search(/[\[{]/),b=Math.max(t.lastIndexOf('}'),t.lastIndexOf(']'));
  if(a>=0&&b>a){try{return JSON.parse(t.slice(a,b+1));}catch(e){}}
  throw {code:'invalid_json',text:t};
}
function askServer(input,o){
  var imgs=(o.images&&o.images.length)?Array.prototype.slice.call(o.images,0,5):[];
  return Promise.all(imgs.map(blobToB64)).then(function(images){
    return fetch(API_URL,{method:'POST',headers:{'Content-Type':'application/json'},signal:o.signal,
      body:JSON.stringify({input:input,json:!!o.json,images:images,tier:o.tier||'default',lang:QB.lang})});
  }).then(function(r){
    return r.json().catch(function(){return {};}).then(function(j){
      if(!r.ok){var code=r.status===429?'rate_limited':(r.status===413?'prompt_too_large':(j&&j.error)||'upstream_error');throw {code:code,message:j&&j.message||''};}
      var text=String(j.text||'');if(!text.trim())throw {code:'empty_completion'};
      if(o.onText)o.onText({text:text,delta:text});
      return o.json?parseJSONLoose(text):{text:text,truncated:!!j.truncated};
    });
  },function(e){if(e&&e.name==='AbortError')throw {code:'cancelled'};throw e&&e.code?e:{code:'upstream_error'};});
}
function ask(input,o){
  o=o||{};
  return ready.then(function(){
    if(backend==='server')return askServer(input,o);
    var s=sample;if(!s)throw {code:'not_available'};
    var opts={};
    if(o.onText)opts.onText=o.onText;
    if(o.signal)opts.signal=o.signal;
    if(o.tier)opts.modelTier=o.tier;
    if(o.images&&o.images.length)opts.images=o.images;
    opts.cache=o.cache===undefined?false:o.cache;
    return o.json?s.json(input,opts):s(input,opts);
  });
}

/* =====================================================================
   Adaptive learning engine (localStorage)
   ===================================================================== */
var SKILLS=['memory','attention','knowledge','thinking','speech'];
var SK_ICON={memory:'🧠',attention:'🎯',knowledge:'📚',thinking:'💡',speech:'🗣️'};
var ST=U.store.get('ai-stats',null);
function blankStats(){var s={skills:{},topics:{},mistakes:[]};SKILLS.forEach(function(k){s.skills[k]={level:1,hist:[]};});return s;}
if(!ST||!ST.skills)ST=blankStats();
SKILLS.forEach(function(k){if(!ST.skills[k])ST.skills[k]={level:1,hist:[]};});
function save(){U.store.set('ai-stats',ST);}
var ENG=QB.adapt={
  level:function(sk){return ST.skills[sk].level;},
  acc:function(sk,n){var h=ST.skills[sk].hist.slice(-(n||5));if(!h.length)return null;return h.reduce(function(a,x){return a+x.s;},0)/h.length;},
  count:function(sk){return ST.skills[sk].hist.length;},
  typeAcc:function(sk,type){var h=ST.skills[sk].hist.filter(function(x){return x.ty===type;}).slice(-4);if(!h.length)return null;return h.reduce(function(a,x){return a+x.s;},0)/h.length;},
  record:function(sk,score,meta){
    meta=meta||{};score=Math.max(0,Math.min(1,score));
    var S=ST.skills[sk],lv=S.level;
    S.hist.push({s:Math.round(score*100)/100,lv:lv,ty:meta.type||'',d:Date.now()});
    if(S.hist.length>60)S.hist=S.hist.slice(-60);
    var atLv=S.hist.filter(function(x){return x.lv===lv;}).slice(-2);
    var ch=0;
    if(atLv.length>=2&&atLv.every(function(x){return x.s>=0.8;})&&lv<5){S.level=lv+1;ch=1;}
    else if(score<0.5&&lv>1){var last2=S.hist.slice(-2);if(last2.length===2&&last2.every(function(x){return x.s<0.5;})||score<0.3){S.level=lv-1;ch=-1;}}
    if(meta.topic){var tp=ST.topics[meta.topic]||(ST.topics[meta.topic]={n:0,ok:0,sk:sk});tp.n+=meta.n||1;tp.ok+=meta.ok!==undefined?meta.ok:(score>=0.5?1:0);}
    save();
    if(ch)QB.toast(fmt(t(ch>0?'ad_up':'ad_down'),{s:t('sk_'+sk),n:S.level}));
    QB.emit('adapt');
    return ch;
  },
  mistake:function(m){m.d=Date.now();ST.mistakes.unshift(m);ST.mistakes=ST.mistakes.slice(0,40);save();},
  topicOnly:function(topic,ok){var tp=ST.topics[topic]||(ST.topics[topic]={n:0,ok:0,sk:'knowledge'});tp.n++;if(ok)tp.ok++;save();},
  weakTopics:function(){return Object.keys(ST.topics).map(function(k){var x=ST.topics[k];return {k:k,n:x.n,ok:x.ok,r:x.ok/x.n};}).filter(function(x){return x.n>=2&&x.r<0.7;}).sort(function(a,b){return a.r-b.r;});},
  recommend:function(){
    var tested=[],untested=[];
    SKILLS.forEach(function(k){var a=ENG.acc(k);if(a===null)untested.push(k);else tested.push({k:k,a:a});});
    tested.sort(function(a,b){return a.a-b.a;});
    var weak=tested.filter(function(x){return x.a<0.65;}),strong=tested.filter(function(x){return x.a>=0.75;});
    var pick,why;
    if(weak.length){pick=Math.random()<0.75?weak[0].k:(untested[0]||weak[0].k);why='weak';}
    else if(untested.length){var pref=['attention','memory','knowledge','thinking','speech'].filter(function(k){return untested.indexOf(k)>=0;});pick=pref[0];why='try';}
    else{var tot=tested.reduce(function(a,x){return a+(1.05-x.a);},0),r=Math.random()*tot;pick=tested[0].k;for(var i=0;i<tested.length;i++){r-=1.05-tested[i].a;if(r<=0){pick=tested[i].k;break;}}why='keep';}
    return {skill:pick,why:why,weak:weak,strong:strong,untested:untested,type:ENG.pickType(pick)};
  },
  pickType:function(sk){
    var types={memory:['words','digits','pairs'],attention:['grid','stroop','odd']}[sk];if(!types)return null;
    var tried=types.map(function(ty){return {ty:ty,a:ENG.typeAcc(sk,ty)};});
    var un=tried.filter(function(x){return x.a===null;});if(un.length)return un[U.rand(un.length)].ty;
    tried.sort(function(a,b){return a.a-b.a;});return Math.random()<0.65?tried[0].ty:tried[U.rand(tried.length)].ty;
  },
  reset:function(){ST=blankStats();save();QB.emit('adapt');},
  summary:function(){
    var o={levels:{},recent_accuracy_pct:{},attempts:{},weak_topics:ENG.weakTopics().slice(0,6).map(function(x){return x.k+' ('+x.ok+'/'+x.n+')';}),
      recent_mistakes:ST.mistakes.slice(0,8).map(function(m){return {topic:m.topic,question:m.q,given:m.your,correct:m.right};})};
    SKILLS.forEach(function(k){o.levels[k]=ENG.level(k);var a=ENG.acc(k);o.recent_accuracy_pct[k]=a===null?null:Math.round(a*100);o.attempts[k]=ENG.count(k);});
    return o;
  }
};
/* site games feed the engine too */
var GAME_SKILL={schulte:'attention',spot:'attention',shadows:'attention',colors:'attention',memory:'memory',
  odd:'thinking',pattern:'thinking',story:'thinking',hanoi:'thinking',numlogic:'thinking',
  sorter:'speech',twister:'speech',anagram:'speech',chain:'speech',firstsound:'speech',vc_name:'speech',vc_rep:'speech',vc_desc:'speech',quiz:'knowledge'};
var origReward=QB.reward;
QB.reward=function(game,stars,score,max,label){
  origReward.apply(this,arguments);
  var sk=GAME_SKILL[game];if(sk)ENG.record(sk,(stars||0)/3,{type:'game:'+game});
};

/* =====================================================================
   Markdown (escaped first, then a small safe subset)
   ===================================================================== */
function inl(s){
  return s.replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g,'$1<i>$2</i>').replace(/__([^_]+)__/g,'<b>$1</b>');
}
function md(src){
  var lines=esc(String(src||'')).replace(/\r/g,'').split('\n'),out=[],list=null,tbl=null,para=[];
  function flushP(){if(para.length){out.push('<p>'+inl(para.join('<br>'))+'</p>');para=[];}}
  function flushL(){if(list){out.push('<'+list.t+'>'+list.items.map(function(x){return '<li>'+inl(x)+'</li>';}).join('')+'</'+list.t+'>');list=null;}}
  function flushT(){if(tbl){var rows=tbl.filter(function(r){return !/^\s*\|?\s*:?-{2,}/.test(r);}).map(function(r){return r.replace(/^\s*\|/,'').replace(/\|\s*$/,'').split('|').map(function(c){return c.trim();});});
    if(rows.length){out.push('<div class="ai-tw"><table><thead><tr>'+rows[0].map(function(c){return '<th>'+inl(c)+'</th>';}).join('')+'</tr></thead><tbody>'+rows.slice(1).map(function(r){return '<tr>'+r.map(function(c){return '<td>'+inl(c)+'</td>';}).join('')+'</tr>';}).join('')+'</tbody></table></div>');}tbl=null;}}
  lines.forEach(function(ln){
    var m;
    if(/^\s*\|.*\|\s*$/.test(ln)){flushP();flushL();(tbl=tbl||[]).push(ln);return;}
    flushT();
    if(!ln.trim()){flushP();flushL();return;}
    if((m=ln.match(/^(#{1,4})\s+(.*)$/))){flushP();flushL();var lv=Math.min(4,m[1].length+2);out.push('<h'+lv+'>'+inl(m[2])+'</h'+lv+'>');return;}
    if(/^\s*(-{3,}|\*{3,})\s*$/.test(ln)){flushP();flushL();out.push('<hr>');return;}
    if((m=ln.match(/^\s*&gt;\s?(.*)$/))){flushP();flushL();out.push('<blockquote>'+inl(m[1])+'</blockquote>');return;}
    if((m=ln.match(/^\s*[-*•]\s+(.*)$/))){flushP();if(!list||list.t!=='ul'){flushL();list={t:'ul',items:[]};}list.items.push(m[1]);return;}
    if((m=ln.match(/^\s*\d+[.)]\s+(.*)$/))){flushP();if(!list||list.t!=='ol'){flushL();list={t:'ol',items:[]};}list.items.push(m[1]);return;}
    if(list&&/^\s{2,}\S/.test(ln)){list.items[list.items.length-1]+=' '+ln.trim();return;}
    flushL();para.push(ln);
  });
  flushP();flushL();flushT();
  return out.join('');
}

/* =====================================================================
   Materials: site texts, presentations of the cases, uploaded files
   ===================================================================== */
var MAT={file:null};
function clean(s){return String(s||'').replace(/[ \t]+/g,' ').replace(/\n\s*\n\s*/g,'\n').trim();}
var SITE_SRC=[
  {v:'site:theory',lab:function(){return t('title')+' · '+t('nav_theory');},text:function(){return clean(($('#theory')||{}).textContent);}},
  {v:'site:t-theory',lab:function(){return t('k_title')+' · '+t('nav_theory');},text:function(){return clean(($('#t-theory')||{}).textContent);}},
  {v:'site:s-theory',lab:function(){return t('sp_title')+' · '+t('nav_theory');},text:function(){return clean(($('#s-theory')||{}).textContent);}}
];
function caseSrc(){return (QB.CASES||[]).map(function(c){return {v:'case:'+c.id,lab:function(){return '🍎 '+c.n+'-'+t('cs_variant')+': '+L3(c.title);},text:function(){return QB.casesText(c.id);}};});}
function allSrc(){return SITE_SRC.concat(caseSrc());}
function srcOptions(sel){
  var h='<option value="">'+t('ai_src_none')+'</option><optgroup label="'+esc(t('ai_src_site'))+'">'+allSrc().map(function(s){return '<option value="'+s.v+'"'+(sel===s.v?' selected':'')+'>'+esc(s.lab())+'</option>';}).join('')+'</optgroup>';
  if(MAT.file)h+='<option value="file"'+(sel==='file'?' selected':'')+'>📎 '+esc(MAT.file.name)+'</option>';
  return h;
}
function getSrc(v){
  if(!v)return null;
  if(v==='file')return MAT.file?{label:MAT.file.name,text:MAT.file.text,images:MAT.file.images}:null;
  var s=allSrc().filter(function(x){return x.v===v;})[0];return s?{label:s.lab(),text:s.text()}:null;
}
function matBlock(m,max){if(!m)return '';var tx=(m.text||'').slice(0,max||45000);return '\n\n<material name="'+m.label.replace(/"/g,'')+'">\n'+tx+'\n</material>\n';}

function loadScript(src){return new Promise(function(res,rej){var s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s);});}
var pdfjsP=null;
var PDFJS='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/';
function getPdfjs(){
  if(!pdfjsP){pdfjsP=import(PDFJS+'pdf.min.mjs').then(function(m){m.GlobalWorkerOptions.workerSrc=PDFJS+'pdf.worker.min.mjs';return m;});
    pdfjsP.catch(function(){pdfjsP=null;});}
  return pdfjsP;
}
var zipP=null;
function getZip(){if(!zipP){zipP=loadScript('https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js').then(function(){return window.JSZip;});zipP.catch(function(){zipP=null;});}return zipP;}
function xmlText(xml,pTag,tTag){
  var doc=new DOMParser().parseFromString(xml,'application/xml');
  return Array.prototype.map.call(doc.getElementsByTagName(pTag),function(p){return Array.prototype.map.call(p.getElementsByTagName(tTag),function(x){return x.textContent;}).join('');}).filter(function(s){return s.trim();}).join('\n');
}
function readFile(file){
  var name=file.name||'file',ext=(name.split('.').pop()||'').toLowerCase();
  if(ext==='pdf'||file.type==='application/pdf'){
    return Promise.all([getPdfjs(),file.arrayBuffer()]).then(function(r){
      var pdfjs=r[0];return pdfjs.getDocument({data:r[1]}).promise.then(function(pdf){
        var ps=[];for(var i=1;i<=pdf.numPages;i++)ps.push(pdf.getPage(i).then(function(pg){return pg.getTextContent().then(function(tc){return tc.items.map(function(it){return it.str+(it.hasEOL?'\n':' ');}).join('');});}));
        return Promise.all(ps).then(function(pages){
          var text=pages.map(function(p,i){return '[p.'+(i+1)+'] '+clean(p);}).join('\n\n');
          if(clean(pages.join('')).length>=200||!imgLimits)return {name:name,text:text,pages:pdf.numPages};
          var n=Math.min(pdf.numPages,imgLimits.maxCount||5,8),imgs=[],chain=Promise.resolve();
          for(var k=1;k<=n;k++)(function(k){chain=chain.then(function(){return pdf.getPage(k).then(function(pg){var vp=pg.getViewport({scale:1});var sc=1400/vp.width;vp=pg.getViewport({scale:sc});
            var c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;return pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise.then(function(){return new Promise(function(res){c.toBlob(function(b){imgs.push(b);res();},'image/jpeg',0.82);});});});});})(k);
          return chain.then(function(){return {name:name,text:text,images:imgs,scan:true,pages:n};});
        });
      });
    });
  }
  if(ext==='pptx'||ext==='docx'){
    return Promise.all([getZip(),file.arrayBuffer()]).then(function(r){return r[0].loadAsync(r[1]).then(function(z){
      if(ext==='docx'){var f=z.file('word/document.xml');if(!f)throw new Error('docx');return f.async('string').then(function(x){return {name:name,text:xmlText(x,'w:p','w:t')};});}
      var slides=Object.keys(z.files).filter(function(k){return /^ppt\/slides\/slide\d+\.xml$/.test(k);}).sort(function(a,b){return parseInt(a.match(/\d+/)[0],10)-parseInt(b.match(/\d+/)[0],10);});
      return Promise.all(slides.map(function(k){return z.file(k).async('string');})).then(function(xs){return {name:name,text:xs.map(function(x,i){return '[slide '+(i+1)+']\n'+xmlText(x,'a:p','a:t');}).join('\n\n'),pages:xs.length};});
    });});
  }
  if(/^(txt|md|csv|html?|json)$/.test(ext)||/^text\//.test(file.type)){return file.text().then(function(x){return {name:name,text:ext.indexOf('htm')===0?clean(new DOMParser().parseFromString(x,'text/html').body.textContent):x};});}
  return Promise.reject(new Error('type'));
}
/* reusable source row: select + upload + paste */
function srcRow(id,opt){
  opt=opt||{};
  return '<div class="ai-src" data-src="'+id+'"><label class="ai-f"><span>'+t('ai_src')+'</span><select data-srcsel>'+srcOptions(opt.sel||'')+'</select></label>'+
    '<label class="btn sm ghost ai-up">'+t('ai_upload')+'<input type="file" accept=".pdf,.pptx,.docx,.txt,.md,application/pdf" hidden data-srcfile></label><span class="ai-uph">'+t('ai_upload_h')+'</span>'+
    '<p class="ai-srcmsg" data-srcmsg role="status">'+(MAT.file?esc(MAT.file.msg||''):'')+'</p>'+
    (opt.paste?'<textarea class="ai-ta" rows="3" data-srcpaste placeholder="'+esc(t('ai_paste'))+'"></textarea>':'')+'</div>';
}
function wireSrc(root){
  $$('[data-srcfile]',root).forEach(function(inp){inp.addEventListener('change',function(){
    var f=inp.files&&inp.files[0];if(!f)return;var box=inp.closest('[data-src]'),msg=$('[data-srcmsg]',box);
    msg.textContent=t('ai_reading');msg.className='ai-srcmsg';
    readFile(f).then(function(r){
      MAT.file={name:r.name,text:r.text||'',images:r.images||null};
      MAT.file.msg=r.scan?fmt(t('ai_read_scan'),{name:r.name,n:(r.images||[]).length}):fmt(t('ai_read_ok'),{name:r.name,n:(r.text||'').length});
      msg.textContent=MAT.file.msg;
      $$('[data-srcsel]').forEach(function(s){var v=s===$('[data-srcsel]',box)?'file':s.value;s.innerHTML=srcOptions(v);});
    }).catch(function(){msg.textContent=t('ai_read_err');msg.className='ai-srcmsg bad';});
    inp.value='';
  });});
}
function srcValue(root){
  var box=$('[data-src]',root);if(!box)return null;
  var pst=$('[data-srcpaste]',box);if(pst&&pst.value.trim().length>40)return {label:'pasted text',text:pst.value.trim()};
  return getSrc($('[data-srcsel]',box).value);
}

/* =====================================================================
   Panel UI
   ===================================================================== */
var TOOLS=['explain','summary','test','check','slides','expert','memory','attn','errors','adapt'];
var ICON={explain:'💬',summary:'📝',test:'✅',check:'❓',slides:'🖥️',expert:'🧑‍🏫',memory:'🧠',attn:'🎯',errors:'🔎',adapt:'📈'};
var NEEDS_AI={explain:1,summary:1,test:1,check:1,slides:1,expert:1};
var cur=null,ctx={};
var fab=el('<button type="button" class="ai-fab" id="ai-fab" aria-haspopup="dialog"><span class="ai-fab-i" aria-hidden="true">🤖</span><span class="ai-fab-t"></span></button>');
var pane=el('<div class="ai-wrap" id="ai-wrap" hidden><div class="ai-scrim" data-aiclose></div>'+
 '<section class="ai-panel" role="dialog" aria-modal="true" aria-labelledby="ai-title">'+
  '<header class="ai-hd"><button type="button" class="ai-ib" id="ai-back" hidden></button><div class="ai-ht"><h2 id="ai-title"></h2><p id="ai-hsub"></p></div><button type="button" class="ai-ib" data-aiclose id="ai-x">✕</button></header>'+
  '<div class="ai-status" id="ai-status" hidden></div>'+
  '<div class="ai-body" id="ai-body"></div></section></div>');
document.body.appendChild(fab);document.body.appendChild(pane);

function paintStatus(){
  var s=$('#ai-status');if(!s)return;
  var need=!cur||NEEDS_AI[cur];
  if(aiState==='ok'||!need){s.hidden=true;return;}
  s.hidden=false;s.className='ai-status '+(aiState==='wait'?'':'warn');
  s.textContent=aiState==='wait'?t('ai_wait'):(aiState==='denied'?t('ai_denied'):t('ai_off'));
}
function paintChrome(){
  $('.ai-fab-t',fab).textContent=t('ai_btn');fab.setAttribute('aria-label',t('ai_btn'));
  $('#ai-x').setAttribute('aria-label',t('ai_close'));
  var b=$('#ai-back');b.hidden=!cur;b.textContent='←';b.setAttribute('aria-label',t('ai_back'));
  $('#ai-title').textContent=cur?ICON[cur]+' '+t('t_'+cur):'🤖 '+t('ai_btn');
  $('#ai-hsub').textContent=cur?t('d_'+cur):t('ai_sub');
  paintStatus();
}
var lastFocus=null;
function open(tool,opts){
  lastFocus=document.activeElement;
  pane.hidden=false;document.documentElement.classList.add('ai-lock');
  requestAnimationFrame(function(){pane.classList.add('on');});
  show(tool||null,opts);
  setTimeout(function(){var f=$('.ai-body input:not([type=file]),.ai-body textarea,.ai-body button',pane)||$('#ai-x');if(f&&window.innerWidth>700)f.focus();},60);
}
function close(){
  pane.classList.remove('on');document.documentElement.classList.remove('ai-lock');
  stopAll();
  setTimeout(function(){pane.hidden=true;},200);
  if(lastFocus&&lastFocus.focus)lastFocus.focus();
}
function show(tool,opts){
  stopAll();cur=tool;opts=opts||{};
  if(opts.caseId)ctx.caseId=opts.caseId;
  var body=$('#ai-body');body.scrollTop=0;
  paintChrome();
  if(!tool){renderHome(body);return;}
  R[tool](body,opts);
}
QB.ai={open:open,close:close,engine:ENG};
fab.addEventListener('click',function(){open(null);});
pane.addEventListener('click',function(e){if(e.target.closest('[data-aiclose]'))close();});
$('#ai-back').addEventListener('click',function(){show(null);});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!pane.hidden)close();});
document.addEventListener('click',function(e){
  var b=e.target.closest('[data-ai-open]');if(!b)return;
  e.preventDefault();open(b.getAttribute('data-ai-open')||null,{caseId:b.getAttribute('data-ai-case')||null});
});
QB.on('render',function(){paintChrome();if(!pane.hidden&&!busy())show(cur);renderPromo();});

/* running work (requests, timers) */
var ctl=null,timers=[];
function busy(){return !!ctl||timers.length>0;}
function stopAll(){if(ctl){try{ctl.abort();}catch(e){}ctl=null;}timers.forEach(function(x){clearInterval(x);clearTimeout(x);});timers=[];}
function every(f,ms){var x=setInterval(f,ms);timers.push(x);return x;}
function later(f,ms){var x=setTimeout(function(){timers=timers.filter(function(y){return y!==x;});f();},ms);timers.push(x);return x;}
function clearT(x){clearInterval(x);clearTimeout(x);timers=timers.filter(function(y){return y!==x;});}

/* ---------- home ---------- */
function renderHome(body){
  var rec=ENG.recommend();
  body.innerHTML='<div class="ai-grid">'+TOOLS.map(function(k,i){
    return '<button type="button" class="ai-tool" data-tool="'+k+'"><span class="ai-ti">'+ICON[k]+'</span><span class="ai-tn"><b>'+(i+1)+'.</b> '+esc(t('t_'+k))+'</span><span class="ai-td">'+esc(t('d_'+k))+'</span></button>';}).join('')+'</div>'+
    '<div class="ai-rec"><p class="ai-eb">📈 '+t('ad_next')+'</p><p>'+esc(recText(rec))+'</p><button type="button" class="btn sm" data-recgo>'+recLabel(rec)+'</button></div>';
  $$('[data-tool]',body).forEach(function(b){b.addEventListener('click',function(){show(b.dataset.tool);});});
  $('[data-recgo]',body).addEventListener('click',function(){launch(rec);});
}
function recText(r){
  if(r.why==='weak'){var w=r.weak[0];return fmt(t('ad_weak'),{s:t('sk_'+w.k),p:Math.round(w.a*100)});}
  if(r.why==='try')return fmt(t('ad_try'),{s:t('sk_'+r.skill)});
  return t('ad_keep');
}
function recLabel(r){
  var name=r.skill==='memory'?t('t_memory')+' · '+t('m_'+r.type):r.skill==='attention'?t('t_attn')+' · '+t('a_'+r.type):r.skill==='knowledge'?t('t_test'):t('ad_games')+' · '+t('sk_'+r.skill);
  return SK_ICON[r.skill]+' '+esc(name)+' · '+fmt(t('ad_lvl'),{n:ENG.level(r.skill)})+' →';
}
function launch(r){
  if(r.skill==='memory')show('memory',{type:r.type,auto:true});
  else if(r.skill==='attention')show('attn',{type:r.type,auto:true});
  else if(r.skill==='knowledge'){var wt=ENG.weakTopics()[0];show('test',{topic:wt?wt.k:''});}
  else{close();var role=QB.role||'students';location.hash=role+'/'+(r.skill==='thinking'?'thinking':'speech');setTimeout(function(){var g=document.getElementById(r.skill==='thinking'?'t-games':'s-games');if(g)g.scrollIntoView({block:'start'});},250);}
}

/* =====================================================================
   Chat tools: explainer + psychology expert
   ===================================================================== */
var chats={explain:{turns:[]},expert:{turns:[]}};
var lvlSel={explain:null};
function defaultLvl(){return {school:2,parents:1,students:3,teachers:4}[QB.role]||3;}
function rulesFor(kind){
  if(kind==='explain'){
    var lv=lvlSel.explain||defaultLvl();
    var aud={1:'a 6-9 year old child: very short sentences, one idea at a time, a familiar everyday example, maybe a tiny game to try',2:'a school pupil aged 10-15: simple words, a vivid example, a 3-line summary at the end',3:'a university student: correct terms with a plain-words explanation, an example, a short "remember this" list',4:'a professional educator or psychologist: precise, with classroom application and one or two key references'}[lv];
    return 'You are the "Explainer" inside an educational website about perception, thinking and speech (psychology). Explain whatever the user asks in simple words for '+aud+'. Start with a one-sentence answer, then explain step by step, use an analogy, and finish with a quick self-check question. Keep it under about 250 words unless asked for more. Use light Markdown (short headings, bullet lists, bold). '+langLine();
  }
  var c=ctx.caseId&&QB.casesText?QB.casesText(ctx.caseId):'';
  return 'You are the "Psychology expert" inside an educational website about perception, thinking and speech for '+who()+'. Explain psychological concepts and theories accurately: definition, the key author(s) and year, the core idea, an example, how it is used in teaching or everyday life, and common misconceptions. Mention named researchers correctly (Vygotsky, Piaget, Luria, Broadbent, Kahneman, Sweller, Paivio, Bloom, etc.). If you are unsure of a detail, say so instead of inventing it. You are not a clinician: for personal mental-health worries, gently suggest talking to a qualified specialist. Use light Markdown. '+langLine()+
    (c?'\n\nThe user opened you from this teaching case on the site; use it as context when relevant:\n<case>\n'+c+'\n</case>':'');
}
function renderChat(kind,body){
  var C=chats[kind];
  var chips=(QB.AI_CHIPS[kind]||[]).map(function(c,i){return '<button type="button" class="chip ai-chip" data-chip="'+i+'">'+esc(L3(c))+'</button>';}).join('');
  var lv=kind==='explain'?'<div class="ai-seg" role="group" aria-label="'+esc(t('ai_level'))+'"><span>'+t('ai_level')+':</span>'+[1,2,3,4].map(function(n){return '<button type="button" data-lv="'+n+'" aria-pressed="'+((lvlSel.explain||defaultLvl())===n)+'">'+t('ai_lv'+n)+'</button>';}).join('')+'</div>':'';
  var cc='';
  if(kind==='expert'&&ctx.caseId){var cs=(QB.CASES||[]).filter(function(x){return x.id===ctx.caseId;})[0];if(cs)cc='<p class="ai-ctx">'+esc(fmt(t('ai_case_ctx'),{c:cs.n+'-'+t('cs_variant')+' · '+L3(cs.title)}))+' <button type="button" class="ai-x2" data-noctx aria-label="✕">✕</button></p>';}
  body.innerHTML=lv+cc+'<div class="ai-log" aria-live="polite"></div><div class="ai-chips">'+chips+'</div>'+
    '<form class="ai-in"><textarea rows="2" placeholder="'+esc(t('ai_ph_ask'))+'" aria-label="'+esc(t('ai_ph_ask'))+'"></textarea><div class="ai-inb"><button type="button" class="btn sm ghost" data-new>'+t('ai_new')+'</button><button type="button" class="btn sm ghost" data-stop hidden>'+t('ai_stop')+'</button><button type="submit" class="btn sm">'+t('ai_send')+' ↵</button></div></form>';
  var log=$('.ai-log',body),ta=$('textarea',body),form=$('form',body),stopB=$('[data-stop]',body);
  function bubble(role,txt){var b=el('<div class="ai-msg '+(role==='user'?'me':'ai')+'"></div>');if(role==='user')b.textContent=txt;else b.innerHTML=md(txt);log.appendChild(b);return b;}
  C.turns.forEach(function(m){bubble(m.role,m.content);});
  $('.ai-chips',body).hidden=C.turns.length>0;
  function send(q){
    q=(q||'').trim();if(!q||ctl)return;
    $('.ai-chips',body).hidden=true;
    C.turns.push({role:'user',content:q});bubble('user',q);ta.value='';
    var b=bubble('assistant','');b.innerHTML='<span class="ai-dots">'+t('ai_think')+'</span>';
    var mine=new AbortController();ctl=mine;stopB.hidden=false;
    var hist=C.turns.slice(-12);if(hist[0]&&hist[0].role==='assistant')hist=hist.slice(1);
    var turns=[{role:'user',content:rulesFor(kind)}].concat(hist);
    log.scrollTop=log.scrollHeight;
    ask(turns,{signal:mine.signal,onText:function(u){b.innerHTML=md(u.text);scrollLog();}}).then(function(r){
      C.turns.push({role:'assistant',content:r.text});b.innerHTML=md(r.text);
    }).catch(function(e){
      if(e&&e.code==='cancelled'){if(e.text){C.turns.push({role:'assistant',content:e.text});b.innerHTML=md(e.text);}else{b.remove();C.turns.pop();}return;}
      C.turns.pop();if(e&&e.text)b.innerHTML=md(e.text)+'<p class="ai-bad">'+esc(errMsg(e))+'</p>';else b.innerHTML='<p class="ai-bad">'+esc(errMsg(e))+'</p>';
    }).then(function(){if(ctl===mine)ctl=null;stopB.hidden=true;scrollLog();});
  }
  function scrollLog(){var bd=$('#ai-body');bd.scrollTop=bd.scrollHeight;}
  form.addEventListener('submit',function(e){e.preventDefault();send(ta.value);});
  ta.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();send(ta.value);}});
  stopB.addEventListener('click',function(){if(ctl)ctl.abort();});
  $('[data-new]',body).addEventListener('click',function(){stopAll();C.turns=[];renderChat(kind,body);});
  $$('[data-chip]',body).forEach(function(c){c.addEventListener('click',function(){send(L3(QB.AI_CHIPS[kind][+c.dataset.chip]));});});
  $$('[data-lv]',body).forEach(function(b){b.addEventListener('click',function(){lvlSel.explain=+b.dataset.lv;$$('[data-lv]',body).forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});});});
  var nc=$('[data-noctx]',body);if(nc)nc.addEventListener('click',function(){ctx.caseId=null;nc.parentNode.remove();});
  if(C.turns.length)scrollLog();
}

/* =====================================================================
   Summary (note-maker)
   ===================================================================== */
var sumState={fmt:'short',out:''};
function renderSummary(body){
  var fmts=['short','full','table','cards'];
  body.innerHTML=srcRow('sum',{paste:true,sel:MAT.file?'file':''})+
    '<div class="ai-seg"><span>'+t('ai_fmt')+':</span>'+fmts.map(function(f){return '<button type="button" data-fmt="'+f+'" aria-pressed="'+(sumState.fmt===f)+'">'+t('ai_fmt_'+f)+'</button>';}).join('')+'</div>'+
    '<div class="ai-row"><button type="button" class="btn" data-go>'+t('ai_make')+'</button><button type="button" class="btn sm ghost" data-stop hidden>'+t('ai_stop')+'</button></div>'+
    '<div class="ai-out" aria-live="polite"></div><div class="ai-row ai-tools2" hidden><button type="button" class="btn sm ghost" data-copy>'+t('ai_copy')+'</button><button type="button" class="btn sm ghost" data-dl>'+t('ai_dl')+'</button></div>';
  wireSrc(body);
  var out=$('.ai-out',body),go=$('[data-go]',body),stopB=$('[data-stop]',body),tools2=$('.ai-tools2',body);
  if(sumState.out){out.innerHTML=md(sumState.out);tools2.hidden=false;}
  $$('[data-fmt]',body).forEach(function(b){b.addEventListener('click',function(){sumState.fmt=b.dataset.fmt;$$('[data-fmt]',body).forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});});});
  go.addEventListener('click',function(){
    var m=srcValue(body);if(!m||(!m.text&&!m.images)){out.innerHTML='<p class="ai-bad">'+t('ai_need_src')+'</p>';return;}
    var how={short:'a short summary: 5-8 key points, then 3-5 key terms with one-line definitions',
      full:'detailed lecture notes: headings for each part, bullet points under them, definitions, examples, and a short conclusion',
      table:'a Markdown table with columns: Topic/part | Key idea | Example or evidence, followed by 3 key takeaways',
      cards:'study cards: a list of the main theses (one line each) and then a glossary "term — definition"'}[sumState.fmt];
    var prompt='You are the "Note-maker" of an educational psychology website. Make '+how+' from the material below, for '+who()+'. Keep only what is in the material; do not invent facts or authors. If the material is a presentation, follow its slide order. Use Markdown. '+langLine()+matBlock(m,60000)+
      (m.images&&m.images.length?'\nThe attached images are the pages of the document; read them.':'');
    out.innerHTML='<p class="ai-dots">'+t('ai_think')+'</p>';tools2.hidden=true;go.disabled=true;stopB.hidden=false;
    var mine=new AbortController();ctl=mine;
    ask(prompt,{signal:mine.signal,images:m.images,onText:function(u){out.innerHTML=md(u.text);}}).then(function(r){sumState.out=r.text;out.innerHTML=md(r.text);tools2.hidden=false;})
    .catch(function(e){if(e&&e.code==='cancelled'){if(e.text){sumState.out=e.text;tools2.hidden=false;}return;}out.innerHTML=(e&&e.text?md(e.text):'')+'<p class="ai-bad">'+esc(errMsg(e))+'</p>';})
    .then(function(){if(ctl===mine)ctl=null;go.disabled=false;stopB.hidden=true;});
  });
  stopB.addEventListener('click',function(){if(ctl)ctl.abort();});
  $('[data-copy]',body).addEventListener('click',function(){copy(sumState.out,this);});
  $('[data-dl]',body).addEventListener('click',function(){download('konspekt.md',sumState.out);});
}
function copy(text,btn){
  function ok(){var o=btn.textContent;btn.textContent='✓ '+t('ai_copied');setTimeout(function(){btn.textContent=o;},1500);}
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(ok,function(){fallback();});}else fallback();
  function fallback(){var ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();try{document.execCommand('copy');ok();}catch(e){}ta.remove();}
}
/* file saving: the artifact `downloads` capability inside Claude, a plain download link elsewhere */
var dlP=(window.claude&&typeof window.claude.use==='function')?window.claude.use('downloads').catch(function(){return null;}):Promise.resolve(null);
function plainDownload(name,data){
  try{var a=document.createElement('a');a.href=typeof data==='string'?URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'})):URL.createObjectURL(data);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},800);}catch(e){}
}
QB.saveFile=function(name,data){
  return dlP.then(function(d){
    if(!d){plainDownload(name,data);return 'plain';}
    return d.save({filename:name,data:data}).then(function(){return 'saved';},function(e){
      if(e&&(e.code==='unavailable'||e.code==='not_granted'||e.code==='capability_disabled'||e.code==='capability_removed')){plainDownload(name,data);return 'plain';}
      if(e&&e.code==='host_unavailable')QB.toast(t('ai_dl_host'));
      return 'no';});
  });
};
function download(name,text){QB.saveFile(name,text);}

/* =====================================================================
   Test generator
   ===================================================================== */
var testState={topic:'',n:5,diff:0,src:'',quiz:null};
function renderTest(body,opts){
  if(opts&&opts.topic!==undefined&&opts.topic!==''){testState.topic=opts.topic;testState.quiz=null;}
  var Q=testState.quiz;
  if(Q){renderQuiz(body);return;}
  var auto=ENG.level('knowledge');
  body.innerHTML='<label class="ai-f"><span>'+t('ai_topic')+'</span><input type="text" data-topic value="'+esc(testState.topic)+'" placeholder="'+esc(t('ai_topic_ph'))+'"></label>'+srcRow('test',{sel:testState.src})+
    '<div class="ai-row2"><label class="ai-f"><span>'+t('ai_count')+'</span><select data-n>'+[5,8,10].map(function(n){return '<option'+(testState.n===n?' selected':'')+'>'+n+'</option>';}).join('')+'</select></label>'+
    '<label class="ai-f"><span>'+t('ai_diff')+'</span><select data-diff><option value="0">'+fmt(t('ai_diff_auto'),{n:auto})+'</option><option value="1"'+(testState.diff===1?' selected':'')+'>'+t('ai_d1')+'</option><option value="3"'+(testState.diff===3?' selected':'')+'>'+t('ai_d3')+'</option><option value="5"'+(testState.diff===5?' selected':'')+'>'+t('ai_d5')+'</option></select></label></div>'+
    '<div class="ai-row"><button type="button" class="btn" data-go>'+t('ai_make')+'</button></div><div class="ai-out"></div>';
  wireSrc(body);
  var out=$('.ai-out',body),go=$('[data-go]',body);
  go.addEventListener('click',function(){
    testState.topic=$('[data-topic]',body).value.trim();testState.n=+$('[data-n]',body).value;testState.diff=+$('[data-diff]',body).value;testState.src=$('[data-srcsel]',body).value;
    var m=srcValue(body);
    if(!testState.topic&&!m){out.innerHTML='<p class="ai-bad">'+t('ai_need_src')+'</p>';return;}
    var d=testState.diff||auto;
    var weak=ENG.weakTopics().slice(0,3).map(function(x){return x.k;});
    var prompt='You are the "Test generator" of an educational psychology website (perception, thinking, speech, teaching methodology). Create exactly '+testState.n+' multiple-choice questions for '+who()+'.'+
      (testState.topic?' Topic: '+testState.topic+'.':'')+(m?' Base the questions only on the material below.':'')+
      ' Difficulty '+d+' of 5 (1 = recall of basic facts, 3 = understanding and examples, 5 = application to new situations and analysis). Each question has 4 options, exactly one correct; distractors must be plausible; vary the position of the correct option. '+
      (weak.length?'The learner previously struggled with: '+weak.join(', ')+'; include a question on these if they fit the topic. ':'')+
      langLine()+' Reply with only JSON: {"title":"short test title","questions":[{"q":"question","options":["A","B","C","D"],"answer":0,"explain":"one or two sentences why","topic":"short sub-topic name"}]}'+matBlock(m,40000);
    out.innerHTML='<p class="ai-dots">'+t('ai_think')+'</p>';go.disabled=true;
    var mine=new AbortController();ctl=mine;
    ask(prompt,{json:true,signal:mine.signal,images:m&&m.images}).then(function(j){
      var qs=(j&&j.questions||[]).filter(function(q){return q&&q.q&&Array.isArray(q.options)&&q.options.length>=2&&q.answer>=0&&q.answer<q.options.length;});
      if(!qs.length)throw {code:'invalid_json'};
      testState.quiz={title:String(j.title||testState.topic||''),qs:qs,i:0,pick:null,score:0,diff:d,done:false};
      if(cur==='test')renderQuiz(body);
    }).catch(function(e){if(e&&e.code==='cancelled')return;out.innerHTML='<p class="ai-bad">'+esc(errMsg(e))+'</p>';})
    .then(function(){if(ctl===mine)ctl=null;go.disabled=false;});
  });
}
function renderQuiz(body){
  var Q=testState.quiz;
  if(Q.done){
    var p=Math.round(Q.score/Q.qs.length*100);
    body.innerHTML='<div class="ai-card ai-center"><p class="ai-eb">'+esc(Q.title)+'</p><p class="ai-big">'+fmt(t('ai_result'),{s:Q.score,n:Q.qs.length})+'</p><div class="ai-meter"><i style="width:'+p+'%"></i></div>'+
      '<div class="ai-row ai-cen"><button type="button" class="btn" data-again>'+t('ai_again')+'</button><button type="button" class="btn ghost" data-err>'+ICON.errors+' '+t('t_errors')+'</button><button type="button" class="btn ghost" data-adapt>'+ICON.adapt+' '+t('t_adapt')+'</button></div></div>';
    $('[data-again]',body).addEventListener('click',function(){testState.quiz=null;renderTest(body);});
    $('[data-err]',body).addEventListener('click',function(){show('errors');});
    $('[data-adapt]',body).addEventListener('click',function(){show('adapt');});
    return;
  }
  var q=Q.qs[Q.i],answered=Q.pick!==null;
  body.innerHTML='<div class="ai-card"><div class="ai-qh"><span class="ai-eb">'+esc(Q.title)+'</span><span class="chip">'+(Q.i+1)+' / '+Q.qs.length+'</span></div>'+
    '<div class="ai-meter sm"><i style="width:'+(Q.i/Q.qs.length*100)+'%"></i></div>'+
    '<p class="ai-q">'+esc(q.q)+'</p><div class="ai-opts">'+q.options.map(function(o,k){
      var cls=answered?(k===q.answer?' ok':(k===Q.pick?' no':'')):'';
      return '<button type="button" class="ai-opt'+cls+'" data-o="'+k+'"'+(answered?' disabled':'')+'><b>'+'ABCDEF'[k]+'</b> '+esc(o)+'</button>';}).join('')+'</div>'+
    (answered?'<div class="ai-exp"><b>'+(Q.pick===q.answer?'✓':'✗')+'</b> '+esc(q.explain||'')+'</div><div class="ai-row"><button type="button" class="btn" data-next>'+t('ai_next')+' →</button></div>':'')+'</div>';
  $$('[data-o]',body).forEach(function(b){b.addEventListener('click',function(){
    Q.pick=+b.dataset.o;var ok=Q.pick===q.answer;if(ok){Q.score++;QB.sfx.play('ok');}else{QB.sfx.play('no');
      ENG.mistake({q:q.q,your:q.options[Q.pick],right:q.options[q.answer],topic:q.topic||Q.title,src:'test'});}
    ENG.topicOnly(q.topic||Q.title,ok);
    renderQuiz(body);});});
  var nx=$('[data-next]',body);if(nx)nx.addEventListener('click',function(){
    Q.i++;Q.pick=null;
    if(Q.i>=Q.qs.length){Q.done=true;var sc=Q.score/Q.qs.length;
      /* scale by difficulty relative to the learner's level so harder tests count more */
      ENG.record('knowledge',sc,{type:'test'});if(sc>=0.8)QB.confetti();}
    renderQuiz(body);});
}

/* =====================================================================
   Knowledge check (open questions, graded by the AI)
   ===================================================================== */
var chk={topic:'',src:'',q:null,asked:[],pts:0,max:0,hist:[]};
function renderCheck(body){
  if(!chk.q){
    body.innerHTML='<label class="ai-f"><span>'+t('ai_topic')+'</span><input type="text" data-topic value="'+esc(chk.topic)+'" placeholder="'+esc(t('ai_topic_ph'))+'"></label>'+srcRow('chk',{sel:chk.src})+
      '<div class="ai-row"><button type="button" class="btn" data-go>'+t('ai_start')+'</button></div><div class="ai-out"></div>';
    wireSrc(body);
    $('[data-go]',body).addEventListener('click',function(){
      chk.topic=$('[data-topic]',body).value.trim();chk.src=$('[data-srcsel]',body).value;
      if(!chk.topic&&!chk.src){$('.ai-out',body).innerHTML='<p class="ai-bad">'+t('ai_need_src')+'</p>';return;}
      chk.asked=[];chk.pts=0;chk.max=0;chk.hist=[];
      nextQ(body,null);
    });
    return;
  }
  paintCheck(body);
}
function chkPrompt(extra){
  var m=getSrc(chk.src);
  return 'You are the "Knowledge check" examiner of an educational psychology website, talking to '+who()+'. Topic: '+(chk.topic||(m?m.label:''))+'. Difficulty level '+ENG.level('knowledge')+' of 5. '+langLine()+(m?' Use only the material below.':'')+'\n'+extra+matBlock(m,30000);
}
function nextQ(body,graded){
  var go=function(){
    body.innerHTML='<div class="ai-card"><p class="ai-dots">'+t(graded?'ai_grading':'ai_q_wait')+'</p></div>';
    var mine=new AbortController();ctl=mine;
    var p;
    if(!graded){
      p=ask(chkPrompt('Ask ONE open question that checks understanding (not just a definition) and can be answered in 2-4 sentences. Avoid these already asked: '+JSON.stringify(chk.asked)+'. Reply with only JSON: {"question":"...","topic":"short sub-topic","hint":"a small hint"}'),{json:true,signal:mine.signal,tier:'quick'}).then(function(j){
        if(!j||!j.question)throw {code:'invalid_json'};chk.q={question:String(j.question),topic:String(j.topic||chk.topic),hint:String(j.hint||''),answer:'',res:null};chk.asked.push(chk.q.question);});
    }else{
      p=ask(chkPrompt('Grade the learner\'s answer to the question. Score 0, 1 or 2 (2 = correct and complete, 1 = partly correct, 0 = wrong or empty). Be fair and encouraging; give feedback about the answer, not the person: what is right, what is missing, one next step. Then ask ONE new open question on a different aspect, avoiding: '+JSON.stringify(chk.asked)+'.\nQuestion: '+graded.question+'\nLearner answer: '+(graded.answer||'(no answer)')+'\nReply with only JSON: {"score":0,"verdict":"one short line","feedback":"2-3 sentences","model_answer":"a good short answer","topic":"short sub-topic","next_question":"...","next_topic":"...","next_hint":"..."}'),{json:true,signal:mine.signal}).then(function(j){
        if(!j||j.score===undefined)throw {code:'invalid_json'};
        var s=Math.max(0,Math.min(2,Math.round(+j.score||0)));
        graded.res={score:s,verdict:String(j.verdict||''),feedback:String(j.feedback||''),model:String(j.model_answer||'')};
        chk.pts+=s;chk.max+=2;chk.hist.push(graded);
        ENG.record('knowledge',s/2,{type:'check',topic:graded.topic});
        if(s<2)ENG.mistake({q:graded.question,your:graded.answer,right:graded.res.model,topic:graded.topic,src:'check'});
        chk.q=graded;chk.next=j.next_question?{question:String(j.next_question),topic:String(j.next_topic||chk.topic),hint:String(j.next_hint||''),answer:'',res:null}:null;
      });
    }
    p.then(function(){if(cur==='check')paintCheck(body);}).catch(function(e){if(e&&e.code==='cancelled')return;
      body.innerHTML='<div class="ai-card"><p class="ai-bad">'+esc(errMsg(e))+'</p><div class="ai-row"><button type="button" class="btn sm" data-retry>↻</button><button type="button" class="btn sm ghost" data-reset>'+t('ai_back')+'</button></div></div>';
      $('[data-retry]',body).addEventListener('click',function(){nextQ(body,graded);});
      $('[data-reset]',body).addEventListener('click',function(){chk.q=null;renderCheck(body);});
    }).then(function(){if(ctl===mine)ctl=null;});
  };
  go();
}
function paintCheck(body){
  var q=chk.q,r=q.res;
  body.innerHTML='<div class="ai-card"><div class="ai-qh"><span class="ai-eb">'+esc(fmt(t('ai_round'),{n:chk.asked.length}))+' · '+esc(q.topic)+'</span>'+(chk.max?'<span class="chip">'+fmt(t('ai_session'),{s:chk.pts,m:chk.max})+'</span>':'')+'</div>'+
    '<p class="ai-q">'+esc(q.question)+'</p>'+
    (r?'<div class="ai-ansv"><p class="ai-eb">'+t('ai_your')+'</p><p>'+esc(q.answer||'—')+'</p></div><div class="ai-grade g'+r.score+'"><b>'+fmt(t('ai_pts'),{s:r.score})+'</b> · '+esc(r.verdict)+'<p>'+esc(r.feedback)+'</p><p class="ai-model"><b>'+t('ai_right')+':</b> '+esc(r.model)+'</p></div>'+
      '<div class="ai-row">'+(chk.next?'<button type="button" class="btn" data-next>'+t('ai_next')+' →</button>':'')+'<button type="button" class="btn ghost" data-end>'+t('ai_back')+'</button></div>'
     :(q.hint?'<details class="ai-hint"><summary>💡 '+t('ai_hint')+'</summary><p>'+esc(q.hint)+'</p></details>':'')+
      '<textarea class="ai-ta" rows="4" data-ans placeholder="'+esc(t('ai_ans_ph'))+'"></textarea><div class="ai-row"><button type="button" class="btn" data-send>'+t('ai_check')+'</button><button type="button" class="btn sm ghost" data-skip>'+t('ai_skip')+'</button></div>')+'</div>';
  var s=$('[data-send]',body);if(s)s.addEventListener('click',function(){q.answer=$('[data-ans]',body).value.trim();nextQ(body,q);});
  var sk=$('[data-skip]',body);if(sk)sk.addEventListener('click',function(){q.answer='';nextQ(body,q);});
  var nx=$('[data-next]',body);if(nx)nx.addEventListener('click',function(){chk.q=chk.next;chk.asked.push(chk.q.question);chk.next=null;paintCheck(body);});
  var en=$('[data-end]',body);if(en)en.addEventListener('click',function(){chk.q=null;renderCheck(body);});
}

/* =====================================================================
   Presentation builder
   ===================================================================== */
var sl={topic:'',aud:'',n:8,src:'',deck:null};
function deckMd(d){return '# '+d.title+'\n\n'+d.slides.map(function(s,i){return '## '+(i+1)+'. '+s.title+'\n'+(s.bullets||[]).map(function(b){return '- '+b;}).join('\n')+(s.visual?'\n\n_'+t('ai_visual')+':_ '+s.visual:'')+(s.notes?'\n\n> '+t('ai_notes')+': '+s.notes:'');}).join('\n\n');}
function renderSlides(body){
  body.innerHTML='<label class="ai-f"><span>'+t('ai_topic')+'</span><input type="text" data-topic value="'+esc(sl.topic)+'" placeholder="'+esc(t('ai_topic_ph'))+'"></label>'+
    '<div class="ai-row2"><label class="ai-f"><span>'+t('ai_aud')+'</span><input type="text" data-aud value="'+esc(sl.aud)+'" placeholder="'+esc(t('ai_aud_ph'))+'"></label><label class="ai-f"><span>'+t('ai_slides_n')+'</span><select data-n>'+[5,8,10,12].map(function(n){return '<option'+(sl.n===n?' selected':'')+'>'+n+'</option>';}).join('')+'</select></label></div>'+
    srcRow('sl',{sel:sl.src})+'<div class="ai-row"><button type="button" class="btn" data-go>'+t('ai_make')+'</button></div><div class="ai-out"></div>';
  wireSrc(body);
  var out=$('.ai-out',body),go=$('[data-go]',body);
  function paint(){var d=sl.deck;if(!d)return;
    out.innerHTML='<h3 class="ai-dt">'+esc(d.title)+'</h3><div class="ai-deck">'+d.slides.map(function(s,i){return '<article class="ai-slide"><span class="ai-sn">'+(i+1)+'</span><h4>'+esc(s.title)+'</h4><ul>'+(s.bullets||[]).map(function(b){return '<li>'+esc(b)+'</li>';}).join('')+'</ul>'+
      (s.visual?'<p class="ai-sv">🖼️ <b>'+t('ai_visual')+':</b> '+esc(s.visual)+'</p>':'')+(s.notes?'<p class="ai-snote">🎤 <b>'+t('ai_notes')+':</b> '+esc(s.notes)+'</p>':'')+'</article>';}).join('')+'</div>'+
      '<div class="ai-row"><button type="button" class="btn sm ghost" data-copy>'+t('ai_copy')+'</button><button type="button" class="btn sm ghost" data-dl>'+t('ai_dl')+'</button></div>';
    $('[data-copy]',out).addEventListener('click',function(){copy(deckMd(d),this);});
    $('[data-dl]',out).addEventListener('click',function(){download('slides.md',deckMd(d));});}
  paint();
  go.addEventListener('click',function(){
    sl.topic=$('[data-topic]',body).value.trim();sl.aud=$('[data-aud]',body).value.trim();sl.n=+$('[data-n]',body).value;sl.src=$('[data-srcsel]',body).value;
    var m=srcValue(body);if(!sl.topic&&!m){out.innerHTML='<p class="ai-bad">'+t('ai_need_src')+'</p>';return;}
    var prompt='You are the "Presentation builder" of an educational psychology website. Draft a '+sl.n+'-slide presentation'+(sl.topic?' on "'+sl.topic+'"':'')+' for '+(sl.aud||who())+'. Structure: title slide, aim/outcomes, the main content in logical order, an example or activity, a check-for-understanding slide, a conclusion with references if relevant. Each slide: a short title, 3-5 concise bullets (max ~12 words each), a suggested visual, and 1-2 sentences of speaker notes. '+(m?'Use only the material below. ':'')+langLine()+
      ' Reply with only JSON: {"title":"...","slides":[{"title":"...","bullets":["..."],"visual":"...","notes":"..."}]}'+matBlock(m,40000);
    out.innerHTML='<p class="ai-dots">'+t('ai_think')+'</p>';go.disabled=true;
    var mine=new AbortController();ctl=mine;
    ask(prompt,{json:true,signal:mine.signal,images:m&&m.images}).then(function(j){
      if(!j||!Array.isArray(j.slides)||!j.slides.length)throw {code:'invalid_json'};
      sl.deck={title:String(j.title||sl.topic),slides:j.slides.map(function(s){return {title:String(s.title||''),bullets:(Array.isArray(s.bullets)?s.bullets:[]).map(String),visual:s.visual?String(s.visual):'',notes:s.notes?String(s.notes):''};})};
      if(cur==='slides')paint();
    }).catch(function(e){if(e&&e.code==='cancelled')return;out.innerHTML='<p class="ai-bad">'+esc(errMsg(e))+'</p>';})
    .then(function(){if(ctl===mine)ctl=null;go.disabled=false;});
  });
}

/* =====================================================================
   Memory trainer
   ===================================================================== */
var memSet={type:'words',theme:''};
function norm(s){return String(s).toLowerCase().replace(/ё/g,'е').replace(/[.,;:!?«»"'()\-–—]/g,' ').replace(/\s+/g,' ').trim();}
function lev(a,b){if(a===b)return 0;var m=a.length,n=b.length,d=[];for(var i=0;i<=m;i++){d[i]=[i];}for(var j=0;j<=n;j++)d[0][j]=j;
  for(i=1;i<=m;i++)for(j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[m][n];}
function close1(a,b){a=norm(a);b=norm(b);return a===b||(b.length>4&&lev(a,b)<=1);}
function renderMemory(body,opts){
  opts=opts||{};if(opts.type)memSet.type=opts.type;
  var lv=ENG.level('memory');
  body.innerHTML='<div class="ai-lvl">'+SK_ICON.memory+' '+t('sk_memory')+' · <b>'+fmt(t('ad_lvl'),{n:lv})+'</b>'+stars(lv)+'</div>'+
    '<div class="ai-seg"><span>'+t('m_type')+':</span>'+['words','digits','pairs'].map(function(x){return '<button type="button" data-mt="'+x+'" aria-pressed="'+(memSet.type===x)+'">'+t('m_'+x)+'</button>';}).join('')+'</div>'+
    '<label class="ai-f" data-themef'+(memSet.type==='digits'?' hidden':'')+'><span>'+t('m_theme')+'</span><input type="text" data-theme value="'+esc(memSet.theme)+'" placeholder="'+esc(t('m_theme_ph'))+'"><small>'+(aiState==='ok'||aiState==='wait'?t('m_ai_words'):'')+'</small></label>'+
    '<div class="ai-row"><button type="button" class="btn" data-go>'+t('ai_start')+'</button></div><div class="ai-ex"></div>';
  $$('[data-mt]',body).forEach(function(b){b.addEventListener('click',function(){memSet.type=b.dataset.mt;$$('[data-mt]',body).forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});$('[data-themef]',body).hidden=memSet.type==='digits';});});
  $('[data-go]',body).addEventListener('click',function(){memSet.theme=$('[data-theme]',body).value.trim();runMemory(body);});
  if(opts.auto)runMemory(body);
}
function stars(n){var s=' <span class="ai-st" aria-hidden="true">';for(var i=1;i<=5;i++)s+=i<=n?'●':'○';return s+'</span>';}
function getWords(n,pairs){
  var lang=QB.lang,theme=memSet.theme;
  function local(){var b=U.shuffle(QB.AI_WORDS[lang].slice());if(pairs){var r=[];for(var i=0;i<n;i++)r.push([b[2*i],b[2*i+1]]);return {items:r,local:true};}return {items:b.slice(0,n),local:true};}
  if(aiState==='off'||aiState==='denied')return Promise.resolve(local());
  var prompt=pairs?'Create '+n+' word pairs for a paired-associate memory exercise'+(theme?' on the theme "'+theme+'"':'')+'. Each pair: two concrete, common, single nouns that are NOT obviously related (so the link must be memorised), suitable for '+who()+'. All words different. Words in '+LANGNAME[lang]+'. Reply with only JSON: {"pairs":[["word","word"]]}'
    :'Create a list of '+n+' different concrete, easy-to-picture single nouns'+(theme?' related to the theme "'+theme+'"':' from mixed everyday categories')+', suitable for '+who()+', for a free-recall memory exercise. No duplicates, no phrases. Words in '+LANGNAME[lang]+'. Reply with only JSON: {"words":["..."]}';
  var mine=new AbortController();ctl=mine;
  return ask(prompt,{json:true,tier:'quick',signal:mine.signal}).then(function(j){
    if(pairs){var p=(j&&j.pairs||[]).filter(function(x){return Array.isArray(x)&&x.length>=2;}).map(function(x){return [String(x[0]),String(x[1])];}).slice(0,n);if(p.length<n)throw 0;return {items:p};}
    var w=(j&&j.words||[]).map(String).filter(function(x,i,a){return x&&a.indexOf(x)===i;}).slice(0,n);if(w.length<n)throw 0;return {items:w};
  }).catch(function(e){if(e&&e.code==='cancelled')throw e;return local();}).then(function(r){if(ctl===mine)ctl=null;return r;},function(e){if(ctl===mine)ctl=null;throw e;});
}
function countdown(box,sec,done){
  var left=sec,bar=$('.ai-cd i',box),lab=$('.ai-cdl',box);
  function tick(){lab.textContent=fmt(t('a_left'),{s:Math.ceil(left)});bar.style.width=(left/sec*100)+'%';}
  tick();var iv=every(function(){left-=0.25;if(left<=0){clearT(iv);done();}else tick();},250);
  return iv;
}
function runMemory(body){
  stopAll();
  var ex=$('.ai-ex',body),lv=ENG.level('memory'),type=memSet.type;
  ex.innerHTML='<div class="ai-card"><p class="ai-dots">'+t('m_prep')+'</p></div>';
  if(type==='digits'){
    var span=3+lv,seq=[];for(var i=0;i<span;i++)seq.push(U.rand(10));
    ex.innerHTML='<div class="ai-card ai-center"><p class="ai-eb">'+t('m_look')+'</p><div class="ai-digit" aria-live="assertive"></div><p class="ai-cdl"></p></div>';
    var k=0,dg=$('.ai-digit',ex);
    var iv=every(function(){if(k<seq.length){dg.textContent=seq[k];dg.classList.remove('pop');void dg.offsetWidth;dg.classList.add('pop');k++;}else{clearT(iv);dg.textContent='';recallDigits(seq);}},Math.max(650,1100-lv*80));
    return;
  }
  var pairs=type==='pairs',n=pairs?2+lv:4+lv*2;
  getWords(n,pairs).then(function(r){
    if(cur!=='memory')return;
    var items=r.items,sec=pairs?Math.round(n*(4.2-lv*0.35)):Math.round(n*(2.1-lv*0.15));
    ex.innerHTML='<div class="ai-card"><div class="ai-qh"><span class="ai-eb">'+t('m_look')+'</span><span class="ai-cdl"></span></div><div class="ai-cd"><i></i></div>'+
      (r.local&&(aiState==='ok')?'<p class="ai-note">'+t('m_local')+'</p>':'')+
      '<div class="ai-words'+(pairs?' pairs':'')+'">'+items.map(function(w){return pairs?'<span><b>'+esc(w[0])+'</b> — <b>'+esc(w[1])+'</b></span>':'<span>'+esc(w)+'</span>';}).join('')+'</div>'+
      '<div class="ai-row"><button type="button" class="btn sm ghost" data-ready>'+t('m_ready')+'</button></div></div>';
    var iv=countdown(ex,sec,function(){pairs?recallPairs(items):recallWords(items);});
    $('[data-ready]',ex).addEventListener('click',function(){clearT(iv);pairs?recallPairs(items):recallWords(items);});
  }).catch(function(){});

  function finish(score,missedHtml,label){
    ENG.record('memory',score,{type:type});
    if(score>=0.8){QB.sfx.play('win');if(score===1)QB.confetti();}else QB.sfx.play(score>=0.5?'ok':'no');
    var rec=ENG.recommend();
    ex.innerHTML='<div class="ai-card ai-center"><p class="ai-big">'+label+'</p><div class="ai-meter"><i style="width:'+Math.round(score*100)+'%"></i></div>'+(missedHtml||'')+
      '<p class="ai-lvl">'+fmt(t('ad_lvl'),{n:ENG.level('memory')})+stars(ENG.level('memory'))+'</p>'+
      '<div class="ai-row ai-cen"><button type="button" class="btn" data-again>'+t('ai_more')+'</button><button type="button" class="btn ghost" data-rec>'+recLabel(rec)+'</button></div></div>';
    $('[data-again]',ex).addEventListener('click',function(){renderMemory(body,{auto:true});});
    $('[data-rec]',ex).addEventListener('click',function(){launch(rec);});
  }
  function recallWords(items){
    ex.innerHTML='<div class="ai-card"><p class="ai-q">'+t('m_recall')+'</p><textarea class="ai-ta" rows="4" data-rc autocapitalize="off" autocomplete="off" spellcheck="false"></textarea><div class="ai-row"><button type="button" class="btn" data-ok>'+t('ai_check')+'</button></div></div>';
    var ta=$('[data-rc]',ex);ta.focus();
    $('[data-ok]',ex).addEventListener('click',function(){
      var got=norm(ta.value).split(' ').filter(Boolean),hit=[],miss=[];
      /* multi-word items: match by whole phrase inside the raw answer too */
      var raw=' '+norm(ta.value)+' ';
      items.forEach(function(w){var nw=norm(w);if(raw.indexOf(' '+nw+' ')>=0||got.some(function(g){return close1(g,w);}))hit.push(w);else miss.push(w);});
      finish(hit.length/items.length,miss.length?'<p class="ai-note"><b>'+t('m_missed')+':</b> '+miss.map(esc).join(', ')+'</p>':'',fmt(t('m_got'),{a:hit.length,b:items.length}));
    });
  }
  function recallPairs(items){
    var order=U.shuffle(items.slice());
    ex.innerHTML='<div class="ai-card"><p class="ai-q">'+t('m_pair_recall')+'</p><div class="ai-pairs">'+order.map(function(p,i){return '<label><b>'+esc(p[0])+'</b> — <input type="text" data-pi="'+i+'" autocapitalize="off" autocomplete="off" spellcheck="false"></label>';}).join('')+'</div><div class="ai-row"><button type="button" class="btn" data-ok>'+t('ai_check')+'</button></div></div>';
    var f=$('[data-pi]',ex);if(f)f.focus();
    $('[data-ok]',ex).addEventListener('click',function(){
      var ok=0,miss=[];order.forEach(function(p,i){var v=$('[data-pi="'+i+'"]',ex).value;if(close1(v,p[1]))ok++;else miss.push(p[0]+' — '+p[1]);});
      finish(ok/order.length,miss.length?'<p class="ai-note"><b>'+t('m_missed')+':</b> '+miss.map(esc).join('; ')+'</p>':'',fmt(t('m_got'),{a:ok,b:order.length}));
    });
  }
  function recallDigits(seq){
    ex.innerHTML='<div class="ai-card"><p class="ai-q">'+t('m_dig_recall')+'</p><input type="text" inputmode="numeric" class="ai-dig-in" data-dg autocomplete="off" maxlength="'+(seq.length+3)+'"><div class="ai-row"><button type="button" class="btn" data-ok>'+t('ai_check')+'</button></div></div>';
    var inp=$('[data-dg]',ex);inp.focus();
    function chk(){var v=inp.value.replace(/\D/g,''),ok=0;for(var i=0;i<seq.length;i++)if(v[i]===String(seq[i]))ok++;
      finish(ok/seq.length,'<p class="ai-note"><b>'+t('ai_right')+':</b> '+seq.join(' ')+'</p>',fmt(t('m_got'),{a:ok,b:seq.length}));}
    $('[data-ok]',ex).addEventListener('click',chk);inp.addEventListener('keydown',function(e){if(e.key==='Enter')chk();});
  }
}

/* =====================================================================
   Attention trainer
   ===================================================================== */
var attSet={type:'grid'};
var GRID_LV=[null,{r:5,c:5,tg:'★',ds:['☆','✦'],s:40},{r:6,c:6,tg:'O',ds:['Q','C'],s:38},{r:6,c:7,tg:'b',ds:['d','p','q'],s:36},{r:7,c:7,tg:'6',ds:['9','8','5'],s:34},{r:8,c:7,tg:'Ш',ds:['Щ','Ц','Ж'],s:34}];
var ODD_LV=[null,{n:9,p:[['🐶','🐱'],['🍎','🍌'],['⭐','🌙']],s:10},{n:16,p:[['😀','😢'],['🚗','🚕'],['🌳','🌲']],s:9},{n:25,p:[['O','Q'],['E','F'],['M','N']],s:8},{n:30,p:[['😀','😃'],['b','d'],['6','9']],s:7},{n:42,p:[['R','P'],['3','8'],['П','Н']],s:6}];
var COLORS=[['red','#e0453a'],['blue','#2f6fe0'],['green','#2e9b52'],['yellow','#e3b41d'],['purple','#8e44c8']];
function renderAttn(body,opts){
  opts=opts||{};if(opts.type)attSet.type=opts.type;
  var lv=ENG.level('attention');
  body.innerHTML='<div class="ai-lvl">'+SK_ICON.attention+' '+t('sk_attention')+' · <b>'+fmt(t('ad_lvl'),{n:lv})+'</b>'+stars(lv)+'</div>'+
    '<div class="ai-seg"><span>'+t('a_type')+':</span>'+['grid','stroop','odd'].map(function(x){return '<button type="button" data-at="'+x+'" aria-pressed="'+(attSet.type===x)+'">'+t('a_'+x)+'</button>';}).join('')+'</div>'+
    '<div class="ai-row"><button type="button" class="btn" data-go>'+t('ai_start')+'</button></div><div class="ai-ex"></div>';
  $$('[data-at]',body).forEach(function(b){b.addEventListener('click',function(){attSet.type=b.dataset.at;$$('[data-at]',body).forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});});});
  $('[data-go]',body).addEventListener('click',function(){runAttn(body);});
  if(opts.auto)runAttn(body);
}
function runAttn(body){
  stopAll();
  var ex=$('.ai-ex',body),lv=ENG.level('attention'),type=attSet.type;
  function finish(score,label){
    ENG.record('attention',score,{type:type});
    if(score>=0.8){QB.sfx.play('win');if(score===1)QB.confetti();}else QB.sfx.play(score>=0.5?'ok':'no');
    var rec=ENG.recommend();
    ex.innerHTML='<div class="ai-card ai-center"><p class="ai-big">'+esc(label)+'</p><div class="ai-meter"><i style="width:'+Math.round(score*100)+'%"></i></div><p class="ai-lvl">'+fmt(t('ad_lvl'),{n:ENG.level('attention')})+stars(ENG.level('attention'))+'</p>'+
      '<div class="ai-row ai-cen"><button type="button" class="btn" data-again>'+t('ai_more')+'</button><button type="button" class="btn ghost" data-rec>'+recLabel(rec)+'</button></div></div>';
    $('[data-again]',ex).addEventListener('click',function(){renderAttn(body,{auto:true});});
    $('[data-rec]',ex).addEventListener('click',function(){launch(rec);});
  }
  if(type==='grid'){
    var g=GRID_LV[lv],N=g.r*g.c,nt=Math.max(4,Math.round(N*0.2)),cells=[];
    for(var i=0;i<N;i++)cells.push(i<nt?g.tg:U.pick(g.ds));U.shuffle(cells);
    var found=0,falses=0;
    ex.innerHTML='<div class="ai-card"><div class="ai-qh"><span class="ai-q sm">'+esc(fmt(t('a_grid_i'),{x:g.tg}))+'</span><span class="ai-cdl"></span></div><div class="ai-cd"><i></i></div>'+
      '<div class="ai-tgrid" style="grid-template-columns:repeat('+g.c+',1fr)">'+cells.map(function(s,k){return '<button type="button" data-k="'+k+'">'+esc(s)+'</button>';}).join('')+'</div><div class="ai-row"><button type="button" class="btn sm" data-done>'+t('a_done')+'</button></div></div>';
    var ended=false,iv=countdown(ex,g.s,end);
    function end(){if(ended)return;ended=true;clearT(iv);var sc=Math.max(0,(found-falses*0.5)/nt);finish(Math.min(1,sc),fmt(t('a_hits'),{h:found,n:nt,f:falses}));}
    $$('[data-k]',ex).forEach(function(b){b.addEventListener('click',function(){
      if(b.disabled)return;var k=+b.dataset.k;b.disabled=true;
      if(cells[k]===g.tg){found++;b.classList.add('ok');QB.sfx.play('tap');if(found===nt)end();}else{falses++;b.classList.add('no');QB.sfx.play('no');}
    });});
    $('[data-done]',ex).addEventListener('click',end);
    return;
  }
  if(type==='stroop'){
    var nc=lv===1?3:lv===2?4:5,cols=COLORS.slice(0,nc),T=[null,6,4.5,3.5,2.8,2.2][lv],cong=[null,0.5,0.35,0.25,0.15,0.1][lv],trials=10,k=0,ok=0,tm=null;
    function trial(){
      if(k>=trials){finish(ok/trials,fmt(t('a_correct'),{a:ok,b:trials}));return;}
      var w=U.pick(cols),ink=Math.random()<cong?w:U.pick(cols.filter(function(c){return c!==w;}));
      ex.innerHTML='<div class="ai-card ai-center"><div class="ai-qh"><span class="ai-q sm">'+t('a_stroop_i')+'</span><span class="chip">'+(k+1)+' / '+trials+'</span></div><div class="ai-cd"><i></i></div>'+
        '<p class="ai-stroop" style="color:'+ink[1]+'">'+esc(t('acol_'+w[0]).toUpperCase())+'</p><div class="ai-cbtns">'+U.shuffle(cols.slice()).map(function(c){return '<button type="button" class="btn sm ghost" data-c="'+c[0]+'"><i style="background:'+c[1]+'"></i>'+esc(t('acol_'+c[0]))+'</button>';}).join('')+'</div></div>';
      var bar=$('.ai-cd i',ex),t0=Date.now();
      tm=every(function(){var p=1-(Date.now()-t0)/(T*1000);bar.style.width=Math.max(0,p*100)+'%';if(p<=0){clearT(tm);QB.sfx.play('no');k++;trial();}},100);
      $$('[data-c]',ex).forEach(function(b){b.addEventListener('click',function(){clearT(tm);if(b.dataset.c===ink[0]){ok++;QB.sfx.play('ok');}else QB.sfx.play('no');k++;trial();});});
    }
    trial();return;
  }
  /* odd one out */
  var o=ODD_LV[lv],rounds=6,r=0,okc=0,tmo=null;
  function round(){
    if(r>=rounds){finish(okc/rounds,fmt(t('a_correct'),{a:okc,b:rounds}));return;}
    var pr=U.pick(o.p),flip=Math.random()<0.5,a=flip?pr[1]:pr[0],b=flip?pr[0]:pr[1],pos=U.rand(o.n);
    var cols2=o.n<=9?3:o.n<=16?4:o.n<=25?5:6;
    ex.innerHTML='<div class="ai-card"><div class="ai-qh"><span class="ai-q sm">'+t('a_odd_i')+'</span><span class="chip">'+(r+1)+' / '+rounds+'</span></div><div class="ai-cd"><i></i></div>'+
      '<div class="ai-tgrid odd" style="grid-template-columns:repeat('+cols2+',1fr)">'+U.range(0,o.n-1).map(function(k){return '<button type="button" data-k="'+k+'">'+esc(k===pos?b:a)+'</button>';}).join('')+'</div></div>';
    var bar=$('.ai-cd i',ex),t0=Date.now();
    tmo=every(function(){var p=1-(Date.now()-t0)/(o.s*1000);bar.style.width=Math.max(0,p*100)+'%';if(p<=0){clearT(tmo);QB.sfx.play('no');var right=$('[data-k="'+pos+'"]',ex);if(right)right.classList.add('ok');r++;later(round,700);}},100);
    $$('[data-k]',ex).forEach(function(bt){bt.addEventListener('click',function(){clearT(tmo);var hit=+bt.dataset.k===pos;bt.classList.add(hit?'ok':'no');if(hit){okc++;QB.sfx.play('ok');}else{QB.sfx.play('no');$('[data-k="'+pos+'"]',ex).classList.add('ok');}
      $$('[data-k]',ex).forEach(function(x){x.disabled=true;});r++;later(round,hit?350:900);});});
  }
  round();
}

/* =====================================================================
   Error analyser
   ===================================================================== */
function renderErrors(body){
  var any=SKILLS.some(function(k){return ENG.count(k)>0;})||ST.mistakes.length;
  if(!any){body.innerHTML='<div class="ai-card ai-center"><p>'+t('er_none')+'</p><div class="ai-row ai-cen"><button type="button" class="btn" data-t="test">'+ICON.test+' '+t('t_test')+'</button><button type="button" class="btn ghost" data-t="attn">'+ICON.attn+' '+t('t_attn')+'</button><button type="button" class="btn ghost" data-t="memory">'+ICON.memory+' '+t('t_memory')+'</button></div></div>';
    $$('[data-t]',body).forEach(function(b){b.addEventListener('click',function(){show(b.dataset.t);});});return;}
  var weak=ENG.weakTopics();
  body.innerHTML='<h3 class="ai-h3">'+t('er_by_skill')+'</h3><div class="ai-bars">'+SKILLS.map(function(k){var a=ENG.acc(k,8),p=a===null?0:Math.round(a*100);
      return '<div class="ai-bar"><span>'+SK_ICON[k]+' '+t('sk_'+k)+'</span><div class="ai-meter'+(a!==null&&a<0.6?' low':'')+'"><i style="width:'+p+'%"></i></div><b>'+(a===null?'—':p+'%')+'</b></div>';}).join('')+'</div>'+
    (weak.length?'<h3 class="ai-h3">'+t('er_weak')+'</h3><ul class="ai-weak">'+weak.slice(0,8).map(function(w){return '<li><span>'+esc(w.k)+'</span><small>'+fmt(t('er_tries'),{ok:w.ok,n:w.n})+'</small><button type="button" class="btn sm ghost" data-wt="'+esc(w.k)+'">'+t('er_train')+'</button></li>';}).join('')+'</ul>':'')+
    (ST.mistakes.length?'<h3 class="ai-h3">'+t('er_recent')+'</h3><div class="ai-mist">'+ST.mistakes.slice(0,8).map(function(m){return '<details><summary><span class="chip">'+esc(m.topic||'')+'</span> '+esc(m.q)+'</summary><p><b>'+t('ai_your')+':</b> '+esc(m.your||'—')+'</p><p><b>'+t('ai_right')+':</b> '+esc(m.right||'')+'</p></details>';}).join('')+'</div>':'')+
    '<div class="ai-row"><button type="button" class="btn" data-ai>'+t('er_ai')+'</button></div><div class="ai-out"></div>';
  $$('[data-wt]',body).forEach(function(b){b.addEventListener('click',function(){testState.quiz=null;show('test',{topic:b.dataset.wt});});});
  $('[data-ai]',body).addEventListener('click',function(){aiText(body,'You are the "Error analyser" of an educational psychology website. Here are the learner\'s results (accuracy, levels 1-5, weak topics, recent mistakes) as JSON. For '+who()+', explain in a friendly, specific way: 1) which topics/skills cause the most mistakes and the likely reason (misconception, attention slip, memory), 2) what each recent mistake shows, 3) 3-5 concrete next steps with the site\'s tools (memory trainer, attention trainer, test generator, knowledge check). Do not shame. Use Markdown with short headings. '+langLine()+'\n\n'+JSON.stringify(ENG.summary()));});
}
function aiText(body,prompt){
  var out=$('.ai-out',body),b=$('[data-ai]',body);b.disabled=true;out.innerHTML='<p class="ai-dots">'+t('ai_think')+'</p>';
  var mine=new AbortController();ctl=mine;
  ask(prompt,{signal:mine.signal,onText:function(u){out.innerHTML=md(u.text);}}).then(function(r){out.innerHTML=md(r.text);})
  .catch(function(e){if(e&&e.code==='cancelled')return;out.innerHTML='<p class="ai-bad">'+esc(errMsg(e))+'</p>';})
  .then(function(){if(ctl===mine)ctl=null;b.disabled=false;});
}

/* =====================================================================
   Adaptive learning
   ===================================================================== */
function renderAdapt(body){
  var rec=ENG.recommend();
  var lines=[];
  if(rec.strong.length)lines.push(fmt(t('ad_strong'),{s:rec.strong.map(function(x){return t('sk_'+x.k)+' ('+Math.round(x.a*100)+'%)';}).join(', ')}));
  lines.push(recText(rec));
  body.innerHTML='<div class="ai-rec big"><p class="ai-eb">📈 '+t('ad_next')+'</p>'+lines.map(function(l){return '<p>'+esc(l)+'</p>';}).join('')+'<button type="button" class="btn" data-go>'+recLabel(rec)+'</button></div>'+
    '<div class="ai-skills">'+SKILLS.map(function(k){var a=ENG.acc(k),h=ST.skills[k].hist.slice(-10);
      return '<div class="ai-skill'+(rec.skill===k?' on':'')+'"><div class="ai-sk-h"><span class="ai-sk-i">'+SK_ICON[k]+'</span><b>'+t('sk_'+k)+'</b></div><p class="ai-lvl">'+fmt(t('ad_lvl'),{n:ENG.level(k)})+stars(ENG.level(k))+'</p>'+
      '<p class="ai-sk-a">'+(a===null?t('ad_nodata'):fmt(t('ad_acc'),{p:Math.round(a*100)}))+'</p>'+
      '<div class="ai-spark" aria-hidden="true">'+h.map(function(x){return '<i style="height:'+Math.max(6,Math.round(x.s*100))+'%" class="'+(x.s>=0.8?'g':x.s<0.5?'b':'')+'"></i>';}).join('')+'</div></div>';}).join('')+'</div>'+
    '<details class="ai-how"><summary>ℹ️ '+t('ad_how_h')+'</summary><p>'+t('ad_how')+'</p><p><b>'+t('ad_example_h')+':</b> '+t('ad_example')+'</p></details>'+
    '<div class="ai-row"><button type="button" class="btn ghost" data-ai>'+t('ad_plan')+'</button><button type="button" class="btn sm ghost" data-reset>'+t('ad_reset')+'</button></div><div class="ai-out"></div>';
  $('[data-go]',body).addEventListener('click',function(){launch(rec);});
  $('[data-reset]',body).addEventListener('click',function(){var b=this;if(b.dataset.arm){ENG.reset();renderAdapt(body);return;}b.dataset.arm='1';b.textContent=t('ad_reset_q')+' ✓';b.classList.add('warn');later(function(){if(b.isConnected){delete b.dataset.arm;b.textContent=t('ad_reset');b.classList.remove('warn');}},4000);});
  $('[data-ai]',body).addEventListener('click',function(){aiText(body,'You are the adaptive-learning coach of an educational psychology website. Using the learner\'s results below (levels 1-5 per skill, recent accuracy %, weak topics, mistakes), write a short personal plan for the next 3 sessions for '+who()+'. Give more practice to weak skills, keep strong skills at a slightly higher level, say which tool to use (memory trainer: words/digits/pairs; attention trainer: target grid/Stroop/odd one out; test generator; knowledge check; the site games for thinking and speech), how long (minutes) and what result means "ready for the next level". If there is little data, suggest a short diagnostic round. Use Markdown. '+langLine()+'\n\n'+JSON.stringify(ENG.summary()));});
}

var R={explain:function(b){renderChat('explain',b);},expert:function(b){renderChat('expert',b);},summary:renderSummary,test:renderTest,check:renderCheck,slides:renderSlides,memory:renderMemory,attn:renderAttn,errors:renderErrors,adapt:renderAdapt};

/* =====================================================================
   Promo block on every role home
   ===================================================================== */
function renderPromo(){
  var box=document.getElementById('ai-promo-tools');if(!box)return;
  box.innerHTML=TOOLS.map(function(k){return '<button type="button" class="ai-pchip" data-ai-open="'+k+'"><span>'+ICON[k]+'</span>'+esc(t('t_'+k))+'</button>';}).join('');
}
QB.on('adapt',function(){if(!pane.hidden&&(cur==='adapt'||cur===null||cur==='errors')&&!busy())show(cur);});
paintChrome();renderPromo();
})();
