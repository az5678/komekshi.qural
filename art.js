/* Storybook illustrations, drawn in SVG (no image files).
   Watercolour feel = organic edge displacement (#wc filter) + soft radial washes + layered transparency.
   All gradients/filters live in one visible <defs> block (gradients inside hidden SVGs don't render in some browsers). */
(function(){
'use strict';
var QB=window.QB=window.QB||{};
var A=QB.art={};

/* ---------- shared defs ---------- */
A.defs=function(){
  return '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>'+
  '<filter id="wc" x="-8%" y="-8%" width="116%" height="116%"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="7" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="8" xChannelSelector="R" yChannelSelector="G"/></filter>'+
  '<filter id="wcs" x="-8%" y="-8%" width="116%" height="116%"><feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="2" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="4" xChannelSelector="R" yChannelSelector="G"/></filter>'+
  '<filter id="glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="10"/></filter>'+
  grad('gSun','#ffe08a','#f5b642')+grad('gSunP','#ffeaa6','#f0b14a')+
  grad('gMoon','#fff6d6','#f2c46d')+
  '<linearGradient id="gLand" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fde6c4"/><stop offset=".3" stop-color="#d9ecf5"/><stop offset=".62" stop-color="#cfe6f3"/><stop offset=".8" stop-color="#f3c9a8"/><stop offset=".9" stop-color="#5a4f86"/><stop offset="1" stop-color="#1b2450"/></linearGradient>'+
  '<linearGradient id="gLandHill" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#9cc48a"/><stop offset=".55" stop-color="#7fb06f"/><stop offset=".78" stop-color="#b9894a"/><stop offset=".9" stop-color="#2b3566"/><stop offset="1" stop-color="#1d2650"/></linearGradient>'+
  '<linearGradient id="gLandHill2" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#6fa05f"/><stop offset=".55" stop-color="#5d9150"/><stop offset=".78" stop-color="#8f5f2c"/><stop offset=".9" stop-color="#202a57"/><stop offset="1" stop-color="#161e44"/></linearGradient>'+
  '<linearGradient id="gNight" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#121937"/><stop offset="1" stop-color="#26306a"/></linearGradient>'+
  '<linearGradient id="gRain" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".9"/></linearGradient>'+
  '<radialGradient id="gWash" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>'+
  '<linearGradient id="gScene" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#cfe9f7"/><stop offset=".55" stop-color="#eef7ee"/><stop offset=".56" stop-color="#bfe0a6"/><stop offset="1" stop-color="#93c47d"/></linearGradient>'+
  '</defs></svg>';
};
function grad(id,a,b){return '<radialGradient id="'+id+'" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></radialGradient>';}

/* ---------- primitives ---------- */
function g(inner,attr){return '<g'+(attr?' '+attr:'')+'>'+inner+'</g>';}
function circ(x,y,r,f,o){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"'+(o!=null?' opacity="'+o+'"':'')+'/>';}
function ell(x,y,rx,ry,f,o){return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"'+(o!=null?' opacity="'+o+'"':'')+'/>';}
function path(d,f,o,extra){return '<path d="'+d+'" fill="'+f+'"'+(o!=null?' opacity="'+o+'"':'')+(extra||'')+'/>';}
function tr(x,y,s){return 'transform="translate('+x+' '+y+') scale('+s+')"';}

function cloud(x,y,s,cls){
  return g(ell(0,0,62,22,'#fff',.92)+circ(-22,-12,24,'#fff',.95)+circ(12,-20,30,'#fff',.95)+circ(40,-6,20,'#fff',.9)+ell(0,4,58,12,'#eef1f6',.6),
    tr(x,y,s)+(cls?' class="'+cls+'"':'')+' filter="url(#wcs)"');
}
function sun(x,y,r){
  var rays='';for(var i=0;i<12;i++){var a=i*Math.PI/6;rays+='<line x1="'+(Math.cos(a)*(r+10)).toFixed(1)+'" y1="'+(Math.sin(a)*(r+10)).toFixed(1)+'" x2="'+(Math.cos(a)*(r+26)).toFixed(1)+'" y2="'+(Math.sin(a)*(r+26)).toFixed(1)+'" stroke="#f3b23e" stroke-width="6" stroke-linecap="round"/>';}
  return g(g(rays,'class="spin"')+circ(0,0,r,'url(#gSun)')+circ(-r*.3,-r*.3,r*.45,'#fff',.25),'transform="translate('+x+' '+y+')" filter="url(#wcs)"');
}
function moon(x,y,r){
  return g(circ(0,0,r*1.9,'#f2c46d',.18)+'<g filter="url(#glow)">'+circ(0,0,r*1.2,'#f2c46d',.35)+'</g>'+
    path('M0 '+(-r)+'A'+r+' '+r+' 0 1 0 0 '+r+'A'+(r*.78)+' '+(r*.9)+' 0 1 1 0 '+(-r)+'Z','url(#gMoon)')+circ(-r*.45,r*.2,r*.12,'#e8b65a',.5)+circ(-r*.6,-r*.3,r*.08,'#e8b65a',.5),
    'transform="translate('+x+' '+y+') rotate(-25)"');
}
function sparkle(x,y,s,f,cls){
  return '<path class="'+(cls||'twinkle')+'" style="animation-delay:'+(((x*7+y*3)%30)/10)+'s" transform="translate('+x+' '+y+') scale('+s+')" d="M0-10C1-3 3-1 10 0 3 1 1 3 0 10-1 3-3 1-10 0-3-1-1-3 0-10Z" fill="'+(f||'#fff3c4')+'"/>';
}
function tree(x,y,s,c1,c2){
  return g('<rect x="-5" y="-10" width="10" height="46" rx="4" fill="#8a5a36"/>'+circ(0,-42,34,c1)+circ(-22,-24,24,c1)+circ(22,-22,26,c2||c1)+circ(-8,-52,18,'#fff',.14)+circ(0,-36,30,'url(#gWash)'),
    tr(x,y,s)+' filter="url(#wc)"');
}
function pine(x,y,s,c){
  return g('<rect x="-4" y="-6" width="8" height="22" fill="#6b4a2f"/>'+path('M0-96L-26-44H-12L-34-6H34L12-44H26Z',c)+path('M0-96L-8-60L0-62Z','#fff',.18),tr(x,y,s)+' filter="url(#wc)"');
}
function flower(x,y,s,c){
  var p='';for(var i=0;i<5;i++){var a=i*72*Math.PI/180;p+=circ((Math.cos(a)*7).toFixed(1),(Math.sin(a)*7).toFixed(1),6,c);}
  return g('<path d="M0 6V40" stroke="#5f8f4e" stroke-width="3" fill="none"/>'+p+circ(0,0,4.5,'#ffd34d'),tr(x,y,s));
}
function butterfly(x,y,s,c){
  return g(g(path('M0 0C-14-20-30-12-22 2-30 14-12 20 0 4Z',c,.9)+path('M0 0C14-20 30-12 22 2 30 14 12 20 0 4Z',c,.9),'class="flap"')+'<rect x="-1.6" y="-8" width="3.2" height="16" rx="1.6" fill="#3b2b2b"/>',tr(x,y,s)+' class="bob"');
}
function bird(x,y,s,c){return '<path transform="translate('+x+' '+y+') scale('+s+')" d="M-16 0Q-8-10 0 0Q8-10 16 0" fill="none" stroke="'+(c||'#4a4a4a')+'" stroke-width="3" stroke-linecap="round"/>';}
function yurt(x,y,s){
  var orn='';for(var i=0;i<7;i++)orn+=path('M'+(-60+i*20)+' -34l6-6 6 6-6 6z','#c0462f');
  return g(ell(0,4,86,10,'#000',.12)+
    '<rect x="-72" y="-48" width="144" height="52" rx="6" fill="#fbf3e2"/>'+
    path('M-78-46Q0-118 78-46Z','#f6ead2')+path('M-78-46Q0-118 78-46Q0-62-78-46Z','#e9d6b2',.7)+
    '<rect x="-72" y="-40" width="144" height="12" fill="#e3c99b" opacity=".75"/>'+orn+
    '<rect x="-16" y="-34" width="32" height="38" rx="3" fill="#c0462f"/>'+path('M-10-28h20v26h-20z','#e3734f')+
    circ(0,-88,9,'#c0462f')+'<path d="M-6-88h12M0-94v12" stroke="#fbf3e2" stroke-width="2"/>',
    tr(x,y,s)+' filter="url(#wcs)"');
}
function kite(x,y,s){
  return g(path('M0-40L28 0 0 46-28 0Z','#e2836a')+path('M0-40L28 0H-28Z','#efb94a')+'<path d="M0-40V46M-28 0H28" stroke="#fff" stroke-width="2" opacity=".7"/>'+
    '<path d="M0 46C-10 70 14 84 0 106S-6 140 6 156" fill="none" stroke="#5d6b5c" stroke-width="2"/>'+
    path('M-6 70l12-4-4 10z','#8cbcd6')+path('M-6 100l12-4-4 10z','#e2836a')+path('M-2 130l12-4-4 10z','#efb94a'),
    tr(x,y,s)+' class="bob2"');
}
function balloon(x,y,s,c1,c2){
  return g(path('M0-70C40-70 52-30 34 2 26 16 14 24 10 34H-10C-14 24-26 16-34 2-52-30-40-70 0-70Z',c1)+
    path('M0-70C14-70 18-30 12 2 9 16 6 24 4 34H-4C-6 24-9 16-12 2-18-30-14-70 0-70Z',c2)+
    path('M-28-50C-22-62-10-66 0-66','none',null,' stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"')+
    '<path d="M-10 34L-9 52M10 34L9 52" stroke="#6b4a2f" stroke-width="1.6"/>'+'<rect x="-11" y="50" width="22" height="16" rx="3" fill="#a46a3c"/>',
    tr(x,y,s)+' filter="url(#wcs)"');
}
function plane(x,y,s){
  return g('<path d="M-260 60C-200 -20-120 90-60 20" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="2 12" stroke-linecap="round" opacity=".9"/>'+
    path('M0 0L-64 18L-38 26Z','#ffffff')+path('M0 0L-38 26L-30 44Z','#dfe7f5')+path('M-38 26L-46 32L-30 44Z','#c4d0e6'),tr(x,y,s)+' class="bob"');
}
function rainbow(x,y,r){
  var c=['#ff8a8a','#ffc06b','#ffe17a','#9be39b','#8fc8ff','#b79cff'],s='';
  c.forEach(function(col,i){s+='<path d="M'+(-r+i*14)+' 0A'+(r-i*14)+' '+(r-i*14)+' 0 0 1 '+(r-i*14)+' 0" fill="none" stroke="'+col+'" stroke-width="14" opacity=".75"/>';});
  return g(s,'transform="translate('+x+' '+y+')" filter="url(#wc)"');
}
function school(x,y,s){
  return g('<rect x="-60" y="-60" width="120" height="64" rx="6" fill="#fff6e8"/>'+path('M-70-58L0-104 70-58Z','#e2554a')+
    '<rect x="-14" y="-30" width="28" height="34" rx="3" fill="#6243e0"/>'+
    '<rect x="-48" y="-46" width="22" height="18" rx="3" fill="#8fd3f4"/><rect x="26" y="-46" width="22" height="18" rx="3" fill="#8fd3f4"/>'+
    circ(0,-74,10,'#fff')+'<path d="M0-80v6l4 3" stroke="#1d2a4a" stroke-width="2" fill="none"/>'+
    '<path d="M0-104V-140" stroke="#6b4a2f" stroke-width="3"/>'+path('M0-140h30l-8 8 8 8H0z','#ffcf3f'),tr(x,y,s)+' filter="url(#wcs)"');
}
function book(x,y,s){
  return g(ell(0,30,150,16,'#000',.14)+path('M-140 20Q-70-10 0 14Q70-10 140 20V-60Q70-90 0-66Q-70-90-140-60Z','#8a4b2a')+
    path('M-130 12Q-66-14 0 8V-70Q-66-94-130-68Z','#fffaf0')+path('M130 12Q66-14 0 8V-70Q66-94 130-68Z','#fbf2df')+
    '<g stroke="#cdbb95" stroke-width="3" stroke-linecap="round" opacity=".8"><path d="M-110-50Q-66-66-22-52M-110-34Q-66-50-22-36M-110-18Q-66-34-22-20M22-52Q66-66 110-50M22-36Q66-50 110-34M22-20Q66-34 110-18"/></g>'+
    path('M0 8V-70','none',null,' stroke="#b9a37a" stroke-width="2"'),tr(x,y,s)+' filter="url(#wcs)"');
}
function mushroom(x,y,s,c){
  return g(path('M-8 0Q-10-22-6-30H6Q10-22 8 0Z','#f7ecd6')+path('M-30-28Q0-62 30-28Z',c||'#c0462f')+circ(-12,-38,4,'#fff',.85)+circ(8,-44,5,'#fff',.85)+circ(16,-33,3,'#fff',.85),tr(x,y,s)+' filter="url(#wcs)"');
}
function leaf(x,y,s,c,cls){return '<path class="'+(cls||'')+'" transform="translate('+x+' '+y+') scale('+s+') rotate('+((x*13)%90)+')" d="M0-14C10-8 10 8 0 14-10 8-10-8 0-14Z" fill="'+c+'" opacity=".9"/>';}
function hedgehog(x,y,s){
  var sp='M-46 0';for(var i=0;i<11;i++){var a=Math.PI-(i+.5)*Math.PI/11;sp+='L'+(Math.cos(a)*54).toFixed(1)+' '+(-Math.sin(a)*44).toFixed(1)+'L'+(Math.cos(a-.14)*40).toFixed(1)+' '+(-Math.sin(a-.14)*32).toFixed(1);}sp+='L46 0Z';
  return g(ell(0,4,56,8,'#000',.15)+path(sp,'#7a5634')+path('M30-26C50-26 66-12 72-2 60 4 40 4 30 0Z','#e8c9a0')+circ(72,-3,4,'#2a2018')+circ(50,-16,3,'#2a2018')+circ(-10,0,6,'#5a3e25')+circ(20,0,6,'#5a3e25'),tr(x,y,s)+' filter="url(#wcs)"');
}
function owl(x,y,s){
  return g('<path d="M-120 60Q0 40 140 70" stroke="#3b2c22" stroke-width="12" fill="none" stroke-linecap="round"/>'+
    ell(0,10,40,50,'#8a6a4a')+ell(0,22,26,34,'#d9c2a0')+path('M-36-30L-30-56-14-36Z','#8a6a4a')+path('M36-30L30-56 14-36Z','#8a6a4a')+
    circ(-15,-14,15,'#fff6d6')+circ(15,-14,15,'#fff6d6')+circ(-15,-14,7,'#1b1f3c')+circ(15,-14,7,'#1b1f3c')+circ(-13,-16,2.4,'#fff')+circ(17,-16,2.4,'#fff')+
    path('M-5-2L5-2 0 8Z','#f2c46d')+path('M-40 0Q-56 30-34 54Q-30 24-40 0Z','#6e5238')+path('M40 0Q56 30 34 54Q30 24 40 0Z','#6e5238')+
    '<path d="M-14 56l-4 8M-6 56v9M6 56v9M14 56l4 8" stroke="#f2c46d" stroke-width="3" stroke-linecap="round"/>'+
    path('M-28-44H28L22-52H-22Z','#1b1f3c')+path('M-24-52L0-62 24-52 0-44Z','#232a52')+'<path d="M18-52v16" stroke="#f2c46d" stroke-width="2"/>'+circ(18,-34,3,'#f2c46d'),
    tr(x,y,s));
}
function windowHouse(x,y,s){
  return g('<g filter="url(#glow)">'+circ(0,-30,40,'#f2c46d',.35)+'</g><rect x="-50" y="-50" width="100" height="54" rx="6" fill="#2b3566"/>'+path('M-58-48L0-90 58-48Z','#1f2754')+
    '<rect x="-34" y="-36" width="22" height="20" rx="3" fill="#f6d27f"/><rect x="12" y="-36" width="22" height="20" rx="3" fill="#f6d27f"/><rect x="-10" y="-26" width="20" height="30" rx="3" fill="#e9b85c"/>',tr(x,y,s));
}

/* ---------- scenes ---------- */
function hills(w,h,cols,ys){var s='';cols.forEach(function(c,i){var y=ys[i];
  s+=path('M0 '+y+'C'+(w*.18)+' '+(y-60)+' '+(w*.36)+' '+(y+30)+' '+(w*.55)+' '+(y-30)+'S'+(w*.85)+' '+(y-70)+' '+w+' '+(y-20)+'V'+(h+90)+'H0Z',c,null,' filter="url(#wc)"');});return s;}

A.scene=function(role){
  var W=1200,H=600,s='';
  if(role==='parents'){
    s+=sun(1010,170,52)+cloud(820,140,1,'drift')+cloud(1120,250,.8,'drift2')+cloud(560,110,.7,'drift2');
    s+=bird(700,190,1.1)+bird(740,170,.8)+bird(760,205,.7);
    s+=path('M520 470L640 330 700 380 790 290 880 380 940 340 1060 470Z','#b9cfe0',.7,' filter="url(#wc)"')+path('M640 330L670 360 700 380 690 350ZM790 290L820 330 850 350 830 318Z','#fff',.85);
    s+=hills(W,H,['#cfe0bf','#a9cc93','#7fb06f'],[440,500,560]);
    s+=yurt(900,470,1.05)+tree(1080,500,1.15,'#6fa05f','#5d9150')+tree(745,500,.85,'#86b874','#6fa05f');
    s+=kite(1010,250,.9)+'<path d="M1008 405C1000 470 980 500 960 540" stroke="#5d6b5c" stroke-width="1.5" fill="none" opacity=".6"/>';
    s+=flower(640,560,1,'#e2836a')+flower(690,575,.8,'#f2a7c0')+flower(1150,570,.9,'#efb94a')+flower(820,580,.7,'#e2836a')+flower(560,585,.7,'#efb94a');
    s+=butterfly(620,420,.9,'#e2836a')+butterfly(1130,380,.7,'#8cbcd6');
  }else if(role==='school'){
    s+=rainbow(930,470,300)+cloud(760,420,1.3)+cloud(1120,430,1.1);
    s+=sparkle(640,120,1.4,'#ffcf3f')+sparkle(1150,110,1,'#ffcf3f')+sparkle(560,330,.8,'#fff')+sparkle(1040,90,.9,'#fff');
    s+=balloon(1040,210,1.15,'#ff8a3d','#ffcf3f')+balloon(780,250,.85,'#6243e0','#a493ff')+balloon(630,170,.6,'#25b495','#9be8d3');
    s+=plane(960,110,.9)+cloud(560,90,.7,'drift')+cloud(1100,70,.6,'drift2');
    s+=hills(W,H,['#b7e2a6','#8fd17f','#6bbd63'],[470,520,570]);
    s+=school(880,520,1)+tree(1040,540,.9,'#4fb35b','#3d9e4c')+tree(700,560,.8,'#62c06c');
    s+=flower(600,585,.8,'#ff6b6b')+flower(1150,580,.8,'#ffcf3f')+flower(990,590,.6,'#6243e0');
  }else if(role==='students'){
    s+=cloud(700,120,.8,'drift')+cloud(1050,90,.7,'drift2');
    s+=hills(W,H,['#d6cfb0','#b8c29a','#97ad7d'],[420,480,550]);
    s+=pine(640,470,1.2,'#3c6b4f')+pine(690,490,.9,'#2f5a43')+pine(1160,480,1.4,'#2f5a43')+pine(1110,500,1,'#3c6b4f');
    s+=tree(760,470,1.1,'#d98a3d','#c46f2c')+tree(1030,460,1.25,'#e0a64a','#d98a3d')+tree(1110,520,.8,'#b4553a','#9c4b17');
    s+=book(880,520,1)+mushroom(600,560,1,'#c0462f')+mushroom(1010,570,.8,'#d98a3d')+mushroom(570,575,.6);
    s+=hedgehog(1090,560,.8);
    s+=leaf(700,200,1,'#d98a3d','bob')+leaf(980,250,.8,'#b4553a','bob2')+leaf(820,320,.9,'#e0a64a','bob')+leaf(1120,200,.7,'#c46f2c','bob2')+leaf(600,300,.7,'#b4553a','bob');
  }else if(role==='teachers'){
    var st='';for(var i=0;i<40;i++){var x=440+(i*197)%760,y=(i*83)%330+20;st+=sparkle(x,y,.25+((i*7)%10)/18,'#fff3c4');}
    s+=st+moon(980,160,56);
    var C=[[700,150],[780,120],[860,160],[780,210],[700,150],[840,260]];var cl='';for(var j=1;j<C.length-1;j++)cl+='<line x1="'+C[j-1][0]+'" y1="'+C[j-1][1]+'" x2="'+C[j][0]+'" y2="'+C[j][1]+'" stroke="#f2c46d" stroke-width="1.5" opacity=".55"/>';
    C.forEach(function(p){cl+=circ(p[0],p[1],3.4,'#fff3c4');});
    s+=cl+hills(W,H,['#2b3566','#232c5c','#1a2250'],[430,490,560]);
    s+=windowHouse(780,500,1)+pine(660,500,1,'#1a2250')+pine(700,520,.8,'#141b3a');
    s+=owl(1060,400,1.05);
    var ff='';for(var k=0;k<9;k++)ff+='<circle class="twinkle" style="animation-delay:'+(k*.4)+'s" cx="'+(560+k*70)+'" cy="'+(500+((k*37)%60))+'" r="3" fill="#f6e27a"/>';
    s+=ff;
  }
  return '<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMaxYMax slice" aria-hidden="true" focusable="false">'+s+'</svg>';
};

A.landing=function(){
  var W=1600,H=640,s='<rect width="'+W+'" height="'+H+'" fill="url(#gLand)"/>';
  var st='';for(var i=0;i<30;i++){st+=sparkle(1210+(i*61)%390,30+(i*47)%280,.3+((i*7)%10)/20,'#fff3c4');}
  s+=st+moon(1370,130,40);
  s+=sun(250,150,48)+cloud(330,120,.9,'drift')+cloud(720,90,.8,'drift2')+cloud(1060,140,.9,'drift')+cloud(560,200,.6,'drift2');
  s+=balloon(470,300,.75,'#ff8a3d','#ffcf3f')+balloon(1140,260,.6,'#6243e0','#a493ff')+plane(990,330,.6);
  s+=path('M0 520C160 430 300 470 440 450S760 400 900 450 1240 420 1400 440 1560 420 1600 430V740H0Z','url(#gLandHill)',null,' filter="url(#wc)"');
  s+=path('M0 580C200 520 380 560 560 540S900 500 1080 540 1400 520 1600 520V740H0Z','url(#gLandHill2)',null,' filter="url(#wc)"');
  s+=yurt(250,520,.9)+tree(400,545,.9,'#6fa05f','#5d9150')+kite(340,330,.6);
  s+=school(640,560,.7)+tree(760,575,.7,'#4fb35b');
  s+=tree(1000,560,.9,'#d98a3d','#c46f2c')+pine(1080,560,.9,'#3c6b4f')+tree(1150,575,.75,'#e0a64a')+book(1230,610,.45);
  s+=windowHouse(1330,565,.7)+owl(1430,480,.55);
  s+=flower(420,600,.8,'#e2836a')+flower(880,610,.7,'#ffcf3f')+butterfly(520,460,.7,'#e2836a');
  return '<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">'+s+'</svg>';
};

/* small round brand mark: speech bubble with three "topic" dots */
A.logo=function(){
  return '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><g filter="url(#wcs)"><path d="M24 5C13 5 5 12.5 5 22c0 5.6 2.8 10.4 7.2 13.5L10 43l9-4.2c1.6.4 3.3.6 5 .6 11 0 19-7.5 19-17S35 5 24 5Z" fill="var(--accent)"/></g>'+
    '<circle cx="15.5" cy="22" r="4" fill="#efb94a"/><circle cx="24" cy="22" r="4" fill="#fffaf0"/><circle cx="32.5" cy="22" r="4" fill="#e2836a"/></svg>';
};

/* speech topic figure (dark "screen" like the vase / nine dots) */
A.speech=function(){
  var bars='',hs=[30,56,80,48,96,64,110,72,44,88,60,34,70,40];
  hs.forEach(function(h,i){bars+='<rect class="wave1" style="animation-delay:'+(-(i*.17)).toFixed(2)+'s" x="'+(46+i*15)+'" y="'+(232-h/2)+'" width="9" height="'+h+'" rx="4.5" fill="'+(i%3===0?'#f24aae':(i%3===1?'#ffc233':'#8fd8ab'))+'"/>';});
  return '<svg class="fig" viewBox="0 0 300 320" role="img" data-ai="sp_fig_cap"><rect width="300" height="320" fill="#0b0b14"/>'+
    '<path d="M60 40h150a26 26 0 0 1 26 26v52a26 26 0 0 1-26 26h-92l-32 26 6-26H60a26 26 0 0 1-26-26V66a26 26 0 0 1 26-26z" fill="#f1e4b8"/>'+
    '<path d="M84 92a14 14 0 0 1 0-20M70 100a30 30 0 0 1 0-36" stroke="#151a33" stroke-width="5" fill="none" stroke-linecap="round"/>'+
    '<text x="150" y="104" text-anchor="middle" font-family="Lora,Georgia,serif" font-size="34" font-weight="600" fill="#151a33">Аа · Әә</text>'+
    '<path d="M218 150h44a16 16 0 0 1 16 16v20a16 16 0 0 1-16 16h-6l4 14-18-14h-24a16 16 0 0 1-16-16v-20a16 16 0 0 1 16-16z" fill="#f24aae"/>'+
    '<text x="240" y="190" text-anchor="middle" font-family="Nunito,sans-serif" font-size="28" font-weight="900" fill="#fff">?</text>'+
    bars+'<text x="150" y="300" text-anchor="middle" font-family="Nunito,sans-serif" font-size="13" font-weight="800" letter-spacing="3" fill="#aeb1da">• REC •</text></svg>';
};

/* background for the "describe the picture" voice task */
A.park=function(){
  return '<svg viewBox="0 0 560 350" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="560" height="350" fill="url(#gScene)"/>'+
    path('M0 210C120 180 220 200 300 190S470 170 560 185V350H0Z','#a9d68f',null,' filter="url(#wc)"')+
    path('M0 260C140 240 260 262 380 250S520 236 560 240V350H0Z','#8cc775',null,' filter="url(#wc)"')+
    path('M250 350C270 300 300 270 330 250 350 240 380 236 400 236 380 250 350 280 340 350Z','#f1dfb4',.9,' filter="url(#wcs)"')+'</svg>';
};

A.role=function(r){return A.scene(r);};
})();
