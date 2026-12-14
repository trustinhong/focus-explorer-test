/* challenge-games.js — 오락실 '도전장 미니게임' 틀과 게임들 (창 77: 틀 + hint3·seq·row·stop5)
 ===== 새 게임 더하는 법 (창 78·79) =====
 1. 맨 아래 '게임' 부분에 TG.add({...}) 하나를 더한다. 그것만으로 오락실 목록·연습장·도전의 탑(1~3층)·교과/두뇌 알약에 함께 나온다.
 2. 꼭 넣을 것: id(영어), name(화면 이름), rule(규칙 한 줄 15자 안팎), text(오락실 목록 설명), sub(쉬움·보통·어려움 3개),
    std:{area,codes,what}(소개 화면 교과 칸), brain:[능력, 한 줄], curr(학년,단계) → {u,c,x} 또는 null(=수학 단원과 직접 잇지 않아요).
 3. 순수 함수(DOM 없음, node 시험에서 그대로 부름): cfg(단계0~4, 학년1~3, 도전장번호1~3) → 설정(맨 위 상수 표에서 읽기),
    gen(설정, rng) → 문제 하나(정답이 하나뿐일 때까지 다시 뽑음), check(문제, 설정) → 참/거짓, goal(설정) 목표 개수,
    time(설정) 도전장 제한 시간 ms(0이면 시간 없음), demo(설정) → {h:작은 예시 그림 HTML, x:'손가락 x%', y:'손가락 y%'}.
 4. play(A) 가 판을 그린다. 틀이 주는 A: A.stage(그릴 곳), A.cfg, A.q()(새 문제), A.tap(요소, fn)(누르는 순간 반응),
    A.fit(격자, 줄, 칸, 세로비)(화면에 맞는 칸 크기), A.good(요소)(맞힘 → 목표를 다 채우면 true), A.bad(요소, [정답 요소])(틀림, 하트는 안 줄어듦),
    A.later(fn, ms)(판이 끝나면 저절로 취소), A.pause(ms)(시간 막대 멈춤), A.lose(띠 글)(판 실패 → 하트 하나 → 같은 판 다시),
    A.msg(글), A.side(HTML)(시간 대신 큰 숫자 칸에 쓸 것), A.noBar()(위 시간 막대 숨김), A.alive()(아직 이 판인지).
 5. 틀이 하는 일: 도전장 카드(시작! 또는 4초 뒤 자동, 처음 한 번 손가락 예시) → 큰 남은 초·목표 칸 → 연속 띠(2·3·5) → '성공!' 도장
    → 다음 도전장. 시간이 끝나면 '시간 끝!' 띠 → 하트 하나(기존 miss) → 같은 판 바로 다시. 도전장 3장(pans)을 다 깨면 기존 finish.
 6. 소리는 TG.sfx(이름, 값)만(hong-audio.js 의 이름, 소리 설정을 따름). 새 전역은 만들지 말고 TG 아래에 둔다.
 7. 시험: 집중탐험대\시험\tg_test.js 의 IND 에 id 별 독립 검사 함수를 더하고 node tg_test.js 로 돌린다. */
(function(W){'use strict';
var TG=W.TG=W.TG||{},DEFS={},ORDER=[];TG.version='tg1';

/* ---------- 작은 도구 (순수, node 에서도 돈다) ---------- */
function ri(a,b,r){return a+Math.floor((r||Math.random)()*(b-a+1))}
function pk(a,r){return a[Math.floor((r||Math.random)()*a.length)]}
function sh(a,r){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor((r||Math.random)()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
/* 수 읽기 끝소리에 받침이 있으면 '이에요', 없으면 '예요' (일·삼·육·칠·팔·영·십·백·천은 받침) */
function ie(n){n=Math.abs(n);if(n===0)return '이에요';var d=n%10;if(d)return [0,1,0,1,0,0,1,1,1,0][d]?'이에요':'예요';return '이에요'}
TG.util={ri:ri,pk:pk,sh:sh,ie:ie};

/* ---------- 등록부 ---------- */
TG.add=function(d){if(!d||!d.id||DEFS[d.id])return;DEFS[d.id]=d;ORDER.push(d.id);if(TG.ready)link(d)};
TG.get=function(id){return DEFS[id]||null};TG.list=function(){return ORDER.slice()};TG.has=function(id){return !!DEFS[id]};
var NOCUR={u:'집중력 훈련',c:'',x:'교과 단원과 직접 잇지 않아요'};
function link(d){var H=TG.host,k='arc:'+d.id,tp=H.GAMES.arc.topics;
 if(!tp.some(function(T){return T.id===d.id}))tp.push({id:d.id,name:d.name,text:d.text,sub:d.sub,std:d.std,tg:1});
 if(d.brain)H.BRAIN[k]=d.brain;H.TW_ATTN[k]=1;
 if(W.CURR&&CURR.T)CURR.T[k]=function(){var r=d.curr?d.curr(H.gradeOf(),H.cur.tier||0):null;return r||NOCUR}}

/* ---------- 소리: hong-audio.js 에 있는 이름만, 소리 설정(FXcfg)을 따른다. 없으면 FX 기본 소리로 ---------- */
TG.sfx=function(n,p){var c=W.FXcfg;if(c&&!c.snd)return;var m=W.sfx;
 if(m&&m.play){try{var L=m.list?m.list():[];if(L.indexOf(n)>=0){m.play(n,p);return}}catch(e){}}
 var F=W.FX;if(!F)return;if(n==='wrong'||n==='tick')F.tap();else if(n==='star'||n==='start')F.coin();else if(n==='correct'||n==='combo')F.ok(1)};
function vib(p){var c=W.FXcfg;if(c&&!c.vib)return;try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}}

/* ---------- 그림 조각 ---------- */
var COL=[{n:'빨간색',c:'#e5484d',p:''},{n:'파란색',c:'#1f5fc4',p:'s'},{n:'노란색',c:'#f5b800',p:'d'},{n:'초록색',c:'#1e9e4a',p:'z'}];
var SHP=[{n:'동그라미',id:'o'},{n:'세모',id:'t'},{n:'네모',id:'q'}];
TG.COL=COL;TG.SHP=SHP;
/* 색마다 무늬(빨강 없음, 파랑 줄, 노랑 점, 초록 지그재그): 색을 헷갈려도 무늬로 구분 */
function pat(p,x,y,s,ink){var w=' stroke="'+ink+'" stroke-width="'+(2*s)+'" fill="none" stroke-linecap="round"';
 if(p==='s')return '<path d="M'+(x-5*s)+' '+(y-4*s)+'v'+(8*s)+'M'+x+' '+(y-4*s)+'v'+(8*s)+'M'+(x+5*s)+' '+(y-4*s)+'v'+(8*s)+'"'+w+'/>';
 if(p==='d')return '<g fill="'+ink+'"><circle cx="'+(x-5*s)+'" cy="'+y+'" r="'+(1.9*s)+'"/><circle cx="'+x+'" cy="'+y+'" r="'+(1.9*s)+'"/><circle cx="'+(x+5*s)+'" cy="'+y+'" r="'+(1.9*s)+'"/></g>';
 if(p==='z')return '<path d="M'+(x-7*s)+' '+(y+2*s)+'l'+(3.5*s)+' '+(-4*s)+'l'+(3.5*s)+' '+(4*s)+'l'+(3.5*s)+' '+(-4*s)+'l'+(3.5*s)+' '+(4*s)+'"'+w+'/>';return ''}
function ink(k){return COL[k].p==='d'?'#6b4a00':'#fff'}
function shpPath(id,fill){var a=' fill="'+fill+'" stroke="#17324d" stroke-width="2.5" stroke-linejoin="round"';
 if(id==='o')return '<circle cx="32" cy="29" r="26"'+a+'/>';if(id==='t')return '<path d="M32 3 L62 55 H2 Z"'+a+'/>';return '<rect x="5" y="4" width="54" height="50" rx="7"'+a+'/>'}
function txt(x,y,s,v){return '<text x="'+x+'" y="'+y+'" font-size="'+s+'" text-anchor="middle" font-family="Jua,sans-serif" font-weight="700" fill="#17324d">'+v+'</text>'}
function swatch(k){return '<svg viewBox="0 0 20 20" class="sw"><rect x="1" y="1" width="18" height="18" rx="5" fill="'+COL[k].c+'" stroke="#17324d" stroke-width="1.6"/>'+pat(COL[k].p,10,10,.85,ink(k))+'</svg>'}
var FINGER='<svg class="tg-fing" viewBox="0 0 40 48" aria-hidden="true"><path d="M15 5a4 4 0 0 1 8 0v17l9 2.6c3 .9 4.5 3 4 6l-2 10.4c-.7 4-3.2 6-7 6H18c-3 0-5-1.2-6.6-3.8L4.6 32c-1.8-3 1.4-6 4.2-4l6.2 5z" fill="#fff" stroke="#17324d" stroke-width="2.6" stroke-linejoin="round"/></svg>';
var STAR='<svg viewBox="0 0 20 20"><path d="M10 1.5l2.6 5.6 6 .7-4.5 4.1 1.2 6L10 14.9 4.7 17.9l1.2-6L1.4 7.8l6-.7z" fill="#ffb400" stroke="#a36b00" stroke-width="1.3" stroke-linejoin="round"/></svg>';

/* ---------- 틀: 도전장 · 시간 · 목표 · 연속 · 도장 · 시간 끝 ---------- */
var S=null,EV=W.PointerEvent?'pointerdown':('ontouchstart' in W?'touchstart':'mousedown');
function $(id){return document.getElementById(id)}
function flash(el,c){if(!el)return;el.classList.remove(c);void el.offsetWidth;el.classList.add(c)}
function hud(){var a=$('hudA'),b=$('hudB');if(a)a.textContent='도전장 '+S.pan+' / '+S.pans;if(b)b.textContent='목표 '+S.got+' / '+S.need}
function seen(id){try{return (JSON.parse(localStorage.getItem('focus-tg-seen')||'{}'))[id]}catch(e){return 1}}
function markSeen(id){try{var o=JSON.parse(localStorage.getItem('focus-tg-seen')||'{}');o[id]=1;localStorage.setItem('focus-tg-seen',JSON.stringify(o))}catch(e){}}
function chr(){var P=TG.host.P;return (P&&P.chr)||'mal'}
function run(d){var H=TG.host;
 S={d:d,pan:0,pans:d.pans||3,got:0,need:1,tok:0,g:H.gradeOf(),first:!seen(d.id)};
 $('play').classList.add('tg-on');
 $('board').innerHTML='<div class="tg-root"><div class="tg-top"><div class="tg-sec"></div><div class="tg-goal"></div></div><div class="tg-stage"></div><div class="tg-fx"></div></div>';
 S.root=$('board').firstChild;S.sec=S.root.querySelector('.tg-sec');S.goalEl=S.root.querySelector('.tg-goal');S.stage=S.root.querySelector('.tg-stage');S.fx=S.root.querySelector('.tg-fx');
 nextPan()}
function nextPan(){var H=TG.host;
 if(S.pan>=S.pans){var lv=H.cur.lives;H.finish('도전장 '+S.pans+'장을 모두 깼어요!',lv>=3?3:lv>=2?2:1);return}
 S.pan++;S.cfg=S.d.cfg(H.cur.tier||0,S.g,S.pan);S.need=S.d.goal(S.cfg);S.got=0;hud();card()}
function card(){var d=S.d,c=S.cfg,H=TG.host,first=S.first&&S.pan===1,t=d.time(c),dm=d.demo(c),tok=++S.tok;
 S.root.classList.add('carding');S.stage.className='tg-stage';$('msg').textContent='';H.setBar(1);
 S.stage.innerHTML='<div class="tg-card"><div class="tg-cn">도전장 '+S.pan+' / '+S.pans+'</div><h3>'+d.name+'</h3>'+(c.rev?'<div class="tg-rev">거꾸로!</div>':'')+
  '<p>'+(c.rule||d.rule)+'</p><div class="tg-cm"><span class="hero">'+hongSvg(chr(),'happy')+'</span><div class="tg-ex" style="--fx:'+dm.x+';--fy:'+dm.y+'">'+dm.h+(first?FINGER:'')+'</div></div>'+
  '<div class="tg-cg">목표 <b>'+S.need+'</b>개'+(t?' · '+Math.round(t/1000)+'초':'')+(c.note?' · '+c.note:'')+'</div><button class="tg-go" type="button">시작!<i></i></button></div>';
 var done=false;function go(){if(done||tok!==S.tok)return;done=true;if(first){markSeen(d.id);S.first=false}playPan()}
 S.stage.querySelector('.tg-go').onclick=go;H.later(go,4000)}
function playPan(retry){var d=S.d,H=TG.host,tok=++S.tok;
 S.root.classList.remove('carding');S.got=0;goalDraw(false);hud();S.stage.className='tg-stage';S.stage.innerHTML='';S.fx.innerHTML='';
 $('msg').innerHTML='';TG.sfx('start');
 var T=d.time(S.cfg);if(T)timer(T,tok);else S.sec.innerHTML='';
 d.play(api(tok));if(retry){var rb=document.createElement('div');rb.className='tg-band c3';rb.textContent='다시!';S.fx.appendChild(rb);setTimeout(function(){if(rb.parentNode)rb.parentNode.removeChild(rb)},950)}}
function timer(ms,tok){var H=TG.host,sp=H.cur.spd||1,last=-1;secShow(Math.ceil(ms/1000));
 H.runBar(ms/sp,function(){if(tok===S.tok)fail(tok,'시간 끝!')},function(f){var s=Math.max(0,Math.ceil(ms*(1-f)/1000-1e-6));if(s!==last){last=s;secShow(s,true)}})}
function secShow(s,tick){S.sec.innerHTML='<b>'+s+'</b><small>초</small>';S.sec.classList.toggle('low',s<=5);
 if(tick&&s<=5&&s>0){flash(S.sec,'beat');TG.sfx('tick',(6-s)/5)}}
function goalDraw(pop){var h='';for(var i=0;i<S.need;i++)h+='<i class="'+(i<S.got?'on'+(pop&&i===S.got-1?' pop':''):'')+'">'+(i<S.got?STAR:'')+'</i>';
 S.goalEl.className='tg-goal'+(S.need>=6?' many':'');S.goalEl.innerHTML=h+'<span>'+(S.got>=S.need?'다 했어요!':'앞으로 <b>'+(S.need-S.got)+'</b>')+'</span>'}
function band(n){if([2,3,5,7,10].indexOf(n)<0)return;var b=document.createElement('div');b.className='tg-band c'+(n>=5?5:n);b.textContent=n+'연속!';S.fx.appendChild(b);
 setTimeout(function(){if(b.parentNode)b.parentNode.removeChild(b)},950);if(n===2)TG.sfx('combo',1)}
function win(tok){var H=TG.host;S.tok++;cancelAnimationFrame(H.cur.raf);S.stage.classList.add('tg-lock');
 S.fx.insertAdjacentHTML('beforeend','<div class="tg-stamp"><b>성공!</b></div><span class="hero tg-sh">'+hongSvg(chr(),'wow')+'</span>');
 var he=S.fx.querySelector('.tg-sh');H.heroAnim(he,'hjump');H.heroMood('wow',1200);TG.sfx('star',2);vib([20,30,40]);
 var r=S.fx.getBoundingClientRect();H.sparkle(r.left+r.width/2,r.top+r.height*.4,12);
 H.later(nextPan,1500)}
function fail(tok,text){var H=TG.host;if(tok!==S.tok||H.cur.over)return;S.tok++;cancelAnimationFrame(H.cur.raf);S.stage.classList.add('tg-lock');
 S.fx.insertAdjacentHTML('beforeend','<div class="tg-tu">'+text+'</div>');
 if(H.miss())return;H.later(function(){playPan(true)},1500)}
function api(tok){var H=TG.host,A={cfg:S.cfg,stage:S.stage};
 A.alive=function(){return tok===S.tok&&!H.cur.over};
 A.q=function(){H.cur.qEp=(H.cur.qEp||0)+1;return S.d.gen(S.cfg)||S.d.gen(S.cfg)};
 A.later=function(fn,ms){return H.later(function(){if(A.alive())fn()},ms)};
 A.msg=function(h){$('msg').innerHTML=h};A.side=function(h){S.sec.classList.remove('low');S.sec.innerHTML=h};
 A.noBar=function(){var b=$('barWrap');if(b){b.style.visibility='hidden';TG._barHid=1}};
 A.pause=function(ms){H.cur.freezeUntil=performance.now()+ms};
 A.tap=function(el,fn){/*v68 손가락을 뗄 때 반응(누른 채 미끄러지면 취소). 박자·멈추기처럼 누르는 순간이 중요한 곳은 el.tgNow=1*/
  if(!W.PointerEvent||el.tgNow){el.addEventListener(EV,function(e){if(e.button>0)return;if(e.cancelable&&EV!=='pointerdown')e.preventDefault();flash(el,'tapb');if(A.alive())fn(e)});return}
  var d=null;el.addEventListener('pointerdown',function(e){if(e.button>0)return;d={x:e.clientX,y:e.clientY,id:e.pointerId};el.classList.add('tgdown')});
  el.addEventListener('pointerup',function(e){el.classList.remove('tgdown');if(!d||d.id!==e.pointerId)return;var m=Math.hypot(e.clientX-d.x,e.clientY-d.y);d=null;if(m>22)return;flash(el,'tapb');if(A.alive())fn(e)});
  el.addEventListener('pointercancel',function(){d=null;el.classList.remove('tgdown')});el.addEventListener('pointerleave',function(e){if(e.pointerType!=='touch'){d=null;el.classList.remove('tgdown')}})};
 A.fit=function(gr,R,C,ratio){ratio=ratio||1;var gap=6,w=Math.min(S.stage.clientWidth||320,460),top=gr.getBoundingClientRect().top,h=(W.innerHeight||640)-top-26,
   cs=Math.floor(Math.min((w-gap*(C-1))/C,(h-gap*(R-1))/R/ratio));cs=Math.max(cs,30);
   gr.style.gridTemplateColumns='repeat('+C+','+cs+'px)';gr.style.gridAutoRows=Math.floor(cs*ratio)+'px';return cs};
 A.good=function(el){if(!A.alive())return true;if(el)flash(el,'tg-ok');H.hit();S.got++;goalDraw(true);hud();band(H.cur.combo);
  if(S.got>=S.need){win(tok);return true}return false};
 A.bad=function(el,ans){if(!A.alive())return;if(el)flash(el,'tg-no');(ans||[]).forEach(function(a){flash(a,'tg-ans')});if(el){el.classList.remove('bad');void el.offsetWidth;el.classList.add('bad')}TG.sfx('wrong');vib(40);H.cur.combo=0;H.heroMood('sad',700)};
 A.lose=function(text){fail(tok,text||'기회 끝!')};
 return A}
function off(){var p=$('play');if(p)p.classList.remove('tg-on');if(TG._barHid){TG._barHid=0;var b=$('barWrap');if(b)b.style.visibility='visible'}}

var CSS=['#play.tg-on #pop{display:none}',
'#board>.tg-root{margin:0 auto auto!important}.tg-root{position:relative;width:100%;max-width:520px;display:flex;flex-direction:column;align-items:center;gap:8px;-webkit-user-select:none;user-select:none}',
'.tg-top{display:flex;align-items:center;justify-content:center;gap:12px;width:100%;min-height:44px}.tg-root.carding .tg-top{visibility:hidden}',
'.tg-sec{display:flex;align-items:baseline;justify-content:center;gap:2px;font-family:var(--disp);color:#17324d;min-width:70px}',
'.tg-sec b{font-size:40px;line-height:1;font-weight:400;display:inline-block}.tg-sec small{font-size:17px}.tg-sec.low b{color:#e5484d}',
'.tg-sec.beat b{animation:tgBeat .45s ease-out}@keyframes tgBeat{40%{transform:scale(1.32)}100%{transform:scale(1)}}',
'.tg-goal{display:flex;align-items:center;gap:4px;font-family:var(--disp);font-size:17px;flex-wrap:wrap;justify-content:center}',
'.tg-goal i{width:24px;height:24px;border:2.5px dashed #8fb0cc;border-radius:7px;box-sizing:border-box;display:inline-flex}.tg-goal i.on{border:0}.tg-goal i svg{width:100%;height:100%}',
'.tg-goal.many i{width:19px;height:19px}.tg-goal i.pop{animation:tgPop .4s ease-out}@keyframes tgPop{0%{transform:scale(.3)}60%{transform:scale(1.35)}100%{transform:scale(1)}}.tg-goal b{color:#e5484d;font-weight:400;font-size:21px}',
'.tg-stage{position:relative;width:100%;display:flex;flex-direction:column;align-items:center;gap:8px}.tg-lock{pointer-events:none}',
'.tg-fx{position:absolute;left:0;right:0;top:0;bottom:0;pointer-events:none;z-index:6}',
'.tg-band{position:absolute;left:50%;top:46px;transform:translate(-50%,0);background:#ff7a1f;color:#fff;font-family:var(--disp);font-size:22px;padding:2px 16px;border-radius:999px;border:3px solid #fff;box-shadow:0 3px 0 #c2540e;white-space:nowrap;animation:tgBand .95s ease-out forwards}',
'.tg-band.c3{font-size:28px;background:#e5484d;box-shadow:0 3px 0 #9e2a2e}.tg-band.c5{font-size:34px;background:#8e44ad;box-shadow:0 3px 0 #5e2b75}',
'@keyframes tgBand{0%{opacity:0;transform:translate(-50%,10px) scale(.5)}25%{opacity:1;transform:translate(-50%,0) scale(1.15)}70%{opacity:1;transform:translate(-50%,0) scale(1)}100%{opacity:0;transform:translate(-50%,-16px) scale(1)}}',
'.tg-stamp{position:absolute;left:50%;top:34%;width:150px;height:150px;margin:-75px 0 0 -75px;border:7px solid #e5484d;border-radius:50%;background:rgba(255,255,255,.92);display:flex;align-items:center;justify-content:center;transform:rotate(-12deg);animation:tgStamp .45s cubic-bezier(.2,1.4,.5,1)}',
'.tg-stamp b{font-family:var(--disp);font-weight:400;font-size:46px;color:#e5484d}@keyframes tgStamp{0%{opacity:0;transform:rotate(-12deg) scale(2.4)}70%{opacity:1;transform:rotate(-12deg) scale(.92)}100%{transform:rotate(-12deg) scale(1)}}',
'.tg-sh{position:absolute;left:50%;top:34%;width:70px;height:70px;margin:70px 0 0 30px}',
'.tg-tu{position:absolute;left:0;right:0;top:34%;background:#17324d;color:#fff;font-family:var(--disp);font-size:36px;text-align:center;padding:10px 0;animation:tgTu .4s ease-out}@keyframes tgTu{from{transform:translateX(-100%)}to{transform:none}}',
'.tg-card{background:#fff;border:3px solid #17324d;border-radius:22px;padding:12px 14px;box-shadow:0 6px 0 #17324d;text-align:center;width:min(100%,340px);box-sizing:border-box;display:flex;flex-direction:column;align-items:center;gap:6px;animation:tgCard .35s ease-out}',
'@keyframes tgCard{from{opacity:0;transform:translateY(18px) scale(.92)}to{opacity:1;transform:none}}',
'.tg-cn{font-family:var(--disp);font-size:16px;color:#fff;background:#e5484d;border-radius:999px;padding:0 12px}.tg-card h3{font-size:30px;line-height:1.1}',
'.tg-card p{margin:0;font-family:var(--disp);font-size:21px;color:#17324d}.tg-cm{display:flex;align-items:center;gap:10px}.tg-cm .hero{width:70px;height:70px}',
'.tg-ex{position:relative;background:#f3f8fd;border:2px dashed #9bb7d0;border-radius:14px;padding:4px;width:150px;height:76px;box-sizing:border-box}.tg-ex>svg:first-child{width:100%;height:100%}',
'.tg-cg{font-family:var(--disp);font-size:21px}.tg-cg b{font-size:44px;font-weight:400;color:#e5484d;vertical-align:-5px}',
'.tg-go{position:relative;overflow:hidden;font-family:var(--disp);font-size:27px;background:#27ae60;color:#fff;border:0;border-radius:16px;padding:6px 44px;box-shadow:0 4px 0 #1b7a43}',
'.tg-go i{position:absolute;left:0;bottom:0;height:5px;width:100%;background:#fff;opacity:.75;transform-origin:left;animation:tgAuto 4s linear forwards}@keyframes tgAuto{from{transform:scaleX(1)}to{transform:scaleX(0)}}',
'.tg-rev{font-family:var(--disp);font-size:30px;color:#fff;background:#8e44ad;border-radius:12px;padding:0 16px;transform:rotate(-3deg)}',
'.tg-fing{position:absolute;width:32px;left:var(--fx);top:var(--fy);opacity:0;animation:tgFing 1.4s ease-in-out .3s 3}',
'@keyframes tgFing{0%{opacity:0;transform:translate(24px,28px)}30%{opacity:1;transform:translate(0,0)}45%{transform:scale(.82)}60%{transform:scale(1)}90%{opacity:1}100%{opacity:0}}',
'.tg-c{background:#fff;border:2.5px solid #bcdcf5;border-radius:12px;display:flex;align-items:center;justify-content:center;position:relative;box-sizing:border-box;touch-action:manipulation;cursor:pointer}',
'.tg-c svg{width:94%;height:94%}.tg-grid{display:grid;gap:6px;justify-content:center}',
'.tg-ok{border-color:#27ae60!important;box-shadow:0 0 0 3px #27ae60;animation:tgOk .35s ease-out}@keyframes tgOk{50%{transform:scale(1.12)}}',
'.tg-no{border-color:#e5484d!important;box-shadow:0 0 0 3px #e5484d;animation:tgNo .4s}@keyframes tgNo{20%{transform:translateX(-7px)}40%{transform:translateX(7px)}60%{transform:translateX(-4px)}80%{transform:translateX(4px)}}',
'.tg-ans{border-color:#27ae60!important;box-shadow:0 0 0 4px #27ae60;animation:tgAns .5s 2}@keyframes tgAns{50%{transform:scale(1.1)}}',
/* hint3 */
'.tg-hints{display:flex;flex-wrap:wrap;gap:5px;justify-content:center;min-height:66px;align-content:flex-start}',
'.tg-h{font-family:var(--disp);font-size:18px;background:#fff;border:2.5px solid #2b7de9;border-radius:12px;padding:1px 9px 1px 4px;display:inline-flex;align-items:center;gap:4px;opacity:.12;transform:translateY(6px);transition:opacity .25s,transform .25s}',
'.tg-h.on{opacity:1;transform:none}.tg-h em{font-style:normal;background:#2b7de9;color:#fff;border-radius:50%;width:22px;height:22px;display:inline-flex;align-items:center;justify-content:center;font-size:14px}.tg-h .sw{width:18px;height:18px}',
/* seq */
'.tg-pad{background:var(--pt);border:3px solid #17324d;border-radius:18px;display:flex;align-items:center;justify-content:center;position:relative;transition:transform .12s;touch-action:manipulation;cursor:pointer}',
'.tg-pad .hero{width:64%;height:64%}.tg-pad .mk{position:absolute;right:6%;top:6%;width:24%;height:24%}',
'.tg-pad:after{content:"";position:absolute;left:-5px;right:-5px;top:-5px;bottom:-5px;border-radius:21px;box-shadow:0 0 0 5px #ffb400,0 0 22px 8px #ffd54a;opacity:0;transition:opacity .1s}',
'.tg-pad.lit{transform:scale(1.08)}.tg-pad.lit:after{opacity:1}.tg-wait .tg-pad{cursor:default}',
'.tg-dots{display:flex;gap:6px;min-height:16px}.tg-dots i{width:14px;height:14px;border-radius:50%;border:2.5px solid #17324d;box-sizing:border-box}.tg-dots i.on{background:#ffb400}',
'.tg-revtag{font-family:var(--disp);font-size:22px;color:#fff;background:#8e44ad;border-radius:10px;padding:0 12px}',
/* row */
'.tg-tgt{display:flex;align-items:center;gap:5px;padding:5px 10px;background:#fff6d6;border:3px solid #ffb400;border-radius:14px;font-family:var(--disp);font-size:17px}',
'.tg-tgt .tg-c{width:44px;height:44px;font-size:20px;border-color:#17324d;cursor:default}.tg-rc{border-radius:8px;border-width:2px;font-family:var(--disp);color:#17324d}',
/* stop5 */
'.tg-s5{display:flex;flex-direction:column;align-items:center;gap:10px;width:100%}.tg-s5t{font-family:var(--disp);font-size:24px}.tg-s5t b{color:#e5484d;font-weight:400;font-size:32px}',
'.tg-s5c{width:140px;height:140px;border-radius:50%;background:#fff;border:5px solid #17324d;display:flex;align-items:center;justify-content:center;font-family:var(--disp);font-size:54px;box-sizing:border-box}.tg-s5c.hid{color:#9bb7d0;background:#eef4fa}',
'.tg-big{font-family:var(--disp);font-size:32px;background:#e5484d;color:#fff;border-radius:999px;width:170px;height:68px;display:flex;align-items:center;justify-content:center;box-shadow:0 5px 0 #a3262b;cursor:pointer;touch-action:manipulation}',
'.tg-big.go{background:#27ae60;box-shadow:0 5px 0 #1b7a43}.tg-s5m{font-family:var(--disp);font-size:22px;min-height:28px;text-align:center}',
'.tg-ru{position:relative;width:min(280px,90%);height:26px;background:#e8eef3;border-radius:8px;margin-bottom:16px}.tg-ru .z{position:absolute;top:0;bottom:0;background:#bfe9cc;border-left:2px solid #27ae60;border-right:2px solid #27ae60;box-sizing:border-box}',
'.tg-ru .m{position:absolute;top:-6px;width:5px;margin-left:-2px;height:38px;background:#e5484d;border-radius:3px}.tg-ru .t{position:absolute;top:0;bottom:0;width:2px;margin-left:-1px;background:#17324d}.tg-ru span{position:absolute;top:28px;font-size:12px;transform:translateX(-50%)}',
'@media(max-height:680px){.tg-card{gap:4px;padding:8px 12px}.tg-card h3{font-size:25px}.tg-cm .hero{width:54px;height:54px}.tg-ex{height:64px}.tg-cg b{font-size:36px}.tg-sec b{font-size:34px}.tg-s5c{width:116px;height:116px;font-size:44px}.tg-hints{min-height:58px}.tg-h{font-size:16px}}',
'@media(prefers-reduced-motion:reduce){.tg-fing{display:none}.tg-h{transition:none}.tg-root *,.tg-root *:before,.tg-root *:after,.tg-band,.tg-stamp,.tg-stamp *{animation-duration:.01s!important;animation-iteration-count:1!important;transition-duration:.01s!important}}'].join('\n');

function install(){var H=TG.host;if(TG.ready||!H||!W.document)return;TG.ready=true;
 var st=document.createElement('style');st.id='tg-css';st.textContent=CSS;document.head.appendChild(st);
 ORDER.forEach(function(id){link(DEFS[id])});
 H.wrapArc(function(orig){return function(){var id=H.curTopic().id;if(DEFS[id]){var b=$('barWrap');if(b)b.style.visibility='visible';return run(DEFS[id])}return orig.apply(this,arguments)}});
 var bd=$('board');if(bd&&W.MutationObserver)new MutationObserver(function(){if(!bd.querySelector('.tg-root'))off()}).observe(bd,{childList:true})}
TG.install=install;

/* =====================================================================
   게임 1. hint3 세 힌트 찾기 — 힌트 3개(하나씩 나타남)에 모두 맞는 카드 하나 고르기
   ===================================================================== */
var H3={board:[[3,3],[3,3],[4,4],[4,4],[5,4]],goal:[3,3,4,4,5],gap:[1300,1200,1100,1000,900],per:[10,9.5,9,8.5,8],
 range:{1:[[1,10],[1,10],[1,20],[1,20],[1,20]],2:[[10,59],[10,99],[10,99],[10,99],[10,99]],3:[[100,599],[100,999],[100,999],[100,999],[100,999]]},
 kinds:{1:[['col','shp','cmp'],['col','shp','cmp'],['col','shp','cmp','par'],['col','shp','cmp','par'],['col','shp','cmp','par']],
  2:[['col','ten','one','cmp'],['col','ten','one','cmp','par'],['col','ten','one','cmp','par'],['col','ten','one','cmp','par'],['col','ten','one','cmp','par']],
  3:[['col','hun','ten','one','cmp'],['col','hun','ten','one','cmp','s100'],['col','hun','ten','one','cmp','s10','s100'],['col','hun','ten','one','cmp','s10','s100','par'],['col','hun','ten','one','cmp','s10','s100','par']]},
 cut:{1:[5,10,15],2:[20,30,40,50,60,70,80],3:[200,300,400,500,600,700,800]}};
/* 같이 쓰면 뜻이 겹치는 힌트 짝(한쪽이 다른 쪽을 거의 정해 버림) */
var H3X={'one|par':1,'one|s10':1,'one|s100':1,'ten|s100':1,'s10|s100':1,'par|s10':1,'par|s100':1,'cmp|s10':1,'cmp|s100':1};
function h3x(a,b){return H3X[a+'|'+b]||H3X[b+'|'+a]}
function h3cfg(t,g,pan){var b=H3.board[t];return {t:t,g:g,pan:pan,R:b[0],C:b[1],goal:H3.goal[t],gap:H3.gap[t],per:H3.per[t]+(g===3?1:0),range:H3.range[g][t],kinds:H3.kinds[g][t]}}
function h3card(c,r){return {n:ri(c.range[0],c.range[1],r),col:ri(0,3,r),shp:c.g===1?ri(0,2,r):-1}}
function h3key(x){return x.n+'|'+x.col+'|'+x.shp}
function dig(n,p){return Math.floor(n/p)%10}
function h3pred(h){var a=h.a;switch(h.k){
 case 'col':return function(x){return x.col===a};case 'shp':return function(x){return x.shp===a};
 case 'gt':return function(x){return x.n>a};case 'lt':return function(x){return x.n<a};
 case 'par':return function(x){return x.n%2===a};case 'hun':return function(x){return dig(x.n,100)===a};
 case 'ten':return function(x){return dig(x.n,10)===a};case 'one':return function(x){return x.n%10===a};
 case 's10':return function(x){return x.n>=a&&(x.n-a)%10===0};case 's100':return function(x){return x.n>=a&&(x.n-a)%100===0}}}
function h3hint(k,T,c,r){var n=T.n,lo=c.range[0],h;
 if(k==='col')h={k:'col',a:T.col,t:COL[T.col].n+'이에요'};
 else if(k==='shp')h={k:'shp',a:T.shp,t:SHP[T.shp].n+'예요'};
 else if(k==='cmp'){var cs=H3.cut[c.g].filter(function(v){return v>c.range[0]&&v<c.range[1]&&v!==n});if(!cs.length)return null;var v=pk(cs,r);
  h=n>v?{k:'gt',a:v,t:v+'보다 커요'}:{k:'lt',a:v,t:v+'보다 작아요'}}
 else if(k==='par')h={k:'par',a:n%2,t:n%2?'홀수예요':'짝수예요'};
 else if(k==='hun'||k==='ten'||k==='one'){var d=dig(n,k==='hun'?100:k==='ten'?10:1);h={k:k,a:d,t:{hun:'백',ten:'십',one:'일'}[k]+'의 자리가 '+d+ie(d)}}
 else{var st=k==='s10'?10:100,m=Math.floor((n-lo)/st);if(m<1)return null;var X=n-st*ri(1,Math.min(m,4),r);h={k:k,a:X,t:X+'부터 '+st+'씩 뛰어 센 수예요'}}
 h.kind=k;return h}
function h3gen(c,r){r=r||Math.random;var n=c.R*c.C;
 for(var tries=0;tries<300;tries++){
  var T=h3card(c,r),ks=sh(c.kinds,r),hs=[],i;
  for(i=0;i<ks.length&&hs.length<3;i++){if(hs.some(function(h){return h3x(h.kind,ks[i])}))continue;var h=h3hint(ks[i],T,c,r);if(h)hs.push(h)}
  if(hs.length<3)continue;
  var F=hs.map(h3pred),cards=[T],keys={},ok=true;keys[h3key(T)]=1;
  for(var a=0;a<3&&ok;a++){var x=null,s;for(s=0;s<500;s++){var y=h3card(c,r);if(!keys[h3key(y)]&&F[(a+1)%3](y)&&F[(a+2)%3](y)&&!F[a](y)){x=y;break}}
   if(x){cards.push(x);keys[h3key(x)]=1}else ok=false}
  if(!ok)continue;
  for(s=0;cards.length<n&&s<5000;s++){var z=h3card(c,r);if(keys[h3key(z)]||(F[0](z)&&F[1](z)&&F[2](z)))continue;cards.push(z);keys[h3key(z)]=1}
  if(cards.length<n)continue;
  cards=sh(cards,r);var q={cards:cards,hints:hs.map(function(h){return {k:h.k,a:h.a,t:h.t}}),ans:cards.indexOf(T)};
  if(h3check(q,c))return q}
 return null}
function h3check(q,c){if(!q||q.cards.length!==c.R*c.C||q.hints.length!==3)return false;
 var F=q.hints.map(h3pred),keys={},i,j;
 for(i=0;i<q.cards.length;i++){var x=q.cards[i];if(x.n<c.range[0]||x.n>c.range[1]||keys[h3key(x)])return false;keys[h3key(x)]=1}
 function cnt(fs){return q.cards.filter(function(x){return fs.every(function(f){return f(x)})}).length}
 for(i=0;i<3;i++){if(cnt([F[i]])<2)return false;for(j=i+1;j<3;j++)if(cnt([F[i],F[j]])<2)return false}
 return cnt(F)===1&&F.every(function(f){return f(q.cards[q.ans])})}
function h3svg(x,c){return '<svg viewBox="0 0 64 58">'+h3in(x,c)+'</svg>'}
function h3in(x,c){var k=x.col,col=COL[k].c,s='';
 if(c.g===1){var id=SHP[x.shp].id,ly=id==='t'?40:32;s+=shpPath(id,col)+pat(COL[k].p,32,id==='t'?22:12,.75,ink(k))+'<circle cx="32" cy="'+ly+'" r="13" fill="#fff" stroke="#17324d" stroke-width="1.5"/>'+txt(32,ly+6,x.n>9?16:18,x.n)}
 else{s+=shpPath('q',col)+pat(COL[k].p,32,13,.8,ink(k))+'<rect x="'+(x.n>99?7:12)+'" y="22" width="'+(x.n>99?50:40)+'" height="27" rx="8" fill="#fff" stroke="#17324d" stroke-width="1.5"/>'+txt(32,42,x.n>99?20:22,x.n)}
 return s}
function h3chip(h){var pre='';if(h.k==='col')pre=swatch(h.a);else if(h.k==='shp')pre='<svg viewBox="0 0 64 58" class="sw">'+shpPath(SHP[h.a].id,'#fff')+'</svg>';return pre+h.t}
TG.add({id:'hint3',name:'세 힌트 찾기',pans:2,rule:'힌트 셋에 다 맞는 카드!',
 text:'힌트 3개가 하나씩 나와요. 셋 다 맞는 카드 하나를 눌러요.',sub:['3×3, 목표 3개','4×4, 목표 4개','4×5, 목표 5개'],
 std:{area:'수와 연산',codes:'2수01-01·02·03',what:'수의 크기, 짝수·홀수, 자릿값으로 수 하나를 골라내요. 1학년은 20까지, 2학년은 두 자리 수, 3학년은 세 자리 수예요.'},
 brain:['추론','힌트 셋을 모두 맞춰 하나를 골라요'],
 curr:function(g,t){if(g===1)return t<2?{u:'초1 1학기 · 1단원 9까지의 수 또는 1학기 · 5단원 50까지의 수',c:'2수01-01·03',x:'색·모양과 수의 크기'}:{u:'초1 1학기 · 5단원 50까지의 수 또는 2학기 · 1단원 100까지의 수',c:'2수01-01·03',x:'짝수·홀수는 2학기 1단원'};
  if(g===2)return {u:'초2 1학기 · 1단원 세 자리 수',c:'2수01-02',x:'십의 자리·일의 자리'};
  return {u:'초2 1학기 · 1단원 세 자리 수',c:'2수01-02·03',x:'자릿값과 뛰어 세기, 3학년에게는 2학년 복습'}},
 T:H3,cfg:h3cfg,gen:h3gen,check:h3check,goal:function(c){return c.goal},time:function(c){return Math.round(c.goal*c.per*1000)},
 demo:function(c){var a={n:c.g===1?12:c.g===2?35:352,col:0,shp:0},b={n:a.n,col:1,shp:2},d={n:c.g===1?7:c.g===2?18:127,col:0,shp:0};
  return {h:'<svg viewBox="0 0 150 68"><g transform="translate(4 10) scale(.72)">'+h3in(a,c)+'</g><g transform="translate(54 10) scale(.72)">'+h3in(b,c)+'</g><g transform="translate(104 10) scale(.72)">'+h3in(d,c)+'</g></svg>',x:'22%',y:'40%'}},
 play:function(A){var c=A.cfg,st=A.stage,it=0;
  st.innerHTML='<div class="tg-hints"></div><div class="tg-grid"></div>';var hb=st.firstChild,gr=st.lastChild;
  A.msg('힌트에 <b>다</b> 맞는 카드를 눌러요');
  function item(){var q=A.q(),my=++it,i;
   hb.innerHTML=q.hints.map(function(h,i){return '<span class="tg-h'+(i?'':' on')+'"><em>'+(i+1)+'</em>'+h3chip(h)+'</span>'}).join('');
   A.fit(gr,c.R,c.C,.88);
   A.pause(2*c.gap);for(i=1;i<3;i++)(function(i){A.later(function(){if(my===it)hb.children[i].classList.add('on')},i*c.gap)})(i);
   gr.innerHTML=q.cards.map(function(x){return '<div class="tg-c" role="button">'+h3svg(x,c)+'</div>'}).join('');
   [].forEach.call(gr.children,function(el,k){A.tap(el,function(){if(my!==it)return;it++;[].forEach.call(hb.children,function(h){h.classList.add('on')});
    if(k===q.ans){if(!A.good(el))A.later(item,650)}else{A.bad(el,[gr.children[q.ans]]);A.later(item,1200)}})})}
  item()}});

/* =====================================================================
   게임 2. seq 순서 기억 — 홍시 친구들이 차례로 빛나며 소리 → 같은 순서로(4·5단계 셋째 장은 거꾸로) 누르기
   ===================================================================== */
var SQ={pads:{1:4,2:6,3:9},cols:{1:2,2:3,3:3},len:[3,4,5,6,7],goal:[2,2,3,3,3],on:[700,620,560,500,440],per:[1700,1500,1350,1250,1150]};
var NOTE=[0,2,4,5,7,9,11,12,14],TINT=['#ffe0e0','#dde9ff','#fff2c2','#dcf5e3','#efe0ff','#ffe6cc','#d4f2f2','#ffe0f0','#e6ecf2'];
var MK=['<circle cx="10" cy="10" r="7.5"/>','<path d="M10 2L18.5 17.5H1.5Z"/>','<rect x="3" y="3" width="14" height="14" rx="2"/>','<path d="M10 1L19 10 10 19 1 10Z"/>',
 '<path d="M10 1l2.6 6 6.4.5-4.9 4.2 1.5 6.3L10 14.6 4.4 18l1.5-6.3L1 7.5l6.4-.5z"/>','<path d="M10 18S2 13 2 7.5a4 4 0 0 1 8-1.5 4 4 0 0 1 8 1.5C18 13 10 18 10 18z"/>',
 '<path d="M7 2h6v5h5v6h-5v5H7v-5H2V7h5z"/>','<path d="M13 2a8 8 0 1 0 5 13 7 7 0 0 1-5-13z"/>','<path d="M5.5 2h9l5 8-5 8h-9l-5-8z"/>'];
function sqcfg(t,g,pan){return {t:t,g:g,pan:pan,n:SQ.pads[g],cols:SQ.cols[g],len:SQ.len[t],goal:SQ.goal[t],on:SQ.on[t],per:SQ.per[t],rev:t>=3&&pan===3,rule:t>=3&&pan===3?'빛난 순서를 거꾸로!':null}}
function sqgen(c,r){r=r||Math.random;var s=[],i,p;for(i=0;i<c.len;i++){do{p=ri(0,c.n-1,r)}while(i&&p===s[i-1]);s.push(p)}var q={seq:s,ans:c.rev?s.slice().reverse():s.slice()};return sqcheck(q,c)?q:null}
function sqcheck(q,c){if(!q||q.seq.length!==c.len||q.ans.length!==c.len)return false;for(var i=0;i<c.len;i++){if(q.seq[i]<0||q.seq[i]>=c.n)return false;if(i&&q.seq[i]===q.seq[i-1])return false;if(q.ans[i]!==q.seq[c.rev?c.len-1-i:i])return false}return true}
TG.add({id:'seq',name:'순서 기억',rule:'빛난 순서대로 눌러요',
 text:'감 친구들이 차례로 빛나며 소리를 내요. 같은 순서로 눌러요. 4·5단계에는 거꾸로 누르는 판도 있어요.',sub:['3개 순서','5개 순서','7개 순서, 거꾸로 판'],
 std:{area:'집중력 훈련',codes:'',what:'수학 성취기준과 직접 이어지는 주제는 아니에요. 순서를 기억했다가 따라 하는 힘을 연습해요.'},
 brain:['작업 기억','빛난 순서를 기억했다가 똑같이 눌러요'],curr:function(){return null},
 T:SQ,cfg:sqcfg,gen:sqgen,check:sqcheck,goal:function(c){return c.goal},time:function(c){return c.goal*(c.len*c.per+2000)},
 demo:function(c){var h='<svg viewBox="0 0 150 68">',i;for(i=0;i<3;i++){var o=c.rev?2-i:i;h+='<rect x="'+(6+i*48)+'" y="8" width="40" height="40" rx="9" fill="'+TINT[i]+'" stroke="#17324d" stroke-width="2.5"/><g transform="translate('+(16+i*48)+' 18)" fill="#17324d">'+MK[i]+'</g><circle cx="'+(26+i*48)+'" cy="58" r="8" fill="#ffb400" stroke="#17324d" stroke-width="1.5"/>'+txt(26+i*48,62,11,o+1)}
  return {h:h+'</svg>',x:c.rev?'72%':'12%',y:'22%'}},
 play:function(A){var c=A.cfg,st=A.stage,it=0,cs={q:null,pos:0,ready:false},R=Math.ceil(c.n/c.cols),i,h='';
  st.innerHTML=(c.rev?'<div class="tg-revtag">거꾸로 눌러요!</div>':'')+'<div class="tg-dots"></div><div class="tg-grid tg-pads"></div>';
  var gr=st.querySelector('.tg-pads'),dots=st.querySelector('.tg-dots');A.fit(gr,R,c.cols,1);
  for(i=0;i<c.n;i++)h+='<div class="tg-pad" role="button" style="--pt:'+TINT[i]+'"><span class="hero">'+hongSvg(HONG_IDS[i%HONG_IDS.length],'idle')+'</span><svg class="mk" viewBox="0 0 20 20" fill="#17324d">'+MK[i]+'</svg></div>';
  gr.innerHTML=h;var P=[].slice.call(gr.children);
  function lite(i,ms){var p=P[i];p.classList.add('lit');TG.sfx('correct',{pitch:NOTE[i]});TG.host.later(function(){p.classList.remove('lit')},ms)}
  function dot(){var s='';for(var k=0;k<c.len;k++)s+='<i class="'+(k<cs.pos?'on':'')+'"></i>';dots.innerHTML=s}
  function item(){var q=A.q(),my=++it,step=c.on+200,total=700+q.seq.length*step;cs.q=q;cs.pos=0;cs.ready=false;dot();
   gr.classList.add('tg-wait');A.msg('잘 봐요!');A.pause(total+150);
   q.seq.forEach(function(p,k){A.later(function(){if(my===it)lite(p,c.on)},700+k*step)});
   A.later(function(){if(my!==it)return;cs.ready=true;gr.classList.remove('tg-wait');A.msg(c.rev?'<b>거꾸로</b> 눌러요!':'똑같이 눌러요!')},total)}
  P.forEach(function(el,k){A.tap(el,function(){if(!cs.ready)return;var want=cs.q.ans[cs.pos];
   if(k===want){lite(k,220);cs.pos++;dot();if(cs.pos>=c.len){cs.ready=false;if(!A.good(el))A.later(item,900)}}
   else{cs.ready=false;A.bad(el,[P[want]]);A.msg('앗! 새 순서를 보여 줄게요');A.later(item,1400)}})});
  item()}});
var HONG_IDS=['mal','cap','gok','rib','band','king'];

/* =====================================================================
   게임 3. row 같은 줄 찾기 — 위의 3칸 줄과 똑같은 줄(왼→오른, 3단계부터 위→아래도)을 판에서 찾기
   ===================================================================== */
var RW={N:[4,5,5,6,7],goal:[3,3,4,4,5],per:[12,12,12,11,11],fake:[1,2,2,3,4],vert:[0,0,1,1,1],ps:[4,4,5,5,5]};
var RS={o:['#e5484d','<circle cx="20" cy="20" r="14"/>'],t:['#1f5fc4','<path d="M20 5L35 33H5Z"/>'],q:['#1e9e4a','<rect x="7" y="7" width="26" height="26" rx="3"/>'],
 s:['#f5b800','<path d="M20 4l4.5 9.5 10.4 1.2-7.7 7 2.1 10.3L20 26.8 10.7 32l2.1-10.3-7.7-7 10.4-1.2z"/>'],d:['#8e44ad','<path d="M20 4L35 20 20 36 5 20Z"/>']};
function rwcfg(t,g,pan){var ty=g===1?(pan%2?'shape':'num'):g===2?'skip':(t<2?'n2':'n3');return {t:t,g:g,pan:pan,N:RW.N[t],goal:RW.goal[t],per:RW.per[t],fake:RW.fake[t],vert:!!RW.vert[t],ps:RW.ps[t],type:ty,
 rule:RW.vert[t]?'똑같은 줄(가로·세로)!':'똑같은 가로줄을 찾아요'}}
function rwpool(c,r){var p,tg,i,j,k,ds;
 if(c.type==='shape'){p=sh(['o','t','q','s','d'],r).slice(0,c.ps);tg=sh(p,r).slice(0,3)}
 else if(c.type==='num'){p=sh([1,2,3,4,5,6,7,8,9],r).slice(0,c.ps);tg=sh(p,r).slice(0,3)}
 else if(c.type==='skip'){var d=pk([2,5,10],r),a=d*ri(2,Math.floor((99-3*d)/d),r);p=[a-d,a,a+d,a+2*d,a+3*d];tg=[a,a+d,a+2*d]}
 else{ds=sh([1,2,3,4,5,6,7,8,9],r).slice(0,3);p=[];
  for(i=0;i<3;i++)for(j=0;j<3;j++){if(i===j)continue;if(c.type==='n2')p.push(ds[i]*10+ds[j]);else for(k=0;k<3;k++)if(k!==i&&k!==j)p.push(ds[i]*100+ds[j]*10+ds[k])}
  tg=sh(p,r).slice(0,3)}
 return {pool:p,tgt:tg}}
function rwlines(N,vert){var L=[],r,c;for(r=0;r<N;r++)for(c=0;c<=N-3;c++)L.push([r*N+c,r*N+c+1,r*N+c+2]);if(vert)for(r=0;r<=N-3;r++)for(c=0;c<N;c++)L.push([r*N+c,(r+1)*N+c,(r+2)*N+c]);return L}
function rweq(cells,L,t){return cells[L[0]]===t[0]&&cells[L[1]]===t[1]&&cells[L[2]]===t[2]}
function rwperm(cells,L,t){if(rweq(cells,L,t))return false;var a=[cells[L[0]],cells[L[1]],cells[L[2]]];return t.every(function(v){return a.indexOf(v)>=0})}
function rwgen(c,r){r=r||Math.random;var N=c.N,AL=rwlines(N,true),PL=rwlines(N,c.vert);
 for(var tries=0;tries<200;tries++){var P=rwpool(c,r),cells=[],i,lock={},tg=P.tgt;for(i=0;i<N*N;i++)cells.push(pk(P.pool,r));
  var ans=pk(PL,r);ans.forEach(function(x){lock[x]=1});
  var perms=[[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]].map(function(o){return [tg[o[0]],tg[o[1]],tg[o[2]]]}),fk=0;
  for(i=0;i<c.fake*6&&fk<c.fake;i++){var L=pk(PL,r);if(L.some(function(x){return lock[x]}))continue;var pm=pk(perms,r);L.forEach(function(x,j){cells[x]=pm[j];lock[x]=2});fk++}
  ans.forEach(function(x,j){cells[x]=tg[j]});
  for(var g=0;g<300;g++){var bad=AL.filter(function(L){return L.join()!==ans.join()&&rweq(cells,L,tg)});if(!bad.length)break;
   var fr=bad[0].filter(function(x){return lock[x]!==1}),pf=fr.filter(function(x){return !lock[x]}),x=pk(pf.length?pf:fr,r);
   cells[x]=pk(P.pool.filter(function(v){return v!==cells[x]}),r)}
  var q={N:N,cells:cells,tgt:tg,ans:ans,pool:P.pool,type:c.type};if(rwcheck(q,c))return q}
 return null}
function rwcheck(q,c){if(!q||q.cells.length!==c.N*c.N)return false;var AL=rwlines(c.N,true),PL=rwlines(c.N,c.vert),hit=AL.filter(function(L){return rweq(q.cells,L,q.tgt)});
 if(hit.length!==1||hit[0].join()!==q.ans.join())return false;if(!PL.some(function(L){return L.join()===q.ans.join()}))return false;
 if(!PL.some(function(L){return rwperm(q.cells,L,q.tgt)}))return false;
 if(q.tgt[0]===q.tgt[1]||q.tgt[1]===q.tgt[2]||q.tgt[0]===q.tgt[2])return false;return q.cells.every(function(v){return q.pool.indexOf(v)>=0})}
function rwcell(v,big){if(typeof v==='string'){var s=RS[v];return '<svg viewBox="0 0 40 40"><g fill="'+s[0]+'" stroke="#17324d" stroke-width="2.4" stroke-linejoin="round">'+s[1]+'</g></svg>'}return '<span>'+v+'</span>'}
TG.add({id:'row',name:'같은 줄 찾기',rule:'똑같은 줄을 찾아 눌러요',
 text:'위에 보인 세 칸 줄과 똑같은 줄을 큰 판에서 찾아 눌러요. 순서만 다른 가짜 줄도 섞여 있어요.',sub:['4×4, 가로줄만','5×5, 세로줄도','7×7, 가짜 줄 많이'],
 std:{area:'집중력 훈련',codes:'',what:'1·3학년은 수학 성취기준과 직접 이어지지 않는 눈으로 찾기 연습이에요. 2학년은 2·5·10씩 뛰어 센 수가 나와요(2수01-03·10 후보).'},
 brain:['시각 탐색','순서까지 똑같은 줄을 눈으로 찾아요'],
 curr:function(g){return g===2?{u:'초2 1학기 · 6단원 곱셈 또는 1학기 · 1단원 세 자리 수',c:'2수01-03·10',x:'2·5·10씩 뛰어 센 수'}:null},
 T:RW,cfg:rwcfg,gen:rwgen,check:rwcheck,goal:function(c){return c.goal},time:function(c){return c.goal*c.per*1000},
 demo:function(c){function sv(v,x,y){var s=RS[v];return '<g transform="translate('+x+' '+y+') scale(.5)" fill="'+s[0]+'" stroke="#17324d" stroke-width="2.6">'+s[1]+'</g>'}
  var h='<svg viewBox="0 0 150 68"><rect x="2" y="2" width="68" height="28" rx="6" fill="#fff6d6" stroke="#ffb400" stroke-width="2"/>'+sv('o',6,6)+sv('t',26,6)+sv('q',46,6)+
   '<path d="M76 16h10" stroke="#17324d" stroke-width="2.5"/><rect x="2" y="36" width="146" height="28" rx="6" fill="#fff" stroke="#bcdcf5" stroke-width="2"/>'+sv('t',6,40)+sv('o',26,40)+sv('q',46,40)+sv('s',66,40)+
   '<rect x="83" y="37" width="62" height="26" rx="5" fill="none" stroke="#27ae60" stroke-width="2.5"/>'+sv('o',86,40)+sv('t',106,40)+sv('q',126,40)+'</svg>';return {h:h,x:'70%',y:'52%'}},
 play:function(A){var c=A.cfg,st=A.stage,it=0;
  st.innerHTML='<div class="tg-tgt"></div><div class="tg-grid tg-rg"></div>';var tb=st.firstChild,gr=st.lastChild,cs=A.fit(gr,c.N,c.N,1);
  gr.style.fontSize=Math.round(cs*(c.type==='n3'?.38:c.type==='skip'||c.type==='n2'?.46:.52))+'px';
  A.msg(c.vert?'가로줄이나 <b>세로줄</b>도 있어요':'똑같은 가로줄을 눌러요');
  function item(){var q=A.q(),my=++it;
   tb.innerHTML='<b>찾기</b>'+q.tgt.map(function(v){return '<span class="tg-c tg-rc">'+rwcell(v)+'</span>'}).join('');
   gr.innerHTML=q.cells.map(function(v){return '<div class="tg-c tg-rc" role="button">'+rwcell(v)+'</div>'}).join('');
   var E=gr.children,AE=q.ans.map(function(x){return E[x]});
   [].forEach.call(E,function(el,k){A.tap(el,function(){if(my!==it)return;it++;
    if(q.ans.indexOf(k)>=0){AE.forEach(function(a){if(a!==el)flash(a,'tg-ok')});if(!A.good(el))A.later(item,800)}else{A.bad(el,AE);A.later(item,1400)}})})}
  item()}});

/* =====================================================================
   게임 4. stop5 5초 멈추기 — 속으로 세다가 정한 초에 딱 멈추기, 기회 3번
   ===================================================================== */
var S5={tol:[.5,.4,.3,.2,.1],hide:[0,3,2.5,2,1],goal:[1,1,1,1,2],tries:3,sec:{1:[5,5,5],2:[5,7,5],3:[10,10,10]}};
function s5cfg(t,g,pan){var sec=S5.sec[g][(pan-1)%3];return {t:t,g:g,pan:pan,sec:sec,tol:S5.tol[t],hide:Math.min(S5.hide[t],sec-1),goal:S5.goal[t],tries:S5.tries,rule:sec+'초에 딱 멈춰요!',note:'기회 '+S5.tries+'번'}}
function s5gen(c){var q={sec:c.sec,tol:c.tol,hide:c.hide};return s5check(q,c)?q:null}
function s5check(q,c){return !!q&&[5,7,10].indexOf(q.sec)>=0&&q.tol>=.1&&q.tol<=.5&&(q.hide===0||(q.hide>=1&&q.hide<=3&&q.hide<q.sec))}
/* 판정(순수): t 는 누른 초 */
function s5judge(q,t){var d=Math.round((t-q.sec)*100)/100,a=Math.abs(d);
 return {ok:a<=q.tol+1e-9,d:d,text:a<0.005?'딱 맞아요!':a.toFixed(2)+'초 '+(d<0?'빨랐어요':'늦었어요')}}
TG.add({id:'stop5',name:'5초 멈추기',rule:'속으로 세다가 딱 멈춰요',
 text:'시작을 누르고 속으로 초를 세다가 정한 초에 멈춰요. 기회는 3번. 높은 단계에서는 숫자가 중간에 가려져요.',sub:['±0.5초, 숫자 보임','±0.3초, 숫자 가려짐','±0.1초, 1초 뒤 가려짐'],
 std:{area:'집중력 훈련',codes:'',what:'1·2학년은 수학 성취기준과 직접 잇지 않는 시간 감각 연습이에요. 3학년은 1초 알기(4수03-13)와 이어져요.'},
 brain:['시간 감각','속으로 초를 세며 딱 맞춰 멈춰요'],
 curr:function(g){return g===3?{u:'초3 1학기 · 길이와 시간',c:'4수03-13·14',x:'1초 알기 맛보기'}:null},
 T:S5,cfg:s5cfg,gen:s5gen,check:s5check,judge:s5judge,goal:function(c){return c.goal},time:function(){return 0},
 demo:function(c){return {h:'<svg viewBox="0 0 150 68"><circle cx="34" cy="34" r="29" fill="#fff" stroke="#17324d" stroke-width="3"/>'+txt(34,43,24,c.sec+'.0')+
  '<rect x="76" y="16" width="68" height="36" rx="18" fill="#e5484d"/>'+txt(110,40,18,'<tspan fill="#fff">멈춰!</tspan>')+'</svg>',x:'66%',y:'34%'}},
 play:function(A){var c=A.cfg,st=A.stage,H=TG.host,q=A.q(),left=c.tries,ok=0,state=0,t0=0,armed=0;
  A.noBar();
  st.innerHTML='<div class="tg-s5"><div class="tg-s5t"><b>'+c.sec+'</b>초에 멈춰요</div><div class="tg-s5c"><span>0.0</span></div><div class="tg-big go" role="button">시작</div><div class="tg-s5m"></div><div class="tg-ru" hidden></div></div>';
  var cnt=st.querySelector('.tg-s5c'),num=cnt.firstChild,btn=st.querySelector('.tg-big'),msg=st.querySelector('.tg-s5m'),ru=st.querySelector('.tg-ru');
  function side(){A.side('<b>'+left+'</b><small>번 남음</small>')}side();
  A.msg(q.hide?'숫자가 <b>'+q.hide+'초</b> 뒤에 숨어요':'숫자를 보면서 멈춰요');
  function ready(){state=0;btn.textContent='시작';btn.className='tg-big go';num.textContent='0.0';cnt.classList.remove('hid')}
  function go(){state=1;t0=performance.now();armed=t0+250;btn.textContent='멈춰!';btn.className='tg-big';msg.textContent='';ru.hidden=true;var hid=false;
   H.runBar(((q.sec+3)*1000)/(H.cur.spd||1),function(){if(state===1)stop(q.sec+3)},function(){if(state!==1||hid)return;var e=(performance.now()-t0)/1000;
    if(q.hide&&e>=q.hide){hid=true;num.textContent='?';cnt.classList.add('hid')}else num.textContent=e.toFixed(1)})}
  function ruler(t){var lo=q.sec-1.5,sp=3,f=function(v){return Math.max(0,Math.min(100,(v-lo)/sp*100))+'%'};
   ru.innerHTML='<i class="z" style="left:'+f(q.sec-q.tol)+';width:'+(2*q.tol/sp*100)+'%"></i><i class="t" style="left:'+f(q.sec)+'"></i><i class="m" style="left:'+f(t)+'"></i><span style="left:'+f(q.sec)+'">'+q.sec+'초</span>';ru.hidden=false}
  function stop(t){state=2;cancelAnimationFrame(H.cur.raf);cnt.classList.remove('hid');num.textContent=t.toFixed(2);var j=s5judge(q,t);ruler(t);left--;side();
   if(j.ok){msg.innerHTML='<b style="color:#1b7a43">'+j.text+'</b>';ok++;if(A.good(cnt))return}
   else{msg.innerHTML=(t>=q.sec+3?'너무 늦었어요':j.text)+' · 다시!';A.bad(cnt)}
   if(left<=0){A.later(function(){A.lose('기회 끝!')},900);return}
   A.later(ready,1800)}
  btn.tgNow=1;A.tap(btn,function(){if(state===0)go();else if(state===1&&performance.now()>=armed)stop((performance.now()-t0)/1000)});
  ready()}});

/* =====================================================================
   게임 5. track 따라보기 — 칸 사이를 뛰어다니는 진짜 홍시를 눈으로 쫓다가, 풀숲이 덮이면 멈춘 칸 고르기
   (컵 섞기와 다름: 덮개가 섞이는 것이 아니라 친구들이 칸을 뛰어 옮기고, 가짜 친구가 함께 뛴다)
   정답이 하나뿐인 조건: 한 번 뛰는 동안 진짜와 '닮은 가짜'는 0.75칸, 다른 가짜는 0.6칸보다 가까워지지 않는다(겹치거나 엇갈려 헷갈리지 않게).
   ===================================================================== */
/*v91 대표 '너무 쉬워서 학습이 안 됨': 원인 = 1·2단계는 가짜가 다른 얼굴이라 생김새로 바로 찾음, 진짜만 늘 움직여서 티가 남, 뛰는 횟수 적음.
  → 가짜는 처음부터 모두 똑같은 얼굴, 진짜도 가끔 제자리, 칸·가짜·뛰기·속도를 단계마다 올림*/
var TR={cells:[4,6,9,9,12],cols:[2,3,3,3,4],hops:[5,6,8,10,12],fake:[1,2,2,3,3],look:[1,2,2,3,3],adj:[1,0,0,0,0],goal:[2,3,3,4,4],hop:[800,680,600,530,470],stayR:.2,stayF:.3,spd:{1:1.15,2:1,3:.9},per:7,show:1400,near:{look:.75,other:.6}};
function trcfg(t,g,pan){return {t:t,g:g,pan:pan,n:TR.cells[t],cols:TR.cols[t],hops:TR.hops[t],fake:TR.fake[t],look:TR.look[t],adj:!!TR.adj[t],goal:TR.goal[t],hop:Math.round(TR.hop[t]*TR.spd[g]),
 rule:TR.look[t]?'똑같이 생긴 가짜도 있어요!':null,note:TR.look[t]?'닮은 가짜 '+TR.look[t]:null}}
function trxy(p,c){return [p%c.cols,Math.floor(p/c.cols)]}
function trnb(p,c){var a=trxy(p,c),R=c.n/c.cols,o=[];[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var x=a[0]+d[0],y=a[1]+d[1];if(x>=0&&y>=0&&x<c.cols&&y<R)o.push(y*c.cols+x)});return o}
/* 두 친구가 같은 때에 곧게 뛸 때 가장 가까워지는 거리(칸 단위) */
function trmin(a0,a1,b0,b1,c){var A=trxy(a0,c),A1=trxy(a1,c),B=trxy(b0,c),B1=trxy(b1,c),dx=A[0]-B[0],dy=A[1]-B[1],vx=A1[0]-A[0]-B1[0]+B[0],vy=A1[1]-A[1]-B1[1]+B[1],vv=vx*vx+vy*vy,t=vv?Math.max(0,Math.min(1,-(dx*vx+dy*vy)/vv)):0;
 return Math.sqrt((dx+vx*t)*(dx+vx*t)+(dy+vy*t)*(dy+vy*t))}
function trstep(a,b,kind,c){if(a.every(function(p,i){return p===b[i]}))return false;for(var i=1;i<a.length;i++)if(trmin(a[0],b[0],a[i],b[i],c)<TR.near[kind[i]]-1e-9)return false;return true}
function trgen(c,r){r=r||Math.random;var m=1+c.fake,kind=['real'],all=[],i;for(i=0;i<c.fake;i++)kind.push(i<c.look?'look':'other');for(i=0;i<c.n;i++)all.push(i);
 for(var tries=0;tries<200;tries++){var cur=sh(all,r).slice(0,m),path=[cur],s,k,ok=true;
  for(s=0;s<c.hops&&ok;s++){ok=false;
   for(k=0;k<80&&!ok;k++){var stay=cur.map(function(p,i){return r()<(i?TR.stayF:TR.stayR)});if(stay.every(function(x){return x}))stay[0]=false;var used={};cur.forEach(function(p,i){if(stay[i])used[p]=1});
    var nx=cur.map(function(p,i){if(stay[i])return p;var o=(c.adj?trnb(p,c):all).filter(function(x){return x!==p&&!used[x]});if(!o.length)return -1;var x=pk(o,r);used[x]=1;return x});
    if(nx.indexOf(-1)<0&&trstep(cur,nx,kind,c)){ok=true;cur=nx;path.push(nx)}}}
  var q={kind:kind,path:path,ans:cur[0]};if(ok&&trcheck(q,c))return q}
 return null}
function trcheck(q,c){if(!q||q.path.length!==c.hops+1||q.kind.length!==1+c.fake||q.kind[0]!=='real')return false;
 if(q.kind.filter(function(k){return k==='look'}).length!==c.look)return false;
 for(var s=0;s<q.path.length;s++){var P=q.path[s],u={},i;if(P.length!==q.kind.length)return false;
  for(i=0;i<P.length;i++){if(!(P[i]>=0&&P[i]<c.n)||u[P[i]])return false;u[P[i]]=1}
  if(s){var B=q.path[s-1];if(!trstep(B,P,q.kind,c))return false;if(c.adj)for(i=0;i<P.length;i++)if(P[i]!==B[i]&&trnb(B[i],c).indexOf(P[i])<0)return false}}
 return q.ans===q.path[c.hops][0]}
var BUSH='<svg viewBox="0 0 60 60"><path d="M6 53c-5-10 1-19 10-18 0-11 10-17 18-12 7-7 19-2 18 9 8 2 10 14 4 21z" fill="#3cb46e" stroke="#17324d" stroke-width="2.5" stroke-linejoin="round"/><path d="M17 42c3-3 7-3 9 0M33 33c3-3 7-3 9 0M31 47c3-3 7-3 9 0" stroke="#17703f" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>';
TG.add({id:'track',name:'따라보기',rule:'진짜 친구를 눈으로 쫓아요',
 text:'진짜 친구가 칸 사이를 뛰어다녀요. 눈으로 따라가다가 풀숲에 숨으면 멈춘 칸을 눌러요. 가짜 친구도 함께 뛰어요.',sub:['4칸, 똑같은 가짜 1, 5번 뛰기','9칸, 똑같은 가짜 2, 8번 뛰기','12칸, 똑같은 가짜 3, 12번 뛰기'],
 std:{area:'집중력 훈련',codes:'',what:'수학 성취기준과 직접 이어지는 주제는 아니에요. 움직이는 것 하나를 끝까지 눈으로 따라가는 힘을 연습해요.'},
 brain:['주의 지속','뛰어다니는 진짜 친구를 끝까지 눈으로 따라가요'],curr:function(){return null},
 T:TR,cfg:trcfg,gen:trgen,check:trcheck,goal:function(c){return c.goal},time:function(c){return c.goal*TR.per*1000},
 demo:function(){var h='<svg viewBox="0 0 150 68">',i;for(i=0;i<3;i++)h+='<rect x="'+(4+i*49)+'" y="16" width="44" height="44" rx="9" fill="#fff" stroke="#bcdcf5" stroke-width="2.5"/>';
  return {h:h+'<circle cx="26" cy="40" r="14" fill="#ff8a2a" stroke="#17324d" stroke-width="2"/><path d="M28 22Q76 -6 122 22" fill="none" stroke="#e5484d" stroke-width="2.5" stroke-dasharray="4 3"/><path d="M114 18l8 4-6 6" fill="none" stroke="#e5484d" stroke-width="2.5"/><g transform="translate(103 19) scale(.65)">'+BUSH.replace(/^<svg[^>]*>|<\/svg>$/g,'')+'</g></svg>',x:'78%',y:'40%'}},
 play:function(A){var c=A.cfg,st=A.stage,it=0,R=c.n/c.cols,me=chr(),oth=HONG_IDS.filter(function(x){return x!==me}),ready=false,q=null,i,h='',K=[];
  st.innerHTML='<div class="tg-trw"><div class="tg-grid"></div><div class="tg-trl"></div><div class="tg-trl"></div></div>';
  var wr=st.firstChild,gr=wr.children[0],L=wr.children[1],B=wr.children[2],cs=A.fit(gr,R,c.cols,1),G=6;
  wr.style.width=(c.cols*cs+(c.cols-1)*G)+'px';wr.style.height=(R*cs+(R-1)*G)+'px';wr.style.setProperty('--hop',Math.round(c.hop*.8)+'ms');
  function at(p){return 'translate('+(p%c.cols)*(cs+G)+'px,'+Math.floor(p/c.cols)*(cs+G)+'px)'}
  var sz='width:'+cs+'px;height:'+cs+'px;';
  for(i=0;i<c.n;i++)h+='<div class="tg-c" role="button"></div>';gr.innerHTML=h;h='';
  for(i=0;i<c.n;i++)h+='<i class="tg-bu" style="'+sz+'transform:'+at(i)+'">'+BUSH+'</i>';B.innerHTML=h;
  var C=[].slice.call(gr.children),U=[].slice.call(B.children);
  function item(){q=A.q();var my=++it,o=sh(oth),j=0,T=TR.show+c.hops*c.hop+250;ready=false;
   U.forEach(function(u){u.classList.remove('on')});L.style.visibility='';
   L.innerHTML=q.kind.map(function(k,i){return '<span class="tg-tk'+(k==='real'?' real':'')+'" style="'+sz+'transform:'+at(q.path[0][i])+'"><span class="hero">'+hongSvg(k==='other'?o[j++]:me,'idle')+'</span></span>'}).join('');
   K=[].slice.call(L.children);A.pause(T+200);A._nm=Math.random()<.25;A.msg(A._nm?'<b>진짜 이랑이</b>를 눈으로 따라가요!':'<b>진짜</b> 친구를 눈으로 따라가요!');
   A.later(function(){if(my===it){K[0].classList.remove('real');A.msg('눈을 떼지 마요!')}},TR.show-150);
   for(var s=1;s<=c.hops;s++)(function(s){A.later(function(){if(my!==it)return;var P=q.path[s],Q=q.path[s-1];
    K.forEach(function(e,i){if(P[i]!==Q[i]){e.style.transform=at(P[i]);flash(e,'hop')}});TG.sfx('tap')},TR.show+(s-1)*c.hop)})(s);
   A.later(function(){if(my!==it)return;U.forEach(function(u){u.classList.add('on')});L.style.visibility='hidden';ready=true;A.msg(A._nm?'이랑이는 어디 숨었을까?':'진짜는 어디 숨었을까?')},T)}
  C.forEach(function(el,k){A.tap(el,function(){if(!ready)return;ready=false;it++;U.forEach(function(u){u.classList.remove('on')});L.style.visibility='';K[0].classList.add('real');
   if(k===q.ans){if(!A.good(el))A.later(item,1000)}else{A.bad(el,[C[q.ans]]);A.msg(A._nm?'이랑이는 여기 있었어요':'진짜는 여기 있었어요');A.later(item,1700)}})});
  item()}});

/* =====================================================================
   게임 6. shapeadd 도형 계산 — "◐ + ◑ = ?" 처럼 ? 에 들어갈 도형 고르기
   도형 f={T:틀(o 원, q 네모, b 막대), n:조각 수, s:첫 조각, k:조각 개수}. 1·2학년은 조각 8개(원은 부채꼴 8, 네모는 가운데에서 나눈 세모 8)이고
   놓인 자리까지 같아야 정답(점선 틀이 자리를 보여 줌). 3학년은 똑같이 나눈 조각의 양(k/n)이 같으면 정답(선택지는 모두 같은 n, k 가 서로 다름).
   ===================================================================== */
var SA={ch:[3,4,4,5,6],goal:[3,3,4,4,5],per:[11,10,9.5,9,8.5],
 form:{1:[['sum'],['sum'],['sum','miss'],['sum','miss'],['sum','miss']],2:[['sum'],['sum','diff'],['sum','diff','miss'],['sum','diff','miss'],['sum','diff','miss']],3:[['sum'],['sum'],['sum'],['sum'],['sum']]},
 pcs:{1:[2,2,2,2,2],2:[2,2,3,3,3],3:[2,2,2,3,3]},n3:[4,4,6,6,8],u3:[1,1,2,2,2]};
function sacfg(t,g,pan){return {t:t,g:g,pan:pan,ch:SA.ch[t],goal:SA.goal[t],per:SA.per[t]+(g===3?1:0),forms:SA.form[g][t],pcs:SA.pcs[g][t],n3:SA.n3[t],u3:SA.u3[t],rule:g===3?'합치면 얼마만큼?':null}}
function saF(T,n,s,k){return {T:T,n:n,s:k===n&&T!=='b'?0:s,k:k}}
function samask(f){var m=0;for(var i=0;i<f.k;i++)m|=1<<((f.s+i)%f.n);return m}
function saeq(a,b,g){return a.T===b.T&&a.n===b.n&&(g===3?a.k===b.k:samask(a)===samask(b))}
/* v67: 3학년도 자리까지 맞는 보기가 정확히 하나인지 따로 확인 */
function saexact(q){var o=q.ops,m=0,i;for(i=0;i<o.length;i++){var x=samask(o[i]);if(m&x)return false;m|=x}var h=q.ch.filter(function(f){return f.T===o[0].T&&f.n===o[0].n&&samask(f)===m});return h.length===1&&h[0]===q.ch[q.ans]}
function sanice(f,g){if(!f||!(f.s>=0&&f.s<f.n&&f.k>=1&&f.k<=f.n))return false;if(g===3)return f.T!=='b'||f.s+f.k<=f.n;return f.n===8&&f.T!=='b'&&f.k%2===0&&(f.k<8||f.s===0)}
/* 식의 답(1·2학년: 조각 모음 m, 3학년: 조각 수 k) */
function sares(q,g){var o=q.ops,T=o[0].T,n=o[0].n,i,m=0,x;
 if(o.some(function(f){return f&&(f.T!==T||f.n!==n)}))return null;
 if(g===3){for(i=0;i<o.length;i++)m+=o[i].k;return m<=n?{T:T,n:n,k:m}:null}
 if(q.form==='sum'){for(i=0;i<o.length;i++){x=samask(o[i]);if(m&x)return null;m|=x}return {T:T,n:n,m:m}}
 var A=samask(o[0]),B=samask(q.form==='diff'?o[1]:o[2]);
 if(q.form==='diff')return (A&B)===B&&A!==B?{T:T,n:n,m:A&~B}:null;
 return (B&A)===A&&A!==B?{T:T,n:n,m:B&~A}:null}
function sacheck(q,c){if(!q||q.ch.length!==c.ch)return false;var g=c.g,r=sares(q,g),i,j,hit=[];if(!r)return false;
 if(!q.ops.every(function(f,i){return f?sanice(f,g):q.form==='miss'&&i===1})||!q.ch.every(function(f){return sanice(f,g)}))return false;
 if((q.form==='miss')!==(q.ops[1]===null))return false;
 for(i=0;i<q.ch.length;i++){var f=q.ch[i];for(j=0;j<i;j++)if(saeq(f,q.ch[j],g))return false;if(f.T===r.T&&f.n===r.n&&(g===3?f.k===r.k:samask(f)===r.m))hit.push(i)}
 return hit.length===1&&hit[0]===q.ans}
function saarc(T,S,K,r){/* S 부터 K 조각(짝수)을 2조각 이상씩 무작위로 나누기 */var p=[],left=K,s=S;while(left>0){var a=left<=2?left:2*ri(1,left/2,r);p.push(saF(T,8,s%8,a));s+=a;left-=a}return p}
function sagen(c,r){r=r||Math.random;for(var tries=0;tries<200;tries++){var q=c.g===3?sag3(c,r):sag12(c,r);if(q&&sacheck(q,c)&&(c.g!==3||saexact(q)))return q}return null}
function sag12(c,r){var g=c.g,form=pk(c.forms,r),T=pk(['o','q'],r),ops,res,K,S,P;
 if(g===1){S=c.t<2?(T==='o'?2*ri(0,3,r):2*ri(0,3,r)+1):ri(0,7,r);var a=saF(T,8,S,4),b=saF(T,8,(S+4)%8,4),w=saF(T,8,0,8);
  if(form==='sum'){ops=[a,b];res=w}else{ops=[a,null,w];res=b}}
 else{K=form==='sum'?(c.pcs===3&&r()<.6?pk([6,8],r):pk([4,6,8],r)):pk([4,6,8],r);S=ri(0,7,r);
  if(form==='sum'){P=saarc(T,S,K,r);if(P.length<2||P.length>c.pcs)return null;ops=sh(P,r);res=saF(T,8,S,K)}
  else{var a2=2*ri(1,K/2-1,r),fr=r()<.5,piece=saF(T,8,fr?S:(S+K-a2)%8,a2),rest=saF(T,8,fr?(S+a2)%8:S,K-a2),big=saF(T,8,S,K);
   if(form==='diff'){ops=[big,piece];res=rest}else{ops=[piece,null,big];res=rest}}}
 var T2=T==='o'?'q':'o',G1=[],G2=[],G3=[],i,kk=res.k;
 for(i=1;i<8;i++)G1.push(saF(T,8,(res.s+i)%8,kk));
 ops.forEach(function(f){if(f)G2.push(f)});
 for(i=0;i<8;i++){G3.push(saF(T2,8,i,kk));[kk-2,kk+2].forEach(function(k2){if(k2>=2&&k2<=8)G3.push(saF(T,8,i,k2))})}
 var pool=c.t===0?[sh(G2,r).slice(0,1),[saF(T2,8,0,8),saF(T2,8,ri(0,7,r),4)],sh(G3,r)]:[sh(G1,r).slice(0,c.t>=3?2:1),sh(G2,r),sh(G1,r),sh(G3,r)];
 return safin(form,ops,res,pool,c,r)}
function safin(form,ops,res,pool,c,r){var L=[],g=c.g;
 pool.forEach(function(gp){gp.forEach(function(f){if(L.length<c.ch-1&&sanice(f,g)&&!saeq(f,res,g)&&!L.some(function(x){return saeq(x,f,g)}))L.push(f)})});
 if(L.length<c.ch-1)return null;var ch=sh(L.concat([res]),r);return {form:form,ops:ops,ch:ch,ans:ch.indexOf(res)}}
function sag3(c,r){var n=c.n3,T=c.pan===2?'b':'o',ops=[],sum=0,i,k,ks=[];
 /* v67: 조각은 서로 이웃하게 놓고(s0, s0+k0, …), 정답은 그 자리 그대로(s0부터 sum), 오답은 같은 시작 자리에 양만 다르게 → 자리와 양이 모두 맞는 보기는 정답 하나 */
 for(i=0;i<c.pcs;i++){k=ri(1,c.u3,r);sum+=k;ks.push(k)}if(sum>n)return null;
 var s0=T==='b'?ri(0,n-sum,r):ri(0,n-1,r),at=s0;
 for(i=0;i<ks.length;i++){ops.push(saF(T,n,at%n,ks[i]));at+=ks[i]}
 var res=saF(T,n,s0,sum),near=[],far=[];
 for(k=1;k<=n;k++)if(k!==sum&&(T!=='b'||s0+k<=n))(Math.abs(k-sum)<=1||ops.some(function(f){return f.k===k})?near:far).push(saF(T,n,s0,k));
 if(T==='b')for(k=1;k<=n;k++)if(k!==sum&&s0+k>n&&n-k>=0)far.push(saF(T,n,n-k,k));
 return safin('sum',ops,res,[sh(near,r),sh(far,r)],c,r)}
var SAC='#ff8a2a';
/* 색칠한 조각의 다각형 점들(원은 7.5도마다 점). 시험(tg_test.js)이 이 그림의 path 를 다시 읽어 넓이를 잰다 */
function sapoly(f){var P=[],i;
 if(f.T==='b'){var w=92/f.n,x0=4+f.s*w,x1=x0+f.k*w;return [[x0,30],[x1,30],[x1,70],[x0,70]]}
 if(f.T==='q'){var Q=[[50,8],[92,8],[92,50],[92,92],[50,92],[8,92],[8,50],[8,8]];if(f.k===8)return Q;P=[[50,50]];for(i=0;i<=f.k;i++)P.push(Q[(f.s+i)%8]);return P}
 var a0=f.s*360/f.n,a1=a0+f.k*360/f.n,full=f.k===f.n,st=Math.ceil((a1-a0)/7.5);if(!full)P.push([50,50]);
 for(i=0;i<=(full?st-1:st);i++){var a=(a0+(a1-a0)*i/st-90)*Math.PI/180;P.push([50+44*Math.cos(a),50+44*Math.sin(a)])}return P}
function pd(P){return 'M'+P.map(function(p){return Math.round(p[0]*10)/10+' '+Math.round(p[1]*10)/10}).join('L')+'Z'}
function safig(f,g){var W=pd(sapoly(saF(f.T,f.n,0,f.n))),h='<svg viewBox="0 0 100 100">',i;
 if(g!==3)return h+'<path class="w" d="'+W+'" fill="none" stroke="#9bb7d0" stroke-width="2" stroke-dasharray="5 4"/><path class="f" d="'+pd(sapoly(f))+'" fill="'+SAC+'" stroke="#17324d" stroke-width="3" stroke-linejoin="round"/></svg>';
 h+='<path class="w" d="'+W+'" fill="#fff"/><path class="f" d="'+pd(sapoly(f))+'" fill="'+SAC+'"/><g stroke="#17324d" stroke-width="1.8">';
 for(i=1;i<=f.n;i++){if(f.T==='b'){if(i<f.n)h+='<path d="M'+(4+92*i/f.n).toFixed(1)+' 30V70"/>'}else{var a=(i*360/f.n-90)*Math.PI/180;h+='<path d="M50 50L'+(50+44*Math.cos(a)).toFixed(1)+' '+(50+44*Math.sin(a)).toFixed(1)+'"/>'}}
 return h+'</g><path d="'+W+'" fill="none" stroke="#17324d" stroke-width="2.8"/></svg>'}
function saeqn(q,g){var o=q.ops,h='',sym=q.form==='diff'?'−':'+',i,n=q.form==='miss'?2:o.length;
 for(i=0;i<n;i++){if(i)h+='<b>'+sym+'</b>';h+=o[i]?'<span class="tg-sf">'+safig(o[i],g)+'</span>':'<span class="tg-sf q">?</span>'}
 return h+'<b>=</b>'+(q.form==='miss'?'<span class="tg-sf">'+safig(o[2],g)+'</span>':'<span class="tg-sf q">?</span>')}
function nest(s,x,y,w,h){return s.replace('<svg ','<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" ')}
TG.add({id:'shapeadd',name:'도형 계산',rule:'?에 들어갈 도형은?',
 text:'반쪽 두 개를 합치면 어떤 도형이 될까요? 조각을 합치거나 빼서 ?에 들어갈 도형을 골라요. 3학년은 똑같이 나눈 조각을 합쳐요.',sub:['조각 합치기, 고르기 3개','빼기·빈칸, 고르기 4개','조각 3개, 고르기 6개'],
 std:{area:'도형과 측정 · 수와 연산',codes:'2수03-03·04, 4수01-09·10',what:'1·2학년은 조각을 합치거나 빼서 원·네모 모양을 만들어요. 3학년은 똑같이 나눈 조각을 합치면 전체의 얼마만큼인지 그림으로 알아봐요.'},
 brain:['공간 지각','조각을 머릿속에서 합치고 빼요'],
 curr:function(g){if(g===1)return {u:'초1 2학기 · 3단원 모양과 시각',c:'2수03-03·04',x:'세모·네모·동그라미 모양 만들기'};
  if(g===2)return {u:'초2 1학기 · 2단원 여러 가지 도형',c:'2수03-03·04',x:'조각으로 도형 만들기와 나누기'};
  return {u:'초3 1학기 · 분수와 소수 또는 2학기 · 분수',c:'4수01-09·10',x:'똑같이 나눈 조각, 단위분수가 몇 개'}},
 T:SA,cfg:sacfg,gen:sagen,check:sacheck,res:sares,fig:safig,goal:function(c){return c.goal},time:function(c){return Math.round(c.goal*c.per*1000)},
 demo:function(c){var g=c.g,a=g===3?saF('o',4,0,1):saF('o',8,0,4),b=g===3?saF('o',4,2,1):saF('o',8,4,4);
  return {h:'<svg viewBox="0 0 150 68">'+nest(safig(a,g),2,12,40,40)+txt(47,40,20,'+')+nest(safig(b,g),54,12,40,40)+txt(100,40,20,'=')+'<rect x="108" y="13" width="38" height="38" rx="8" fill="#fff6d6" stroke="#ffb400" stroke-width="2.5" stroke-dasharray="5 3"/>'+txt(127,41,22,'?')+'</svg>',x:'74%',y:'36%'}},
 play:function(A){var c=A.cfg,st=A.stage,it=0,cols=c.ch<=4?c.ch:3;
  st.innerHTML='<div class="tg-sq"></div><div class="tg-grid"></div>';var eq=st.firstChild,gr=st.lastChild;
  A.msg(c.g===3?'조각을 합치면 <b>얼마만큼</b>?':'<b>?</b>에 들어갈 도형을 눌러요');
  function item(){var q=A.q(),my=++it,W=Math.min(st.clientWidth||320,460);eq.innerHTML=saeqn(q,c.g);
   var F=eq.querySelectorAll('.tg-sf'),w=Math.min(84,Math.floor((W-(F.length-1)*24)/F.length));[].forEach.call(F,function(e){e.style.width=e.style.height=w+'px'});
   A.fit(gr,Math.ceil(c.ch/cols),cols,1);
   gr.innerHTML=q.ch.map(function(f){return '<div class="tg-c" role="button">'+safig(f,c.g)+'</div>'}).join('');
   [].forEach.call(gr.children,function(el,k){A.tap(el,function(){if(my!==it)return;it++;var qb=eq.querySelector('.q');if(qb){qb.innerHTML=safig(q.ch[q.ans],c.g);qb.className='tg-sf'}
    if(k===q.ans){if(!A.good(el))A.later(item,800)}else{A.bad(el,[gr.children[q.ans]]);A.later(item,1500)}})})}
  item()}});

/* =====================================================================
   게임 7. boxes 상자 세기 — 쌓인 상자(쌓기나무) 수 고르기
   높이 지도 H[x][y](바닥에서 빈틈 없이 쌓음). 보는 쪽은 +x·+y·+z. 등각 그림은 삼각형 칸으로 나뉘고, 한 칸에서는 x+y+z 가 큰 상자가 앞이다.
   공정 조건: 모든 기둥의 맨 위 상자는 윗면이 다 보인다 → 숨은 상자는 모두 '보이는 상자 밑'에 있어 '위에 상자가 있으면 아래에 반드시 있다'로만 알 수 있다.
   보이는 상자는 삼각형 2칸(면 하나) 이상 보인다(조금만 보이는 상자 없음). 1학년은 숨은 상자 0.
   ===================================================================== */
var BX={ch:[3,3,4,4,5],goal:[3,3,4,4,5],per:[12,11,10,9,8],
 tot:{1:[[3,4],[3,5],[4,6],[5,7],[6,8]],2:[[4,6],[5,7],[6,8],[7,9],[8,10]],3:[[10,12],[11,14],[12,16],[14,18],[16,20]]},
 hid:{1:[[0,0],[0,0],[0,0],[0,0],[0,0]],2:[[1,1],[1,2],[1,2],[1,3],[2,3]],3:[[0,2],[1,3],[1,4],[2,5],[2,6]]},
 dim:{1:[[3,1],[4,1],[3,2],[4,2],[4,2]],2:[[2,2],[3,2],[3,2],[3,3],[3,3]],3:[[3,3],[3,3],[4,3],[4,3],[4,4]]},hmax:{1:[2,2,3,3,3],2:[3,3,3,3,3],3:[3,3,4,4,4]}};
function bxcfg(t,g,pan){var d=BX.dim[g][t];return {t:t,g:g,pan:pan,W:d[0],D:d[1],hmax:BX.hmax[g][t],tot:BX.tot[g][t],hid:BX.hid[g][t],ch:BX.ch[t],goal:BX.goal[t],per:BX.per[t]+(g===3?3:g===2?1:0),
 rule:g===1?'상자는 모두 몇 개?':'숨은 상자도 세어요!'}}
/* 삼각형 6칸의 무게중심(가로 u×6, 세로 v×6). 0·1 윗면, 2·3 오른면(+x), 4·5 왼면(+y) */
var BT=[[2,-3],[-2,-3],[4,0],[2,3],[-2,3],[-4,0]];
function bxcubes(H){var L=[],x,y,z;for(x=0;x<H.length;x++)for(y=0;y<H[x].length;y++)for(z=0;z<H[x][y];z++)L.push([x,y,z]);return L}
function bxvis(H){var cs=bxcubes(H),own={};
 cs.forEach(function(c,i){var U=6*(c[0]-c[1]),V=3*(c[0]+c[1])-6*c[2],d=c[0]+c[1]+c[2];BT.forEach(function(t,j){var k=(U+t[0])+','+(V+t[1]),o=own[k];if(!o||d>o.d)own[k]={d:d,i:i,j:j}})});
 var vis=cs.map(function(){return []});for(var k in own)vis[own[k].i].push(own[k].j);return {cubes:cs,vis:vis}}
function bxstat(H){var v=bxvis(H),hid=0,ok=true;
 v.cubes.forEach(function(c,i){var n=v.vis[i].length,top=c[2]===H[c[0]][c[1]]-1;if(!n)hid++;else if(n<2)ok=false;
  if(top&&!(v.vis[i].indexOf(0)>=0&&v.vis[i].indexOf(1)>=0))ok=false;if(!n&&top)ok=false});
 return {n:v.cubes.length,hid:hid,ok:ok}}
function bxconn(H){var W=H.length,D=H[0].length,seen={},st=[],cnt=0,all=0,x,y;
 for(x=0;x<W;x++)for(y=0;y<D;y++)if(H[x][y]){all++;if(!st.length){st.push([x,y]);seen[x+','+y]=1}}
 while(st.length){var p=st.pop();cnt++;[[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){var a=p[0]+d[0],b=p[1]+d[1];if(a>=0&&b>=0&&a<W&&b<D&&H[a][b]&&!seen[a+','+b]){seen[a+','+b]=1;st.push([a,b])}})}
 return all>0&&cnt===all}
function bxgen(c,r){r=r||Math.random;
 for(var tries=0;tries<600;tries++){var H=[],x,y,n=0,want=ri(c.tot[0],c.tot[1],r);for(x=0;x<c.W;x++){H.push([]);for(y=0;y<c.D;y++)H[x].push(0)}
  /* 앞(큰 x+y)에서 뒤로: 앞 기둥보다 낮지 않게(윗면이 가려지지 않게), 가끔 빈 칸 */
  for(var s=c.W+c.D-2;s>=0;s--)for(x=Math.min(s,c.W-1);x>=0&&s-x<c.D;x--){y=s-x;var lo=Math.max(x+1<c.W?H[x+1][y]:0,y+1<c.D?H[x][y+1]:0);
   H[x][y]=lo===0&&r()<.3?0:ri(Math.max(lo,1),c.hmax,r)}
  for(x=0;x<c.W;x++)for(y=0;y<c.D;y++)n+=H[x][y];
  /* 개수가 많으면 앞쪽 기둥부터 하나씩 덜어 내기 */
  for(var g2=0;n>want&&g2<200;g2++){x=ri(0,c.W-1,r);y=ri(0,c.D-1,r);var nb=Math.max(x+1<c.W?H[x+1][y]:0,y+1<c.D?H[x][y+1]:0);if(H[x][y]>nb){H[x][y]--;n--}}
  if(n<c.tot[0]||n>c.tot[1]||!bxconn(H))continue;var s2=bxstat(H);if(!s2.ok||s2.hid<c.hid[0]||s2.hid>c.hid[1])continue;
  var q={H:H,n:n,hid:s2.hid};q.ch=bxch(q,c,r);q.ans=q.ch.indexOf(n);if(bxcheck(q,c))return q}
 return null}
function bxch(q,c,r){var n=q.n,L=[],C=(q.hid?[n-q.hid]:[]).concat(sh([n+1,n-1,n+2,n-2],r),[n+3,n-3]);
 C.forEach(function(v){if(L.length<c.ch-1&&v>0&&v!==n&&L.indexOf(v)<0)L.push(v)});return sh(L.concat([n]),r)}
function bxcheck(q,c){if(!q||!q.H||q.H.length!==c.W||!bxconn(q.H))return false;var s=bxstat(q.H),i,u={};
 if(!s.ok||s.n!==q.n||s.hid!==q.hid||q.n<c.tot[0]||q.n>c.tot[1]||s.hid<c.hid[0]||s.hid>c.hid[1])return false;
 if(!q.H.every(function(a){return a.length===c.D&&a.every(function(h){return h>=0&&h<=c.hmax})}))return false;
 if(q.ch.length!==c.ch||q.ch[q.ans]!==q.n)return false;for(i=0;i<q.ch.length;i++){if(u[q.ch[i]]||q.ch[i]<1)return false;u[q.ch[i]]=1}return true}
/* 등각 그림: 바닥 칸 → 상자(x+y+z 작은 것부터, 뒤에서 앞으로). 상자마다 <g class="cb" data-p="x,y,z"> 하나 */
function bxsvg(H){var S=20,K=.866,X0=1e9,X1=-1e9,Y0=1e9,Y1=-1e9,h='',W=H.length,D=H[0].length,x,y;
 function poly(a){return 'M'+a.map(function(p){var u=(p[0]-p[1])*S*K,v=(p[0]+p[1])*S/2-p[2]*S;X0=Math.min(X0,u);X1=Math.max(X1,u);Y0=Math.min(Y0,v);Y1=Math.max(Y1,v);return u.toFixed(1)+' '+v.toFixed(1)}).join('L')+'Z'}
 for(x=0;x<W;x++)for(y=0;y<D;y++)h+='<path d="'+poly([[x,y,0],[x+1,y,0],[x+1,y+1,0],[x,y+1,0]])+'" fill="#e8eff6" stroke="#b6c8d8"/>';
 bxcubes(H).sort(function(a,b){return (a[0]+a[1]+a[2])-(b[0]+b[1]+b[2])}).forEach(function(c){var a=c[0],b=c[1],z=c[2];
  h+='<g class="cb" data-p="'+c.join()+'"><path d="'+poly([[a,b,z+1],[a+1,b,z+1],[a+1,b+1,z+1],[a,b+1,z+1]])+'" fill="#ffe2b8"/><path d="'+poly([[a+1,b,z],[a+1,b+1,z],[a+1,b+1,z+1],[a+1,b,z+1]])+'" fill="#d98b45"/><path d="'+poly([[a,b+1,z],[a+1,b+1,z],[a+1,b+1,z+1],[a,b+1,z+1]])+'" fill="#f0aa62"/></g>'});
 return '<svg viewBox="'+[(X0-3).toFixed(1),(Y0-3).toFixed(1),(X1-X0+6).toFixed(1),(Y1-Y0+6).toFixed(1)].join(' ')+'"><g stroke="#6b3f17" stroke-width="1.4" stroke-linejoin="round">'+h+'</g></svg>'}
TG.add({id:'boxes',name:'상자 세기',rule:'상자는 모두 몇 개?',
 text:'쌓인 상자가 모두 몇 개인지 골라요. 2·3학년은 위 상자를 받치는 숨은 상자도 세어요.',sub:['3~5개, 고르기 3개','숨은 상자 1~2개','10~20개, 고르기 5개'],
 std:{area:'도형과 측정',codes:'2수03-02',what:'쌓기나무처럼 쌓인 상자를 세어요. 위에 상자가 있으면 그 밑에도 반드시 상자가 있다는 생각으로 숨은 상자까지 세어요.'},
 brain:['공간 지각','보이지 않는 상자까지 생각해서 세어요'],
 curr:function(g){return g<3?{u:'초2 1학기 · 2단원 여러 가지 도형',c:'2수03-02',x:g===1?'쌓기나무 모양, 1학년은 미리 보기':'쌓기나무로 만든 모양'}:
  {u:'초2 1학기 · 2단원 여러 가지 도형',c:'2수03-02',x:'숨은 쌓기나무 세기는 6학년(6수03-09) 맛보기'}},
 T:BX,cfg:bxcfg,gen:bxgen,check:bxcheck,stat:bxstat,svg:bxsvg,goal:function(c){return c.goal},time:function(c){return c.goal*c.per*1000},
 demo:function(){var h='<svg viewBox="0 0 150 68">'+nest(bxsvg([[2],[1]]),4,2,64,64),i;
  for(i=0;i<3;i++)h+='<rect x="'+(76+i*24)+'" y="22" width="20" height="26" rx="5" fill="#fff" stroke="#bcdcf5" stroke-width="2"/>'+txt(86+i*24,41,15,[2,3,4][i]);return {h:h+'</svg>',x:'60%',y:'40%'}},
 play:function(A){var c=A.cfg,st=A.stage,it=0;
  st.innerHTML='<div class="tg-bxp"></div><div class="tg-grid"></div>';var pic=st.firstChild,gr=st.lastChild,W=Math.min(st.clientWidth||320,460);
  gr.style.gridTemplateColumns='repeat('+c.ch+','+Math.min(84,Math.floor((W-6*(c.ch-1))/c.ch))+'px)';gr.style.gridAutoRows='62px';
  A.msg(c.g===1?'상자를 <b>모두</b> 세어요':'<b>숨은 상자</b>도 세어요');
  function item(){var q=A.q(),my=++it;pic.innerHTML=bxsvg(q.H);
   gr.innerHTML=q.ch.map(function(v){return '<div class="tg-c tg-num" role="button">'+v+'</div>'}).join('');
   [].forEach.call(gr.children,function(el,k){A.tap(el,function(){if(my!==it)return;it++;if(q.hid)A.msg('숨은 상자 <b>'+q.hid+'</b>개까지 '+q.n+'개');
    if(k===q.ans){if(!A.good(el))A.later(item,q.hid?1300:800)}else{A.bad(el,[gr.children[q.ans]]);A.later(item,1800)}})})}
  item()}});

CSS+='\n'+[
'.tg-trw{position:relative;margin:0 auto}.tg-trw>.tg-grid{position:absolute;left:0;top:0}.tg-trl{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none}',
'.tg-tk,.tg-bu{position:absolute;left:0;top:0;display:flex;align-items:center;justify-content:center;pointer-events:none}',
'.tg-tk{transition:transform var(--hop) ease-in-out}.tg-tk:first-child{z-index:2}.tg-tk .hero{width:76%;height:76%}.tg-tk.hop .hero{animation:tgHop var(--hop) ease-in-out}@keyframes tgHop{50%{transform:translateY(-28%)}}',
'.tg-tk.real:before{content:"";position:absolute;left:5%;top:5%;right:5%;bottom:5%;border:4px solid #ffb400;border-radius:50%;box-sizing:border-box}',
'.tg-tk.real:after{content:"진짜!";position:absolute;top:-6px;left:50%;transform:translateX(-50%);font-family:var(--disp);font-size:15px;background:#e5484d;color:#fff;border-radius:999px;padding:0 8px;white-space:nowrap}',
'.tg-bu{opacity:1}.tg-bu.on{opacity:1}.tg-bu svg{width:92%;height:92%;transform:scale(.5);transform-origin:50% 96%;transition:transform .3s ease-out}.tg-bu.on svg{transform:none}',
'.tg-sq{display:flex;align-items:center;justify-content:center;gap:2px;font-family:var(--disp);font-size:28px;color:#17324d}.tg-sq b{font-weight:400;width:20px;text-align:center}',
'.tg-sf{display:flex;background:#fff;border:2.5px solid #bcdcf5;border-radius:12px;box-sizing:border-box;padding:3px}.tg-sf svg{width:100%;height:100%}',
'.tg-sf.q{border:3px dashed #ffb400;background:#fff6d6;align-items:center;justify-content:center;font-size:34px;color:#e5484d}',
'.tg-bxp{width:min(100%,330px);height:min(36vh,250px);background:#fff;border:2.5px solid #bcdcf5;border-radius:16px;display:flex;align-items:center;justify-content:center;padding:6px;box-sizing:border-box}.tg-bxp svg{width:100%;height:100%}',
'.tg-num{font-family:var(--disp);font-size:34px;color:#17324d}',
'@media(max-height:680px){.tg-bxp{height:min(33vh,215px)}.tg-sq{font-size:24px}}'].join('\n');

/* 앱에 붙이기: index.html 이 TG.host 를 만들어 두었을 때만 */
if(TG.host&&W.document)install();
})(typeof window!=='undefined'?window:this);
