/* 생각 퍼즐(사고력 퍼즐) 7종 — 2026-12-13 대표 결정.
   성냥개비 식 고치기 · 물통 옮겨 담기 · 강 건너기 · 하노이 탑 · 참말·거짓말(범인 찾기) · 줄 세우기 추리 · 돌 가져가기
   - 메인 '생각 퍼즐' 방: 유형마다 1~10단계(한 판 3문제, 2문제 이상 풀면 다음 단계 열림). 저장 P.think[유형]={lv 열린 단계, st{단계:별}}
   - 랑파리움 1~3층 후보: 한 판 1문제 맛보기. 풀이를 보면 그 칸은 실패.
   - 시간 막대·하트 없음. 틀리면 무엇이 틀렸는지 보여 주고 다시. 힌트 3단계 뒤 '풀이 보기'.
   - 고전 퍼즐은 '고전 퍼즐' 표기, 숫자·그림·등장인물은 자체 제작. 비상모드(이랑이 특훈) 대상 아님.
   index.html 은 script 한 줄 + start() 분기 한 줄 + 홈 카드만. */
(function(){
var H=window.TG&&TG.host;if(!H)return;
var $=function(s){return document.querySelector(s)};
function rnd(a,b){return a+Math.floor(Math.random()*(b-a+1))}
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function P(){return H.P}
/*판을 나가면 index의 clearTimers가 지우도록 later 사용*/function LT(f,ms){return H.later?H.later(f,ms):setTimeout(f,ms)}
function store(id){var p=P();if(!p)return {lv:1,st:{}};p.think=p.think||{};return p.think[id]||(p.think[id]={lv:1,st:{}})}


var CSS='.tkw{display:flex;flex-direction:column;gap:8px;width:100%}.tkstage{min-height:230px}.tkbar{display:flex;gap:8px;justify-content:center}.tkbar button{font-family:var(--disp);font-size:18px;border:0;border-radius:14px;padding:8px 14px;background:#ffd43b;color:#5a3d00;box-shadow:0 3px 0 #e0a800}.tkbar button.no{background:#e7f1fb;color:#2b5a85;box-shadow:0 3px 0 #bcdcf5}.tkbar button:disabled{opacity:.45}.tksrc{font-size:12px;color:#7a8ea3;text-align:center;margin:0}.tkgoal{font-size:16px;margin:0 0 8px;text-align:center;line-height:1.45}.tksmall{font-size:13px;color:#5d7389;text-align:center;margin:4px 0}.hint,.tkw .hint{outline:4px solid #ffd43b!important;outline-offset:2px;animation:tkbl 1s infinite}@keyframes tkbl{50%{outline-color:#ffa94d}}'+
'.mtwrap{background:#2f3e2c;border-radius:16px;padding:14px 8px}.mtsvg{width:100%;max-height:150px;display:block}.mtst{stroke:#f6d7a7;stroke-width:6;stroke-linecap:round}.mtst.sel{stroke:#ffd43b;stroke-width:8}.mtst.hint{stroke:#ffd43b}.mthead{fill:#e5484d}.mtslot{stroke:rgba(255,255,255,.12);stroke-width:5;stroke-linecap:round;stroke-dasharray:3 5}.mtslot.can{stroke:rgba(255,255,255,.35)}.mtslot.hint{stroke:#ffd43b;stroke-dasharray:none}.mteq{stroke:#cfd8c9;stroke-width:6;stroke-linecap:round}.mthit{stroke:transparent;stroke-width:16;cursor:pointer}.mtblink .mtst{animation:mtb 0.8s infinite}@keyframes mtb{50%{stroke:#ffd43b}}'+
'.jgrow{display:flex;gap:18px;justify-content:center;align-items:flex-end}.jg{display:flex;flex-direction:column;align-items:center;gap:4px}.jgc{position:relative;width:78px;border:4px solid #4a7bb7;border-top:0;border-radius:0 0 16px 16px;background:#f4faff;overflow:hidden}.jgc b{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(#6cc3ff,#2b8de9);transition:height .35s}.jgc i{position:absolute;left:0;width:12px;border-top:2px solid #4a7bb7}.jgc span{position:absolute;top:4px;left:0;right:0;text-align:center;font-family:var(--disp);font-size:20px;color:#17324d;z-index:1}.jgb{display:flex;flex-direction:column;gap:5px}.jgb button{font-family:var(--disp);font-size:16px;border:0;border-radius:12px;padding:6px 10px;background:#e7f1fb;color:#1f4f80;box-shadow:0 2px 0 #bcdcf5}'+
'.rvrow{display:grid;grid-template-columns:1fr 1.25fr 1fr;gap:6px;align-items:stretch}.rvbank{background:#dff3d0;border-radius:14px;padding:6px;display:flex;flex-direction:column;gap:6px;align-items:center;min-height:170px}.rvriver{background:linear-gradient(#a5d8ff,#74c0fc);border-radius:14px;display:flex;flex-direction:column;justify-content:space-between;align-items:stretch;padding:6px}.rvboat{display:flex;gap:2px;align-items:center;background:#b5835a;border-radius:6px 6px 30px 30px;padding:4px 6px;min-height:52px;align-self:flex-start;transition:align-self .3s}.rvboat.r{align-self:flex-end}.rvme{font-size:26px}.rvit{font-size:28px;line-height:1;border:0;background:#fff;border-radius:12px;padding:4px 6px;display:flex;flex-direction:column;align-items:center;box-shadow:0 2px 0 #c5d9b5}.rvit small{font-size:11px;color:#3b5a2a}.rvit.inb{padding:2px 4px;font-size:24px}.rvgo{font-family:var(--disp);font-size:17px;border:0;border-radius:12px;padding:8px 4px;background:#1c7ed6;color:#fff;box-shadow:0 3px 0 #1864ab}'+
'.hnrow{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.hnp{position:relative;height:190px;border:0;background:#fff5e6;border-radius:14px;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;padding:0 0 22px}.hnp.goal{background:#e6fcf5}.hnp.hfrom{outline:4px solid #51cf66}.hnp.hto{outline:4px solid #ffd43b}.hnstick{position:absolute;bottom:22px;top:22px;width:8px;background:#a07a52;border-radius:4px;left:calc(50% - 4px)}.hnds{position:relative;width:100%;display:flex;flex-direction:column;align-items:center;gap:2px}.hnds i{display:block;height:20px;border-radius:10px;box-shadow:inset 0 -3px 0 rgba(0,0,0,.18)}.hnds i.sel{transform:translateY(-14px)}.hnp small{position:absolute;bottom:2px;font-size:12px;color:#5d7389}'+
'.lyrow{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}.lyp{display:flex;flex-direction:column;align-items:center;gap:6px;max-width:33%;min-width:0;flex:1 1 0;border-radius:14px;padding:4px}.lyrow.n4 .lyp{flex:0 0 46%;max-width:46%}.lyp.liar .lyb{border-color:#ff8787;background:#fff5f5}.lyp.liar .lyb::after{content:"늘 거짓말";position:absolute;top:-11px;right:-4px;background:#ff6b6b;color:#fff;font-size:10px;border-radius:8px;padding:0 5px}.lyp.bad{background:#ffe3e3}.lyb{background:#fff;border:3px solid #bcdcf5;border-radius:16px;padding:6px;font-size:14px;width:100%;box-sizing:border-box;justify-content:center;font-weight:700;text-align:center;position:relative;min-height:58px;display:flex;align-items:center}.lyf{font-size:40px;line-height:1;border:0;background:#fff3d1;border-radius:18px;padding:8px 12px;display:flex;flex-direction:column;align-items:center;box-shadow:0 3px 0 #f0d58a}.lyf small{font-size:13px;color:#7a5b00}'+
'.lnc{margin:0 0 10px;padding:8px 8px 8px 26px;background:#fff;border-radius:14px;font-size:15px;line-height:1.6}.lnc li.bad{color:#e03131;font-weight:700}.lnline{display:flex;gap:6px;align-items:center;justify-content:center}.lnline>span{font-size:13px;color:#5d7389}.lns{width:64px;height:72px;border:3px dashed #9cc4e8;border-radius:14px;background:#f4faff;font-size:32px;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1}.lns small,.lna small{font-size:11px;color:#3e5a75}.lns em{font-style:normal;color:#9cb3c9;font-size:18px}.lnpool{display:flex;gap:8px;justify-content:center;margin:10px 0;min-height:60px}.lna{font-size:32px;line-height:1;border:0;background:#fff3d1;border-radius:14px;padding:6px 8px;display:flex;flex-direction:column;align-items:center;box-shadow:0 3px 0 #f0d58a}.lna.sel{outline:4px solid #1c7ed6;transform:translateY(-4px)}.lnok{display:block;margin:0 auto;font-family:var(--disp);font-size:19px;border:0;border-radius:14px;padding:9px 18px;background:#27ae60;color:#fff;box-shadow:0 3px 0 #1e8449}'+
'.nmleft{text-align:center;font-family:var(--disp);font-size:20px}.nmleft.big b{font-size:34px;color:#e8590c}.nmrow{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:8px 0;min-height:40px}.nms{width:30px;height:26px;border-radius:45% 55% 50% 50%;background:radial-gradient(circle at 35% 30%,#ced4da,#868e96);box-shadow:0 2px 0 #495057}.nmbtn{display:flex;gap:8px;justify-content:center}.nmb{font-family:var(--disp);font-size:20px;border:0;border-radius:14px;padding:8px 16px;background:#ffd43b;color:#5a3d00;box-shadow:0 3px 0 #e0a800}.nmb:disabled{opacity:.4}'+
'.tkroom{background:#fff;border-radius:16px;padding:10px;margin:0 0 10px;box-shadow:0 2px 0 #d5e9fa}.tkrh{display:grid;grid-template-columns:auto 1fr;column-gap:8px;align-items:center}.tkrh .tkic{grid-row:span 2;font-size:30px}.tkrh b{font-family:var(--disp);font-weight:400;font-size:20px}.tkrh small{font-size:13px;color:#5d7389;line-height:1.35}.tklvs{display:grid;grid-template-columns:repeat(10,1fr);gap:4px;margin-top:8px}.tklvb{border:0;border-radius:10px;padding:7px 0;font-weight:800;font-size:15px;background:#e7f1fb;color:#1f4f80}.tklvb.st1{background:#fff3bf}.tklvb.st2{background:#ffe066}.tklvb.st3{background:#fcc419;color:#5a3d00}.tklvb.lock{background:#f1f3f5;color:#adb5bd}';
var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);

function JS(w,a,b){var c=w.charCodeAt(w.length-1);return w+((c>=0xAC00&&c<=0xD7A3&&(c-0xAC00)%28)?a:b)}
/* ---------- 1. 성냥개비 식 고치기 ---------- */
var SEG={0:'abcdef',1:'bc',2:'abged',3:'abgcd',4:'fgbc',5:'afgcd',6:'afgedc',7:'abc',8:'abcdefg',9:'abcdfg'};
var DIG={};Object.keys(SEG).forEach(function(d){DIG[SEG[d].split('').sort().join('')]=+d});
var SXY={a:[12,6,48,6],b:[52,10,52,46],c:[52,54,52,90],d:[12,94,48,94],e:[8,54,8,90],f:[8,10,8,46],g:[12,50,48,50]};
var OXY={h:[8,50,42,50],v:[25,33,25,67]};
function mtChars(eq){var out=[];function num(n){String(n).split('').forEach(function(d){out.push({t:'d',s:SEG[d].split('')})})}
 num(eq.a);out.push({t:'o',s:eq.op==='+'?['h','v']:['h']});num(eq.b);out.push({t:'eq',s:[]});num(eq.c);return out}
function mtSlots(ch){return ch.t==='d'?'abcdefg'.split(''):ch.t==='o'?['h','v']:[]}
function mtRead(chars){var str='';for(var i=0;i<chars.length;i++){var c=chars[i];if(c.t==='d'){var k=c.s.slice().sort().join('');if(!(k in DIG))return null;str+=DIG[k]}else if(c.t==='o'){var o=c.s.slice().sort().join('');if(o==='h')str+='-';else if(o==='hv')str+='+';else return null}else str+='='}
 var m=/^(\d+)([+\-])(\d+)=(\d+)$/.exec(str);if(!m)return null;if([m[1],m[3],m[4]].some(function(x){return x.length>1&&x[0]==='0'}))return null;return {a:+m[1],op:m[2],b:+m[3],c:+m[4],str:str}}
function mtTrue(r){return r&&(r.op==='+'?r.a+r.b:r.a-r.b)===r.c}
function mtMoves(chars){var mv=[];chars.forEach(function(c,i){c.s.forEach(function(sg){chars.forEach(function(d,j){mtSlots(d).forEach(function(sl){if(d.s.indexOf(sl)>=0)return;if(i===j&&sl===sg)return;mv.push([i,sg,j,sl])})})})});return mv}
function mtApply(chars,m){var c=JSON.parse(JSON.stringify(chars));c[m[0]].s=c[m[0]].s.filter(function(x){return x!==m[1]});c[m[2]].s.push(m[3]);return c}
function mtMake(lv){
 for(var t=0;t<400;t++){var two=lv>=6,op=lv<=0||Math.random()<.5?'+':'-',a,b,c;
  if(!two){a=rnd(lv<=0?1:0,lv<=0?5:9);b=rnd(lv<=0?1:0,lv<=0?4:9);c=op==='+'?a+b:a-b;if(c<0||c>9)continue}else{a=rnd(lv>=8?10:1,lv>=8?30:9);b=rnd(1,9);c=op==='+'?a+b:a-b;if(c<10||c>99)continue}
  var base=mtChars({a:a,op:op,b:b,c:c}),cand=[];
  mtMoves(base).forEach(function(m){if(lv<=2&&m[0]!==m[2])return;if(lv<=0&&m[0]!==base.length-1)return;/*가장 쉬운 단계: 답 숫자 안에서만 옮김*/if(lv>=3&&lv<=5&&Math.random()<.3&&m[0]===m[2])return;var v=mtApply(base,m),r=mtRead(v);if(r&&!mtTrue(r))cand.push({chars:v,undo:[m[2],m[3],m[0],m[1]]})});
  if(!cand.length)continue;var p=pick(cand);return {chars:p.chars,sol:p.undo,lv:lv}}
 return {chars:mtChars({a:5,op:'+',b:3,c:9}).map(function(c,i){return c}),sol:null,lv:lv}}
function mtMount(el,pz,api){
 var chars=JSON.parse(JSON.stringify(pz.chars)),orig=JSON.parse(JSON.stringify(pz.chars)),sel=null,busy=false,hl=null;
 if(!pz.sol){var ok=mtMoves(chars).filter(function(m){return mtTrue(mtRead(mtApply(chars,m)))});pz.sol=ok[0]}
 function draw(){var x=0,h='';chars.forEach(function(c,i){var w=c.t==='d'?60:50;h+='<g transform="translate('+x+',0)"'+(hl&&hl.ch===i?' class="mtblink"':'')+'>';
   if(c.t==='eq')h+='<line x1="8" y1="42" x2="42" y2="42" class="mteq"/><line x1="8" y1="58" x2="42" y2="58" class="mteq"/>';
   else mtSlots(c).forEach(function(sl){var q=(c.t==='d'?SXY:OXY)[sl],on=c.s.indexOf(sl)>=0,cls=on?'mtst'+(sel&&sel[0]===i&&sel[1]===sl?' sel':'')+(hl&&hl.from&&hl.from[0]===i&&hl.from[1]===sl?' hint':''):'mtslot'+(sel?' can':'')+(hl&&hl.to&&hl.to[0]===i&&hl.to[1]===sl?' hint':'');
    h+='<line x1="'+q[0]+'" y1="'+q[1]+'" x2="'+q[2]+'" y2="'+q[3]+'" class="'+cls+'"/>'+(on?'<circle cx="'+q[0]+'" cy="'+q[1]+'" r="3.6" class="mthead"/>':'')+'<line x1="'+q[0]+'" y1="'+q[1]+'" x2="'+q[2]+'" y2="'+q[3]+'" class="mthit" data-i="'+i+'" data-s="'+sl+'"/>'});
   h+='</g>';x+=w+6});
  el.innerHTML='<div class="mtwrap"><svg viewBox="-4 -4 '+(x+4)+' 108" class="mtsvg">'+h+'</svg></div>';
  el.querySelectorAll('.mthit').forEach(function(n){n.addEventListener('click',function(){tap(+n.dataset.i,n.dataset.s)})})}
 function tap(i,sl){if(busy)return;var on=chars[i].s.indexOf(sl)>=0;
  if(on){sel=(sel&&sel[0]===i&&sel[1]===sl)?null:[i,sl];api.msg(sel?'빈 자리를 눌러 성냥개비를 놓아요':'성냥개비 하나를 눌러 집어요');draw();return}
  if(!sel){api.msg('먼저 옮길 성냥개비를 눌러요');return}
  chars=mtApply(chars,[sel[0],sel[1],i,sl]);sel=null;api.move();draw();
  var r=mtRead(chars);if(mtTrue(r)){busy=true;api.solve();return}
  busy=true;api.wrong(r?'식이 '+r.str.replace('-','−')+' 이 되어 아직 틀려요. 다시 해 봐요!':'숫자 모양이 아니에요. 다시 해 봐요!');LT(function(){chars=JSON.parse(JSON.stringify(orig));busy=false;draw()},1300)}
 draw();api.msg('성냥개비 1개만 옮겨서 식을 맞게 고쳐요');
 return {hint:function(k){var s=pz.sol;if(!s)return '';if(k===1)return '성냥개비는 딱 1개만 옮겨요. 어느 숫자(기호)가 틀렸을지 찾아봐요.';if(k===2){hl={ch:s[0]};draw();return '반짝이는 곳에서 성냥개비를 하나 빼요.'}hl={from:[s[0],s[1]],to:[s[2],s[3]]};draw();return '노란 성냥개비를 노란 빈자리로 옮겨요.'},
  show:function(){var s=pz.sol;chars=JSON.parse(JSON.stringify(orig));if(s)chars=mtApply(chars,s);hl=null;sel=null;busy=true;draw();var r=mtRead(chars);return '이렇게 옮기면 '+(r?r.str.replace('-','−'):'')+' 로 맞아요.'},
  reset:function(){chars=JSON.parse(JSON.stringify(orig));sel=null;hl=null;busy=false;draw()}}}

/* ---------- 2. 물통 옮겨 담기 ---------- */
var JUGS=[null,[2,3],[2,3],[3,4],[3,5],[3,5],[4,5],[3,7],[4,7],[5,7],[5,8]];
function jgNext(s,C){var o=[],A=C[0],B=C[1];o.push([[A,s[1]],'f0'],[[s[0],B],'f1'],[[0,s[1]],'e0'],[[s[0],0],'e1']);var t=Math.min(s[0],B-s[1]);o.push([[s[0]-t,s[1]+t],'p01']);t=Math.min(s[1],A-s[0]);o.push([[s[0]+t,s[1]-t],'p10']);return o}
function jgBfs(C,from,T){var k=function(s){return s[0]+','+s[1]},D={},Q=[from];D[k(from)]={p:null,m:null,d:0};while(Q.length){var s=Q.shift();if(s[0]===T||s[1]===T){var path=[],c=k(s);while(D[c].p){path.unshift(D[c].m);c=D[c].p}return path}jgNext(s,C).forEach(function(n){var nk=k(n[0]);if(!(nk in D)){D[nk]={p:k(s),m:n[1],d:D[k(s)].d+1};Q.push(n[0])}})}return null}
function jgMake(lv){var C=JUGS[lv]||[3,5],c=[];for(var T=1;T<=Math.max(C[0],C[1])+0;T++){if(T===C[0]||T===C[1])continue;var p=jgBfs(C,[0,0],T);if(p)c.push({T:T,n:p.length})}c.sort(function(a,b){return a.n-b.n});var x=lv===4?c[0]:c[c.length-1];/*같은 통이면 앞 단계가 쉬운 양*/if(!x)x={T:1,n:2};return {C:C,T:x.T,min:x.n,lv:lv}}
var JGW={f0:'왼쪽 통을 가득 채워요',f1:'오른쪽 통을 가득 채워요',e0:'왼쪽 통을 비워요',e1:'오른쪽 통을 비워요',p01:'왼쪽 통 물을 오른쪽 통에 부어요',p10:'오른쪽 통 물을 왼쪽 통에 부어요'};
function jgMount(el,pz,api){var C=pz.C,s=[0,0],busy=false,hl='';
 function draw(){function jug(i){var cap=C[i],h=Math.round(s[i]/cap*100),mk='';for(var j=1;j<cap;j++)mk+='<i style="bottom:'+(j/cap*100)+'%"></i>';
   return '<div class="jg"><div class="jgc" style="height:'+(60+cap*16)+'px">'+mk+'<b style="height:'+h+'%"></b><span>'+s[i]+'L</span></div><small>'+cap+'L 통</small><div class="jgb"><button data-m="f'+i+'" class="'+(hl==='f'+i?'hint':'')+'">채우기</button><button data-m="e'+i+'" class="'+(hl==='e'+i?'hint':'')+'">비우기</button><button data-m="'+(i?'p10':'p01')+'" class="'+(hl===(i?'p10':'p01')?'hint':'')+'">'+(i?'◀ 붓기':'붓기 ▶')+'</button></div></div>'}
  el.innerHTML='<div class="jgw"><p class="tkgoal">어느 통이든 물을 <b>'+pz.T+'L</b> 만들어요</p><div class="jgrow">'+jug(0)+jug(1)+'</div></div>';
  el.querySelectorAll('.jgb button').forEach(function(b){b.onclick=function(){if(busy)return;act(b.dataset.m)}})}
 function act(m){var n=jgNext(s,C).filter(function(x){return x[1]===m})[0];if(!n)return;if(n[0][0]===s[0]&&n[0][1]===s[1]){api.msg('바뀌는 게 없어요. 다른 걸 해 봐요');return}s=n[0];hl='';api.move();draw();if(s[0]===pz.T||s[1]===pz.T){busy=true;api.solve()}}
 draw();api.msg('채우기·비우기·붓기로 '+pz.T+'L를 만들어요 (가장 적게: '+pz.min+'번)');
 return {hint:function(k){var p=jgBfs(C,s,pz.T)||[];if(!p.length)return '';if(k===1&&s[0]===0&&s[1]===0){hl=p[0];draw();return '먼저 '+JGW[p[0]]+'.'}if(k<=2){hl=p[0];draw();return '다음엔 '+JGW[p[0]]+'.'}return '이 순서대로 해요: '+p.map(function(m,i){return (i+1)+') '+JGW[m]}).join(' ')},
  show:function(){var p=jgBfs(C,s,pz.T)||[],i=0;busy=true;(function go(){if(i>=p.length)return;var n=jgNext(s,C).filter(function(x){return x[1]===p[i]})[0];s=n[0];hl=p[i];draw();i++;LT(go,650)})();return '이렇게 하면 돼요: '+p.map(function(m){return JGW[m]}).join(' → ')},
  reset:function(){s=[0,0];hl='';busy=false;draw()}}}

/* ---------- 3. 강 건너기 ---------- */
var RSETS=[[['🦊','여우'],['🐔','닭'],['🥕','당근']],[['🐱','고양이'],['🐭','쥐'],['🧀','치즈']],[['🐶','강아지'],['🐰','토끼'],['🥬','배추']]];
function rvSolve(n,X,cap,from){var k=function(s){return s.join('')},start=from||Array(n+1).fill(0),goal=Array(n+1).fill(1).join(''),D={},Q=[start];D[k(start)]={p:null,m:null};
 function safe(s){for(var e=0;e<X.length;e++){var a=X[e][0],b=X[e][1];if(s[a]===s[b]&&s[a]!==s[n])return false}return true}
 function subsets(idx){var out=[[]];idx.forEach(function(i){out.slice().forEach(function(o){if(o.length<cap)out.push(o.concat([i]))})});return out}
 while(Q.length){var s=Q.shift();if(k(s)===goal){var path=[],c=k(s);while(D[c].p){path.unshift(D[c].m);c=D[c].p}return path}
  var side=s[n],here=[];for(var i=0;i<n;i++)if(s[i]===side)here.push(i);
  subsets(here).forEach(function(sub){var t=s.slice();t[n]=1-side;sub.forEach(function(i){t[i]=1-side});if(!safe(t))return;var tk=k(t);if(!(tk in D)){D[tk]={p:k(s),m:sub};Q.push(t)}})}return null}
function rvMake(lv){if(lv===1){var S=pick(RSETS);return {it:[S[1],S[2]],X:[[0,1]],cap:1,lv:lv,src:1}}
 if(lv<=5){var S2=RSETS[(lv-2)%3];var it=[S2[0],S2[1],S2[2]];return {it:it,X:[[0,1],[1,2]],cap:1,lv:lv,src:1}}
 var pool=[['🦊','여우'],['🐔','닭'],['🥕','당근'],['🐱','고양이'],['🐭','쥐'],['🧀','치즈'],['🐶','강아지'],['🦴','뼈다귀']];
 for(var t=0;t<300;t++){var n=4,its=shuffle(pool).slice(0,n),X=[],pairs=[];for(var a=0;a<n;a++)for(var b=a+1;b<n;b++)pairs.push([a,b]);X=shuffle(pairs).slice(0,lv>=8?4:3);var cap=lv>=9?1:2;var p=rvSolve(n,X,cap);if(p&&p.length>=(lv>=8?7:5)&&p.length<=11)return {it:its,X:X,cap:cap,lv:lv}}
 var S3=RSETS[0];return {it:[S3[0],S3[1],S3[2]],X:[[0,1],[1,2]],cap:1,lv:lv}}
function rvMount(el,pz,api){var n=pz.it.length,s=Array(n+1).fill(0),boat=[],busy=false,hl=null;
 function nm(i){return pz.it[i][0]+' '+pz.it[i][1]}
 function rule(){return pz.X.map(function(e){return JS(nm(e[0]),'과','와')+' '+nm(e[1])}).join(', ')}
 function draw(){var side=s[n];function bank(b){var h='';for(var i=0;i<n;i++)if(s[i]===b&&boat.indexOf(i)<0)h+='<button class="rvit'+(hl&&hl.indexOf(i)>=0?' hint':'')+'" data-i="'+i+'">'+pz.it[i][0]+'<small>'+pz.it[i][1]+'</small></button>';return h}
  var bt='<div class="rvboat'+(side?' r':'')+'"><span class="rvme">🧑‍🌾</span>'+boat.map(function(i){return '<button class="rvit inb" data-i="'+i+'">'+pz.it[i][0]+'</button>'}).join('')+'</div>';
  el.innerHTML='<div class="rvw"><p class="tkgoal">모두 오른쪽으로 건너가요. 이랑이가 없으면 <b>'+rule()+'</b>는 같이 있으면 안 돼요. 배에는 이랑이와 '+pz.cap+'개'+(pz.cap>1?'까지':'만')+' 타요.</p><div class="rvrow"><div class="rvbank">'+bank(0)+'</div><div class="rvriver">'+bt+'<button class="rvgo">배 출발 ⛵</button></div><div class="rvbank">'+bank(1)+'</div></div></div>';
  el.querySelectorAll('.rvit').forEach(function(b){b.onclick=function(){if(busy)return;var i=+b.dataset.i;if(boat.indexOf(i)>=0){boat=boat.filter(function(x){return x!==i})}else{if(s[i]!==s[n]){api.msg('배가 있는 쪽에 있는 것만 태울 수 있어요');return}if(boat.length>=pz.cap){api.msg('배에는 '+pz.cap+'개만 태울 수 있어요');return}boat.push(i)}hl=null;draw()}});
  el.querySelector('.rvgo').onclick=function(){if(!busy)cross()}}
 function bad(t){for(var e=0;e<pz.X.length;e++){var a=pz.X[e][0],b=pz.X[e][1];if(t[a]===t[b]&&t[a]!==t[n])return e}return -1}
 function cross(){var prev=s.slice(),t=s.slice();t[n]=1-t[n];boat.forEach(function(i){t[i]=t[n]});var e=bad(t);api.move();
  if(e>=0){var a=pz.X[e][0],b=pz.X[e][1];busy=true;s=t;var keep=boat;boat=[];draw();api.wrong('앗! 이랑이가 없을 때 '+JS(nm(a),'과','와')+' '+nm(b)+'만 남았어요. 되돌릴게요.');LT(function(){s=prev;boat=keep;busy=false;draw()},1600);return}
  s=t;boat=[];hl=null;draw();if(s.every(function(v){return v===1})){busy=true;api.solve()}}
 function desc(m){return m.length?m.map(nm).join('·')+' 태우고 건너기':'혼자 건너기'}
 draw();api.msg('물건을 눌러 배에 태우고 \'배 출발\'을 눌러요');
 return {hint:function(k){var st=s.slice();var p=rvSolve(n,pz.X,pz.cap,st)||[];if(!p.length)return '';if(k===1){hl=p[0];boat=[];draw();return (s.every(function(v){return v===0})?'처음엔 ':'이번엔 ')+desc(p[0])+'.'}if(k===2)return '다음 두 번: '+desc(p[0])+' → '+(p[1]?desc(p[1]):'끝');return '전체 순서: '+p.map(function(m,i){return (i+1)+') '+desc(m)}).join(' ')},
  show:function(){var p=rvSolve(n,pz.X,pz.cap,s.slice())||[],i=0;busy=true;boat=[];(function go(){if(i>=p.length)return;var t=s.slice();t[n]=1-t[n];p[i].forEach(function(x){t[x]=t[n]});s=t;draw();i++;LT(go,800)})();return '순서: '+p.map(desc).join(' → ')},
  reset:function(){s=Array(n+1).fill(0);boat=[];hl=null;busy=false;draw()}}}

/* ---------- 4. 하노이 탑 ---------- */
function hnN(lv){return lv<=1?2:lv<=5?3:lv<=8?4:5}
function hnNext(pos,k,t){if(k<1)return null;var p=pos[k];if(p===t)return hnNext(pos,k-1,t);var o=3-p-t;return hnNext(pos,k-1,o)||[p,t]}
function hnMount(el,pz,api){var N=pz.n,pos=[0],sel=-1,busy=false,hl=null,guide=false;for(var i=1;i<=N;i++)pos.push(0);
 var COL=['#e5484d','#f59f00','#2f9e44','#1c7ed6','#7048e8'];
 function top(p){for(var k=1;k<=N;k++)if(pos[k]===p)return k;return 0}
 function draw(){if(guide)hl=hnNext(pos,N,2);var h='';for(var p=0;p<3;p++){var ds='';for(var k=1;k<=N;k++)if(pos[k]===p)ds+='<i style="width:'+(30+k*14)+'%;background:'+COL[k-1]+'" class="'+(sel===p&&top(p)===k?'sel':'')+'"></i>';
   h+='<button class="hnp'+(hl&&hl[0]===p?' hfrom':'')+(hl&&hl[1]===p?' hto':'')+(p===2?' goal':'')+'" data-p="'+p+'"><span class="hnstick"></span><span class="hnds">'+ds+'</span><small>'+(p===2?'여기로!':p===0?'처음':'')+'</small></button>'}
  el.innerHTML='<div class="hnw"><p class="tkgoal">원판 '+N+'장을 모두 오른쪽 기둥으로 옮겨요. 큰 원판은 작은 원판 위에 못 올려요. (가장 적게: '+pz.min+'번)</p><div class="hnrow">'+h+'</div></div>';
  el.querySelectorAll('.hnp').forEach(function(b){b.onclick=function(){if(!busy)tap(+b.dataset.p)}})}
 function tap(p){if(sel<0){if(!top(p)){api.msg('원판이 있는 기둥을 눌러요');return}sel=p;draw();api.msg('옮길 기둥을 눌러요');return}
  if(sel===p){sel=-1;draw();return}var k=top(sel),q=top(p);if(q&&q<k){api.wrong('큰 원판은 작은 원판 위에 못 올려요!');sel=-1;draw();return}
  pos[k]=p;sel=-1;hl=null;api.move();draw();if(top(0)===0&&top(1)===0){busy=true;api.solve()}}
 draw();api.msg('기둥을 눌러 맨 위 원판을 집고, 옮길 기둥을 눌러요');
 return {hint:function(k){var m=hnNext(pos,N,2);if(!m)return '';if(k===1){hl=[m[0],-1];draw();return '반짝이는 기둥의 맨 위 원판을 옮겨 봐요.'}if(k===2){hl=m;draw();return '초록 기둥에서 노란 기둥으로 옮겨요.'}guide=true;draw();return '이제 한 번 옮길 때마다 다음 수를 계속 보여 줄게요.'},
  show:function(){busy=true;guide=false;(function go(){var m=hnNext(pos,N,2);if(!m)return;pos[top(m[0])]=m[1];hl=m;draw();LT(go,520)})();return '작은 원판부터 차례차례 옮기면 '+pz.min+'번에 끝나요.'},
  reset:function(){for(var k=1;k<=N;k++)pos[k]=0;sel=-1;hl=null;guide=false;busy=false;draw()}}}

/* ---------- 5. 참말·거짓말(누가 했을까?) ---------- */
var PPL=[['🐰','토끼'],['🐻','곰'],['🐿️','다람쥐'],['🐱','고양이']],STORY=['꽃병을 깬','쿠키를 몰래 먹은','화분을 쓰러뜨린','그림에 낙서한'];
function lyTrue(st,i,c){return st[0]==='self'?c!==i:st[0]==='acc'?c===st[1]:c!==st[1]}
function lyText(st,i,ppl){return st[0]==='self'?'나는 안 했어!':st[0]==='acc'?JS(ppl[st[1]][1],'이','가')+' 했어!':JS(ppl[st[1]][1],'은','는')+' 안 했어.'}
function lyFits(S,c,rule,L){if(rule==='T')return S.every(function(st,i){return lyTrue(st,i,c)});if(rule==='K')return S.every(function(st,i){return lyTrue(st,i,c)===(i!==L)});var f=0;S.forEach(function(st,i){if(!lyTrue(st,i,c))f++});if(rule==='A')return S.every(function(st,i){return lyTrue(st,i,c)===(i!==c)});return f===1}
/*v91 대표 '초2에게 어렵다': 학년을 반영한 난이도 d(1학년 단계-2, 2학년 단계-1, 3학년 그대로, 4학년부터 +1)로 규칙을 고름.
  T(d≤1) 모두 참말: 한 줄씩 읽고 '안 했어'인 친구를 지우면 남는 한 명. K(d 2~3) 늘 거짓말하는 친구가 알려져 있음: 그 말만 반대로.
  A(d 4~6) 범인만 거짓말, B(d 7~) 딱 한 명만 거짓말, d 9부터 4명. 2명이면 A·B는 답이 하나로 안 정해져서 3명부터*/
function lyMake(lv,_n){var n=lv>=9?4:3,rule=lv<=1?'T':lv<=3?'K':lv<=6?'A':'B',ppl=PPL.slice(0,n),L=rule==='K'?rnd(0,n-1):-1;_n=(_n||0)+1;
 for(var t=0;t<800;t++){var S=[];for(var i=0;i<n;i++){var r=Math.random(),o=pick([0,1,2,3].slice(0,n).filter(function(x){return x!==i}));
   if(rule==='T')S.push(r<.3?['self',i]:['not',o]);else if(rule==='K')S.push(i===L?(r<.5?['not',o]:['self',i]):(r<.3?['self',i]:['not',o]));else S.push(r<.34?['self',i]:r<.67?['acc',o]:['not',o])}
  var ok=[];for(var c=0;c<n;c++)if(lyFits(S,c,rule,L))ok.push(c);if(ok.length===1)return {n:n,S:S,c:ok[0],rule:rule,L:L,ppl:ppl,story:pick(STORY),lv:lv}}
 return _n<5?lyMake(lv,_n):lyMake(1,0)}
function lyMount(el,pz,api){var busy=false,hl=-1,mark=-1,ppl=pz.ppl;
 function why(c){var lies=[];pz.S.forEach(function(st,i){if(!lyTrue(st,i,c))lies.push(i)});return lies}
 var easy=pz.rule==='T'||pz.rule==='K';function kill(c){for(var i=0;i<pz.n;i++){if(lyTrue(pz.S[i],i,c)!==(i!==pz.L))return i}return -1}/*c가 범인이면 맞지 않는 말 하나*/
 function said(i){return '“'+lyText(pz.S[i],i,ppl)+'”'}
 function nm(i){return ppl[i][1]}
 function draw(){var h='';ppl.forEach(function(p,i){h+='<div class="lyp'+(hl===i?' hint':'')+(mark===i?' bad':'')+(i===pz.L?' liar':'')+'"><div class="lyb">“'+lyText(pz.S[i],i,ppl)+'”</div><button class="lyf" data-i="'+i+'">'+p[0]+'<small>'+p[1]+'</small></button></div>'});
  el.innerHTML='<div class="lyw"><p class="tkgoal"><b>'+pz.story+'</b> 친구는 한 명이에요. '+(pz.rule==='T'?'친구들은 모두 <b>참말</b>만 해요.':pz.rule==='K'?'<b>'+JS(nm(pz.L),'은','는')+' 늘 거짓말</b>을 해요. 나머지는 참말만 해요.':pz.rule==='A'?'<b>범인만 거짓말</b>을 하고, 나머지는 참말만 해요.':'이 가운데 <b>딱 한 명만 거짓말</b>을 해요.')+'</p><div class="lyrow'+(pz.n>3?' n4':'')+'">'+h+'</div><p class="tksmall">범인이라고 생각하는 친구를 눌러요</p></div>';
  el.querySelectorAll('.lyf').forEach(function(b){b.onclick=function(){if(!busy)choose(+b.dataset.i)}})}
 function choose(i){api.move();if(i===pz.c){busy=true;api.solve();return}busy=true;var L=why(i);mark=i;draw();
  if(easy){var k=kill(i);api.wrong(JS(nm(i),'이','가')+' 범인이라면 '+(k===pz.L?nm(k)+'의 말 '+said(k)+'가 참말이 돼요. '+JS(nm(k),'은','는')+' 늘 거짓말만 하니 맞지 않아요.':JS(nm(k),'이','가')+' '+said(k)+'라고 한 말과 맞지 않아요.')+' 범인은 '+JS(nm(pz.c),'이에요','예요')+'!',true);return}
  var t=JS(ppl[i][1],'이','가')+' 범인이라면 '+(pz.rule==='A'?(L.filter(function(x){return x!==i}).length?ppl[L.filter(function(x){return x!==i})[0]][1]+'의 말이 거짓이 돼요. 범인 말고는 거짓말을 안 하니 맞지 않아요.':ppl[i][1]+'의 말이 참이 돼요. 범인은 거짓말을 해야 하니 맞지 않아요.'):'거짓말한 친구가 '+L.length+'명이 돼요. 딱 한 명이어야 하니 맞지 않아요.');
  api.wrong(t+' 범인은 '+JS(ppl[pz.c][1],'이에요','예요')+'!',true)}
 draw();api.msg('누가 했는지 말을 잘 읽고 찾아봐요');
 return {hint:function(k){var w=0;while(w===pz.c)w++;
  if(easy){if(k===1)return pz.rule==='T'?'말을 하나씩 읽고, 안 했다고 한 친구를 지워 봐요.':JS(nm(pz.L),'은','는')+' 늘 거짓말쟁이라서 '+nm(pz.L)+'의 말은 반대로 생각해요. '+said(pz.L)+'는 사실이 아니에요.';
   var k1=kill(w);hl=k1;draw();if(k===2)return '반짝이는 '+(k1===pz.L?nm(k1)+'의 말을 반대로 생각하면 ':nm(k1)+'의 말을 보면 ')+JS(nm(w),'은','는')+' 범인이 아니에요.';var o=[];for(var x=0;x<pz.n;x++)if(x!==pz.c&&x!==w)o.push(x);if(o.length){hl=kill(o[0]);draw();return '반짝이는 '+(hl===pz.L?nm(hl)+'의 말을 반대로 생각하면 ':nm(hl)+'의 말을 보면 ')+JS(nm(o[0]),'도','도')+' 범인이 아니에요. 남은 친구는 누구일까요?'}return '남은 친구는 한 명뿐이에요.'}
  if(k===1)return JS(ppl[w][1],'이','가')+' 범인이라고 생각해 봐요. 그러면 누구 말이 참이고 누구 말이 거짓일까요?';var L=why(w);if(k===2)return JS(ppl[w][1],'이','가')+' 범인이면 거짓말한 친구는 '+(L.length?JS(L.map(function(x){return ppl[x][1]}).join('·'),'이에요','예요'):'아무도 없어요')+'. 규칙과 맞나요?';hl=L.filter(function(x){return x!==w})[0];if(hl==null)hl=w;draw();return '반짝이는 친구의 말을 보면 '+JS(ppl[w][1],'은','는')+' 범인이 아니에요. 남은 친구를 같은 방법으로 따져 봐요.'},
  show:function(){busy=true;hl=pz.c;draw();if(easy)return '범인은 '+JS(nm(pz.c),'이에요','예요')+'. '+(pz.rule==='K'?nm(pz.L)+'의 말만 반대로 하면 ':'')+'모든 말이 맞아요.';return '범인은 '+JS(ppl[pz.c][1],'이에요','예요')+'. 그러면 '+(pz.rule==='A'?'범인만 거짓말을 하게 돼요.':'거짓말한 친구가 딱 한 명이 돼요.')},
  reset:function(){busy=false;hl=-1;mark=-1;draw()}}}

/* ---------- 6. 줄 세우기 추리 ---------- */
var ANI=[['🐰','토끼'],['🐻','곰'],['🐶','강아지'],['🐱','고양이'],['🐿️','다람쥐']];
function perms(a){if(a.length<2)return [a];var o=[];a.forEach(function(x,i){perms(a.slice(0,i).concat(a.slice(i+1))).forEach(function(p){o.push([x].concat(p))})});return o}
function lnOk(c,p){var n=p.length,ix=function(a){return p.indexOf(a)};switch(c[0]){case 'first':return ix(c[1])===0;case 'last':return ix(c[1])===n-1;case 'pos':return ix(c[1])===c[2];case 'rb':return ix(c[1])===ix(c[2])+1;case 'bh':return ix(c[1])>ix(c[2]);case 'ne':return ix(c[1])!==0&&ix(c[1])!==n-1;case 'nx':return Math.abs(ix(c[1])-ix(c[2]))===1;case 'nn':return Math.abs(ix(c[1])-ix(c[2]))!==1}return true}
function lnText(c,A){var a=A[c[1]][1],b=c[2]!=null&&c[0]!=='pos'?A[c[2]][1]:'';switch(c[0]){case 'first':return JS(a,'은','는')+' 맨 앞이에요.';case 'last':return JS(a,'은','는')+' 맨 뒤예요.';case 'pos':return JS(a,'은','는')+' 앞에서 '+(c[2]+1)+'번째예요.';case 'rb':return JS(a,'은','는')+' '+b+' 바로 뒤에 서요.';case 'bh':return JS(a,'은','는')+' '+b+'보다 뒤에 서요.';case 'ne':return JS(a,'은','는')+' 맨 앞도 맨 뒤도 아니에요.';case 'nx':return JS(a,'과','와')+' '+JS(b,'은','는')+' 붙어 서요.';case 'nn':return JS(a,'과','와')+' '+JS(b,'은','는')+' 붙어 서지 않아요.'}return ''}
function lnMake(lv){var n=lv<=4?3:4,A=shuffle(ANI).slice(0,n),idx=[];for(var i=0;i<n;i++)idx.push(i);var all=perms(idx);
 for(var t=0;t<200;t++){var ans=shuffle(idx),C=[],live=all.slice(),guard=0;
  while(live.length>1&&guard++<40){var x=pick(idx),y=pick(idx.filter(function(z){return z!==x})),tp=pick(lv<=1?['first','last','pos']:lv<=3?['first','last','bh','rb','pos']:lv<=6?['bh','rb','nx','ne','first','last']:['bh','rb','nx','nn','ne']),c=[tp,x,tp==='pos'?ans.indexOf(x):y];
   if(!lnOk(c,ans))continue;var nl=live.filter(function(p){return lnOk(c,p)});if(nl.length===live.length)continue;C.push(c);live=nl}
  if(live.length===1&&C.length>=2&&C.length<=(n===3?3:4))return {A:A,C:C,ans:ans,n:n,lv:lv}}
 return lnMake(lv)}
function lnMount(el,pz,api){var n=pz.n,sl=Array(n).fill(-1),pickA=-1,busy=false,badC=[],hlC=-1;
 function draw(){var used={};sl.forEach(function(a){if(a>=0)used[a]=1});
  var cs=pz.C.map(function(c,i){return '<li class="'+(badC.indexOf(i)>=0?'bad':'')+(hlC===i?' hint':'')+'">'+lnText(c,pz.A)+'</li>'}).join('');
  var slots=sl.map(function(a,i){return '<button class="lns" data-s="'+i+'">'+(a>=0?pz.A[a][0]+'<small>'+pz.A[a][1]+'</small>':'<em>'+(i+1)+'</em>')+'</button>'}).join('');
  var pool=pz.A.map(function(x,i){return used[i]?'':'<button class="lna'+(pickA===i?' sel':'')+'" data-a="'+i+'">'+x[0]+'<small>'+x[1]+'</small></button>'}).join('');
  el.innerHTML='<div class="lnw"><ul class="lnc">'+cs+'</ul><div class="lnline"><span>앞</span>'+slots+'<span>뒤</span></div><div class="lnpool">'+pool+'</div>'+(sl.every(function(a){return a>=0})?'<button class="big lnok">다 세웠어요!</button>':'')+'</div>';
  el.querySelectorAll('.lna').forEach(function(b){b.onclick=function(){if(busy)return;pickA=+b.dataset.a===pickA?-1:+b.dataset.a;draw()}});
  el.querySelectorAll('.lns').forEach(function(b){b.onclick=function(){if(busy)return;var i=+b.dataset.s;if(sl[i]>=0&&pickA<0){sl[i]=-1;badC=[];draw();return}if(pickA<0){api.msg('먼저 아래 동물을 눌러요');return}sl=sl.map(function(a){return a===pickA?-1:a});sl[i]=pickA;pickA=-1;badC=[];draw()}});
  var ok=el.querySelector('.lnok');if(ok)ok.onclick=check}
 function check(){if(busy)return;api.move();badC=[];pz.C.forEach(function(c,i){if(!lnOk(c,sl))badC.push(i)});if(!badC.length){busy=true;draw();api.solve();return}draw();api.wrong('빨간 문장이 아직 맞지 않아요. 고쳐 봐요!')}
 draw();api.msg('동물을 누르고 자리를 눌러 줄을 세워요. 자리를 다시 누르면 빠져요');
 return {hint:function(k){if(k===1){var f=-1;pz.C.forEach(function(c,i){if(f<0&&['first','last','pos'].indexOf(c[0])>=0)f=i});hlC=f>=0?f:0;draw();return '반짝이는 문장부터 생각해 봐요. 이건 자리가 바로 정해져요.'}
  if(k===2){sl=sl.map(function(a){return a===pz.ans[0]?-1:a});sl[0]=pz.ans[0];draw();return '맨 앞은 '+JS(pz.A[pz.ans[0]][1],'이에요','예요')+'.'}
  for(var i=0;i<n-1;i++){sl=sl.map(function(a){return a===pz.ans[i]?-1:a});sl[i]=pz.ans[i]}if(sl[n-1]===pz.ans[n-1])sl[n-1]=-1;draw();return '마지막 한 자리만 남겼어요. 누가 올까요?'},
  show:function(){sl=pz.ans.slice();busy=true;badC=[];draw();return '정답 줄: '+pz.ans.map(function(a){return pz.A[a][1]}).join(' → ')},
  reset:function(){sl=Array(n).fill(-1);pickA=-1;badC=[];hlC=-1;busy=false;draw()}}}

/* ---------- 7. 돌 가져가기(이랑이와 대결) ---------- */
function nmMake(lv){var k=lv<=5?2:3,N;do{N=lv<=0?rnd(4,7):rnd(5+lv,8+lv)}while(N%(k+1)===0);return {N:N,k:k,smart:lv<=0?.3:lv<=3?.5:lv<=6?.75:1,lv:lv}}
function nmMount(el,pz,api){var left=pz.N,turn='me',busy=false,hl=0,log='',big=false;
 function draw(){var st='';for(var i=0;i<left;i++)st+='<i class="nms"></i>';var bs='';for(var t=1;t<=pz.k;t++)bs+='<button class="nmb'+(hl===t?' hint':'')+'" data-t="'+t+'"'+(t>left||turn!=='me'||busy?' disabled':'')+'>'+t+'개</button>';
  el.innerHTML='<div class="nmw"><p class="tkgoal">돌을 번갈아 1~'+pz.k+'개씩 가져가요. <b>마지막 돌을 가져가는 쪽이 이겨요!</b> 내가 먼저 해요.</p><div class="nmleft'+(big?' big':'')+'">남은 돌 <b>'+left+'</b>개</div><div class="nmrow">'+st+'</div><div class="nmbtn">'+bs+'</div><p class="tksmall">'+log+'</p></div>';
  el.querySelectorAll('.nmb').forEach(function(b){b.onclick=function(){take(+b.dataset.t)}})}
 function take(t){if(busy||turn!=='me'||t>left)return;left-=t;hl=0;api.move();log='내가 '+t+'개 가져갔어요.';if(!left){busy=true;draw();api.solve();return}turn='bot';draw();
  LT(function(){var g=left%(pz.k+1),m=(g&&Math.random()<pz.smart)?g:rnd(1,Math.min(pz.k,left));left-=m;log+=' 이랑이가 '+m+'개 가져갔어요.';if(!left){busy=true;draw();api.wrong('이랑이가 마지막 돌을 가져갔어요. 다시 해 봐요!');LT(function(){left=pz.N;turn='me';busy=false;log='';draw()},1700);return}turn='me';draw()},800)}
 draw();api.msg('몇 개 가져갈지 눌러요');
 return {hint:function(k){var g=left%(pz.k+1);if(k===1){big=true;draw();return '남은 돌이 몇 개인지 먼저 세어 봐요. 지금 '+left+'개예요.'}if(k===2)return '이랑이 차례에 돌이 '+(pz.k+1)+'의 배수('+(pz.k+1)+', '+(2*(pz.k+1))+', '+(3*(pz.k+1))+'…)만큼 남으면 내가 이겨요.';hl=g||1;draw();return '이번엔 '+(g||1)+'개 가져가요.'},
  show:function(){var g=left%(pz.k+1);return '이랑이에게 늘 '+(pz.k+1)+'의 배수를 남기면 돼요. 처음 '+pz.N+'개면 '+(pz.N%(pz.k+1))+'개를 가져가서 '+(pz.N-pz.N%(pz.k+1))+'개를 남기고, 그다음엔 이랑이가 가져간 수와 합쳐 '+(pz.k+1)+'이 되게 가져가요.'},
  reset:function(){left=pz.N;turn='me';busy=false;hl=0;log='';big=false;draw()}}}

/* ---------- 유형 목록 ---------- */
var TYPES=[
 {id:'match',name:'성냥개비 식 고치기',ic:'🔥',make:mtMake,mount:mtMount,moves:false,text:'틀린 식에서 성냥개비 1개를 옮겨 맞는 식으로 고쳐요.',src:'고전 퍼즐(성냥개비 퍼즐)을 바탕으로 숫자는 새로 만들었어요.'},
 {id:'jug',name:'물통 옮겨 담기',ic:'🪣',minD:1,make:jgMake,mount:jgMount,moves:true,text:'두 통으로 채우고 비우고 부어서 원하는 양을 만들어요.',src:'고전 퍼즐(물통 퍼즐)을 바탕으로 했어요.'},
 {id:'river',name:'강 건너기',ic:'⛵',minD:1,make:rvMake,mount:rvMount,moves:true,text:'배로 모두 건너편에 데려가요. 함께 두면 안 되는 짝을 조심해요.',src:'고전 퍼즐(강 건너기)을 바탕으로 등장인물을 바꿨어요.'},
 {id:'hanoi',name:'하노이 탑',ic:'🗼',minD:1,make:function(lv){var n=hnN(lv);return {n:n,min:Math.pow(2,n)-1,lv:lv}},mount:hnMount,moves:true,text:'원판을 다른 기둥으로 옮겨요. 큰 원판은 작은 원판 위에 못 올려요.',src:'고전 퍼즐(하노이 탑)이에요.'},
 {id:'liar',name:'참말·거짓말',ic:'🗣️',make:lyMake,mount:lyMount,moves:false,text:'친구들의 말을 읽고 누가 했는지 찾아요.',src:'고전 논리 퍼즐(참말·거짓말)을 바탕으로 이야기는 새로 만들었어요.'},
 {id:'line',name:'줄 세우기 추리',ic:'🐾',make:lnMake,mount:lnMount,moves:false,text:'문장을 보고 동물 친구들을 차례대로 세워요.',src:'자체 제작 문제예요.'},
 {id:'nim',name:'돌 가져가기',ic:'🪨',make:nmMake,mount:nmMount,moves:false,text:'이랑이와 돌을 번갈아 가져가요. 마지막 돌을 가져가면 이겨요.',src:'고전 수학 놀이(님 게임)를 바탕으로 했어요.'}];
var TBY={};TYPES.forEach(function(t){TBY[t.id]=t});

/* 게임 등록: 랑파리움 1~3층 후보(TW_ATTN), 두뇌 알약(BRAIN) */
H.GAMES.think={name:'생각 퍼즐',think:1,topics:TYPES.map(function(t){return {id:t.id,name:t.name,text:t.text,std:{area:'사고력 퍼즐',codes:'',what:'수학 성취기준과 직접 이어지는 주제는 아님. '+t.src}}})};
TYPES.forEach(function(t){H.TW_ATTN['think:'+t.id]=1;H.BRAIN['think:'+t.id]=['추론',t.id==='nim'?'상대 수를 내다보고 이기는 규칙을 찾아요':t.id==='liar'||t.id==='line'?'조건을 하나씩 따져서 답을 좁혀요':'목표까지 몇 수 앞을 미리 생각해요']});

/* 판 진행 */
var S=null;
/*v91 학년 반영: 같은 단계라도 1학년은 2칸, 2학년은 1칸 쉬운 문제, 4학년부터 1칸 어려운 문제*/
function dFor(lv){var g=(H.gradeOf&&H.gradeOf())||(P()&&P().grade)||1;return Math.max(-1,Math.min(10,lv+(g<=1?-2:g===2?-1:g===3?0:1)))}
function lvFor(){var cur=H.cur;if(cur.tower){var tr=Math.max(0,Math.min(4,(P()&&P().tier)||0));return Math.min(10,1+tr*2+(cur.tower.f>=3?1:0))}return cur.thinkLv||store(TYPES[cur.topic].id).lv}
function start(){var cur=H.cur,T=TYPES[cur.topic]||TYPES[0],lv=lvFor(),R=cur.tower?1:3;
 S={T:T,lv:lv,R:R,i:0,solved:0,stars:[],moves:0,hints:0,wrong:0,eng:null,done:false};
 var bw=$('#barWrap');if(bw)bw.style.visibility='hidden';var hs=$('#hearts');if(hs)hs.innerHTML='';
 $('#hudA').textContent=T.name;$('#hudB').textContent=lv+'단계';next()}
function next(){if(S.i>=S.R){end();return}S.i++;S.moves=0;S.hints=0;S.wrong=0;S.done=false;
 S.d=dFor(S.lv);var pz=S.T.make(S.T.minD?Math.max(S.T.minD,S.d):S.d);S.pz=pz;
 $('#hudA').textContent=S.T.ic+' '+S.T.name+(S.R>1?' · '+S.i+'/'+S.R:'');
 $('#board').innerHTML='<div class="tkw"><div class="tkstage" id="tkS"></div><div class="tkbar"><button class="sbtn2" id="tkHint">💡 힌트</button><button class="sbtn2 no" id="tkReset">↺ 처음부터</button></div><p class="tksrc">'+S.T.src+'</p></div>';
 try{if(window.FocusLog)FocusLog.qStart()}catch(e){}
 S.eng=S.T.mount($('#tkS'),pz,api);
 $('#tkHint').onclick=hint;$('#tkReset').onclick=function(){if(S.done)return;S.eng.reset();S.moves=0}}
function hint(){if(S.done)return;if(S.hints>=3){S.done=true;var t=S.eng.show();$('#msg').textContent='풀이: '+t;$('#tkHint').disabled=true;$('#tkReset').disabled=true;
  if(H.cur.tower){LT(function(){H.cur.over=true;H.endPlay('풀이를 봤어요','다음엔 힌트를 하나씩 보면서 끝까지 풀어 봐요!',0,true)},3200)}else LT(next,3600);return}
 S.hints++;var t=S.eng.hint(S.hints);if(t)$('#msg').textContent='💡 '+t;$('#tkHint').textContent=S.hints>=3?'📖 풀이 보기':'💡 힌트 '+(S.hints+1);}
var api={msg:function(t){$('#msg').textContent=t},move:function(){S.moves++},
 wrong:function(t,newOne){S.wrong++;$('#msg').textContent=t;try{if(window.FocusLog)FocusLog.answer(false)}catch(e){}if(newOne){S.done=true;LT(function(){if(H.cur.tower){H.cur.over=true;H.endPlay('아쉬워요','다시 도전해서 범인을 찾아봐요!',0,true)}else next()},3600)}},
 solve:function(){if(S.done)return;S.done=true;var st=3;if(S.hints>=1)st--;if(S.hints>=2||S.wrong>=2)st--;if(S.T.moves&&S.pz.min&&S.moves>S.pz.min)st=Math.min(st,2);st=Math.max(1,st);S.stars.push(st);S.solved++;
  /*v91 대표: 사고력 퍼즐은 생각이 많이 드는 어려운 유형이라 보상이 큼(학년·단계가 낮아도 같음). 한 문제 풀 때마다 당근(별 3개면 2, 아니면 1)×단계 배율*/try{if(H.earnCarrot)H.earnCarrot((st>=3?2:1)*(H.CM?H.CM():1),'생각 퍼즐')}catch(e){}
  H.hit();$('#msg').textContent='풀었어요! '+'★★★'.slice(0,st)+'☆☆☆'.slice(0,3-st)+(S.T.moves&&S.pz.min?' ('+S.moves+'번, 가장 적게는 '+S.pz.min+'번)':'');
  try{var b=$('#tkS').getBoundingClientRect();H.sparkle(b.left+b.width/2,b.top+b.height/3,14)}catch(e){}LT(next,1800)}};
function end(){var st=S.stars.length?Math.round(S.stars.reduce(function(a,b){return a+b},0)/S.stars.length):0,cur=H.cur;
 if(!cur.tower&&!cur.practice){var s=store(S.T.id);if(st>(s.st[S.lv]||0))s.st[S.lv]=st;var up=S.solved>=Math.min(2,S.R)&&S.lv>=s.lv&&s.lv<10;if(up){s.lv=S.lv+1;try{if(H.earnCarrot)H.earnCarrot(3*(H.CM?H.CM():1),'생각 퍼즐 새 단계')}catch(e){}}try{localStorage&&H.persist&&H.persist()}catch(e){}
  H.finish(S.R+'문제 가운데 '+S.solved+'문제를 풀었어요.'+(up?' '+(S.lv+1)+'단계가 열렸어요! 당근 보너스!':''),Math.max(1,st));return}
 H.finish('생각 퍼즐을 풀었어요!',Math.max(1,st))}

/* 생각 퍼즐 방: 유형마다 1~10단계 고르기 */
function renderRoom(){var h='';TYPES.forEach(function(T,ti){var s=store(T.id),dots='';for(var l=1;l<=10;l++){var on=l<=s.lv;dots+='<button class="tklvb'+(on?'':' lock')+(s.st[l]?' st'+s.st[l]:'')+'" data-t="'+ti+'" data-l="'+l+'"'+(on?'':' disabled')+'>'+l+'</button>'}
  h+='<div class="tkroom"><div class="tkrh"><span class="tkic">'+T.ic+'</span><b>'+T.name+'</b><small>'+T.text+'</small></div><div class="tklvs">'+dots+'</div></div>'});
 $('#stageList').innerHTML='<p class="tksmall" style="margin:0 0 6px">생각을 깊게 하는 퍼즐이에요. 시간 제한도 하트도 없어요. 한 판에 3문제, 2문제를 풀면 다음 단계가 열려요. 머리를 많이 써야 하는 퍼즐이라 한 문제마다 당근을 줘요(힌트 없이 풀면 2배).</p>'+h;
 $('#curBox').innerHTML='<b>어떤 퍼즐이에요?</b><span>고전 퍼즐(성냥개비·물통·강 건너기·하노이 탑·참말 거짓말·님 게임)을 바탕으로 숫자·그림·등장인물은 새로 만들었어요. 추론하고 미리 생각하는 연습이에요. 좋아진다고 약속하지는 않아요.</span>';
 document.querySelectorAll('.tklvb').forEach(function(b){b.onclick=function(){var cur=H.cur;cur.topic=+b.dataset.t;cur.opt=0;cur.thinkLv=+b.dataset.l;H.go()}})}
window.THINK={start:start,room:renderRoom,TYPES:TYPES,now:function(){return S},_test:{lyFits:lyFits,lnOk:lnOk,perms:perms,nmMake:nmMake,mtMake:mtMake,mtRead:mtRead,mtTrue:mtTrue,mtApply:mtApply,jgMake:jgMake,rvMake:rvMake,rvSolve:rvSolve,lyMake:lyMake,lnMake:lnMake,nmMake:nmMake}};
})();
