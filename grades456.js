/* grades456.js — 집중 탐험대 4·5·6학년 문제 (v72 출입구 window.GRADEHOST 사용)
 학년 더하는 법 (창 81·82):
 1. 맨 아래 add5()/add6() 안에 PUZ.add({g:5,t:0~3,id:'g5xxx',name,std,make}) 로 유형을 넣는다.
 2. make(l) (l=0·1·2) 은 {ask, show, options, answer, check, ok} 를 돌려준다.
    ok(v) = 보기 값 v 가 조건에 맞는지(시험 도구가 씀). 고르기형은 sel:1 을 붙인다.
 3. 같은 함수 안에서 GDATA[5]={testset:[null,null,[10개],[10개],[10개]],hard:{},map:{},weeks:[null, 26주]}.
 4. 유형마다 curr(id,'초5 1학기 · 단원','5수..') 와 hint(id,'짧은 힌트','풀이 한두 줄').
 5. addGrade(5,'5학년','초등 5학년') 로 학년 버튼(이미 있으면 건너뜀).
 6. 도우미(R, pk, T, sm, frH, candOpts, txtOpts, numOpts …)는 이 파일 위쪽 것을 같이 쓴다.
 7. 시험: node work\g456\test_g456.js 5  → 실패 0 이어야 완료.
 8. 맨 끝 H.ready() 는 그대로 둔다. index.html·sw.js·challenge-games.js 는 고치지 않는다. */
(function(){
var W=typeof window!=='undefined'?window:this,H=W&&W.GRADEHOST;if(!H)return;
var PUZ=H.PUZ,GDATA=H.GDATA,GRADES=H.GRADES,HINT=H.HINT,CURR=H.CURR,R=H.R,numOpts=H.numOpts,candOpts=H.candOpts,txtOpts=H.txtOpts,frH=H.frH,shuffle=H.Core.shuffle;
/* 공통 도우미 */
function pk(a){return a[Math.floor(Math.random()*a.length)]}
function T(s){return '<span class="pzt">'+s+'</span>'}
function sm(s){return '<small class="estk">'+s+'</small>'}
function com(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',')}
function bat(w){var s=String(w),c=s.charCodeAt(s.length-1);if(c>=0xAC00&&c<=0xD7A3)return (c-0xAC00)%28!==0;return '013678'.indexOf(s.slice(-1))>=0} /* 받침 있음 */
function jo(w,a,b){return w+(bat(w)?a:b)}
function addGrade(g,n,d){if(!GRADES.some(function(x){return x.g===g}))GRADES.push({g:g,n:n,d:d})}
function curr(id,u,c,x){if(CURR&&CURR.T)CURR.T[id]=typeof u==='function'?u:function(){return {u:u,c:c,x:x||''}}}
function hint(id,a,b){HINT[id]=[a,b]}
function uniq(a){return a.filter(function(v,i){return a.indexOf(v)===i})}
(function(){if(typeof document==='undefined'||document.getElementById('g456css'))return;var s=document.createElement('style');s.id='g456css';
 s.textContent='.g4gr{width:176px;height:112px}.g4mv{width:70px;height:70px}.popt .g4mv{width:46px;height:46px}.g4pg{width:76px;height:76px}.popt .g4pg{width:48px;height:48px}.g4cl{display:inline-block;font-size:20px;line-height:1.25;max-width:9.5em;white-space:normal;word-break:keep-all}.g4sm{font-size:20px}';
 document.head.appendChild(s)})();

/* ============================ 4학년 ============================ */
function add4(){
/* --- 그림 도우미 --- */
var NM=['','','','삼각형','사각형','오각형','육각형','칠각형','팔각형','구각형','십각형'];
function unitName(d,k){if(k<4)return String(d*Math.pow(10,k));if(k<8)return d*Math.pow(10,k-4)+'만';return d*Math.pow(10,k-8)+'억'}
function unitVal(s){var m=/^(\d+)(만|억)?$/.exec(s);return +m[1]*(m[2]==='만'?1e4:m[2]==='억'?1e8:1)}
function manF(m){return m>=10000?Math.floor(m/10000)+'억'+(m%10000?' '+(m%10000)+'만':''):m+'만'} /* m: 만 단위 개수 */
/* 그래프 틀: 가로 이름 labs, 눈금 한 칸 u, 칸 10개 */
var GX0=24,GX1=170,GY0=8,GY1=92,GCH=(GY1-GY0)/10;
function gFrame(labs,u){var h='',i,n=labs.length,w=(GX1-GX0)/n;
 for(i=0;i<=10;i++){var y=GY1-i*GCH;h+='<path d="M'+GX0+' '+y+' H'+GX1+'" stroke="'+(i%5===0?'#8aa1b5':'#d5e0ea')+'" stroke-width="'+(i%5===0?1:.7)+'"/>';if(i%5===0)h+='<text x="'+(GX0-3)+'" y="'+(y+3)+'" font-size="8" text-anchor="end" fill="#17324d">'+(i*u)+'</text>'}
 h+='<path d="M'+GX0+' '+GY0+' V'+GY1+' H'+GX1+'" stroke="#17324d" stroke-width="1.4" fill="none"/>';
 for(i=0;i<n;i++)h+='<text x="'+(GX0+w*(i+.5))+'" y="'+(GY1+11)+'" font-size="8.5" text-anchor="middle" fill="#17324d">'+labs[i]+'</text>';
 return {h:h,w:w}}
function svgG(inner){return '<svg viewBox="0 0 176 108" class="g4gr">'+inner+'</svg>'}
/* 평면도형의 이동: 3×3 칸 위의 조각 */
var MVSH=[[[0,0],[0,1],[0,2],[1,2]],[[1,0],[2,0],[0,1],[1,1],[1,2]],[[0,0],[1,0],[0,1],[1,1],[0,2]],[[0,0],[1,0],[2,0],[2,1]]];
var MVF={r90:function(p){return [2-p[1],p[0]]},r180:function(p){return [2-p[0],2-p[1]]},r270:function(p){return [p[1],2-p[0]]},fh:function(p){return [2-p[0],p[1]]},fv:function(p){return [p[0],2-p[1]]}};
var MVM={r90:[0,-1,1,0],r180:[-1,0,0,-1],r270:[0,1,-1,0],fh:[-1,0,0,1],fv:[1,0,0,-1]}; /* (u,v)->(a*u+b*v, c*u+d*v), 가운데 칸이 원점 */
function mvKey(c){return c.map(function(p){return ''+p[0]+p[1]}).sort().join(' ')}
function mvNorm(c){var mx=Math.min.apply(null,c.map(function(p){return p[0]})),my=Math.min.apply(null,c.map(function(p){return p[1]}));return mvKey(c.map(function(p){return [p[0]-mx,p[1]-my]}))}
function mvApply(c,ops){return ops.reduce(function(a,o){return o==='id'?a:a.map(MVF[o])},c)}
function mvApplyM(c,ops){return c.map(function(p){var u=p[0]-1,v=p[1]-1;ops.forEach(function(o){if(o==='id')return;var m=MVM[o],nu=m[0]*u+m[1]*v,nv=m[2]*u+m[3]*v;u=nu;v=nv});return [u+1,v+1]})}
function mvSvg(c){var h='<rect x="1" y="1" width="60" height="60" fill="#fff" stroke="#b9c8d6" stroke-width="1"/>';for(var i=1;i<3;i++)h+='<path d="M'+(1+i*20)+' 1 V61 M1 '+(1+i*20)+' H61" stroke="#d5e0ea" stroke-width="1"/>';
 c.forEach(function(p){h+='<rect x="'+(2+p[0]*20)+'" y="'+(2+p[1]*20)+'" width="18" height="18" rx="2" fill="#ff8a2a" stroke="#17324d" stroke-width="1.6"/>'});return '<svg viewBox="0 0 62 62" class="g4mv">'+h+'</svg>'}
/* 사각형 */
var QD={q:[[12,30],[88,14],[78,86],[22,72]],tz:[[30,22],[72,22],[92,80],[8,80]],pa:[[30,22],[94,22],[70,80],[6,80]],rh:[[50,6],[82,50],[50,94],[18,50]],re:[[10,26],[90,26],[90,74],[10,74]],sq:[[18,18],[82,18],[82,82],[18,82]]};
function qProps(P){var s=[0,1,2,3].map(function(i){var a=P[i],b=P[(i+1)%4];return [b[0]-a[0],b[1]-a[1]]}),cr=function(a,b){return a[0]*b[1]-a[1]*b[0]},dt=function(a,b){return a[0]*b[0]+a[1]*b[1]},L=s.map(function(v){return dt(v,v)});
 return {par:(cr(s[0],s[2])===0?1:0)+(cr(s[1],s[3])===0?1:0),eqs:L.every(function(x){return x===L[0]}),rt:[0,1,2,3].filter(function(i){return dt(s[i],s[(i+1)%4])===0}).length}}
var QC=[{t:'평행한 변이 한 쌍뿐',f:function(p){return p.par===1},set:['tz']},{t:'네 각이 모두 직각',f:function(p){return p.rt===4},set:['re','sq']},{t:'네 변의 길이가 모두 같음',f:function(p){return p.eqs},set:['rh','sq']},
 {t:'평행한 변이 하나도 없음',f:function(p){return p.par===0},set:['q']},{t:'네 변이 같고 직각이 없음',f:function(p){return p.eqs&&p.rt===0},set:['rh']},{t:'네 각 직각 · 정사각형 아님',f:function(p){return p.rt===4&&!p.eqs},set:['re']}];
function qSvg(k){var m=Math.random()<.5,t=R(0,3);return '<svg viewBox="0 0 100 100" class="pzsh"><polygon points="'+QD[k].map(function(p){var x=m?100-p[0]:p[0],y=p[1],i,z;for(i=0;i<t;i++){z=x;x=100-y;y=z}return [x,y]}).map(function(p){return p.join(',')}).join(' ')+'" fill="#cfe8ff" stroke="#17324d" stroke-width="4" stroke-linejoin="round"/></svg>'}
/* 다각형 */
function polyPts(n,irr){var i,a0=-Math.PI/2,pts=[];for(i=0;i<n;i++){var st=2*Math.PI/n,a=a0+st*i+(irr?(Math.random()-.5)*.55*st:0),r=irr?R(24,44):42;pts.push([50+r*Math.cos(a),50+r*Math.sin(a)])}return pts}
function sides(P){return P.map(function(p,i){var q=P[(i+1)%P.length];return Math.hypot(q[0]-p[0],q[1]-p[1])})}
function polySvg(P){return '<svg viewBox="0 0 100 100" class="g4pg"><polygon points="'+P.map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1)}).join(' ')+'" fill="#ffd36b" stroke="#17324d" stroke-width="3.5" stroke-linejoin="round"/></svg>'}
/* 원 위의 점으로 만든 볼록 다각형(irr: 간격 흔들기)을 아무 각도로 돌리기 */
function polyRot(n,irr){var st=2*Math.PI/n,a0=R(0,35)*Math.PI/18,pts=[],i;for(i=0;i<n;i++){var a=a0+st*i+(irr?(Math.random()-.5)*.55*st:0);pts.push([50+43*Math.cos(a),50+43*Math.sin(a)])}return pts}
/* 분수: 값 = T/n, 보기 값 문자열 'w_k_n' */
function fKey(Tn,n){return Math.floor(Tn/n)+'_'+(Tn%n)+'_'+n}
function fHtml(Tn,n){var w=Math.floor(Tn/n),k=Tn%n;return k===0?String(w):(w?'<b class="fw">'+w+'</b>':'')+frH(k,n)}
function fVal(key){var p=key.split('_');return (+p[0]*+p[2]+ +p[1])/+p[2]}
function fSame(a,b){var p=a.split('_'),q=b.split('_');return (+p[0]*+p[2]+ +p[1])*+q[2]===(+q[0]*+q[2]+ +q[1])*+p[2]}
/* 소수: h = 1/100 단위(또는 1/1000) 정수 */
function dF(v,den){var dg=String(den).length-1,i=Math.floor(v/den),f=String(v%den);while(f.length<dg)f='0'+f;f=f.replace(/0+$/,'');return f?i+'.'+f:String(i)}

/* 1. 큰 수: 자릿값·뛰어 세기 */
PUZ.add({g:4,t:0,id:'g4place',name:'큰 수 (자릿값·뛰어 세기)',std:'수와 연산 [4수01-01·02] 만·억, 자릿값, 뛰어 세기',make:function(l){
 if(Math.random()<.55){var L=l===0?5:l===1?R(6,8):R(9,10),k=R(1,L-1),d=R(1,9),dg=[],i;
  for(i=0;i<L;i++){var x;if(i===k)x=d;else do{x=R(i===L-1?1:0,9)}while(x===d);dg.push(x)}
  var N=+dg.slice().reverse().join(''),ans=unitName(d,k),ks=shuffle([k-3,k-2,k-1,k+1,k+2,k+3].filter(function(j){return j>=0&&j<=L+1})).slice(0,3),opts=shuffle([ans].concat(ks.map(function(j){return unitName(d,j)})));
  return {ask:'숫자 '+jo(d,'이','가')+' 나타내는 값은?',show:T(com(N))+sm(jo(d,'은','는')+'?'),options:txtOpts(opts),answer:ans,ok:function(v){return v===ans},
   check:Math.floor(N/Math.pow(10,k))%10===d&&String(N).split(String(d)).length===2&&unitVal(ans)===d*Math.pow(10,k)}}
 var s,a;if(l===0){s=pk([1,10]);a=R(12,800)}else if(l===1){s=pk([100,1000]);a=R(10,99-2*s/100)*100+(s===100?R(0,9)*10:0)}
 else if(Math.random()<.5){s=pk([10000,100000]);a=R(1,30)*10000}else{s=1000;a=R(80,89)*100}
 var b=a+s,ans2=b+s,c=candOpts(ans2,[ans2+s,b+10*s,s>=10?ans2+s/10:ans2+10],4);
 return {ask:'규칙에 맞게 □에 들어갈 수는?',show:T(manF(a)+', '+manF(b)+', □'),options:txtOpts(c.map(manF)),answer:manF(ans2),ok:function(v){return v===manF(ans2)},check:ans2-b===b-a&&b-a===s}}});

/* 2. 큰 수의 크기 비교 (고르기형) */
PUZ.add({sel:1,g:4,t:0,id:'g4cmp',name:'큰 수의 크기 비교',std:'수와 연산 [4수01-02] 큰 수의 크기 비교',make:function(l){
 var L=l===0?5:l===1?R(6,8):9,sh=l===0?1:2,head=String(R(Math.pow(10,sh-1),Math.pow(10,sh)-1)),v=[],g=0;
 while(v.length<4&&g++<200){var s=head;while(s.length<L)s+=R(0,9);if(v.indexOf(s)<0)v.push(s)}
 if(l===2){var t=String(R(9,9))+String(R(Math.pow(10,L-3),Math.pow(10,L-2)-1));if(v.indexOf(t)<0)v[R(0,3)]=t}
 var small=Math.random()<.5,nums=v.map(Number),best=String(small?Math.min.apply(null,nums):Math.max.apply(null,nums)),ans=com(best);
 var cmp=function(a,b){return a.length!==b.length?a.length-b.length:(a<b?-1:a>b?1:0)},b2=v.reduce(function(a,b){return (small?cmp(b,a)<0:cmp(b,a)>0)?b:a});
 return {ask:small?'가장 작은 수는?':'가장 큰 수는?',show:T(small?'가장 작은 수?':'가장 큰 수?'),options:shuffle(v.map(com)).map(function(x){return {v:x,html:'<span class="pzt'+(x.length>9?' g4sm':'')+'">'+x+'</span>'}}),answer:ans,ok:function(x){return x===ans},check:b2===best&&uniq(v).length===4}}});

/* 3. 각도의 합과 차 */
PUZ.add({g:4,t:0,id:'g4ang',name:'각도의 합과 차',std:'도형과 측정 [4수03-24] 각도, 각도의 합과 차',make:function(l){
 var a,b,ans,txt,op;
 if(l<2){var st=l===0?5:1;op=Math.random()<.5?'+':'−';if(l===0){a=R(4,34)*5;b=R(3,30)*5}else{a=R(15,170);b=R(15,170)}
  if(op==='−'&&a<b){var t=a;a=b;b=t}if(a===b)a+=st;
  ans=op==='+'?a+b:a-b;txt=a+'° '+op+' '+b+'° = □°'}
 else{op='360';do{a=R(40,150);b=R(40,150)}while(a+b>320);ans=360-a-b;txt='360°−'+a+'°−'+b+'°'}
 var c=candOpts(ans,[ans+10,ans-10,op==='+'?Math.abs(a-b):a+b,ans+5],4);
 return {ask:'□ 안에 알맞은 각도는?',show:T(txt),options:numOpts(ans,c),answer:ans,ok:function(v){return v===ans},check:op==='+'?ans-b===a:op==='−'?ans+b===a:ans+a+b===360}}});

/* 4. 삼각형·사각형의 각의 합 */
PUZ.add({g:4,t:1,id:'g4tri',name:'삼각형·사각형의 각',std:'도형과 측정 [4수03-25] 삼각형·사각형 각의 합 (이등변삼각형 [4수03-08])',make:function(l){
 var m=l===0?0:l===1?pk([0,1]):pk([1,2]),a,b,c,ans,show,cs,tot,ck;
 if(m===0){do{a=R(5,22)*5;b=R(5,22)*5}while(a+b>160);ans=180-a-b;show=T(a+'°, '+b+'°, □°')+sm('삼각형의 세 각');cs=[360-a-b,180-a,ans+10,ans-10];ck=a+b+ans===180}
 else if(m===1){var f=l===2?1:5;do{a=R(50/f,140/f)*f;b=R(50/f,140/f)*f;c=R(50/f,140/f)*f;ans=360-a-b-c}while(ans<45||ans>170);show=T(a+'°,'+b+'°,'+c+'°,□')+sm('사각형의 네 각');cs=[180-a-b-c,ans+10,ans-10,ans+20];ck=a+b+c+ans===360}
 else if(Math.random()<.5){var p=R(2,14)*10;ans=(180-p)/2;show=T(p+'°, □°, □°')+sm('이등변삼각형 · 밑각?');cs=[180-p,ans+10,ans-10,p];ck=p+2*ans===180}
 else{b=R(6,17)*5;ans=180-2*b;show=T('□°, '+b+'°, '+b+'°')+sm('이등변삼각형 · 남은 각?');cs=[180-b,ans+10,ans-10,b];ck=ans+2*b===180}
 var o=candOpts(ans,cs.filter(function(x){return x>0&&x<360}),4);
 return {ask:'□ 안에 알맞은 각도는?',show:show,options:numOpts(ans,o),answer:ans,ok:function(v){return v===ans},check:ck}}});

/* 5. 곱셈 (세 자리×두 자리) */
PUZ.add({g:4,t:1,id:'g4mul',name:'곱셈 (세 자리×두 자리)',std:'수와 연산 [4수01-04] (세 자리 수)×(두 자리 수)',make:function(l){
 var a=l===1?R(101,499):R(101,999),b=l===0?R(2,9)*10:l===1?R(11,39):R(11,99),ans=a*b,o=b%10,te=b-o,noShift=a*o+a*(te/10);
 var c=candOpts(ans,[noShift,ans+a,ans-a,ans+100,ans-10],4);
 return {ask:'답은?',show:T(a+' × '+b),options:numOpts(ans,c),answer:ans,ok:function(v){return v===ans},check:a*o+a*te===ans&&ans%b===0&&ans/b===a}}});

/* 6. 나눗셈 (두 자리 수로 나누기) */
PUZ.add({g:4,t:1,id:'g4div',name:'나눗셈 (두 자리 수로 나누기)',std:'수와 연산 [4수01-07] 나누는 수가 두 자리 수인 나눗셈',make:function(l){
 if(l===0){var d0=R(11,49),q0=R(2,9),n0=d0*q0;return {ask:'몫은?',show:T(n0+' ÷ '+d0),options:numOpts(q0,candOpts(q0,[q0+1,q0-1,q0+2,q0-2],4)),answer:q0,ok:function(v){return v===q0},check:Math.floor(n0/d0)===q0&&n0%d0===0}}
 var d=l===1?R(11,49):R(11,59),r=R(l===1?1:0,d-1),q=l===1?R(2,9):R(10,Math.floor((999-r)/d)),n=d*q+r,f=function(x,y){return x+' … '+y},ans=f(q,r);
 var c=[f(q-1,r+d),f(q+1,r),f(q,(r+1)%d)];if(r>0)c.push(f(q,0));
 return {ask:'몫과 나머지는?',show:T(n+' ÷ '+d)+sm('몫 … 나머지'),options:txtOpts(candOpts(ans,c,4)),answer:ans,ok:function(v){var p=v.split(' … ');return +p[0]*d+ +p[1]===n&&+p[1]<d},check:Math.floor(n/d)===q&&n%d===r&&q*d+r===n&&r<d&&n<=999}}});

/* 7. 평면도형의 이동 */
PUZ.add({g:4,t:1,id:'g4move',name:'평면도형의 이동',std:'도형과 측정 [4수03-04] 밀기, 뒤집기, 돌리기',make:function(l){
 var base=mvApply(pk(MVSH),pk([[],['r90'],['r180'],['r270'],['fh'],['fh','r90'],['fh','r180'],['fh','r270']])),ops,txt;
 if(l===0){var c0=pk([['id','오른쪽으로 밀면?'],['fh','오른쪽으로 뒤집으면?'],['fh','왼쪽으로 뒤집으면?'],['fv','위쪽으로 뒤집으면?'],['fv','아래쪽으로 뒤집으면?']]);ops=[c0[0]];txt=c0[1]}
 else if(l===1){var c1=pk([['r90','시계 방향 90°'],['r180','시계 방향 180°'],['r270','시계 방향 270°'],['r270','시계 반대 방향 90°'],['r180','시계 반대 방향 180°']]);ops=[c1[0]];txt=c1[1]+' 돌리면?'}
 else{var fl=pk([['fh','오른쪽'],['fv','아래쪽']]),ro=pk([['r90','시계 방향 90°'],['r180','시계 방향 180°'],['r270','시계 반대 방향 90°']]);ops=[fl[0],ro[0]];txt=fl[1]+'으로 뒤집고<br>'+ro[1]+' 돌리면?'}
 var img=mvApply(base,ops),ans=mvKey(img),all=[['id'],['r90'],['r180'],['r270'],['fh'],['fh','r90'],['fh','r180'],['fh','r270']].map(function(o){return mvApply(base,o)}),
  keys=uniq(all.map(mvKey)),oth=shuffle(keys.filter(function(k){return k!==ans})).slice(0,3),byK={};all.forEach(function(c){byK[mvKey(c)]=c});
 var opts=shuffle([ans].concat(oth)).map(function(k){return {v:k,html:mvSvg(byK[k])}});
 return {ask:'움직인 뒤의 모양은?',show:mvSvg(base)+sm(txt),options:opts,answer:ans,ok:function(v){return v===ans},check:mvKey(mvApplyM(base,ops))===ans&&uniq(all.map(mvNorm)).length===8}}});

/* 8. 막대그래프 읽기 */
PUZ.add({g:4,t:2,id:'g4bar',name:'막대그래프 읽기',std:'자료와 가능성 [4수04-01] 막대그래프',make:function(l){
 var labs=pk([['사과','배','귤','감'],['봄','여름','가을','겨울'],['1반','2반','3반','4반'],['축구','야구','농구','배구']]),u=l===0?1:l===1?pk([2,5]):pk([5,10,20]),cs=shuffle([1,2,3,4,5,6,7,8,9,10]).slice(0,4),fr=gFrame(labs,u),h=fr.h,bw=fr.w*.5,hs=[];
 cs.forEach(function(c,i){var x=GX0+fr.w*(i+.5)-bw/2,ht=c*GCH;hs.push(ht);h+='<rect x="'+x.toFixed(1)+'" y="'+(GY1-ht).toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+ht.toFixed(1)+'" fill="#58a6ff" stroke="#17324d" stroke-width="1"/>'});
 var rd=function(i){return Math.round(hs[i]/GCH)*u};
 if(l<2){var i0=R(0,3),ans=cs[i0]*u,c=candOpts(ans,[ans+u,ans-u,u>1?cs[i0]:ans+2,cs[(i0+1)%4]*u],4);
  return {ask:'눈금을 읽어요. '+jo(labs[i0],'은','는')+' 몇 명?',show:svgG(h)+sm(labs[i0]+'?'),options:numOpts(ans,c),answer:ans,ok:function(v){return v===ans},check:rd(i0)===ans}}
 var ij=shuffle([0,1,2,3]).slice(0,2);if(cs[ij[0]]<cs[ij[1]])ij.reverse();var a=ij[0],b=ij[1],ans2=(cs[a]-cs[b])*u,c2=candOpts(ans2,[ans2+u,ans2-u,cs[a]*u,(cs[a]+cs[b])*u].filter(function(x){return x>0}),4);
 return {ask:jo(labs[a],'은','는')+' '+labs[b]+'보다 몇 명 더 많아요?',show:svgG(h)+sm(labs[a]+' − '+labs[b]+'?'),options:numOpts(ans2,c2),answer:ans2,ok:function(v){return v===ans2},check:rd(a)-rd(b)===ans2}}});

/* 9. 규칙과 등호 */
PUZ.add({g:4,t:2,id:'g4eq',name:'등호가 있는 식 (규칙 찾기)',std:'변화와 관계 [4수02-02·03] 계산식의 규칙, 등호',make:function(l){
 var m=l===0?0:l===1?pk([0,1]):pk([1,2]),a,b,c,ans,txt,cs,ok;
 if(m===0){a=R(l===0?11:21,l===0?49:89);b=R(11,l===0?40:79);c=a+R(1,9)*(Math.random()<.5?1:-1);if(c>=a+b||c===a)c=a+R(1,5);ans=a+b-c;txt=a+' + '+b+' = '+c+' + □';cs=[a+b,ans+2*(c-a),ans+10,c-a];ok=function(v){return a+b===c+v}}
 else if(m===1){do{a=R(41,99);b=R(12,a-10);c=a+R(1,9)}while(c>99);ans=c-(a-b);txt=a+' − '+b+' = '+c+' − □';cs=[a-b,b-(c-a),ans+10,c-a];ok=function(v){return a-b===c-v}}
 else{var x=R(2,9),y=R(2,9),k=pk([2,3]);if(Math.random()<.5){a=x*k;b=y;c=x;ans=y*k}else{a=x;b=y*k;c=x*k;ans=y}txt=a+' × '+b+' = '+c+' × □';cs=[a*b,ans+k,b,a*b-c];ok=function(v){return a*b===c*v}}
 var o=candOpts(ans,cs.filter(function(v){return v>0&&!ok(v)}),4);
 return {ask:'등호(=) 양쪽이 같아지게 □를 채워요.',show:T(txt),options:numOpts(ans,o),answer:ans,ok:ok,check:ok(ans)&&ans>0}}});

/* 10. 분수의 덧셈과 뺄셈 (분모가 같은) */
PUZ.add({g:4,t:2,id:'g4frac',name:'분수의 덧셈·뺄셈 (같은 분모)',std:'수와 연산 [4수01-15] 분모가 같은 분수의 덧셈과 뺄셈',make:function(l){
 var n=l===0?R(3,9):R(4,12),add=Math.random()<.5,A,B,ans,cand=[],sh;
 if(l===0){if(add){do{A=R(1,n-2);B=R(1,n-1-A)}while(A+B>=n);ans=A+B;cand=[[A+B,2*n],[A+B+1,n],[A+B-1,n],[A*B,n]]}else{A=R(2,n-1);B=R(1,A-1);ans=A-B;cand=[[A+B,n],[A-B+1,n],[A-B-1,n],[A-B,2*n]]}}
 else if(l===1){if(add){do{A=R(1,n-1);B=R(1,n-1)}while(A+B<n);ans=A+B;cand=[[A+B,2*n],[A+B+n,n],[A+B-1,n],[A+B+1,n]]}else{var w=R(1,3);A=w*n;B=R(1,n-1);ans=A-B;cand=[[A-n+B,n],[(w-1)*n+(n-B)+1,n],[A-B-n,n],[A-B+1,n]]}}
 else{var w1=R(2,5),w2=R(1,w1-1),k1=R(1,n-1),k2=R(1,n-1);A=w1*n+k1;B=w2*n+k2;if(add){ans=A+B;cand=[[(w1+w2)*n+((k1+k2)%n),n],[ans+n,n],[ans-1,n],[ans+1,n]]}else{k1=R(1,n-2);k2=R(k1+1,n-1);A=w1*n+k1;B=w2*n+k2;ans=A-B;cand=[[(w1-w2)*n+(k2-k1),n],[ans+n,n],[ans-1,n],[ans+1,n]]}}
 var key=fKey(ans,n),opts=[key];cand.forEach(function(p){if(p[0]>0&&p[1]>0&&opts.length<4){var k=fKey(p[0],p[1]);if(!opts.some(function(o){return fSame(o,k)}))opts.push(k)}});
 for(var j=2;opts.length<4;j++){var kk=fKey(ans+j,n);if(!opts.some(function(o){return fSame(o,kk)}))opts.push(kk)}
 var html=function(k){var p=k.split('_');return fHtml(+p[0]*+p[2]+ +p[1],+p[2])};
 return {ask:'계산해 보세요.',show:fHtml(A,n)+' '+(add?'+':'−')+' '+fHtml(B,n),options:shuffle(opts).map(function(k){return {v:k,html:html(k)}}),answer:key,ok:function(v){return fSame(v,key)},
  check:Math.abs(fVal(key)-(add?A/n+B/n:A/n-B/n))<1e-9&&ans>0}}});

/* 11. 소수의 크기 비교 (고르기형) */
PUZ.add({sel:1,g:4,t:2,id:'g4dec',name:'소수 두·세 자리 크기 비교',std:'수와 연산 [4수01-13·14] 소수 두·세 자리 수, 크기 비교',make:function(l){
 var ip=l===0?0:R(0,9),v=[],g=0;
 while(v.length<4&&g++<300){var pl=l===0?R(1,2):R(1,3),i2=l===2?ip+R(0,1):ip,f=R(1,Math.pow(10,pl)-1);if(f%10===0&&pl>1)continue;var x=i2*1000+f*Math.pow(10,3-pl);if(x%1000!==0&&v.indexOf(x)<0)v.push(x)}
 var small=Math.random()<.5,best=small?Math.min.apply(null,v):Math.max.apply(null,v),ans=dF(best,1000),ss=v.map(function(x){return dF(x,1000)});
 var pad=function(s){var p=s.split('.');return ('000'+p[0]).slice(-3)+(p[1]+'000').slice(0,3)},b2=ss.reduce(function(a,b){return (small?pad(b)<pad(a):pad(b)>pad(a))?b:a});
 return {ask:small?'가장 작은 수는?':'가장 큰 수는?',show:T(small?'가장 작은 수?':'가장 큰 수?'),options:txtOpts(ss),answer:ans,ok:function(x){return x===ans},check:b2===ans&&uniq(ss).length===4}}});

/* 12. 소수의 덧셈과 뺄셈 */
PUZ.add({g:4,t:3,id:'g4dadd',name:'소수의 덧셈·뺄셈',std:'수와 연산 [4수01-16] 소수 두 자리 수 범위의 덧셈과 뺄셈',make:function(l){
 var add=Math.random()<.5,a,b,mis=null;
 var h2=function(x){return x%10?x:x+R(1,9)};
 if(l===0){a=R(11,99)*10;b=R(11,99)*10}else if(l===1){a=h2(R(101,999));b=h2(R(101,989))}
 else if(add||Math.random()<.5){a=R(11,99)*10;b=h2(R(101,489));mis=a/10+b;if(Math.random()<.5){var t=a;a=b;b=t}}else{a=R(2,9)*100;b=h2(R(101,a-11))}
 if(!add&&a<b){var t2=a;a=b;b=t2}if(!add&&a===b)a+=10;
 var ans=add?a+b:a-b,fa=dF(a,100),fb=dF(b,100),cs=l===0?[ans+10,ans-10,ans+100,ans-100,ans+20]:[ans+10,ans-10,ans+1,ans-1,ans+100];if(mis!==null&&add)cs.unshift(mis);
 var o=candOpts(ans,cs.filter(function(x){return x>=0}),4).map(function(x){return dF(x,100)});
 return {ask:'답은?',show:T(fa+' '+(add?'+':'−')+' '+fb),options:txtOpts(o),answer:dF(ans,100),ok:function(v){return v===dF(ans,100)},check:Math.abs((add?parseFloat(fa)+parseFloat(fb):parseFloat(fa)-parseFloat(fb))-parseFloat(dF(ans,100)))<1e-9}}});

/* 13. 삼각형 분류 (각) */
PUZ.add({g:4,t:3,id:'g4trik',name:'예각·직각·둔각삼각형',std:'도형과 측정 [4수03-09] 예각삼각형, 직각삼각형, 둔각삼각형',make:function(l){
 var ty=R(0,2),f=l===2?1:5,a,b,c,g=0;
 do{if(ty===0){a=R(35/f,85/f)*f;b=R(35/f,85/f)*f;c=180-a-b}else if(ty===1){a=90;b=R(15/f,75/f)*f;c=90-b}else{a=l===2?R(91,110):R(19,30)*5;b=R(2,(180-a)/f-2)*f;c=180-a-b}}while(g++<200&&(Math.max(a,b,c)>=90&&ty===0||Math.min(a,b,c)<10||(ty===0&&Math.max(a,b,c)<(l===2?78:0))));
 var arr=shuffle([a,b,c]),hide=l===0?-1:R(0,2),nm=['예각삼각형','직각삼각형','둔각삼각형'],mx=Math.max(a,b,c),ans=mx<90?nm[0]:mx===90?nm[1]:nm[2],acute=arr.filter(function(x){return x<90}).length;
 var ans2=acute===3?nm[0]:arr.indexOf(90)>=0?nm[1]:nm[2];
 return {ask:'각의 크기로 보면 어떤 삼각형?',show:T(arr.map(function(x,i){return (i===hide?'□':x)+'°'}).join(', '))+sm('삼각형의 세 각'),options:txtOpts(shuffle(nm)),answer:ans,ok:function(v){return v===ans},check:ans===ans2&&a+b+c===180}}});

/* 14. 사각형 고르기 (고르기형) */
PUZ.add({sel:1,g:4,t:3,id:'g4quad',name:'사각형 고르기 (수직·평행)',std:'도형과 측정 [4수03-03·10] 수직과 평행, 여러 가지 사각형',make:function(l){
 var ci=l===0?pk([1,2]):l===1?pk([0,1,2,3]):pk([0,3,4,5]),C=QC[ci],ans=pk(C.set),no=Object.keys(QD).filter(function(k){return C.set.indexOf(k)<0}),opts=shuffle([ans].concat(shuffle(no).slice(0,3)));
 var good=opts.filter(function(k){return C.f(qProps(QD[k]))});
 return {ask:'조건에 맞는 사각형은?',show:'<span class="g4cl">'+C.t+'</span>',options:opts.map(function(k){return {v:k,html:qSvg(k)}}),answer:ans,ok:function(v){return C.f(qProps(QD[v]))},check:good.length===1&&good[0]===ans}}});

/* 15. 다각형 */
PUZ.add({g:4,t:3,id:'g4poly',name:'다각형 이름·대각선',std:'도형과 측정 [4수03-11] 다각형, 정다각형, 대각선',make:function(l){
 if(l<2){var n=l===0?R(5,8):R(5,9),irr=l===1&&Math.random()<.5,wob=l===0&&Math.random()<.5,P,g=0,sd;do{P=irr&&Math.random()<.5?polyPts(n,irr):polyRot(n,irr||wob);sd=sides(P)}while(irr&&g++<100&&Math.max.apply(null,sd)/Math.min.apply(null,sd)<1.35);
  var ans=(irr||l===0?'':'정')+NM[n],o=l===0?[NM[n],NM[n-1],NM[n+1],NM[n+2]]:irr?[NM[n],'정'+NM[n],NM[n+1],NM[n-1]]:['정'+NM[n],'정'+NM[n+1],'정'+NM[n-1],NM[n+1]];
  var reg=Math.max.apply(null,sd)-Math.min.apply(null,sd)<.5,ans2=(reg&&l===1?'정':'')+NM[P.length];
  return {ask:'이 도형의 이름은?',show:polySvg(P)+sm('이름은?'),options:txtOpts(shuffle(uniq(o))),answer:ans,ok:function(v){return v===ans},check:ans===ans2&&uniq(o).length===4}}
 var m=R(4,7),Q=polyRot(m,true),d=m*(m-3)/2,cnt=0;for(var i=0;i<m;i++)for(var j=i+1;j<m;j++)if(j-i!==1&&!(i===0&&j===m-1))cnt++;
 return {ask:'대각선은 모두 몇 개?',show:polySvg(Q)+sm('대각선은 몇 개?'),options:numOpts(d,candOpts(d,[m*(m-3),m*(m-1)/2,m-3,d+1,d-1].filter(function(x){return x>0}),4)),answer:d,ok:function(v){return v===d},check:cnt===d}}});

/* 16. 꺾은선그래프 (고르기형) */
PUZ.add({sel:1,g:4,t:3,id:'g4line',name:'꺾은선그래프 읽기',std:'자료와 가능성 [4수04-02] 꺾은선그래프',make:function(l){
 var labs=pk([['월','화','수','목','금'],['3월','4월','5월','6월','7월'],['9시','10시','11시','12시','1시']]),u=l===0?1:l===1?2:pk([5,10]),up=l<2||Math.random()<.5,cs,ds,g=0,best;
 do{cs=[0,1,2,3,4].map(function(){return R(0,10)});ds=[0,1,2,3].map(function(i){return cs[i+1]-cs[i]});var ex=up?Math.max.apply(null,ds):Math.min.apply(null,ds);best=ds.indexOf(ex)}
 while(g++<300&&(l>0&&(ds.filter(function(x){return x===ds[best]}).length!==1||(up?ds[best]<=0:ds[best]>=0))));
 var fr=gFrame(labs,u),pts=cs.map(function(c,i){return [GX0+fr.w*(i+.5),GY1-c*GCH]}),h=fr.h+'<polyline points="'+pts.map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1)}).join(' ')+'" fill="none" stroke="#e5484d" stroke-width="2"/>';
 pts.forEach(function(p){h+='<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="2.6" fill="#e5484d"/>'});
 if(l===0){var i0=R(0,4),ans=cs[i0]*u,o=candOpts(ans,[ans+1,ans-1,cs[(i0+1)%5]*u,ans+2],4);
  return {ask:'눈금을 읽어요. '+labs[i0]+'의 값은?',show:svgG(h)+sm(labs[i0]+'?'),options:numOpts(ans,o),answer:ans,ok:function(v){return v===ans},check:Math.round((GY1-pts[i0][1])/GCH)*u===ans}}
 var iv=[0,1,2,3].map(function(i){return labs[i]+'~'+labs[i+1]}),ans2=iv[best],dy=[0,1,2,3].map(function(i){return pts[i][1]-pts[i+1][1]}),b2=0;
 dy.forEach(function(x,i){if(up?x>dy[b2]:x<dy[b2])b2=i});
 return {ask:up?'가장 많이 늘어난 때는?':'가장 많이 줄어든 때는?',show:svgG(h)+sm(up?'가장 많이 늘어난 때?':'가장 많이 줄어든 때?'),options:txtOpts(iv),answer:ans2,ok:function(v){var i=iv.indexOf(v);return ds[i]===ds[best]&&(up?ds[i]>0:ds[i]<0)},check:b2===best}}});

/* --- 학년 정보 --- */
GDATA[4]={testset:[null,null,['g4place','g4cmp','g4ang','g4tri','g4mul','g4div','g4move','g4bar','g4eq','g4place'],
  ['g4mul','g4div','g4tri','g4frac','g4dec','g4dadd','g4trik','g4quad','g4poly','g4line'],
  ['g4div','g4div','g4frac','g4frac','g4dadd','g4dec','g4eq','g4tri','g4move','g4line']],
 hard:{g4place:'g4cmp',g4cmp:'g4place',g4ang:'g4tri',g4tri:'g4trik',g4mul:'g4div',g4div:'g4mul',g4move:'g4poly',g4bar:'g4line',g4eq:'g4mul',g4frac:'g4dadd',g4dec:'g4dadd',g4dadd:'g4frac',g4trik:'g4tri',g4quad:'g4trik',g4poly:'g4quad',g4line:'g4bar'},map:{},
 weeks:[null,['큰 수: 만과 다섯 자리 수',[['puz','g4place']]],['큰 수: 십만·백만·천만',[['puz','g4place'],['puz','g4cmp']]],['큰 수: 억, 뛰어 세기',[['puz','g4place']]],['큰 수: 크기 비교',[['puz','g4cmp'],['puz','g4place']]],
  ['각도: 각의 크기',[['puz','g4ang']]],['각도: 각도의 합과 차',[['puz','g4ang']]],['삼각형·사각형의 각의 합',[['puz','g4tri'],['puz','g4ang']]],
  ['곱셈: 세 자리×두 자리',[['puz','g4mul']]],['나눗셈: 두 자리 수로 나누기',[['puz','g4div']]],['나눗셈: 몫이 두 자리',[['puz','g4div'],['puz','g4mul']]],
  ['평면도형의 이동',[['puz','g4move']]],['막대그래프',[['puz','g4bar']]],['규칙 찾기와 등호',[['puz','g4eq'],['puz','g4mul']]],
  ['분수의 덧셈',[['puz','g4frac']]],['분수의 뺄셈',[['puz','g4frac']]],['대분수의 덧셈과 뺄셈',[['puz','g4frac'],['puz','g4eq']]],
  ['삼각형: 이등변삼각형',[['puz','g4tri'],['puz','g4trik']]],['삼각형: 예각·둔각삼각형',[['puz','g4trik']]],
  ['소수 두 자리·세 자리 수',[['puz','g4dec']]],['소수의 크기 비교',[['puz','g4dec'],['puz','g4dadd']]],['소수의 덧셈과 뺄셈',[['puz','g4dadd']]],
  ['사각형: 수직과 평행',[['puz','g4quad']]],['사각형: 여러 가지 사각형',[['puz','g4quad'],['puz','g4trik']]],['꺾은선그래프',[['puz','g4line'],['puz','g4bar']]],
  ['다각형과 대각선',[['puz','g4poly'],['puz','g4quad']]],['4학년 총정리',[['puz','g4div'],['puz','g4frac'],['puz','g4dadd']]]]};
addGrade(4,'4학년','초등 4학년');
var U={a:'초4 1학기 · 큰 수',b:'초4 1학기 · 각도',c:'초4 1학기 · 곱셈과 나눗셈',d:'초4 1학기 · 평면도형의 이동',e:'초4 1학기 · 막대그래프',f:'초4 1학기 · 규칙 찾기',
 g:'초4 2학기 · 분수의 덧셈과 뺄셈',h:'초4 2학기 · 삼각형',i:'초4 2학기 · 소수의 덧셈과 뺄셈',j:'초4 2학기 · 사각형',k:'초4 2학기 · 꺾은선그래프',m:'초4 2학기 · 다각형'};
curr('g4place',U.a,'4수01-01·02');curr('g4cmp',U.a,'4수01-02');curr('g4ang',U.b,'4수03-24');
curr('g4tri',function(l){return l===2?{u:U.b+' 또는 2학기 · 삼각형',c:'4수03-25·08',x:'이등변삼각형의 두 밑각은 같음'}:{u:U.b,c:'4수03-25',x:''}});
curr('g4mul',U.c,'4수01-04');curr('g4div',U.c,'4수01-07');curr('g4move',U.d,'4수03-04');curr('g4bar',U.e,'4수04-01');curr('g4eq',U.f,'4수02-02·03');
curr('g4frac',U.g,'4수01-15');curr('g4dec',U.i,'4수01-13·14');curr('g4dadd',U.i,'4수01-16');curr('g4trik',U.h,'4수03-09');curr('g4quad',U.j,'4수03-03·10');curr('g4poly',U.m,'4수03-11');curr('g4line',U.k,'4수04-02');
hint('g4place','네 자리씩 끊어 읽어요.','오른쪽부터 네 자리마다 만, 억이 붙어요. 뛰어 세기는 어느 자리 숫자가 바뀌는지 봐요.');
hint('g4cmp','자리 수부터 세어 봐요.','자리 수가 많은 쪽이 커요. 같으면 가장 높은 자리부터 차례로 비교해요.');
hint('g4ang','각도도 수처럼 더하고 빼요.','도(°)끼리 더하거나 빼요. 한 바퀴는 360°예요.');
hint('g4tri','삼각형은 180°, 사각형은 360°.','세 각(네 각)의 합에서 아는 각을 빼면 남은 각이에요. 이등변삼각형은 두 밑각이 같아요.');
hint('g4mul','곱하는 수를 몇십과 몇으로 나눠요.','213×24 = 213×20 + 213×4. 몇십을 곱한 값은 자리를 하나 올려 써요.');
hint('g4div','나누는 수를 몇십으로 어림해 몫을 짐작해요.','어림한 몫을 곱해 보고, 크면 1 줄이고 남은 수가 나누는 수보다 크면 1 늘려요. 나머지는 나누는 수보다 작아요.');
hint('g4move','종이를 돌리거나 뒤집는다고 생각해요.','뒤집으면 왼쪽↔오른쪽(또는 위↔아래)이 바뀌고, 시계 방향 90°는 위쪽이 오른쪽으로 가요.');
hint('g4bar','눈금 한 칸이 얼마인지 먼저 봐요.','0과 굵은 선의 수를 보고 한 칸의 크기를 구한 뒤, 막대가 몇 칸인지 곱해요.');
hint('g4eq','=는 양쪽이 같다는 뜻이에요.','한쪽 수가 얼마나 커졌는지 보고, 다른 쪽에서 그만큼 맞춰요.');
hint('g4frac','분모는 그대로, 분자끼리 계산해요.','분자끼리 더하거나 빼요. 분자가 분모보다 커지면 자연수로 올리고, 모자라면 1을 빌려 와요.');
hint('g4dec','소수점을 맞춰 놓고 비교해요.','자연수 부분부터, 그다음 소수 첫째·둘째·셋째 자리 순서로 비교해요. 자리 수가 많다고 큰 것은 아니에요.');
hint('g4dadd','소수점끼리 줄을 맞춰요.','빈자리에 0을 채워 자리를 맞춘 뒤 자연수처럼 계산하고 소수점을 그대로 내려요.');
hint('g4trik','가장 큰 각을 찾아요.','가장 큰 각이 90°보다 작으면 예각, 90°이면 직각, 크면 둔각삼각형이에요. 모르는 각은 180°에서 빼서 구해요.');
hint('g4quad','변끼리 평행한지, 각이 직각인지 봐요.','평행한 변이 한 쌍이라도 있으면 사다리꼴, 두 쌍이면 평행사변형. 네 변이 같으면 마름모, 네 각이 직각이면 직사각형이에요.');
hint('g4poly','변(꼭짓점)의 수를 세어요.','변의 수가 이름이에요. 변과 각이 모두 같아야 정다각형. 대각선은 이웃하지 않은 두 꼭짓점을 이은 선분이에요.');
hint('g4line','점과 점 사이 선의 기울기를 봐요.','선이 가장 가파르게 올라간(내려간) 곳이 가장 많이 늘어난(줄어든) 때예요.');
}

/* ============================ 5학년 (창 81) ============================ */
function add5(){
(function(){if(typeof document==='undefined'||document.getElementById('g5css'))return;var s=document.createElement('style');s.id='g5css';
 s.textContent='.g5f{width:200px;height:114px}.g5tb{width:200px;height:65px}.g5sy{width:96px;height:96px}';document.head.appendChild(s)})();
/* --- 도우미 --- */
var INK='#17324d',NM5=['','','','삼각형','사각형','오각형','육각형'];
function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){var t=a%b;a=b;b=t}return a}
function lcm(a,b){return a/gcd(a,b)*b}
function isInt(x){return x===Math.floor(x)}
/* 분수: 보기 값 'p/q'(기약 가분수 문자열), 그림은 대분수 */
function fk(p,q){var g=gcd(p,q);return (p/g)+'/'+(q/g)}
function fp(k){var s=String(k).split('/');return [+s[0],+(s[1]||1)]}
function fv(k){var s=fp(k);return s[0]/s[1]}
function mixH(p,q){var w=Math.floor(p/q),r=p%q;if(!r)return '<span class="pzt">'+w+'</span>';return (w?'<b class="fw">'+w+'</b>':'')+frH(r,q)}
function fkH(k){var s=fp(k);return mixH(s[0],s[1])}
function fOpts(ans,cs){var o=[ans],x=fp(ans),i;
 cs.forEach(function(c){if(o.length<4&&c[0]>0&&c[1]>0&&isInt(c[0])&&isInt(c[1])){var k=fk(c[0],c[1]);if(o.indexOf(k)<0)o.push(k)}});
 for(i=1;o.length<4&&i<60;i++)[fk(x[0]+i,x[1]),x[0]-i>0?fk(x[0]-i,x[1]):''].forEach(function(k){if(k&&o.length<4&&o.indexOf(k)<0)o.push(k)});
 return shuffle(o).map(function(k){return {v:k,html:fkH(k)}})}
/* 소수: 정수 v / den */
function dF(v,den){var dg=String(den).length-1,i=Math.floor(v/den),f=String(v%den);while(f.length<dg)f='0'+f;f=f.replace(/0+$/,'');return f?i+'.'+f:String(i)}
/* 그림 */
function svg(cls,w,h,inner){return '<svg viewBox="0 0 '+w+' '+h+'" class="'+cls+'">'+inner+'</svg>'}
function P2(P){return P.map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1)}).join(' ')}
function poly(P,fill){return '<polygon points="'+P2(P)+'" fill="'+(fill||'#cfe8ff')+'" stroke="'+INK+'" stroke-width="2" stroke-linejoin="round"/>'}
function ln(a,b,dash){return '<path d="M'+a[0].toFixed(1)+' '+a[1].toFixed(1)+' L'+b[0].toFixed(1)+' '+b[1].toFixed(1)+'" stroke="'+(dash?'#5b7186':INK)+'" stroke-width="'+(dash?1.4:2)+'"'+(dash?' stroke-dasharray="4 3"':'')+' fill="none"/>'}
function tx(p,t,sz,col){sz=sz||13;return '<text x="'+p[0].toFixed(1)+'" y="'+(p[1]+sz*.36).toFixed(1)+'" font-size="'+sz+'" font-weight="700" text-anchor="middle" fill="'+(col||INK)+'">'+t+'</text>'}
function cm(n){return n+'<tspan font-size="9">cm</tspan>'}
function cen(P){var x=0,y=0;P.forEach(function(p){x+=p[0];y+=p[1]});return [x/P.length,y/P.length]}
function sideLab(P,i,t,off){var a=P[i],b=P[(i+1)%P.length],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],c=cen(P),nx=b[1]-a[1],ny=a[0]-b[0],L=Math.hypot(nx,ny)||1;nx/=L;ny/=L;
 if(nx*(m[0]-c[0])+ny*(m[1]-c[1])<0){nx=-nx;ny=-ny}var tw=String(t).replace(/<[^>]+>/g,'').length*7.4,o=(off||5)+Math.abs(nx)*tw/2+Math.abs(ny)*7;return tx([m[0]+nx*o,m[1]+ny*o],t)}
function outLab(P,i,t,off){var c=cen(P),p=P[i],dx=p[0]-c[0],dy=p[1]-c[1],L=Math.hypot(dx,dy)||1;return tx([p[0]+dx/L*(off||9),p[1]+dy/L*(off||9)],t,11)}
function inLab(P,i,t){var p=P[i],a=P[(i+1)%3],b=P[(i+2)%3],u=[a[0]-p[0],a[1]-p[1]],v=[b[0]-p[0],b[1]-p[1]],lu=Math.hypot(u[0],u[1]),lv=Math.hypot(v[0],v[1]),d=[u[0]/lu+v[0]/lv,u[1]/lu+v[1]/lv],ld=Math.hypot(d[0],d[1])||1;
 return tx([p[0]+d[0]/ld*18,p[1]+d[1]/ld*18],t,12)}
/* 점들을 상자(x0,y0,w,h) 가운데에 맞추는 함수 (k 를 주면 그 배율) */
function fitF(P,x0,y0,w,h,k){var xs=P.map(function(p){return p[0]}),ys=P.map(function(p){return p[1]}),mx=Math.min.apply(null,xs),Mx=Math.max.apply(null,xs),my=Math.min.apply(null,ys),My=Math.max.apply(null,ys);
 if(!k)k=Math.min(w/((Mx-mx)||1),h/((My-my)||1));var ox=x0+(w-(Mx-mx)*k)/2-mx*k,oy=y0+(h-(My-my)*k)/2-my*k;var f=function(p){return [ox+p[0]*k,oy+p[1]*k]};f.k=k;return f}
function ext(P){var xs=P.map(function(p){return p[0]}),ys=P.map(function(p){return p[1]});return [Math.max.apply(null,xs)-Math.min.apply(null,xs),Math.max.apply(null,ys)-Math.min.apply(null,ys)]}
function shoe(P){var s=0;P.forEach(function(p,i){var q=P[(i+1)%P.length];s+=p[0]*q[1]-q[0]*p[1]});return Math.abs(s)/2}
function perim(P){var s=0;P.forEach(function(p,i){var q=P[(i+1)%P.length];s+=Math.hypot(q[0]-p[0],q[1]-p[1])});return s}
function rmk(p,sx,sy){var s=6;return '<path d="M'+(p[0]+sx*s).toFixed(1)+' '+p[1].toFixed(1)+' V'+(p[1]+sy*s).toFixed(1)+' H'+p[0].toFixed(1)+'" fill="none" stroke="#5b7186" stroke-width="1"/>'} /* 직각 표시 */
function regPts(n,r,cx,cy){var P=[];for(var i=0;i<n;i++){var a=Math.PI/2+Math.PI/n+2*Math.PI*i/n;P.push([cx+r*Math.cos(a),cy+r*Math.sin(a)])}return P} /* 아래 변이 가로 */
function axes(P){var c=cen(P),n=P.length,cand=[],angs=[],cnt=0;
 P.forEach(function(p,i){var q=P[(i+1)%n];cand.push([p[0]-c[0],p[1]-c[1]]);cand.push([(p[0]+q[0])/2-c[0],(p[1]+q[1])/2-c[1]])});
 cand.forEach(function(d){if(Math.hypot(d[0],d[1])<1e-6)return;var a=Math.atan2(d[1],d[0]);a=((a%Math.PI)+Math.PI)%Math.PI;
  if(!angs.some(function(b){var e=Math.abs(b-a);return e<1e-4||Math.abs(e-Math.PI)<1e-4}))angs.push(a)});
 angs.forEach(function(a){var ux=Math.cos(a),uy=Math.sin(a);if(P.every(function(p){var x=p[0]-c[0],y=p[1]-c[1],d=x*ux+y*uy,rx=2*d*ux-x+c[0],ry=2*d*uy-y+c[1];return P.some(function(q){return Math.hypot(q[0]-rx,q[1]-ry)<.5})}))cnt++});
 return cnt}
function nOk(ans){return function(v){return v===ans}}
function NO(ans,cs){var c=candOpts(ans,cs.filter(function(x){return typeof x==='number'&&isInt(x)&&x>=0&&x!==ans}),4);return numOpts(ans,c)}

/* 1. 자연수의 혼합 계산 */
function ev(s){var i=0;s=s.replace(/\s/g,'');function num(){if(s[i]==='('){i++;var v=ex();i++;return v}var j=i;while(i<s.length&&/\d/.test(s[i]))i++;return +s.slice(j,i)}
 function term(){var v=num();while(s[i]==='×'||s[i]==='÷'){var o=s[i++],w=num();v=o==='×'?v*w:v/w}return v}
 function ex(){var v=term();while(s[i]==='+'||s[i]==='−'){var o=s[i++],w=term();v=o==='+'?v+w:v-w}return v}return ex()}
function ltr(s){var t=s.replace(/[\s()]/g,'').match(/\d+|[+−×÷]/g),v=+t[0];for(var i=1;i<t.length;i+=2){var w=+t[i+1],o=t[i];v=o==='+'?v+w:o==='−'?v-w:o==='×'?v*w:v/w}return v} /* 앞에서부터 차례로(틀린 순서) */
PUZ.add({g:5,t:0,id:'g5mix',name:'자연수의 혼합 계산',std:'수와 연산 [6수01-01] 덧셈·뺄셈·곱셈·나눗셈의 혼합 계산',make:function(l){
 var s,a,b,c,d,e,k,f;
 if(l===0){f=R(0,3);b=R(2,9);c=R(2,9);k=R(2,9);
  if(f===0){a=R(10,60);s=a+' + '+b+' × '+c}else if(f===1){a=b*c+R(3,40);s=a+' − '+b+' × '+c}else if(f===2){a=R(10,60);s=a+' + '+(c*k)+' ÷ '+c}else{a=k+R(3,50);s=a+' − '+(c*k)+' ÷ '+c}}
 else if(l===1){f=R(0,3);
  if(f===0){a=R(2,9);b=R(5,30);c=R(2,15);s=a+' × ('+b+' + '+c+')'}else if(f===1){c=R(2,9);k=R(2,12);b=R(5,40);a=b+c*k;s='('+a+' − '+b+') ÷ '+c}
  else if(f===2){b=R(5,30);c=R(5,30);a=b+c+R(3,40);s=a+' − ('+b+' + '+c+')'}else{a=R(2,20);b=R(2,20);c=R(2,9);s='('+a+' + '+b+') × '+c}}
 else{f=R(0,2);b=R(2,9);c=R(2,9);e=R(2,9);k=R(2,9);d=e*k;
  if(f===0){a=R(10,50);s=a+'+'+b+'×'+c+'−'+d+'÷'+e}else if(f===1){a=R(3,20);b=R(3,20);c=R(2,6);d=R(5,(a+b)*c-5);s='('+a+'+'+b+')×'+c+'−'+d}
  else{a=b*c+R(2,30);s=a+'−'+b+'×'+c+'+'+d+'÷'+e}}
 var ans=ev(s),cs=[ltr(s),ev(s.replace(/[()]/g,'')),ltr(s.replace(/[()]/g,'')),ans+10,ans-10,ans+c].filter(function(x){return isInt(x)&&x>0});
 var ok=nOk(ans),chk=(function(){/* 두 번째 방법: 괄호 → 곱셈·나눗셈 → 덧셈·뺄셈을 한 단계씩 줄여 계산 */var t=s.replace(/\s/g,''),m;
  while((m=/\(([^()]+)\)/.exec(t)))t=t.replace(m[0],String(ev(m[1])));
  while((m=/(\d+)([×÷])(\d+)/.exec(t)))t=t.replace(m[0],String(m[2]==='×'?+m[1]*+m[3]:+m[1]/+m[3]));
  while((m=/^(\d+)([+−])(\d+)/.exec(t)))t=t.replace(m[0],String(m[2]==='+'?+m[1]+ +m[3]:+m[1]-+m[3]));return +t})();
 return {ask:'계산 순서를 지켜 계산하면?',show:T(s),options:NO(ans,cs),answer:ans,ok:ok,check:chk===ans&&isInt(ans)&&ans>0}}});

/* 2. 약수·배수 고르기 (고르기형) */
PUZ.add({sel:1,g:5,t:0,id:'g5mult',name:'약수와 배수 고르기',std:'수와 연산 [6수01-04·05] 약수·공약수, 배수·공배수',make:function(l){
 var m=l===0?R(0,1):l===1?R(0,1):R(2,3),cond,txt,ans,pool=[],i,n,a,b;
 if(m===0){n=l===0?pk([12,16,18,20,24,28,30,36]):pk([32,40,42,45,48,54,56,60,63,64,72,84,90,96]);var dv=[];for(i=2;i<n;i++)if(n%i===0)dv.push(i);ans=pk(dv);cond=function(v){return n%v===0};txt=n+'의 약수';
  for(i=Math.max(2,ans-6);i<=Math.min(n-1,ans+8);i++)if(!cond(i))pool.push(i)}
 else if(m===1){n=l===0?R(3,9):R(6,15);var q=R(3,l===0?9:8);ans=n*q;cond=function(v){return v%n===0};txt=n+'의 배수';
  for(i=ans-n+1;i<ans+n;i++)if(i>0&&!cond(i))pool.push(i)}
 else if(m===2){var g=pk([4,6,8,9,10,12]),xy=pk([[2,3],[3,4],[2,5],[3,5],[4,5],[5,6]]);a=g*xy[0];b=g*xy[1];var cd=[];for(i=2;i<=g;i++)if(g%i===0)cd.push(i);ans=pk(cd);
  cond=function(v){return a%v===0&&b%v===0};txt=a+jo(a,'과','와')+' '+b+'의 공약수';
  for(i=2;i<=b;i++)if((a%i===0||b%i===0)&&!cond(i))pool.push(i);if(pool.length<3)for(i=2;i<b;i++)if(!cond(i)&&pool.indexOf(i)<0)pool.push(i)}
 else{a=R(3,9);do{b=R(4,12)}while(b===a||b%a===0||a%b===0);var L=lcm(a,b);ans=L*R(1,Math.max(1,Math.floor(150/L)));cond=function(v){return v%a===0&&v%b===0};txt=a+jo(a,'과','와')+' '+b+'의 공배수';
  for(i=a;i<=ans+2*b;i+=a)if(!cond(i))pool.push(i);for(i=b;i<=ans+2*b;i+=b)if(!cond(i)&&pool.indexOf(i)<0)pool.push(i)}
 var oth=shuffle(pool.filter(function(v){return v!==ans&&!cond(v)})).slice(0,3),opts=shuffle([ans].concat(oth));
 /* 두 번째 방법: 약수는 곱해서 n 이 되는 짝으로, 배수는 곱셈표로 다시 셈 */
 var good=opts.filter(function(v){if(m===0){for(var x=1;x<=n;x++)if(x*v===n)return true;return false}if(m===1){for(var y=1;n*y<=v;y++)if(n*y===v)return true;return false}
  if(m===2){var r=0;for(var x2=1;x2<=a;x2++)if(x2*v===a)r++;for(var x3=1;x3<=b;x3++)if(x3*v===b)r++;return r===2}var ka=false,kb=false;for(var y2=1;a*y2<=v;y2++)if(a*y2===v)ka=true;for(var y3=1;b*y3<=v;y3++)if(b*y3===v)kb=true;return ka&&kb});
 return {ask:txt+'는 어느 것?',show:T(txt+'?'),options:numOpts(ans,opts),answer:ans,ok:cond,check:good.length===1&&good[0]===ans&&opts.length===4}}});

/* 3. 최대공약수·최소공배수 */
PUZ.add({g:5,t:0,id:'g5gcd',name:'최대공약수와 최소공배수',std:'수와 연산 [6수01-04·05] 최대공약수, 최소공배수',make:function(l){
 var G=l===0||(l===2&&Math.random()<.5),a,b,g,x,y;
 if(G){if(l===0){g=R(2,9);do{x=R(1,6);y=R(2,7)}while(x>=y||gcd(x,y)!==1||g*y>60)}else{g=R(6,18);do{x=R(2,7);y=R(3,9)}while(x>=y||gcd(x,y)!==1||g*y>120)}a=g*x;b=g*y}
 else if(l===1){do{a=R(2,12);b=R(3,15)}while(a>=b)}
 else{g=pk([2,3,4,6]);do{x=R(2,7);y=R(3,9)}while(x>=y||gcd(x,y)!==1||g*y>36);a=g*x;b=g*y}
 if(Math.random()<.5){var t=a;a=b;b=t}
 var ans,cs,ck,i;
 if(G){ans=gcd(a,b);cs=[ans*2,lcm(a,b),Math.min(a,b),a*b];for(i=2;i<ans;i++)if(ans%i===0)cs.push(i);var bg=0;for(i=1;i<=Math.min(a,b);i++)if(a%i===0&&b%i===0)bg=i;ck=bg===ans}
 else{ans=lcm(a,b);cs=[a*b,gcd(a,b),ans*2,ans/2,Math.max(a,b)];var sm2=0;for(i=Math.max(a,b);i<=a*b;i++)if(i%a===0&&i%b===0){sm2=i;break}ck=sm2===ans}
 var w=G?'최대공약수':'최소공배수';
 return {ask:'두 수의 '+w+'는?',show:T(a+', '+b)+sm(w+'?'),options:NO(ans,cs),answer:ans,ok:nOk(ans),check:ck}}});

/* 4. 규칙과 대응 (표) */
function corrSvg(xs,ys){var W=184,H=60,c0=30,cw=(W-c0-2)/xs.length,h='<rect x="1" y="1" width="'+(W-2)+'" height="'+(H-2)+'" fill="#fff" stroke="'+INK+'" stroke-width="1.4"/><rect x="1" y="1" width="'+(c0-1)+'" height="'+(H-2)+'" fill="#eaf3fb"/>';
 h+='<path d="M1 30 H'+(W-1)+'" stroke="'+INK+'" stroke-width="1"/>';
 for(var i=0;i<=xs.length;i++)h+='<path d="M'+(c0+i*cw).toFixed(1)+' 1 V'+(H-1)+'" stroke="'+INK+'" stroke-width="1"/>';
 h+=tx([c0/2,16],'○',13)+tx([c0/2,45],'△',13);
 xs.forEach(function(v,i){var x=c0+cw*(i+.5);h+=tx([x,16],v,String(v).length>3?10:12,v==='□'?'#e5484d':INK)+tx([x,45],ys[i],String(ys[i]).length>3?10:12,ys[i]==='□'?'#e5484d':INK)});
 return svg('g5tb',W,H,h)}
PUZ.add({g:5,t:0,id:'g5corr',name:'규칙과 대응 (표)',std:'변화와 관계 [6수02-01] 대응 관계, 표에서 규칙 찾기',make:function(l){
 var a,b,x0=R(1,4),q;
 if(l===0){if(Math.random()<.5){a=1;b=R(2,15)}else{a=R(2,9);b=0}}else{a=R(2,6);b=Math.random()<.5?R(1,9):-R(1,Math.min(9,a*x0-1))}
 var f=function(x){return a*x+b},xs=[x0,x0+1,x0+2,x0+3],ys=xs.map(f);q=R(10,l===2?40:25);var Y=f(q),ans,cs,X,Yv;
 if(l<2){ans=Y;cs=[a*q,ys[3]+a,Y+a,Y-a,ys[0]*q/x0,Y+b];X=xs.concat(['…',q]);Yv=ys.concat(['…','□'])}
 else{ans=q;cs=[Math.round(Y/a),(Y+b)/a,q+1,q-1,q+2];X=xs.concat(['…','□']);Yv=ys.concat(['…',Y])}
 var x=x0,y=ys[0];while(x<q){x++;y+=a} /* 두 번째 방법: 한 칸씩 늘려 가기 */
 return {ask:'○와 △의 대응 관계를 보고 □에 알맞은 수는?',show:corrSvg(X,Yv)+sm('□는?'),options:NO(ans,cs),answer:ans,ok:nOk(ans),check:y===Y&&ys.every(function(v,i){return i===0||v-ys[i-1]===a})&&Y>0}}});

/* 5. 약분과 통분 (기약분수·크기가 같은 분수) */
PUZ.add({g:5,t:1,id:'g5red',name:'약분 (기약분수·크기가 같은 분수)',std:'수와 연산 [6수01-06] 크기가 같은 분수, 약분, 통분',make:function(l){
 var a,b,g,i;
 if(l===1){do{b=R(2,9);a=R(1,b-1)}while(gcd(a,b)!==1);var k=R(2,8),top=Math.random()<.5,ans=top?a*k:b*k,cs=top?[a+b*k-b,a*(k+1),a*(k-1),a+k]:[b+a*k-a,b*(k+1),b*(k-1),b+k];
  var sh=frH(a,b)+' = '+(top?frH('□',b*k):frH(a*k,'□'));
  return {ask:'크기가 같은 분수가 되게 □를 채워요.',show:sh,options:NO(ans,cs),answer:ans,ok:nOk(ans),check:top?ans*b===a*b*k:a*ans===a*k*b}}
 do{b=l===0?R(2,9):R(5,12);a=R(1,b-1)}while(gcd(a,b)!==1);g=l===0?R(2,6):R(6,12);var p=a*g,q=b*g,key=a+'/'+b,raw=[key];
 var add=function(x,y){var s=x+'/'+y;if(x>0&&y>0&&isInt(x)&&isInt(y)&&raw.indexOf(s)<0&&raw.length<4)raw.push(s)};
 var pd=[];for(i=2;i<g;i++)if(g%i===0)pd.push(i);if(pd.length)add(p/pk(pd),q/pk(pd)); /* 덜 약분한 분수(크기는 같지만 기약분수 아님) */
 shuffle([[a+1,b],[a,b+1],[a,q],[p,b],[a+1,b+1],[a*2+1,b*2]]).forEach(function(c){if(c[0]*b!==c[1]*a)add(c[0],c[1])});
 var ok=function(v){var s=fp(v);return gcd(s[0],s[1])===1&&s[0]*q===s[1]*p};
 var red=function(x,y){for(var d=Math.min(x,y);d>1;d--)if(x%d===0&&y%d===0)return [x/d,y/d];return [x,y]},rr=red(p,q); /* 두 번째 방법: 큰 공약수부터 찾아 나누기 */
 return {ask:'기약분수로 나타내면?',show:frH(p,q)+sm('기약분수로'),options:shuffle(raw).map(function(k){var s=fp(k);return {v:k,html:frH(s[0],s[1])}}),answer:key,ok:ok,check:rr[0]===a&&rr[1]===b&&raw.length===4}}});

/* 6. 분모가 다른 분수의 크기 비교 (고르기형) */
PUZ.add({sel:1,g:5,t:1,id:'g5cmpf',name:'분모가 다른 분수의 크기 비교',std:'수와 연산 [6수01-07] 분모가 다른 분수의 크기 비교',make:function(l){
 var v=[],g=0,near1=l===2&&Math.random()<.5;
 while(v.length<4&&g++<500){var q,p;if(near1){q=R(3,12);p=q-1}else{q=R(l===0?2:3,l===0?6:10);p=R(1,q-1)}
  if(gcd(p,q)!==1)continue;if(l===2&&!near1&&(p/q<.34||p/q>.67))continue;var k=p+'/'+q;if(!v.some(function(o){return fv(o)===p/q}))v.push(k)}
 var small=Math.random()<.5,best=v.reduce(function(a,b){return (small?fv(b)<fv(a):fv(b)>fv(a))?b:a});
 /* 두 번째 방법: 통분해서 분자 비교 */
 var b2=v.reduce(function(a,b){var x=fp(a),y=fp(b),L=lcm(x[1],y[1]),na=x[0]*L/x[1],nb=y[0]*L/y[1];return (small?nb<na:nb>na)?b:a});
 var ok=function(k){return fv(k)===fv(best)};
 return {ask:small?'가장 작은 분수는?':'가장 큰 분수는?',show:T(small?'가장 작은 분수?':'가장 큰 분수?'),options:shuffle(v).map(function(k){var s=fp(k);return {v:k,html:frH(s[0],s[1])}}),answer:best,ok:ok,check:b2===best&&v.length===4}}});

/* 7. 분모가 다른 분수의 덧셈과 뺄셈 */
PUZ.add({g:5,t:1,id:'g5fadd',name:'분수의 덧셈·뺄셈 (다른 분모)',std:'수와 연산 [6수01-08] 분모가 다른 분수의 덧셈과 뺄셈',make:function(l){
 var add=Math.random()<.5,n1,n2,A,C,g=0;
 do{if(l===0){n1=R(2,6);n2=n1*R(2,4);if(Math.random()<.5){var t=n1;n1=n2;n2=t}A=R(1,n1-1);C=R(1,n2-1)}
  else if(l===1){n1=R(2,9);do{n2=R(2,9)}while(n2===n1||n1%n2===0||n2%n1===0);A=R(1,n1-1);C=R(1,n2-1)}
  else{n1=R(2,8);do{n2=R(2,9)}while(n2===n1);var w1=R(2,5),w2=R(1,add?4:w1-1);A=w1*n1+R(1,n1-1);C=w2*n2+R(1,n2-1)}}
 while(g++<200&&(A*n2===C*n1||(!add&&A*n2<C*n1)||(l===0&&add&&A*n2+C*n1>=n1*n2)||gcd(A%n1||n1,n1)!==1&&l<2||gcd(C%n2||n2,n2)!==1&&l<2));
 if(!add&&A*n2<C*n1){var t1=A;A=C;C=t1;var t2=n1;n1=n2;n2=t2}
 var Q=n1*n2,P=add?A*n2+C*n1:A*n2-C*n1,ans=fk(P,Q),x=fp(ans);
 var a0=A%n1,c0=C%n2,w1b=Math.floor(A/n1),w2b=Math.floor(C/n2),cs=[[add?a0+c0:a0-c0,add?n1+n2:Math.abs(n1-n2)],[x[0]+x[1],x[1]],[x[0]-x[1],x[1]],[x[0]+1,x[1]],[x[0]-1,x[1]]];
 if(l===2&&!add&&a0*n2<c0*n1){var L=lcm(n1,n2);cs.unshift([(w1b-w2b)*L+(c0*L/n2-a0*L/n1),L])} /* 받아내림 대신 큰 분수에서 작은 분수를 뺀 실수 */
 if(l===2&&add){cs.unshift([(w1b+w2b)*lcm(n1,n2)+((a0*lcm(n1,n2)/n1+c0*lcm(n1,n2)/n2)%lcm(n1,n2)),lcm(n1,n2)])} /* 받아올림을 잊은 실수 */
 return {ask:'계산해 보세요.',show:mixH(A,n1)+' '+(add?'+':'−')+' '+mixH(C,n2),options:fOpts(ans,cs),answer:ans,ok:nOk(ans),check:Math.abs(fv(ans)-(add?A/n1+C/n2:A/n1-C/n2))<1e-9&&P>0}}});

/* 8. 다각형의 둘레 */
PUZ.add({g:5,t:1,id:'g5peri',name:'다각형의 둘레',std:'도형과 측정 [6수03-11] 정다각형·직사각형·평행사변형·마름모의 둘레',make:function(l){
 var h,ans,cs,P,nm,f,lab=[],sideL,m;
 m=l===0?0:l===1?R(1,3):R(4,5);
 if(m===0||m===5){var n=R(3,6),a=R(3,15);P=regPts(n,a/(2*Math.sin(Math.PI/n)),0,0);f=fitF(P,44,14,88,66);P=P.map(f);nm='정'+NM5[n];sideL=[];for(var i=0;i<n;i++)sideL.push(a);
  if(m===0){ans=n*a;cs=[(n-1)*a,(n+1)*a,a*a,n+a,2*a];lab.push(sideLab(P,n-1,cm(a)));h=sm(nm+' · 둘레?')}
  else{ans=a;var Pr=n*a;cs=[Pr-n,a+1,a-1,Pr/(n-1),Pr/(n+1),Pr/2];lab.push(sideLab(P,n-1,'□'));h=sm(nm+' 둘레 '+Pr+'cm · □?')}}
 else{var w=R(4,16),hh,M;do{hh=R(3,12)}while(hh===w);
  if(m===3){var r3=Math.sqrt(3)/2;M=[[0,0],[w,0],[w+w*.5,w*r3],[w*.5,w*r3]];nm='마름모';sideL=[w,w,w,w]}
  else if(m===2){var dx=hh*R(3,6)/10;M=[[dx,0],[dx+w,0],[w,Math.sqrt(hh*hh-dx*dx)],[0,Math.sqrt(hh*hh-dx*dx)]];nm='평행사변형';sideL=[w,hh,w,hh]}
  else{M=[[0,0],[w,0],[w,hh],[0,hh]];nm='직사각형';sideL=[w,hh,w,hh]}
  f=fitF(M,36,14,104,66);P=M.map(f);
  if(m===3){ans=4*w;cs=[2*w,w*w,3*w,4*w+4];lab.push(sideLab(P,2,cm(w)));h=sm('마름모 · 둘레?')}
  else if(m===4){var Pr2=2*(w+hh);ans=hh;cs=[Pr2/2,Pr2-w,(Pr2-w)/2,Pr2-2*w,Pr2/2+w];lab.push(sideLab(P,2,cm(w)),sideLab(P,1,'□'));h=sm('둘레 '+Pr2+'cm · □?')}
  else{ans=2*(w+hh);cs=[w+hh,w*hh,2*w+hh,4*w,w+2*hh];lab.push(sideLab(P,2,cm(w)),sideLab(P,m===2?3:1,cm(hh)));h=sm(nm+' · 둘레?')}}
 var tot=sideL.reduce(function(s,v){return s+v},0),ck=m===5?Pr===sideL.length*ans&&tot===Pr:m===4?2*(sideL[0]+ans)===Pr2&&tot===Pr2:tot===ans;
 /* 그림 둘레 비율로 한 번 더 확인 (배율 k 로 나눔) */
 var kk=f.k,ck2=Math.abs(perim(P)/kk-tot)<1e-6;
 return {ask:m>=4?'□의 길이는 몇 cm?':'둘레는 몇 cm?',show:svg('g5f',176,100,poly(P,'#ffe7a8')+lab.join(''))+h,options:NO(ans,cs),answer:ans,ok:nOk(ans),check:ck&&ck2}}});

/* 9. 넓이 */
PUZ.add({g:5,t:1,id:'g5area',name:'평면도형의 넓이',std:'도형과 측정 [6수03-13·14] 직사각형·평행사변형·삼각형·사다리꼴·마름모의 넓이',make:function(l){
 var m=l===0?R(0,1):l===1?R(2,3):R(4,5),M,ex=[],labs=[],dash=[],rm=null,ans,cs,nm,w,h,b,s,dx,a,p,q,g=0;
 if(m<=1){w=R(3,15);h=m===1?w:R(3,12);if(m===0&&h===w)h=w+R(1,3);M=[[0,0],[w,0],[w,h],[0,h]];nm=m===1?'정사각형':'직사각형';ans=w*h;cs=m===1?[4*w,2*w,w*w+w]:[2*(w+h),w+h,w*h+w,w*h-h];labs=[[2,w]];if(m===0)labs.push([1,h])}
 else if(m===2){h=R(4,10);s=h+R(1,3);dx=Math.sqrt(s*s-h*h);b=R(Math.max(6,Math.ceil(dx)+2),Math.min(16,3*h));M=[[dx,0],[dx+b,0],[b,h],[0,h]];ex=[[dx,0],[dx,h]];nm='평행사변형';ans=b*h;cs=[b*s,b*h/2,2*(b+s),b*h+b,b*s-b*h];labs=[[2,b],[3,s]]}
 else if(m===3){do{h=R(4,12);s=h+R(1,3);dx=Math.sqrt(s*s-h*h);b=R(Math.max(6,Math.ceil(dx)+2),Math.min(16,3*h))}while((b*h)%2&&g++<50);if((b*h)%2)b++;M=[[0,h],[b,h],[dx,0]];ex=[[dx,0],[dx,h]];nm='삼각형';ans=b*h/2;cs=[b*h,b*s/2,b*s,b*h/2+b,(b+s)*h/2];labs=[[0,b],[2,s]]}
 else if(m===4){do{a=R(3,10);b=R(a+2,16);h=R(3,10)}while(((a+b)*h)%2);dx=(b-a)*(R(2,8)/10);M=[[dx,0],[dx+a,0],[b,h],[0,h]];ex=[[dx,0],[dx,h]];nm='사다리꼴';ans=(a+b)*h/2;cs=[(a+b)*h,b*h,a*h,(a+b)*h/2+h,a*b/2];labs=[[0,a],[2,b]]}
 else{do{p=R(8,16);q=R(5,12)}while((p*q)%2||p<1.25*q||p>2*q);M=[[0,q/2],[p/2,0],[p,q/2],[p/2,q]];nm='마름모';ans=p*q/2;cs=[p*q,2*(p+q),p+q,p*q/4,p*q/2+p]}
 var f=fitF(M,m===5?32:36,21,m===5?112:104,m===5?64:60),P=M.map(f),inner=poly(P,'#c9f0d4');
 labs.forEach(function(t){inner+=sideLab(P,t[0],cm(t[1]))});
 if(ex.length){var e0=f(ex[0]),e1=f(ex[1]),xs=P.map(function(p){return p[0]}),rt=Math.max.apply(null,xs)-e0[0]>e0[0]-Math.min.apply(null,xs)?1:-1,hw=(String(h).length*7.4+11)/2+4;
  inner+=ln(e0,e1,true)+rmk(e1,rt,-1)+tx([e0[0]+rt*hw,(e0[1]+e1[1])/2],cm(h),12)}
 if(m===5){var L=f([0,q/2]),Rr=f([p,q/2]),Tt=f([p/2,0]),B=f([p/2,q]);inner+=ln(L,Rr,true)+ln(Tt,B,true)+tx([Tt[0]-(Rr[0]-L[0])*.2,L[1]-9],cm(p),11)+tx([Tt[0]+4+(String(q).length*6.8+10)/2,L[1]+10],cm(q),11)}
 var ck=Math.abs(shoe(M)-ans)<1e-6;
 return {ask:nm+'의 넓이는 몇 cm²?',show:svg('g5f',176,100,inner)+sm(nm+' · 넓이(cm²)?'),options:NO(ans,cs),answer:ans,ok:nOk(ans),check:ck&&isInt(ans)}}});

/* 10. 수의 범위 (고르기형) */
PUZ.add({sel:1,g:5,t:2,id:'g5rng',name:'수의 범위 (이상·이하·초과·미만)',std:'수와 연산 [6수01-02] 이상, 이하, 초과, 미만',make:function(l){
 var lo=R(10,60),hi,t1=pk(['이상','초과']),t2=pk(['이하','미만']),one=l===0,txt,inR,inv=l===2;
 if(one){if(Math.random()<.5){t2=null;txt=lo+' '+t1}else{t1=null;txt=lo+' '+t2}hi=lo}else{hi=lo+R(inv?5:3,inv?7:6);txt=lo+' '+t1+' '+hi+' '+t2}
 inR=function(v){var a=true;if(t1)a=a&&(t1==='이상'?v>=lo:v>lo);if(t2)a=a&&(t2==='이하'?v<=(one?lo:hi):v<(one?lo:hi));return a};
 /* 두 번째 방법: 범위에 드는 가장 작은 수·큰 수를 먼저 정하고 그 사이인지 보기 */
 var st=t1?(t1==='이상'?lo:lo+1):-1e9,en=t2?(t2==='이하'?(one?lo:hi):(one?lo:hi)-1):1e9,in2=function(v){return v>=st&&v<=en};
 var win=[];for(var i=lo-4;i<=hi+4;i++)win.push(i);var IN=win.filter(inR),OUT=win.filter(function(v){return !inR(v)});
 var want=inv?OUT:IN,other=inv?IN:OUT,bd=[lo,hi,lo-1,hi+1,lo+1,hi-1],ans;
 var wb=want.filter(function(v){return bd.indexOf(v)>=0});ans=Math.random()<.6&&wb.length?pk(wb):pk(want);
 var ob=shuffle(other.filter(function(v){return bd.indexOf(v)>=0})),orest=shuffle(other.filter(function(v){return bd.indexOf(v)<0})),oth=uniq(ob.concat(orest)).filter(function(v){return v!==ans}).slice(0,3);
 var opts=shuffle([ans].concat(oth)),ok=function(v){return inv?!inR(v):inR(v)};
 var good=opts.filter(function(v){return inv?!in2(v):in2(v)});
 return {ask:inv?'범위에 들지 않는 수는?':'범위에 드는 수는?',show:T(txt)+sm(inv?'범위에 들지 않는 수?':'범위에 드는 수?'),options:numOpts(ans,opts),answer:ans,ok:ok,check:good.length===1&&good[0]===ans&&opts.length===4}}});

/* 11. 어림하기 (올림·버림·반올림) */
var PN={1:'일',10:'십',100:'백',1000:'천',10000:'만'};
function rup(n,p){return n%p?(Math.floor(n/p)+1)*p:n}
function rdn(n,p){return Math.floor(n/p)*p}
function rrd(n,p){return Math.floor((n+p/2)/p)*p}
function sMeth(n,p,meth){var s=String(n),k=String(p).length-1,hd=s.length>k?s.slice(0,s.length-k):'0',tl=s.slice(-k)||'0',H=+hd;
 if(meth==='올림')return (/[1-9]/.test(tl)?H+1:H)*p;if(meth==='버림')return H*p;return (+tl[0]>=5?H+1:H)*p} /* 두 번째 방법: 글자(숫자)로 자르기 */
PUZ.add({g:5,t:2,id:'g5rnd',name:'어림하기 (올림·버림·반올림)',std:'수와 연산 [6수01-03] 올림, 버림, 반올림',make:function(l){
 var meth=pk(['올림','버림','반올림']),F={'올림':rup,'버림':rdn,'반올림':rrd},n,p,ans,cs,txt,dec=l===2&&Math.random()<.5,at=l===2&&!dec;
 if(dec){do{n=R(1001,9999)}while(n%10===0);p=pk([10,100]);var key=function(v){return dF(v,1000)};ans=key(F[meth](n,p));
  var o=uniq([ans,key(rup(n,p)),key(rdn(n,p)),key(rrd(n,p)),key(rrd(n,p===10?100:10)),key(rrd(n,1000)),key(rup(n,p===10?100:10)),key(rdn(n,p===10?100:10)),key(rup(n,p)+p),key(n)]).slice(0,4);
  var pl=p===100?'소수 첫째 자리까지':'소수 둘째 자리까지';
  return {ask:pl+' '+meth+'하면?',show:T(dF(n,1000))+sm(pl+' '+meth),options:txtOpts(shuffle(o)),answer:ans,ok:function(v){return v===ans},check:key(sMeth(n,p,meth))===ans&&o.length===4}}
 if(l===0){n=R(1001,9999);p=pk([10,100])}else{n=R(10001,99999);p=pk([100,1000])}if(at){meth='반올림';n=R(10001,99999);p=pk([100,1000,10000])}
 if(n%p===0)n+=R(1,p-1);if(n%(p/10)===0&&p>10)n+=R(1,p/10-1);
 ans=F[meth](n,p);cs=[rup(n,p),rdn(n,p),rrd(n,p),F[meth](n,p*10),p>10?F[meth](n,p/10):rrd(n,100),rup(n,p*10),rdn(n,p*10),ans+p,ans-p];
 txt=at?PN[p/10]+'의 자리에서 반올림':PN[p]+'의 자리까지 '+meth;
 var c=candOpts(ans,cs.filter(function(v){return v!==ans&&v>0}),4);
 return {ask:(at?PN[p/10]+'의 자리에서 반올림하면?':PN[p]+'의 자리까지 '+meth+'하면?'),show:T(com(n))+sm(txt),options:c.map(function(v){return {v:v,html:com(v)}}),answer:ans,ok:nOk(ans),check:sMeth(n,p,meth)===ans}}});

/* 12. 분수의 곱셈 */
PUZ.add({g:5,t:2,id:'g5fmul',name:'분수의 곱셈',std:'수와 연산 [6수01-09] 분수×자연수, 분수×분수',make:function(l){
 var a,b,c,d,n,P,Q,sh,cs=[],w,k,m;
 if(l===0){do{b=R(2,9);a=R(1,b-1)}while(gcd(a,b)!==1);do{n=R(2,9)}while(n%b===0);P=a*n;Q=b;sh=Math.random()<.5?frH(a,b)+' × '+n:n+' × '+frH(a,b);cs=[[a,b*n],[a+n,b],[P+1,Q],[P-1,Q],[a*n,b+n]]}
 else if(l===1){do{b=R(2,9);a=R(1,b-1);d=R(2,9);c=R(1,d-1)}while(gcd(a,b)!==1||gcd(c,d)!==1||a*d===b*c);P=a*c;Q=b*d;sh=frH(a,b)+' × '+frH(c,d);cs=[[a*d,b*c],[a+c,b+d],[a*c,b+d],[P+1,Q],[P,Q-1]]}
 else{m=R(0,2);do{b=R(2,7);a=R(1,b-1)}while(gcd(a,b)!==1);w=R(1,4);var A=w*b+a;
  if(m===0){do{n=R(2,6)}while(n%b===0);P=A*n;Q=b;sh=mixH(A,b)+' × '+n;cs=[[w*n*b+a,b],[P+b,Q],[P-1,Q],[P+1,Q]]}
  else if(m===1){do{d=R(2,9);c=R(1,d-1)}while(gcd(c,d)!==1);P=A*c;Q=b*d;sh=mixH(A,b)+' × '+frH(c,d);cs=[[w*c*b*d+a*d,b*d],[w*b*d+a*c,b*d],[P+1,Q],[P-1,Q]]}
  else{do{d=R(2,5);c=R(1,d-1)}while(gcd(c,d)!==1);k=R(1,2);var Cc=k*d+c;P=A*Cc;Q=b*d;sh=mixH(A,b)+' × '+mixH(Cc,d);cs=[[w*k*b*d+a*c,b*d],[P+Q,Q],[P-1,Q],[P+1,Q]]}}
 var ans=fk(P,Q),val=function(){/* 두 번째 방법: 소수로 곱하기 */var t=sh.replace(/<b class="fw">(\d+)<\/b><span class="fr"><i>(\d+)<\/i><i>(\d+)<\/i><\/span>/g,function(_,W,X,Y){return '('+(+W+X/Y)+')'}).replace(/<span class="fr"><i>(\d+)<\/i><i>(\d+)<\/i><\/span>/g,function(_,X,Y){return '('+(X/Y)+')'});var ps=t.split(' × ');return parseFloat(ps[0].replace(/[()]/g,''))*parseFloat(ps[1].replace(/[()]/g,''))}();
 return {ask:'계산해 보세요.',show:sh,options:fOpts(ans,cs),answer:ans,ok:nOk(ans),check:Math.abs(val-fv(ans))<1e-9}}});

/* 13. 합동과 대칭 */
var SYM=[{n:'정삼각형',P:regPts(3,44,50,58),k:3},{n:'정사각형',P:regPts(4,46,50,50),k:4},{n:'정오각형',P:regPts(5,44,50,54),k:5},{n:'정육각형',P:regPts(6,44,50,50),k:6},
 {n:'직사각형',P:[[8,28],[92,28],[92,72],[8,72]],k:2},{n:'마름모',P:[[50,6],[80,50],[50,94],[20,50]],k:2},{n:'이등변삼각형',P:[[50,8],[80,90],[20,90]],k:1},
 {n:'평행사변형',P:[[30,26],[94,26],[70,74],[6,74]],k:0},{n:'사다리꼴',P:[[30,24],[70,24],[92,76],[8,76]],k:1},{n:'연 모양',P:[[50,6],[78,36],[50,94],[22,36]],k:1}];
function spinFit(P,deg){var t=deg*Math.PI/180,Q=P.map(function(p){return [p[0]*Math.cos(t)-p[1]*Math.sin(t),p[0]*Math.sin(t)+p[1]*Math.cos(t)]}),e=ext(Q),k=Math.min(1,86/e[0],86/e[1]);
 var xs=Q.map(function(p){return p[0]}),ys=Q.map(function(p){return p[1]}),cx=(Math.min.apply(null,xs)+Math.max.apply(null,xs))/2,cy=(Math.min.apply(null,ys)+Math.max.apply(null,ys))/2;
 return Q.map(function(p){return [50+(p[0]-cx)*k,50+(p[1]-cy)*k]})}
var TF=[function(p){return [-p[0],-p[1]]},function(p){return [-p[0],p[1]]},function(p){return [p[0],-p[1]]},function(p){return [-p[1],p[0]]},function(p){return [p[1],-p[0]]},function(p){return [p[1],p[0]]}];
function ang(P,i){var p=P[i],a=P[(i+1)%3],b=P[(i+2)%3],u=[a[0]-p[0],a[1]-p[1]],v=[b[0]-p[0],b[1]-p[1]];return Math.acos((u[0]*v[0]+u[1]*v[1])/(Math.hypot(u[0],u[1])*Math.hypot(v[0],v[1])))*180/Math.PI}
PUZ.add({g:5,t:2,id:'g5sym',name:'합동과 대칭',std:'도형과 측정 [6수03-01·02] 합동인 도형의 대응변·대응각, 선대칭도형의 대칭축',make:function(l){
 if(l===0){var S0=pk(SYM),S={k:S0.k,P:spinFit(S0.P,R(0,23)*15)},ans0=S.k,cs0=[ans0+1,ans0-1,ans0*2,2,4,1,0];
  return {ask:'대칭축은 모두 몇 개?',show:svg('g5sy',100,100,poly(S.P,'#ffd36b'))+sm('대칭축은 몇 개?'),options:NO(ans0,cs0),answer:ans0,ok:nOk(ans0),check:axes(S.P)===ans0}}
 var M,lab1=[],j,ans,cs,unit;
 if(l===1){var s1=R(4,9),s2=s1+R(2,4),s3=s2+R(2,4);if(s3>=s1+s2)s3=s1+s2-1;if(s3<=s2+1){s3=s2+2;if(s3>=s1+s2){s2=s1+2;s3=s1+4}}
  var x=(s3*s3+s2*s2-s1*s1)/(2*s3);M=[[0,0],[s3,0],[x,-Math.sqrt(s2*s2-x*x)]];var L=[s3,s1,s2];j=R(0,2);ans=L[j];cs=[L[(j+1)%3],L[(j+2)%3],ans+2,ans-2];unit='cm'}
 else{var al,be,ga;do{al=R(7,19)*5;be=R(7,19)*5;ga=180-al-be}while(ga<50||al===be||al===ga||be===ga||Math.max(al,be,ga)>110);
  var rad=Math.PI/180,AC=Math.sin(be*rad)/Math.sin(ga*rad)*10;M=[[0,0],[10,0],[AC*Math.cos(al*rad),-AC*Math.sin(al*rad)]];var An=[al,be,ga];j=Math.random()<.6?2:R(0,1);ans=An[j];cs=[An[(j+1)%3],An[(j+2)%3],180-ans,180-An[0]-ans>0?180-An[0]-ans:ans+10,90];unit='°'}
 var tf=pk(TF),M2=M.map(tf),e1=ext(M),e2=ext(M2),k=Math.min(64/e1[0],70/e1[1],64/e2[0],70/e2[1]),f1=fitF(M,10,15,68,72,k),f2=fitF(M2,100,15,68,72,k),P=M.map(f1),Q=M2.map(f2);
 var h=poly(P,'#cfe8ff')+poly(Q,'#ffd6e0');['ㄱ','ㄴ','ㄷ'].forEach(function(t,i){h+=outLab(P,i,t,8)});['ㄹ','ㅁ','ㅂ'].forEach(function(t,i){h+=outLab(Q,i,t,8)});
 var ck;
 if(l===1){h+=sideLab(P,0,cm(L[0]))+sideLab(P,1,cm(L[1]))+sideLab(P,2,cm(L[2]))+sideLab(Q,j,'□');
  var a2=Q[j],b2=Q[(j+1)%3];ck=Math.abs(Math.hypot(b2[0]-a2[0],b2[1]-a2[1])/k-ans)<1e-6&&[0,1,2].every(function(i){var u=M[i],v=M[(i+1)%3];return Math.abs(Math.hypot(v[0]-u[0],v[1]-u[1])-L[i])<1e-6})}
 else{h+=inLab(P,0,al+'°')+inLab(P,1,be+'°')+inLab(Q,j,'□');ck=Math.abs(ang(Q,j)-ans)<.01&&Math.abs(ang(M,0)-al)<.01&&Math.abs(ang(M,1)-be)<.01}
  return {ask:'삼각형 ㄱㄴㄷ과 삼각형 ㄹㅁㅂ은 합동이에요. □는?',show:svg('g5f',176,100,h)+sm(l===1?'합동 · □는 몇 cm?':'합동 · □는 몇 도?'),options:NO(ans,cs),answer:ans,ok:nOk(ans),check:ck&&(l===1||Math.round(ang(P,0))+Math.round(ang(P,1))+Math.round(ang(P,2))===180)}}});

/* 14. 소수의 곱셈 */
PUZ.add({g:5,t:3,id:'g5dmul',name:'소수의 곱셈',std:'수와 연산 [6수01-13] 소수의 곱셈',make:function(l){
 var nz=function(a,b){var x;do{x=R(a,b)}while(x%10===0);return x},A,B,pa,pb;
 if(l===0){A=nz(2,99);pa=1;B=R(2,9);pb=0}else if(l===1){A=nz(2,99);B=nz(2,99);pa=1;pb=1}else if(Math.random()<.5){A=nz(101,999);pa=2;B=nz(2,99);pb=1}else{A=nz(101,999);pa=2;B=R(2,30);pb=0}
 if(Math.random()<.5&&l>0){var t=A;A=B;B=t;t=pa;pa=pb;pb=t}
 var s=pa+pb,Pd=A*B,den=Math.pow(10,s),ans=dF(Pd,den),o=[ans];
 [dF(Pd,den/10),dF(Pd,den*10),dF(Pd+(Pd%10===9?-1:1),den),dF(Pd+10,den),dF(Pd*10,den)].forEach(function(x){if(o.length<4&&o.indexOf(x)<0)o.push(x)});
 var fa=dF(A,Math.pow(10,pa)),fb=dF(B,Math.pow(10,pb));
 return {ask:'답은?',show:T(fa+' × '+fb),options:txtOpts(shuffle(o)),answer:ans,ok:function(v){return v===ans},check:Math.abs(parseFloat(fa)*parseFloat(fb)-parseFloat(ans))<1e-9&&o.length===4}}});

/* 15. 직육면체 */
function boxSvg(a,b,c,labs){var d=c*.55,ox=d*.75,oy=-d*.55,P={F00:[0,b],F10:[a,b],F11:[a,0],F01:[0,0]};P.B00=[ox,b+oy];P.B10=[a+ox,b+oy];P.B11=[a+ox,oy];P.B01=[ox,oy];
 var keys=Object.keys(P),f=fitF(keys.map(function(k){return P[k]}),30,10,120,76),Q={};keys.forEach(function(k){Q[k]=f(P[k])});
 var h='<polygon points="'+P2([Q.F01,Q.F11,Q.B11,Q.B01])+'" fill="#e3f0fb"/><polygon points="'+P2([Q.F11,Q.F10,Q.B10,Q.B11])+'" fill="#cfe3f6"/><polygon points="'+P2([Q.F00,Q.F10,Q.F11,Q.F01])+'" fill="#f4f9ff"/>';
 h+=ln(Q.B00,Q.B10,1)+ln(Q.B00,Q.B01,1)+ln(Q.B00,Q.F00,1);
 [['F00','F10'],['F10','F11'],['F11','F01'],['F01','F00'],['F11','B11'],['F10','B10'],['F01','B01'],['B01','B11'],['B11','B10']].forEach(function(e){h+=ln(Q[e[0]],Q[e[1]])});
 if(labs){h+=tx([(Q.F00[0]+Q.F10[0])/2,Q.F00[1]+10],labs[0],12);h+=tx([Q.F00[0]-14,(Q.F00[1]+Q.F01[1])/2],labs[1],12);if(labs[2])h+=tx([(Q.F10[0]+Q.B10[0])/2+14,(Q.F10[1]+Q.B10[1])/2+4],labs[2],12)}
 return svg('g5f',176,100,h)}
/* 두 번째 방법: 꼭짓점 8개 (x,y,z∈{0,1}) 모형에서 세기. 보이지 않는 꼭짓점은 (0,0,1) */
var BX=(function(){var V=[],E=[],i,j;for(i=0;i<8;i++)V.push([i&1,(i>>1)&1,(i>>2)&1]);for(i=0;i<8;i++)for(j=i+1;j<8;j++){var d=Math.abs(V[i][0]-V[j][0])+Math.abs(V[i][1]-V[j][1])+Math.abs(V[i][2]-V[j][2]);if(d===1)E.push([i,j])}
 var hid=4,hE=E.filter(function(e){return e[0]===hid||e[1]===hid}).length,F=6,hF=3;return {v:V.length,e:E.length,f:F,he:hE,ve:E.length-hE,hv:1,vv:V.length-1,hf:hF,vf:F-hF}})();
PUZ.add({g:5,t:3,id:'g5box',name:'직육면체와 정육면체',std:'도형과 측정 [6수03-03·04] 직육면체·정육면체의 구성 요소, 겨냥도',make:function(l){
 if(l===0){var Qs=[['면은 몇 개?',6,'f'],['모서리는 몇 개?',12,'e'],['꼭짓점은 몇 개?',8,'v'],['보이지 않는 모서리는?',3,'he'],['보이는 모서리는?',9,'ve'],['보이지 않는 꼭짓점은?',1,'hv'],['보이는 면은?',3,'vf'],['보이는 꼭짓점은?',7,'vv']],q=pk(Qs),ans0=q[1];
  return {ask:'직육면체의 겨냥도를 보고 답해요. '+q[0],show:boxSvg(R(6,10),R(3,6),R(4,8))+sm(q[0]),options:NO(ans0,[6,12,8,3,9,1,7,4].filter(function(v){return v!==ans0})),answer:ans0,ok:nOk(ans0),check:BX[q[2]]===ans0}}
 var cube=Math.random()<.4,a=R(3,12),b=cube?a:R(2,10),c=cube?a:R(2,10),ans,cs,lab,h;
 if(!cube)while(b===a||c===a||b===c){b=R(2,10);c=R(2,10)}
 var sum=4*(a+b+c);
 if(l===1){ans=sum;cs=cube?[6*a,8*a,4*a,12*a+a]:[a+b+c,2*(a+b+c),a*b*c,3*(a+b+c)];lab=cube?[cm(a),'',null]:[cm(a),cm(b),cm(c)];h=sm((cube?'정육면체':'직육면체')+' · 모서리 길이의 합?')}
 else{if(cube){ans=a;cs=[sum/6,sum/8,sum/4,a+1];lab=['□','',null];h=sm('정육면체 모서리 합 '+sum+'cm · □?')}
  else{ans=c;cs=[sum-a-b,sum/4,sum/2-a-b,(sum-a-b)/4,c+2];lab=[cm(a),cm(b),'□'];h=sm('모서리 합 '+sum+'cm · □?')}}
 var tot=0;BX.e===12&&[a,b,c].forEach(function(x){tot+=4*x}); /* 같은 방향 모서리 4개씩 */
 return {ask:l===1?'모든 모서리 길이의 합은 몇 cm?':'□의 길이는 몇 cm?',show:boxSvg(a,b,c,lab)+h,options:NO(ans,cs),answer:ans,ok:nOk(ans),check:tot===sum&&(l===1?ans===tot:cube?12*ans===sum:4*(a+b+ans)===sum)}}});

/* 16. 평균 */
PUZ.add({g:5,t:3,id:'g5avg',name:'평균',std:'자료와 가능성 [6수04-01] 평균',make:function(l){
 var n=l===0?3:4,m=l===0?R(5,25):R(60,90),sp=l===0?R(2,5):R(4,15),v=[],i,s=0;
 for(i=0;i<n-1;i++){var d=R(-sp,sp);v.push(m+d);s+=d}v.push(m-s);
 if(v[n-1]<1||v[n-1]>(l===0?40:100)){v=[];for(i=0;i<n;i++)v.push(m);v[0]=m+sp;v[1]=m-sp}
 var sum=v.reduce(function(a,b){return a+b},0);
 if(l<2){var ans=m,cs=[sum,sum/(n-1),Math.max.apply(null,v),Math.min.apply(null,v),m+n,m-n];
  var dev=v.reduce(function(a,b){return a+(b-ans)},0); /* 두 번째 방법: 평균과의 차를 모두 더하면 0 */
  return {ask:'평균은?',show:T(v.join(', '))+sm('평균은?'),options:NO(ans,cs),answer:ans,ok:nOk(ans),check:dev===0&&sum===ans*n}}
 var k=R(0,n-1),ans2=v[k],kn=v.filter(function(x,i){return i!==k}),ks=kn.reduce(function(a,b){return a+b},0),cs2=[m,m*(n-1)-ks,ans2+n,ans2-n,(ks)/(n-1),ans2+10];
 var sh=v.map(function(x,i){return i===k?'□':x}).join(', ');
 return {ask:'평균이 '+jo(m,'이','가')+' 되려면 □는?',show:T(sh)+sm('평균 '+m+' · □?'),options:NO(ans2,cs2.filter(function(x){return x>0})),answer:ans2,ok:nOk(ans2),check:(ks+ans2)/n===m&&m*n-ks===ans2}}});

/* --- 학년 정보 --- */
GDATA[5]={testset:[null,null,['g5mix','g5mult','g5gcd','g5corr','g5red','g5cmpf','g5fadd','g5peri','g5area','g5mix'],
  ['g5gcd','g5fadd','g5area','g5rng','g5rnd','g5fmul','g5sym','g5dmul','g5box','g5avg'],
  ['g5fadd','g5fadd','g5fmul','g5fmul','g5dmul','g5area','g5mix','g5avg','g5sym','g5rnd']],
 hard:{g5mix:'g5corr',g5mult:'g5gcd',g5gcd:'g5red',g5corr:'g5mix',g5red:'g5fadd',g5cmpf:'g5fadd',g5fadd:'g5fmul',g5peri:'g5area',g5area:'g5box',g5rng:'g5rnd',g5rnd:'g5avg',g5fmul:'g5fadd',g5sym:'g5area',g5dmul:'g5fmul',g5box:'g5area',g5avg:'g5rnd'},map:{},
 weeks:[null,['혼합 계산: 덧셈·뺄셈·곱셈',[['puz','g5mix']]],['혼합 계산: 괄호와 나눗셈',[['puz','g5mix']]],['약수와 배수',[['puz','g5mult']]],['공약수와 최대공약수',[['puz','g5gcd'],['puz','g5mult']]],
  ['공배수와 최소공배수',[['puz','g5gcd'],['puz','g5mult']]],['규칙과 대응',[['puz','g5corr']]],['크기가 같은 분수와 약분',[['puz','g5red']]],['통분과 분수의 크기 비교',[['puz','g5cmpf'],['puz','g5red']]],
  ['분수의 덧셈',[['puz','g5fadd']]],['분수의 뺄셈',[['puz','g5fadd'],['puz','g5cmpf']]],['다각형의 둘레',[['puz','g5peri']]],['직사각형·평행사변형의 넓이',[['puz','g5area']]],['삼각형·사다리꼴·마름모의 넓이',[['puz','g5area'],['puz','g5peri']]],
  ['이상·이하·초과·미만',[['puz','g5rng']]],['올림·버림·반올림',[['puz','g5rnd'],['puz','g5rng']]],['분수×자연수',[['puz','g5fmul']]],['분수×분수',[['puz','g5fmul'],['puz','g5fadd']]],
  ['도형의 합동',[['puz','g5sym']]],['선대칭도형',[['puz','g5sym']]],['소수×자연수',[['puz','g5dmul']]],['소수×소수',[['puz','g5dmul'],['puz','g5fmul']]],
  ['직육면체와 정육면체',[['puz','g5box']]],['겨냥도와 모서리',[['puz','g5box'],['puz','g5area']]],['평균',[['puz','g5avg']]],['평균과 어림',[['puz','g5avg'],['puz','g5rnd']]],
  ['5학년 총정리',[['puz','g5mix'],['puz','g5fadd'],['puz','g5fmul'],['puz','g5dmul']]]]};
addGrade(5,'5학년','초등 5학년');
var U={a:'초5 1학기 · 자연수의 혼합 계산',b:'초5 1학기 · 약수와 배수',c:'초5 1학기 · 규칙과 대응',d:'초5 1학기 · 약분과 통분',e:'초5 1학기 · 분수의 덧셈과 뺄셈',f:'초5 1학기 · 다각형의 둘레와 넓이',
 g:'초5 2학기 · 수의 범위와 어림하기',h:'초5 2학기 · 분수의 곱셈',i:'초5 2학기 · 합동과 대칭',j:'초5 2학기 · 소수의 곱셈',k:'초5 2학기 · 직육면체',m:'초5 2학기 · 평균과 가능성'};
curr('g5mix',U.a,'6수01-01');curr('g5mult',U.b,'6수01-04·05');curr('g5gcd',U.b,'6수01-04·05');curr('g5corr',U.c,'6수02-01');curr('g5red',U.d,'6수01-06');curr('g5cmpf',U.d,'6수01-07');
curr('g5fadd',U.e,'6수01-08');curr('g5peri',U.f,'6수03-11');curr('g5area',function(l){return l===0?{u:U.f,c:'6수03-13',x:''}:{u:U.f,c:'6수03-14',x:''}});
curr('g5rng',U.g,'6수01-02');curr('g5rnd',U.g,'6수01-03');curr('g5fmul',U.h,'6수01-09');
curr('g5sym',function(l){return l===0?{u:U.i,c:'6수03-02',x:'선대칭도형과 대칭축'}:{u:U.i,c:'6수03-01',x:'합동인 도형의 대응변·대응각'}});
curr('g5dmul',U.j,'6수01-13');curr('g5box',U.k,'6수03-03·04');curr('g5avg',U.m,'6수04-01');
hint('g5mix','괄호 → 곱셈·나눗셈 → 덧셈·뺄셈 순서.','괄호 안을 먼저, 그다음 ×와 ÷를 앞에서부터, 마지막에 +와 −를 앞에서부터 계산해요.');
hint('g5mult','나누어떨어지는지 봐요.','약수는 그 수를 나누어떨어지게 하는 수, 배수는 그 수를 1배, 2배, 3배… 한 수예요. 공약수·공배수는 두 수 모두에 해당해야 해요.');
hint('g5gcd','두 수를 같은 수로 계속 나눠 봐요.','공통으로 나눈 수를 모두 곱하면 최대공약수, 거기에 남은 몫까지 곱하면 최소공배수예요.');
hint('g5corr','○가 1 커질 때 △는 얼마 커지나요?','△가 늘어나는 수를 찾아 ○와 △ 사이의 식을 세우면 멀리 있는 칸도 바로 구해요.');
hint('g5red','분모와 분자를 같은 수로 나눠요.','분모와 분자를 최대공약수로 나누면 한 번에 기약분수가 돼요. 아직 나눌 수 있으면 기약분수가 아니에요.');
hint('g5cmpf','통분해서 분자를 비교해요.','분모를 같게 만들면 분자가 큰 쪽이 커요. 1에서 모자란 부분을 비교해도 돼요.');
hint('g5fadd','먼저 통분해요.','분모를 공배수로 같게 만든 뒤 분자끼리 계산해요. 분모끼리 더하거나 빼면 안 돼요.');
hint('g5peri','변의 길이를 모두 더해요.','정다각형은 한 변×변의 수, 직사각형·평행사변형은 (두 변의 합)×2, 마름모는 한 변×4예요.');
hint('g5area','밑변과 높이를 찾아요.','높이는 밑변에 수직인 선이에요. 빗변 길이를 곱하지 않아요. 삼각형·사다리꼴·마름모는 ÷2를 잊지 마세요.');
hint('g5rng','경계의 수가 들어가는지 봐요.','이상·이하는 그 수를 포함하고, 초과·미만은 그 수를 포함하지 않아요.');
hint('g5rnd','구하려는 자리 아래를 봐요.','올림은 아래가 0이 아니면 1 올리고, 버림은 아래를 모두 0으로, 반올림은 바로 아래 숫자가 5 이상이면 올려요.');
hint('g5fmul','분자는 분자끼리, 분모는 분모끼리.','대분수는 가분수로 바꾼 뒤 곱하고, 약분할 수 있으면 먼저 약분해요.');
hint('g5sym','겹쳐지는 짝을 찾아요.','합동인 두 도형에서 대응변의 길이와 대응각의 크기는 같아요. 대칭축은 접었을 때 꼭 겹치는 선이에요.');
hint('g5dmul','자연수처럼 곱한 뒤 소수점을 찍어요.','두 수의 소수점 아래 자리 수를 더한 만큼 곱의 소수점 아래 자리를 만들어요.');
hint('g5box','면 6, 모서리 12, 꼭짓점 8.','겨냥도에서 보이지 않는 모서리 3개는 점선이에요. 같은 방향의 모서리는 4개씩 길이가 같아요.');
hint('g5avg','모두 더해서 개수로 나눠요.','평균 × 개수 = 전체 합이에요. 모르는 값은 전체 합에서 아는 값을 빼서 구해요.');
}
/* ============================ 6학년 (창 82) ============================ */
function add6(){
(function(){if(typeof document==='undefined'||document.getElementById('g6css'))return;var s=document.createElement('style');s.id='g6css';
 s.textContent='.g6f{width:200px;height:114px}';document.head.appendChild(s)})();
/* --- 도우미 (5학년과 같은 이름도 있지만 이 함수 안에서만 씀) --- */
var INK='#17324d',NM6=['','','','삼각','사각','오각','육각','칠각','팔각','구각','십각','십일각','십이각'];
function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){var t=a%b;a=b;b=t}return a}
function isInt(x){return typeof x==='number'&&x===Math.floor(x)}
function pw(k){return Math.pow(10,k)}
function fk(p,q){var g=gcd(p,q);return (p/g)+'/'+(q/g)}
function fp(k){var s=String(k).split('/');return [+s[0],+(s[1]||1)]}
function fv(k){var s=fp(k);return s[0]/s[1]}
function mixH(p,q){var w=Math.floor(p/q),r=p%q;if(!r)return '<span class="pzt">'+w+'</span>';return (w?'<b class="fw">'+w+'</b>':'')+frH(r,q)}
function fkH(k){var s=fp(k);return mixH(s[0],s[1])}
function fOpts(ans,cs){var o=[ans],x=fp(ans),i;
 cs.forEach(function(c){if(o.length<4&&c[0]>0&&c[1]>0&&isInt(c[0])&&isInt(c[1])){var k=fk(c[0],c[1]);if(o.indexOf(k)<0)o.push(k)}});
 for(i=1;o.length<4&&i<60;i++)[fk(x[0]+i,x[1]),x[0]-i>0?fk(x[0]-i,x[1]):''].forEach(function(k){if(k&&o.length<4&&o.indexOf(k)<0)o.push(k)});
 return shuffle(o).map(function(k){return {v:k,html:fkH(k)}})}
/* 소수: 정수 v / den 을 글자로 (끝의 0 지움) */
function dF(v,den){var dg=String(den).length-1,i=Math.floor(v/den),f=String(v%den);while(f.length<dg)f='0'+f;f=f.replace(/0+$/,'');return f?i+'.'+f:String(i)}
/* 긴 나눗셈(두 번째 방법): N÷D 를 소수 p 자리까지 버림한 글자 */
function ldiv(N,D,p){var s=String(Math.floor(N/D)),r=N%D,k;if(p)s+='.';for(k=0;k<p;k++){r*=10;s+=Math.floor(r/D);r%=D}return s}
function nrm(s){return s.indexOf('.')<0?s:s.replace(/0+$/,'').replace(/\.$/,'')}
/* 글자 보기: 정답 + 후보(중복·0·음수 뺌) + 끝자리 ±1 로 4개 */
function SO(ans,cs,fill){var o=[ans];cs.forEach(function(s){s=s==null?'':String(s);if(o.length<4&&s&&!/^0%?$|^-|NaN|Infinity/.test(s)&&o.indexOf(s)<0)o.push(s)});
 if(!fill){var dg=(ans.split('.')[1]||'').length,den=pw(dg),av=Math.round(parseFloat(ans)*den);fill=function(i){return [av+i>0?dF(av+i,den):'',av-i>0?dF(av-i,den):'']}}
 for(var i=1;o.length<4&&i<80;i++)fill(i).forEach(function(s){if(s&&o.length<4&&o.indexOf(s)<0)o.push(s)});return txtOpts(shuffle(o))}
function nOk(ans){return function(v){return v===ans}}
function NO(ans,cs){var c=candOpts(ans,cs.filter(function(x){return isInt(x)&&x>0&&x!==ans}),4);return numOpts(ans,c)}
function NOc(ans,cs){return NO(ans,cs).map(function(o){return {v:o.v,html:com(o.v)}})}
/* 그림 */
function svg(w,h,inner){return '<svg viewBox="0 0 '+w+' '+h+'" class="g6f">'+inner+'</svg>'}
function P2(P){return P.map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1)}).join(' ')}
function ln(a,b,dash){return '<path d="M'+a[0].toFixed(1)+' '+a[1].toFixed(1)+' L'+b[0].toFixed(1)+' '+b[1].toFixed(1)+'" stroke="'+(dash?'#5b7186':INK)+'" stroke-width="'+(dash?1.3:2)+'"'+(dash?' stroke-dasharray="4 3"':'')+' fill="none"/>'}
function tx(p,t,sz,col){sz=sz||12;return '<text x="'+p[0].toFixed(1)+'" y="'+(p[1]+sz*.36).toFixed(1)+'" font-size="'+sz+'" font-weight="700" text-anchor="middle" fill="'+(col||INK)+'">'+t+'</text>'}
function cm(n,u){return n+'<tspan font-size="9">'+(u||'cm')+'</tspan>'}
function fitF(P,x0,y0,w,h){var xs=P.map(function(p){return p[0]}),ys=P.map(function(p){return p[1]}),mx=Math.min.apply(null,xs),Mx=Math.max.apply(null,xs),my=Math.min.apply(null,ys),My=Math.max.apply(null,ys);
 var k=Math.min(w/((Mx-mx)||1),h/((My-my)||1)),ox=x0+(w-(Mx-mx)*k)/2-mx*k,oy=y0+(h-(My-my)*k)/2-my*k;var f=function(p){return [ox+p[0]*k,oy+p[1]*k]};f.k=k;return f}
/* 변 바깥쪽 글자 (C = 도형 가운데) */
function eLab(a,b,C,t,off){var m=[(a[0]+b[0])/2,(a[1]+b[1])/2],nx=b[1]-a[1],ny=a[0]-b[0],L=Math.hypot(nx,ny)||1;nx/=L;ny/=L;if(nx*(m[0]-C[0])+ny*(m[1]-C[1])<0){nx=-nx;ny=-ny}
 var tw=String(t).replace(/<[^>]+>/g,'').length*7,o=(off||5)+Math.abs(nx)*tw/2+Math.abs(ny)*7;return tx([m[0]+nx*o,m[1]+ny*o],t,12)}
/* 입체(겨냥도): 3차원 점 V, 면 F(점 번호 고리). 바깥 법선으로 보이는 면을 정하고, 보이는 면에 닿은 모서리는 실선·아니면 점선 */
function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}
function sub(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]]}
function crs(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function avg3(L){var s=[0,0,0];L.forEach(function(p){s[0]+=p[0];s[1]+=p[1];s[2]+=p[2]});return s.map(function(x){return x/L.length})}
function vw(th,ph){th*=Math.PI/180;ph*=Math.PI/180;var d=[Math.cos(ph)*Math.sin(th),Math.sin(ph),-Math.cos(ph)*Math.cos(th)],rt=[Math.cos(th),0,Math.sin(th)],up=[-Math.sin(ph)*Math.sin(th),Math.cos(ph),Math.sin(ph)*Math.cos(th)];
 return {d:d,pr:function(p){return [dot(p,rt),-dot(p,up)]}}}
function sol(V,F,w){var c=avg3(V),fs=F.map(function(f){var n=crs(sub(V[f[1]],V[f[0]]),sub(V[f[2]],V[f[0]])),L=Math.sqrt(dot(n,n));n=n.map(function(x){return x/L});
  if(dot(n,sub(avg3(f.map(function(i){return V[i]})),c))<0)n=n.map(function(x){return -x});var t=dot(n,w.d);return {f:f,t:t,vis:t>0}});
 var E={},el=[];fs.forEach(function(o){o.f.forEach(function(a,i){var b=o.f[(i+1)%o.f.length],k=Math.min(a,b)+'-'+Math.max(a,b);if(!E[k]){E[k]={a:Math.min(a,b),b:Math.max(a,b),vis:false};el.push(E[k])}E[k].vis=E[k].vis||o.vis})});
 return {fs:fs,el:el,edgeOn:fs.some(function(o){return Math.abs(o.t)<.06})}}
function solSvg(V,F,w,box,labs,fill){var S=sol(V,F,w),P0=V.map(w.pr),f=fitF(P0,box[0],box[1],box[2],box[3]),P=P0.map(f),C=[0,0],h='';
 P.forEach(function(p){C[0]+=p[0]/P.length;C[1]+=p[1]/P.length});
 S.fs.forEach(function(o){if(o.vis)h+='<polygon points="'+P2(o.f.map(function(i){return P[i]}))+'" fill="'+(fill||'#cfe8ff')+'" stroke="none"/>'});
 S.el.forEach(function(e){if(!e.vis)h+=ln(P[e.a],P[e.b],true)});S.el.forEach(function(e){if(e.vis)h+=ln(P[e.a],P[e.b])});
 (labs||[]).forEach(function(L){h+=eLab(P[L[0]],P[L[1]],C,L[2])});return h}
function prismVF(n,pyr,h,spin){var V,F,i,k,w=vw(14,24);
 for(k=0;k<40;k++){var off=-Math.PI/2+.07+(spin||0)+k*.11;V=[];F=[];for(i=0;i<n;i++){var a=off+2*Math.PI*i/n;V.push([Math.cos(a),0,Math.sin(a)])}
  var base=[];for(i=0;i<n;i++)base.push(i);F.push(base);
  if(pyr){V.push([0,h,0]);for(i=0;i<n;i++)F.push([i,(i+1)%n,n])}
  else{for(i=0;i<n;i++)V.push([V[i][0],h,V[i][2]]);var top=[];for(i=0;i<n;i++)top.push(n+i);F.push(top);for(i=0;i<n;i++)F.push([i,(i+1)%n,n+(i+1)%n,n+i])}
  if(!sol(V,F,w).edgeOn)break}
 return {V:V,F:F,w:w}}
function boxVF(a,b,c){var V=[],i;for(i=0;i<8;i++)V.push([(i&1)*a,((i>>1)&1)*b,((i>>2)&1)*c]);return {V:V,F:[[0,2,6,4],[1,3,7,5],[0,1,5,4],[2,3,7,6],[0,1,3,2],[4,5,7,6]],w:vw(32,22)}}
/* 직육면체 그림: 가로 a(앞 아래), 높이 b(앞 왼쪽), 폭 c(오른쪽 아래) */
function boxSvg(a,b,c,la,lb,lc){var B=boxVF(a,b,c),L=[];if(la)L.push([0,1,la]);if(lb)L.push([0,2,lb]);if(lc)L.push([1,5,lc]);return svg(176,100,solSvg(B.V,B.F,B.w,[38,8,100,76],L,'#e3f0fb'))}
function boxArea(a,b,c){var B=boxVF(a,b,c),s=0;B.F.forEach(function(f){var n=crs(sub(B.V[f[1]],B.V[f[0]]),sub(B.V[f[3]],B.V[f[0]]));s+=Math.sqrt(dot(n,n))});return Math.round(s)} /* 여섯 면을 하나씩 */
function unitCubes(a,b,c){var n=0,x,y,z;for(x=0;x<a;x++)for(y=0;y<b;y++)for(z=0;z<c;z++)n++;return n}

/* 1. 분수의 나눗셈 (÷자연수) */
PUZ.add({g:6,t:0,id:'g6fdiv1',name:'분수의 나눗셈 (÷자연수)',std:'수와 연산 [6수01-10·11] (자연수)÷(자연수)의 몫을 분수로, (분수)÷(자연수)',make:function(l){
 var a,b,n,p,q,P,Q,sh,cs,dd,dv;
 if(l===0){do{b=R(2,9);a=R(1,2*b)}while(a%b===0);P=a;Q=b;dd=a;dv=b;sh=T(a+' ÷ '+b)+sm('몫을 분수로');cs=[[b,a],[a,b+1],[a+1,b],[1,a*b]]}
 else if(l===1){do{q=R(2,9);p=R(1,q-1)}while(gcd(p,q)!==1);n=R(2,9);P=p;Q=q*n;dd=p/q;dv=n;sh=frH(p,q)+' ÷ '+n;cs=[[p*n,q],[p,q+n],[q,p*n],[p+1,q*n]]}
 else{do{q=R(2,7);p=R(1,q-1)}while(gcd(p,q)!==1);var w=R(1,4),A=w*q+p;n=R(2,9);P=A;Q=q*n;dd=A/q;dv=n;sh=mixH(A,q)+' ÷ '+n;cs=[[w*q*n+p,q*n],[A*n,q],[A,q+n],[p,q*n]]} /* 분수 부분만 나눈 실수 */
 var ans=fk(P,Q);
 return {ask:l===0?'나눗셈의 몫을 분수로 나타내면?':'계산해 보세요.',show:sh,options:fOpts(ans,cs),answer:ans,ok:nOk(ans),check:Math.abs(fv(ans)*dv-dd)<1e-9}}}); /* 두 번째 방법: 몫×나누는 수 = 나누어지는 수 */

/* 2. 각기둥과 각뿔 */
function pcnt(py,n,k){return py?(k==='f'?n+1:k==='e'?2*n:n+1):(k==='f'?n+2:k==='e'?3*n:2*n)}
var KN={f:'면',e:'모서리',v:'꼭짓점'};
PUZ.add({g:6,t:0,id:'g6prism',name:'각기둥과 각뿔 (면·모서리·꼭짓점)',std:'도형과 측정 [6수03-05] 각기둥·각뿔의 구성 요소',make:function(l){
 var pyr=Math.random()<.5,n,k,ans,sh,ask,S,M,ck;
 var others=function(n,k){return ['f','e','v'].map(function(x){return pcnt(pyr,n,x)}).concat([pcnt(!pyr,n,k),n,n*2+2])};
 if(l<2){n=l===0?R(3,6):R(3,12);k=pk(['f','e','v']);ans=pcnt(pyr,n,k);S=prismVF(n,pyr,pyr?1.5:1.15,l===0?R(0,5)*2*Math.PI/n/6:0);M=sol(S.V,S.F,S.w);
  ck={f:M.fs.length,e:M.el.length,v:S.V.length}[k]===ans; /* 두 번째 방법: 입체 모형에서 직접 셈 */
  if(l===0){ask='그림의 입체도형에서 '+jo(KN[k],'은','는')+' 몇 개?';sh=svg(176,100,solSvg(S.V,S.F,S.w,[46,6,84,86]))+sm(jo(KN[k],'은','는')+' 몇 개?')}
  else{ask=NM6[n]+(pyr?'뿔':'기둥')+'의 '+jo(KN[k],'은','는')+' 몇 개?';sh=T(NM6[n]+(pyr?'뿔':'기둥'))+sm(jo(KN[k],'은','는')+' 몇 개?')}
  return {ask:ask,show:sh,options:NO(ans,others(n,k)),answer:ans,ok:nOk(ans),check:ck}}
 var k1,k2;do{k1=pk(['f','e','v']);k2=pk(['f','e','v'])}while(k1===k2||pyr&&k1!=='e'&&k2!=='e');
 n=R(4,10);var gv=pcnt(pyr,n,k1);ans=pcnt(pyr,n,k2);
 var sols=[];for(var m=3;m<=30;m++)if(pcnt(pyr,m,k1)===gv)sols.push(m);S=prismVF(sols[0]||3,pyr,1.2);M=sol(S.V,S.F,S.w);
 ck=sols.length===1&&{f:M.fs.length,e:M.el.length,v:S.V.length}[k2]===ans;
 var nm=pyr?'각뿔':'각기둥';
 return {ask:jo(KN[k1],'이','가')+' '+gv+'개인 '+nm+'의 '+jo(KN[k2],'은','는')+' 몇 개?',show:T(KN[k1]+' '+gv+'개인 '+nm)+sm(jo(KN[k2],'은','는')+' 몇 개?'),options:NO(ans,others(n,k2).concat([gv])),answer:ans,ok:nOk(ans),check:ck}}});

/* 3. 소수의 나눗셈 (÷자연수) */
PUZ.add({g:6,t:0,id:'g6ddiv1',name:'소수의 나눗셈 (÷자연수)',std:'수와 연산 [6수01-14·15] (자연수)÷(자연수)의 몫을 소수로, (소수)÷(자연수)',make:function(l){
 var q,n,X,a,ans,cs,sh,ck,v;
 if(l===0){do{q=R(11,99)}while(q%10===0);n=R(2,9);X=q*n;ans=dF(q,10);sh=T(dF(X,10)+' ÷ '+n);cs=[dF(q,100),dF(q,1),dF(q+10,10)];ck=nrm(ldiv(X,10*n,3))===ans}
 else if(l===1){n=pk([2,4,5,8,20,25]);do{a=R(1,n*9)}while(a%n===0);v=a*1000/n;ans=dF(v,1000);sh=T(a+' ÷ '+n)+sm('몫을 소수로');
  cs=[a>=n?Math.floor(a/n)+'.'+(a%n):'0.'+a,isInt(v/10)?dF(v/10,1000):'',dF(v*10,1000)];ck=nrm(ldiv(a,n,3))===ans} /* 몫.나머지 로 쓰는 실수 */
 else{var k=R(1,9),d=R(1,9);q=k*100+d;n=R(2,9);X=q*n;ans=dF(q,100);sh=T(dF(X,100)+' ÷ '+n);cs=[dF(k*10+d,10),dF(q,1000),dF(q,10)];ck=nrm(ldiv(X,100*n,3))===ans} /* 몫의 0 을 빠뜨린 실수 */
 return {ask:l===1?'나눗셈의 몫을 소수로 나타내면?':'계산해 보세요.',show:sh,options:SO(ans,cs),answer:ans,ok:nOk(ans),check:ck}}}); /* 두 번째 방법: 긴 나눗셈 */

/* 4. 비와 비율 */
PUZ.add({g:6,t:0,id:'g6ratio',name:'비와 비율 (분수·소수·백분율)',std:'변화와 관계 [6수02-02·03] 비, 비율을 분수·소수·백분율로',make:function(l){
 var a,b,ans,o,ck;
 if(l===0){do{b=R(2,12);a=R(1,b-1)}while(gcd(a,b)!==1&&Math.random()<.5);ans=fk(a,b);ck=Math.abs(fv(ans)*b-a)<1e-9;
  return {ask:'비 '+a+' : '+b+'의 비율을 분수로 나타내면?',show:T(a+' : '+b)+sm('비율을 분수로'),options:fOpts(ans,[[b,a],[a,a+b],[b,a+b],[a+b,b]]),answer:ans,ok:nOk(ans),check:ck}}
 if(l===1){b=pk([2,4,5,8,10,20,25,50]);a=R(1,b-1);var v=a*1000/b;ans=dF(v,1000);ck=nrm(ldiv(a,b,3))===ans;
  return {ask:'비 '+a+' : '+b+'의 비율을 소수로 나타내면?',show:T(a+' : '+b)+sm('비율을 소수로'),options:SO(ans,[isInt(b*1000/a)?dF(b*1000/a,1000):'',dF(v*10,1000),isInt(v/10)?dF(v/10,1000):'',b%10?dF(a,1)+'.'+b:'']),answer:ans,ok:nOk(ans),check:ck}}
 b=pk([2,4,5,10,20,25,50]);a=R(1,b-1);var pc=a*100/b;ans=pc+'%';var f2=fp(fk(a,b));ck=f2[0]*100/f2[1]===pc; /* 두 번째 방법: 기약분수로 바꾼 뒤 ×100 */
 o=SO(ans,[isInt(b*100/a)?(b*100/a)+'%':'',dF(a*1000/b,1000)+'%',(a*1000/b)+'%',(100-pc)+'%',a+'%'],function(i){return [(pc+5*i)+'%',pc-5*i>0?(pc-5*i)+'%':'']});
 return {ask:b+'에 대한 '+a+'의 비율은 몇 %?',show:T(b+'에 대한 '+a+'의 비')+sm('비율은 몇 %?'),options:o,answer:ans,ok:nOk(ans),check:ck}}});

/* 5. 백분율 활용 */
PUZ.add({g:6,t:1,id:'g6pct',name:'백분율 활용 (할인·전체 구하기)',std:'변화와 관계 [6수02-03] 백분율, 비율이 쓰이는 경우',make:function(l){
 var p,B,u,ans,cs,ck;
 if(l===0){p=pk([10,20,25,50,5,30,40,60,75]);u=100/gcd(p,100);do{B=u*R(1,Math.floor(400/u))}while(B<20);ans=B*p/100;cs=[B*p/10,B-ans,B/p,p,ans*2];ck=(B/10)*(p/10)===ans; /* 두 번째 방법: 10% 를 먼저 */
  return {ask:B+'의 '+p+'%는 얼마?',show:T(B+'의 '+p+'%')+sm('얼마?'),options:NO(ans,cs),answer:ans,ok:nOk(ans),check:Math.abs((B/10)*(p/10)-ans)<1e-9}}
 if(l===1){p=pk([10,20,25,30,40,50]);B=R(3,50)*1000;var dc=B*p/100;ans=B-dc;cs=[dc,B-p,B+dc,B-2*dc];ck=B*(100-p)/100===ans;
  return {ask:com(B)+'원짜리 물건을 '+p+'% 할인하면 얼마에 사요?',show:T(com(B)+'원')+sm(p+'% 할인 · 얼마?'),options:NOc(ans,cs),answer:ans,ok:nOk(ans),check:ck}}
 p=pk([10,20,25,40,50,60,75,5]);u=100/gcd(p,100);do{B=u*R(1,Math.floor(500/u))}while(B<20||B*p/100<2);var X=B*p/100;ans=B;
 cs=[X+100-p,X*p,X*10,isInt(X*100/(100-p))?X*100/(100-p):0,X*2];
 return {ask:'전체의 '+p+'%가 '+jo(X,'이','가')+'면 전체는?',show:T('전체의 '+p+'% = '+X)+sm('전체는?'),options:NO(ans,cs),answer:ans,ok:nOk(ans),check:Math.abs(X/p*100-ans)<1e-9}}}); /* 1% 를 먼저 구해 ×100 */

/* 6. 띠그래프·원그래프 */
var BDS=[['축구','야구','농구','수영'],['사과','포도','귤','배'],['봄','여름','가을','겨울'],['빨강','파랑','노랑','초록']],BCOL=['#ffd36b','#9fd3ff','#b8f0c2','#ffb3c1'];
function bandSvg(nm,pc,lab,pie){var h='',i,acc=0,shares=[];
 if(!pie){var X0=8,W=160;for(i=0;i<4;i++){var x=X0+W*acc/100,w=W*pc[i]/100;shares.push(w/W*100);h+='<rect x="'+x.toFixed(1)+'" y="30" width="'+w.toFixed(1)+'" height="34" fill="'+BCOL[i]+'" stroke="'+INK+'" stroke-width="1.4"/>';
   h+=tx([x+w/2,40],nm[i],9)+tx([x+w/2,54],lab[i],9);acc+=pc[i]}
  h+='<text x="8" y="22" font-size="9" fill="'+INK+'">0</text><text x="168" y="22" font-size="9" text-anchor="end" fill="'+INK+'">100(%)</text>'}
 else{var cx=88,cy=50,r=46;for(i=0;i<4;i++){var a0=(acc/100*360-90)*Math.PI/180,a1=((acc+pc[i])/100*360-90)*Math.PI/180,am=(a0+a1)/2;shares.push((a1-a0)/(2*Math.PI)*100);
   h+='<path d="M'+cx+' '+cy+' L'+(cx+r*Math.cos(a0)).toFixed(1)+' '+(cy+r*Math.sin(a0)).toFixed(1)+' A'+r+' '+r+' 0 '+(pc[i]>50?1:0)+' 1 '+(cx+r*Math.cos(a1)).toFixed(1)+' '+(cy+r*Math.sin(a1)).toFixed(1)+' Z" fill="'+BCOL[i]+'" stroke="'+INK+'" stroke-width="1.4"/>';
   h+=tx([cx+r*.6*Math.cos(am),cy+r*.6*Math.sin(am)-6],nm[i],9)+tx([cx+r*.6*Math.cos(am),cy+r*.6*Math.sin(am)+6],lab[i],9);acc+=pc[i]}}
 return {h:svg(176,100,h),sh:shares}}
PUZ.add({g:6,t:1,id:'g6band',name:'띠그래프·원그래프 읽기',std:'자료와 가능성 [6수04-02] 띠그래프, 원그래프',make:function(l){
 var nm=shuffle(pk(BDS).slice()),pc=[15,15,15,15],rest=40,i;while(rest>0){pc[R(0,3)]+=5;rest-=5}pc.sort(function(a,b){return b-a});
 var pie=Math.random()<.5,j=R(0,3),gn=pie?'원그래프':'띠그래프',lab=pc.map(function(p){return p+'%'}),N,ans,cs,sh,ask,G,gs;
 if(l===0){lab[j]='□%';G=bandSvg(nm,pc,lab,pie);ans=pc[j];var oth=100-ans;cs=[oth,ans+5,ans-5,ans+10,pc[(j+1)%4]];
  gs=G.sh.map(function(x){return Math.round(x)});ck=100-gs.filter(function(x,i){return i!==j}).reduce(function(s,x){return s+x},0)===ans;
  return {ask:gn+'를 보고 □에 알맞은 수는?',show:G.h+sm('□는?'),options:NO(ans,cs),answer:ans,ok:nOk(ans),check:ck}}
 G=bandSvg(nm,pc,lab,pie);gs=G.sh.map(function(x){return Math.round(x)});N=20*R(2,15);ans=N*pc[j]/100;var ck;
 if(l===1){cs=[pc[j],N-ans,N*pc[j]/10,ans*2,N/4];ck=N*gs[j]/100===ans;
  ask='전체 '+N+'명을 조사한 '+gn+'예요. '+jo(nm[j],'은','는')+' 몇 명?';sh=G.h+sm('전체 '+N+'명 · '+jo(nm[j],'은','는')+'?')}
 else{var i2;do{i2=R(0,3)}while(i2===j);var a=N*pc[i2]/100;cs=[N,a+pc[j]-pc[i2],pc[j],N-ans,a*2];ck=a*gs[j]/gs[i2]===ans&&a*100/pc[i2]===N;
  ask=gn+'에서 '+jo(nm[i2],'이','가')+' '+a+'명이면 '+jo(nm[j],'은','는')+' 몇 명?';sh=G.h+sm(nm[i2]+' '+a+'명 · '+jo(nm[j],'은','는')+'?')}
 return {ask:ask,show:sh,options:NO(ans,cs),answer:ans,ok:nOk(ans),check:ck&&gs.join()===pc.join()}}}); /* 두 번째 방법: 그린 그림의 길이·각에서 다시 읽기 */

/* 7. 직육면체의 겉넓이 */
PUZ.add({g:6,t:1,id:'g6surf',name:'직육면체의 겉넓이',std:'도형과 측정 [6수03-17] 직육면체·정육면체의 겉넓이',make:function(l){
 var a,b,c,ans,cs,sh,ck;
 if(l===0&&Math.random()<.4){do{a=R(2,6);b=R(2,6);c=R(2,6)}while(a===b||b===c||a===c);ans=2*(a*b+b*c+c*a);cs=[ans/2,a*b*c,4*(a+b+c),2*a*b+b*c+c*a];ck=boxArea(a,b,c)===ans;sh=boxSvg(a,b,c,cm(a),cm(b),cm(c))+sm('겉넓이(cm²)?')}
 else if(l===0){a=R(2,12);ans=6*a*a;cs=[4*a*a,a*a*a,a*a,12*a,6*a];ck=boxArea(a,a,a)===ans;sh=boxSvg(a,a,a,cm(a))+sm('정육면체 · 겉넓이(cm²)?')}
 else{do{a=R(3,12);b=R(2,10);c=R(2,10)}while(a===b||b===c||a===c);var S=2*(a*b+b*c+c*a);
  if(l===1){ans=S;cs=[S/2,a*b*c,4*(a+b+c),2*a*b+b*c+c*a];ck=boxArea(a,b,c)===ans;sh=boxSvg(a,b,c,cm(a),cm(b),cm(c))+sm('겉넓이(cm²)?')}
  else{ans=c;cs=[(S/2-a*b),(S-a*b)/(a+b),S/(a*b),(S/2)/(a+b)];ck=boxArea(a,b,ans)===S;sh=boxSvg(a,b,c,cm(a),cm(b),'□')+sm('겉넓이 '+S+'cm² · □?')}}
 return {ask:l===2?'직육면체의 겉넓이가 '+boxArea(a,b,c)+'cm²일 때 □는 몇 cm?':'겉넓이는 몇 cm²?',show:sh,options:NO(ans,cs),answer:ans,ok:nOk(ans),check:ck}}}); /* 두 번째 방법: 여섯 면을 하나씩 더함 */

/* 8. 직육면체의 부피 */
PUZ.add({g:6,t:1,id:'g6vol',name:'직육면체의 부피',std:'도형과 측정 [6수03-18·19] 부피 단위(1cm³, 1m³), 직육면체·정육면체의 부피',make:function(l){
 var a,b,c,ans,cs,sh,ask,ck,cube=l===1&&Math.random()<.5;
 if(l===0||cube){a=R(2,cube?10:12);b=cube?a:R(2,10);c=cube?a:R(2,10);if(!cube&&a===b&&b===c)c++;ans=a*b*c;cs=[2*(a*b+b*c+c*a),a+b+c,a*b+c,4*(a+b+c),cube?6*a*a:a*b];ck=unitCubes(a,b,c)===ans;
  ask='부피는 몇 cm³?';sh=cube?boxSvg(a,a,a,cm(a))+sm('정육면체 · 부피(cm³)?'):boxSvg(a,b,c,cm(a),cm(b),cm(c))+sm('부피(cm³)?')}
 else if(l===1){do{a=R(2,10);b=R(2,10);c=R(2,10)}while(a===b||b===c||a===c);var Vv=a*b*c;ans=c;cs=[Vv/a,Vv/b,Vv-a*b,Vv/(a+b)];ck=unitCubes(a,b,ans)===Vv;
  ask='부피가 '+Vv+'cm³일 때 □는 몇 cm?';sh=boxSvg(a,b,c,cm(a),cm(b),'□')+sm('부피 '+Vv+'cm³ · □?')}
 else{a=R(1,6);b=R(1,6);c=R(1,5);if(a===1&&b===1)b=R(2,6);ans=a*b*c;cs=[a*b*c*100,a*b*c*100*100,a*b+c,a*b*100];ck=unitCubes(a,b,(100*c)/100)===ans;
  ask='부피는 몇 m³?';sh=boxSvg(a,c,b,cm(a,'m'),cm(100*c),cm(b,'m'))+sm('부피는 몇 m³?')} /* 단위를 맞추지 않은 실수 */
 return {ask:ask,show:sh,options:l===2?NOc(ans,cs):NO(ans,cs),answer:ans,ok:nOk(ans),check:ck}}}); /* 두 번째 방법: 쌓기나무(단위 정육면체) 세기 */

/* 9. 분수÷분수 */
PUZ.add({g:6,t:2,id:'g6fdiv2',name:'분수의 나눗셈 (분수÷분수)',std:'수와 연산 [6수01-11] (분수)÷(분수)',make:function(l){
 var a,b,c,d,n,P,Q,sh,cs,dd,dv,A,C,w,m;
 if(l===0){n=R(3,15);do{a=R(1,n-1);b=R(1,n-1)}while(a===b);P=a;Q=b;sh=frH(a,n)+' ÷ '+frH(b,n);dd=a/n;dv=b/n;cs=[[b,a],[a*b,n*n],[a,n*b],[a+n,b]]}
 else if(l===1){do{b=R(2,9);a=R(1,b-1);d=R(2,9);c=R(1,d-1)}while(gcd(a,b)!==1||gcd(c,d)!==1||b===d||a*d===b*c);P=a*d;Q=b*c;sh=frH(a,b)+' ÷ '+frH(c,d);dd=a/b;dv=c/d;cs=[[a*c,b*d],[b*c,a*d],[a*d,b*d],[a,c]]} /* 곱해 버림 · 앞을 뒤집음 */
 else{m=R(0,2);do{d=R(2,9);c=R(1,d-1)}while(gcd(c,d)!==1);
  if(m===0){n=R(2,9);P=n*d;Q=c;sh=T(n)+' ÷ '+frH(c,d);dd=n;dv=c/d;cs=[[n*c,d],[c,n*d],[n*d,c+1]]}
  else{do{b=R(2,7);a=R(1,b-1)}while(gcd(a,b)!==1);w=R(1,3);A=w*b+a;
   if(m===1){P=A*d;Q=b*c;sh=mixH(A,b)+' ÷ '+frH(c,d);dd=A/b;dv=c/d;cs=[[A*c,b*d],[b*c,A*d],[w*d*b+a*c,b*c]]}
   else{var k=R(1,2);C=k*d+c;P=A*d;Q=b*C;sh=mixH(A,b)+' ÷ '+mixH(C,d);dd=A/b;dv=C/d;cs=[[A*C,b*d],[b*C,A*d],[w*b*c+a*k,b*k]]}}}
 var ans=fk(P,Q);
 return {ask:'계산해 보세요.',show:sh,options:fOpts(ans,cs),answer:ans,ok:nOk(ans),check:Math.abs(fv(ans)*dv-dd)<1e-9}}}); /* 몫×나누는 수 = 나누어지는 수 */

/* 10. 소수÷소수 (몫을 반올림 포함) */
PUZ.add({g:6,t:2,id:'g6ddiv2',name:'소수의 나눗셈 (소수÷소수·몫 반올림)',std:'수와 연산 [6수01-15] (소수)÷(소수), 몫을 반올림하여 나타내기',make:function(l){
 var d,q,X,ans,ck,D,p;
 if(l===0){do{d=R(2,99)}while(d%10===0);q=R(2,15);X=d*q;ans=q;ck=nrm(ldiv(X,d,2))===String(q);
  return {ask:'계산해 보세요.',show:T(dF(X,10)+' ÷ '+dF(d,10)),options:NO(ans,[q*10,q*100,q+10,X]),answer:ans,ok:nOk(ans),check:ck}}
 if(l===1){do{d=R(11,99)}while(d%10===0);do{q=R(11,99)}while(q%10===0);X=d*q;ans=dF(q,10);ck=nrm(ldiv(X,10*d,3))===ans;
  return {ask:'계산해 보세요.',show:T(dF(X,100)+' ÷ '+dF(d,10)),options:SO(ans,[dF(q,100),dF(q,1),dF(q+10,10)]),answer:ans,ok:nOk(ans),check:ck}}
 var g=0;do{p=pk([1,2]);do{d=R(3,99)}while(d%10===0);D=R(d,Math.min(999,d*40))}while(g++<200&&((pw(p)*D)%d===0||(2*pw(p)*D)%(2*d)===d));
 var rd=Math.floor((2*pw(p)*D+d)/(2*d)),tr=Math.floor(pw(p)*D/d),p2=3-p,r2=Math.floor((2*pw(p2)*D+d)/(2*d));ans=dF(rd,pw(p));
 var s=ldiv(D,d,p+1),T2=+s.replace('.',''),R2=Math.floor((T2+5)/10);ck=dF(R2,pw(p))===ans; /* 두 번째 방법: 긴 나눗셈으로 한 자리 더 구해 반올림 */
 var pl=p===1?'소수 첫째 자리까지':'소수 둘째 자리까지';
 return {ask:'몫을 반올림하여 '+pl+' 나타내면?',show:T(dF(D,10)+' ÷ '+dF(d,10))+sm('몫을 반올림 · '+pl),options:SO(ans,[dF(tr,pw(p)),dF(r2,pw(p2)),dF(rd,pw(p+1)),dF(rd+1,pw(p))]),answer:ans,ok:nOk(ans),check:ck}}});

/* 11. 쌓기나무 */
function stackGen(need3){var Rr=R(2,3),Cc=R(2,3),h,i,j,nz;do{h=[];nz=0;for(i=0;i<Rr;i++){h.push([]);for(j=0;j<Cc;j++){var v=R(0,3);if(Math.random()<.25)v=R(1,3);h[i].push(v);if(v)nz++}}if(need3)h[R(0,Rr-1)][R(0,Cc-1)]=3}while(nz<3);return h}
function topSvg(h,both){var Rr=h.length,Cc=h[0].length,s=20,ox=88-Cc*s/2,oy=(100-Rr*s-16)/2,g='',i,j;
 for(i=0;i<Rr;i++)for(j=0;j<Cc;j++)if(h[i][j])g+='<rect x="'+(ox+j*s)+'" y="'+(oy+i*s)+'" width="'+s+'" height="'+s+'" fill="#ffe7a8" stroke="'+INK+'" stroke-width="1.4"/>'+tx([ox+j*s+s/2,oy+i*s+s/2],h[i][j],12);
 g+=tx([88,oy+Rr*s+10],'앞',11,'#c2410c');if(both)g+=tx([ox+Cc*s+12,oy+Rr*s/2],'옆',11,'#c2410c');return svg(176,100,g)}
function layerSvg(h){var Rr=h.length,Cc=h[0].length,s=14,gap=16,W=3*Cc*s+2*gap,x0=88-W/2,oy=(100-Rr*s-16)/2,g='',k,i,j;
 for(k=1;k<=3;k++){var ox=x0+(k-1)*(Cc*s+gap);for(i=0;i<Rr;i++)for(j=0;j<Cc;j++)g+='<rect x="'+(ox+j*s)+'" y="'+(oy+i*s)+'" width="'+s+'" height="'+s+'" fill="'+(h[i][j]>=k?'#ff8a2a':'#fff')+'" stroke="'+(h[i][j]>=k?INK:'#b9c8d6')+'" stroke-width="1.2"/>';
  g+=tx([ox+Cc*s/2,oy+Rr*s+10],k+'층',10)}return svg(176,100,g)}
PUZ.add({g:6,t:2,id:'g6stack',name:'쌓기나무 (개수·본 모양)',std:'도형과 측정 [6수03-09·10] 쌓기나무의 개수, 위·앞·옆에서 본 모양',make:function(l){
 var h=stackGen(l===1),Rr=h.length,Cc=h[0].length,i,j,z,vox=[],sum=0,nz=0,mx=0,fr=0,sd=0;
 for(i=0;i<Rr;i++)for(j=0;j<Cc;j++){sum+=h[i][j];if(h[i][j])nz++;mx=Math.max(mx,h[i][j]);for(z=0;z<h[i][j];z++)vox.push([i,j,z])}
 for(j=0;j<Cc;j++){var m=0;for(i=0;i<Rr;i++)m=Math.max(m,h[i][j]);fr+=m}for(i=0;i<Rr;i++)sd+=Math.max.apply(null,h[i]);
 var proj=function(f){var o={};vox.forEach(function(v){o[f(v)]=1});return Object.keys(o).length}; /* 두 번째 방법: 쌓기나무 하나하나의 자리를 그림자로 */
 var ans,cs,sh,ask,ck;
 if(l===0){ans=sum;cs=[nz,sum+mx,nz*mx,Rr*Cc];ck=vox.length===sum;ask='위에서 본 모양에 쌓은 개수를 썼어요. 쌓기나무는 모두 몇 개?';sh=topSvg(h)+sm('쌓기나무는 모두 몇 개?')}
 else if(l===1){var c1=0,c2=0;for(i=0;i<Rr;i++)for(j=0;j<Cc;j++){if(h[i][j]>=1)c1++;if(h[i][j]>=2)c2++}ans=sum;cs=[c1*3,c1,c1+c2,Rr*Cc*3];ck=vox.length===sum;ask='층별로 나타낸 모양이에요. 쌓기나무는 모두 몇 개?';sh=layerSvg(h)+sm('모두 몇 개?')}
 else{var front=Math.random()<.5;ans=front?fr:sd;cs=[sum,front?sd:fr,nz,mx,Rr*Cc];ck=front?proj(function(v){return v[1]+','+v[2]})===fr:proj(function(v){return v[0]+','+v[2]})===sd;
  ask=(front?'앞':'옆')+'에서 본 모양은 정사각형 몇 개?';sh=topSvg(h,true)+sm((front?'앞':'옆')+'에서 본 모양 · 정사각형 몇 개?')}
 return {ask:ask,show:sh,options:NO(ans,cs),answer:ans,ok:nOk(ans),check:ck}}});

/* 12. 비례식 */
function propT(l){var a,b,k,m,n,g,t,s;
 if(l===0){do{a=R(1,9);b=R(1,9)}while(a===b||gcd(a,b)!==1);k=R(2,9);s=[a,b,a*k,b*k]}
 else{do{m=R(2,6);n=R(1,9)}while(n===m||gcd(m,n)!==1);g=R(l===2?1:2,5);t=R(2,9);s=[g*m,m*t,g*n,n*t];if(l===2&&(s[0]>60||s[1]>60))return propT(l)}
 if(l<2&&Math.random()<.5)s=[s[2],s[3],s[0],s[1]];return s}
PUZ.add({g:6,t:2,id:'g6prop',name:'비례식',std:'변화와 관계 [6수02-04] 비의 성질, 비례식',make:function(l){
 var s=propT(l),j=l===2?R(2,3):R(0,3),ans=s[j],o=(j+2)%4,jp=j^1,op=o^1,ds=s.map(function(v,i){return i===j?'□':l===2&&i<2?dF(v,10):String(v)});
 var cs=[s[o]+s[jp]-s[op],s[jp],s[o],s[op],isInt(s[o]*s[op]/s[jp])?s[o]*s[op]/s[jp]:0,ans*10];
 var ck=s[0]*s[3]===s[1]*s[2]&&fk(s[0],s[1])===fk(s[2],s[3])&&s[o]*s[jp]/s[op]===ans; /* 외항의 곱=내항의 곱, 비율 비교 */
 return {ask:'비례식에서 □에 알맞은 수는?',show:T(ds[0]+':'+ds[1]+' = '+ds[2]+':'+ds[3])+sm('□는?'),options:NO(ans,cs),answer:ans,ok:nOk(ans),check:ck}}});

/* 13. 비례배분 */
PUZ.add({g:6,t:3,id:'g6share',name:'비례배분',std:'변화와 관계 [6수02-05] 비례배분',make:function(l){
 var a,b,k,N,ans,cs,sh,ask,ck,wh;
 do{a=R(1,l===0?9:12);b=R(1,l===0?9:12)}while(a===b||gcd(a,b)!==1);k=R(2,l===0?12:30);N=(a+b)*k;
 if(l<2){wh=l===0?R(0,1):R(0,2);ans=wh===0?a*k:wh===1?b*k:Math.abs(a-b)*k;var wt=wh===0?'가는':wh===1?'나는':'가와 나의 차는';
  cs=[k,N-ans,isInt(N*a/b)?N*a/b:0,isInt(N/a)?N/a:0,wh<2?(wh===0?b*k:a*k):a*k];ck=(wh===2?Math.abs(N*a-N*b)/(a+b):N*(wh===0?a:b)/(a+b))===ans;
  ask=N+jo(N,'을','를')+' 가 : 나 = '+a+' : '+b+'로 나누면 '+wt+'?';sh=T('가 : 나 = '+a+' : '+b)+sm(N+' 나누기 · '+wt+'?')}
 else{var X=a*k,toN=Math.random()<.5;ans=toN?N:b*k;cs=toN?[X+b,b*k,X*b,isInt(X*(a+b)/b)?X*(a+b)/b:0]:[N,X+b-a,isInt(X*a/b)?X*a/b:0,X*b];ck=toN?X/a*(a+b)===ans:X/a*b===ans;
  ask='가 : 나 = '+a+' : '+b+'로 나누었더니 가가 '+jo(X,'이었','였')+'어요. '+(toN?'전체는?':'나는?');sh=T('가 : 나 = '+a+' : '+b)+sm('가 '+X+' · '+(toN?'전체는?':'나는?'))}
 return {ask:ask,show:sh,options:NO(ans,cs),answer:ans,ok:nOk(ans),check:ck}}}); /* 두 번째 방법: 한 묶음(전체÷비의 합)을 먼저 */

/* 14. 원주 */
function circSvg(kind,lab,cl){var cx=88,cy=50,r=42,h='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+(cl||'#cfe8ff')+'" stroke="'+INK+'" stroke-width="2"/><circle cx="'+cx+'" cy="'+cy+'" r="2" fill="'+INK+'"/>';
 if(kind==='r')h+=ln([cx,cy],[cx+r,cy])+tx([cx+r*.45,cy-9],lab);else if(kind==='d')h+=ln([cx-r,cy],[cx+r,cy])+tx([cx,cy-9],lab);return svg(176,100,h)}
PUZ.add({g:6,t:3,id:'g6circ',name:'원주와 원주율',std:'도형과 측정 [6수03-15·16] 원주율, 원주 구하기',make:function(l){
 var r=R(2,l===0?30:15),d=2*r,useD=Math.random()<.5,P=l===1?pk([310,314]):l===2?pk([300,310,314]):300,pi=String(P/100),ans,cs,sh,ck;
 if(l===0){ans=3*d;cs=[3*r,6*d,3*r*r,d+3,4*d];ck=2*3*r===ans;sh=circSvg(useD?'d':'r',cm(useD?d:r))+sm('원주율 3 · 원주는?');
  return {ask:'원주는 몇 cm? (원주율 3)',show:sh,options:NO(ans,cs),answer:ans,ok:nOk(ans),check:ck}}
 if(l===1){ans=dF(P*d,100);ck=dF(2*P*r,100)===ans&&Math.abs(P/100*d-parseFloat(ans))<1e-9;sh=circSvg(useD?'d':'r',cm(useD?d:r))+sm('원주율 '+pi+' · 원주는?');
  return {ask:'원주는 몇 cm? (원주율 '+pi+')',show:sh,options:SO(ans,[useD?dF(2*P*d,100):dF(P*r,100),dF(P*r*r,100),String(3*d),dF(2*P*d,100)]),answer:ans,ok:nOk(ans),check:ck}}
 var C=dF(P*d,100);ans=useD?d:r;cs=useD?[r,4*r,d+2]:[d,4*r,r+2];ck=dF(P*(useD?ans:2*ans),100)===C;
 sh=circSvg(useD?'d':'r','□')+sm('원주 '+C+'cm · 원주율 '+pi);
 return {ask:'원주가 '+C+'cm일 때 '+(useD?'지름':'반지름')+'(□)은 몇 cm? (원주율 '+pi+')',show:sh,options:NO(ans,cs),answer:ans,ok:nOk(ans),check:ck}}});

/* 15. 원의 넓이 */
PUZ.add({g:6,t:3,id:'g6carea',name:'원의 넓이',std:'도형과 측정 [6수03-16] 원의 넓이',make:function(l){
 var r=R(2,l===0?30:l===1?15:18),d=2*r,useD=l<2&&Math.random()<.5,P=l===1?pk([310,314]):l===2?pk([300,310,314]):300,pi=String(P/100),ans,cs,sh,ck;
 if(l===0){ans=3*r*r;cs=[6*r,12*r*r,3*r,r*r,9*r];ck=(6*r/2)*r===ans;sh=circSvg(useD?'d':'r',cm(useD?d:r),'#c9f0d4')+sm('원주율 3 · 넓이(cm²)?');
  return {ask:'원의 넓이는 몇 cm²? (원주율 3)',show:sh,options:NO(ans,cs),answer:ans,ok:nOk(ans),check:ck}}
 if(l===1){ans=dF(P*r*r,100);ck=dF(2*P*r/2*r,100)===ans;sh=circSvg(useD?'d':'r',cm(useD?d:r),'#c9f0d4')+sm('원주율 '+pi+' · 넓이(cm²)?');
  return {ask:'원의 넓이는 몇 cm²? (원주율 '+pi+')',show:sh,options:SO(ans,[dF(P*d*d,100),dF(2*P*r,100),dF(P*r,100),String(3*r*r)]),answer:ans,ok:nOk(ans),check:ck}} /* 지름을 반지름처럼 · 원주와 헷갈림 */
 var C=dF(2*P*r,100);ans=dF(P*r*r,100);ck=dF(2*P*r*r/2,100)===ans; /* 두 번째 방법: 원을 잘라 (원주÷2)×반지름 직사각형으로 */
 return {ask:'원주가 '+C+'cm인 원의 넓이는 몇 cm²? (원주율 '+pi+')',show:circSvg('','','#c9f0d4')+sm('원주 '+C+'cm · 원주율 '+pi+' · 넓이?'),options:SO(ans,[dF(P*4*r*r,100),dF(2*P*r*r,100),String(3*r*r),dF(P*r,100)]),answer:ans,ok:nOk(ans),check:ck}}});

/* 16. 원기둥·원뿔 */
function coneSvg(r,hh,sl){var cx=88,top=10,H=66,cy=top+H,rx=50,ry=13,ap=[cx,top],L=[cx-rx,cy],Rr=[cx+rx,cy];
 var h='<path d="M'+L[0].toFixed(1)+' '+cy.toFixed(1)+' L'+cx+' '+top+' L'+Rr[0].toFixed(1)+' '+cy.toFixed(1)+' A'+rx.toFixed(1)+' '+ry.toFixed(1)+' 0 0 1 '+L[0].toFixed(1)+' '+cy.toFixed(1)+' Z" fill="#ffe7a8" stroke="none"/>';
 h+='<path d="M'+L[0].toFixed(1)+' '+cy.toFixed(1)+' A'+rx.toFixed(1)+' '+ry.toFixed(1)+' 0 0 1 '+Rr[0].toFixed(1)+' '+cy.toFixed(1)+'" fill="none" stroke="#5b7186" stroke-width="1.3" stroke-dasharray="4 3"/>';
 h+='<path d="M'+Rr[0].toFixed(1)+' '+cy.toFixed(1)+' A'+rx.toFixed(1)+' '+ry.toFixed(1)+' 0 0 1 '+L[0].toFixed(1)+' '+cy.toFixed(1)+'" fill="none" stroke="'+INK+'" stroke-width="2"/>';
 h+=ln(L,ap)+ln(ap,Rr)+ln(ap,[cx,cy],true)+ln([cx,cy],Rr,true)+'<path d="M'+(cx+6)+' '+cy.toFixed(1)+' V'+(cy-6).toFixed(1)+' H'+cx+'" fill="none" stroke="#5b7186" stroke-width="1"/>';
 h+=tx([cx-15,top+H*.62],cm(hh),11)+eLab(ap,Rr,[cx,cy-H/2],cm(sl),4)+tx([cx+rx/2-1,cy+5],cm(r),10);
 return svg(176,100,h)}
function netSvg(r,hh,wl,rl,hl){var W=100,k=W/(2*Math.PI*r),rk=r*k,H=hh*k,x0=30,y0=2,ty=y0+2*rk,cx=x0+28,h='';
 h+='<circle cx="'+cx+'" cy="'+(y0+rk).toFixed(1)+'" r="'+rk.toFixed(1)+'" fill="#cfe8ff" stroke="'+INK+'" stroke-width="1.6"/>';
 h+='<rect x="'+x0+'" y="'+ty.toFixed(1)+'" width="'+W+'" height="'+H.toFixed(1)+'" fill="#ffe7a8" stroke="'+INK+'" stroke-width="1.6"/>';
 h+='<circle cx="'+cx+'" cy="'+(ty+H+rk).toFixed(1)+'" r="'+rk.toFixed(1)+'" fill="#cfe8ff" stroke="'+INK+'" stroke-width="1.6"/>';
 h+=ln([cx,y0+rk],[cx+rk,y0+rk])+tx([cx+rk/2,y0+rk-7],rl,10);
 h+=tx([x0+W*.72,ty-8],wl,11)+'<path d="M'+(x0+44)+' '+(ty-3).toFixed(1)+' H'+(x0+W)+'" stroke="#c2410c" stroke-width="1" fill="none"/>';
 h+=tx([x0+W+14+String(hl).replace(/<[^>]+>/g,'').length*2,ty+H/2],hl,10);return {h:svg(176,104,h),W:W,k:k}}
PUZ.add({g:6,t:3,id:'g6cyl',name:'원기둥·원뿔 (구성 요소·전개도)',std:'도형과 측정 [6수03-07·08] 원기둥·원뿔·구의 구성 요소, 원기둥의 전개도',make:function(l){
 var ans,cs,ck,r,hh;
 if(l===0){var tr=pk([[3,4,5],[5,12,13],[6,8,10],[8,15,17],[9,12,15],[7,24,25],[10,24,26]]),sw=Math.random()<.5;r=sw?tr[1]:tr[0];hh=sw?tr[0]:tr[1];var sl=tr[2];
  var Q=pk([['높이',hh],['모선의 길이',sl],['밑면의 반지름',r],['밑면의 지름',2*r]]);ans=Q[1];cs=[hh,sl,r,2*r,sl+hh];
  ck=r*r+hh*hh===sl*sl&&(Q[0]!=='밑면의 지름'||ans===r*2);
  return {ask:'원뿔에서 '+jo(Q[0],'은','는')+' 몇 cm?',show:coneSvg(r,hh,sl)+sm('원뿔 · '+jo(Q[0],'은','는')+'?'),options:NO(ans,cs),answer:ans,ok:nOk(ans),check:ck}}
 r=R(2,9);hh=R(r,2*r);var N;
 if(l===1){ans=6*r;N=netSvg(r,hh,'□',cm(r),cm(hh));cs=[3*r,2*r,6*r+hh,3*r*r,hh];ck=Math.abs(N.W/N.k-2*Math.PI*r)<1e-9&&3*2*r===ans; /* 그린 옆면 가로 = 밑면 둘레 */
  return {ask:'원기둥의 전개도에서 옆면의 가로(□)는 몇 cm? (원주율 3)',show:N.h+sm('원주율 3 · 옆면의 가로?'),options:NO(ans,cs),answer:ans,ok:nOk(ans),check:ck}}
 var Wd=dF(628*r,100);ans=r;N=netSvg(r,hh,cm(Wd),'□',cm(hh));cs=[2*r,hh,4*r,r+3];ck=dF(314*2*ans,100)===Wd;
 return {ask:'옆면의 가로가 '+Wd+'cm일 때 밑면의 반지름(□)은 몇 cm? (원주율 3.14)',show:N.h+sm('원주율 3.14 · 반지름?'),options:NO(ans,cs),answer:ans,ok:nOk(ans),check:ck}}});

/* --- 학년 정보 --- */
GDATA[6]={testset:[null,null,['g6fdiv1','g6prism','g6ddiv1','g6ratio','g6pct','g6band','g6surf','g6vol','g6fdiv1','g6ratio'],
  ['g6fdiv1','g6ddiv1','g6pct','g6band','g6vol','g6fdiv2','g6ddiv2','g6stack','g6prop','g6circ'],
  ['g6fdiv2','g6fdiv2','g6ddiv2','g6ddiv2','g6prop','g6share','g6carea','g6circ','g6surf','g6stack']],
 hard:{g6fdiv1:'g6fdiv2',g6fdiv2:'g6prop',g6ddiv1:'g6ddiv2',g6ddiv2:'g6pct',g6ratio:'g6pct',g6pct:'g6band',g6band:'g6share',g6prop:'g6share',g6share:'g6band',
  g6prism:'g6cyl',g6cyl:'g6circ',g6circ:'g6carea',g6carea:'g6cyl',g6surf:'g6vol',g6vol:'g6surf',g6stack:'g6vol'},map:{},
 weeks:[null,['(자연수)÷(자연수)의 몫을 분수로',[['puz','g6fdiv1']]],['(분수)÷(자연수)',[['puz','g6fdiv1']]],['각기둥',[['puz','g6prism']]],['각뿔',[['puz','g6prism']]],
  ['(소수)÷(자연수)',[['puz','g6ddiv1']]],['몫이 소수인 나눗셈',[['puz','g6ddiv1'],['puz','g6fdiv1']]],['비와 비율',[['puz','g6ratio']]],['백분율',[['puz','g6ratio'],['puz','g6pct']]],
  ['비율이 쓰이는 곳',[['puz','g6pct']]],['띠그래프',[['puz','g6band']]],['원그래프',[['puz','g6band'],['puz','g6pct']]],['직육면체의 겉넓이',[['puz','g6surf']]],['직육면체의 부피',[['puz','g6vol'],['puz','g6surf']]],
  ['분모가 같은 (분수)÷(분수)',[['puz','g6fdiv2']]],['분모가 다른 (분수)÷(분수)',[['puz','g6fdiv2'],['puz','g6fdiv1']]],['(소수)÷(소수)',[['puz','g6ddiv2']]],['몫을 반올림하기',[['puz','g6ddiv2'],['puz','g6ddiv1']]],
  ['쌓기나무의 개수',[['puz','g6stack']]],['위·앞·옆에서 본 모양',[['puz','g6stack']]],['비의 성질',[['puz','g6prop']]],['비례식',[['puz','g6prop'],['puz','g6ratio']]],['비례배분',[['puz','g6share']]],
  ['원주와 원주율',[['puz','g6circ']]],['원의 넓이',[['puz','g6carea'],['puz','g6circ']]],['원기둥·원뿔·구',[['puz','g6cyl'],['puz','g6circ']]],
  ['6학년 총정리',[['puz','g6fdiv2'],['puz','g6ddiv2'],['puz','g6prop'],['puz','g6carea']]]]};
addGrade(6,'6학년','초등 6학년');
var U={a:'초6 1학기 · 분수의 나눗셈',b:'초6 1학기 · 각기둥과 각뿔',c:'초6 1학기 · 소수의 나눗셈',d:'초6 1학기 · 비와 비율',e:'초6 1학기 · 여러 가지 그래프',f:'초6 1학기 · 직육면체의 겉넓이와 부피',
 g:'초6 2학기 · 분수의 나눗셈',h:'초6 2학기 · 소수의 나눗셈',i:'초6 2학기 · 공간과 입체',j:'초6 2학기 · 비례식과 비례배분',k:'초6 2학기 · 원의 넓이',m:'초6 2학기 · 원기둥, 원뿔, 구'};
curr('g6fdiv1',function(l){return l===0?{u:U.a,c:'6수01-10',x:'몫을 분수로'}:{u:U.a,c:'6수01-11',x:''}});curr('g6prism',U.b,'6수03-05');
curr('g6ddiv1',function(l){return l===1?{u:U.c,c:'6수01-14',x:'몫을 소수로'}:{u:U.c,c:'6수01-15',x:''}});
curr('g6ratio',function(l){return l===0?{u:U.d,c:'6수02-02',x:''}:{u:U.d,c:'6수02-03',x:''}});curr('g6pct',U.d,'6수02-03');curr('g6band',U.e,'6수04-02');
curr('g6surf',U.f,'6수03-17');curr('g6vol',function(l){return l===2?{u:U.f,c:'6수03-18',x:'1m³와 1cm³'}:{u:U.f,c:'6수03-19',x:''}});
curr('g6fdiv2',U.g,'6수01-11');curr('g6ddiv2',U.h,'6수01-15');curr('g6stack',function(l){return l===2?{u:U.i,c:'6수03-10',x:'앞·옆에서 본 모양'}:{u:U.i,c:'6수03-09',x:''}});
curr('g6prop',U.j,'6수02-04');curr('g6share',U.j,'6수02-05');curr('g6circ',U.k,'6수03-15·16');curr('g6carea',U.k,'6수03-16');
curr('g6cyl',function(l){return l===0?{u:U.m,c:'6수03-07',x:'원뿔의 높이와 모선'}:{u:U.m,c:'6수03-08',x:'원기둥의 전개도'}});
hint('g6fdiv1','나누는 수를 분모 쪽으로 보내요.','(자연수)÷(자연수)의 몫은 나누어지는 수를 분자, 나누는 수를 분모로 써요. 분수÷자연수는 분모에 그 수를 곱해요. 대분수는 가분수로 바꿔서 해요.');
hint('g6prism','밑면의 변의 수(n)부터 찾아요.','n각기둥: 면 n+2, 모서리 3×n, 꼭짓점 2×n. n각뿔: 면 n+1, 모서리 2×n, 꼭짓점 n+1.');
hint('g6ddiv1','몫의 소수점은 바로 위에 찍어요.','자연수 나눗셈처럼 나누고, 나누어지는 수의 소수점 바로 위에 몫의 소수점을 찍어요. 나눌 수 없는 자리는 몫에 0을 써요.');
hint('g6ratio','기준량이 뒤(분모)예요.','(비교하는 양) : (기준량)의 비율은 비교하는 양 ÷ 기준량. 백분율은 비율에 100을 곱하고 %를 붙여요.');
hint('g6pct','1% 또는 10%부터 구해요.','전체의 p%는 전체 × p ÷ 100. 할인한 가격은 원래 가격에서 할인 금액을 빼요. p%가 □이면 전체는 □ ÷ p × 100.');
hint('g6band','전체는 100%예요.','항목의 수 = 전체 × 백분율 ÷ 100. 두 항목의 수의 비는 백분율의 비와 같아요.');
hint('g6surf','여섯 면의 넓이를 모두 더해요.','마주 보는 면은 넓이가 같아서 (가로×세로 + 세로×높이 + 높이×가로) × 2. 정육면체는 한 면의 넓이 × 6.');
hint('g6vol','가로 × 세로 × 높이.','곱하기 전에 단위를 맞춰요. 1m = 100cm, 1m³ = 1,000,000cm³.');
hint('g6fdiv2','나누는 분수를 뒤집어 곱해요.','분모가 같으면 분자끼리 나누어요. ÷ c/d 는 × d/c 로 바꿔 계산하고, 대분수는 가분수로 먼저 바꿔요.');
hint('g6ddiv2','두 수의 소수점을 같이 옮겨요.','나누는 수가 자연수가 되도록 두 수의 소수점을 같은 자리만큼 옮겨요. 반올림은 구하려는 자리 바로 아래 숫자를 봐요.');
hint('g6stack','칸마다 쌓인 개수를 더해요.','위에서 본 모양의 수를 모두 더하면 전체 개수예요. 앞에서 보면 줄마다 가장 높은 층만큼 보여요.');
hint('g6prop','외항의 곱 = 내항의 곱.','a : b = c : d 이면 a × d = b × c. 전항과 후항에 같은 수를 곱하거나 나누어도 비율은 같아요.');
hint('g6share','전체를 비의 합으로 나눠요.','한 묶음 = 전체 ÷ (비의 합). 가의 몫 = 한 묶음 × 가의 비. 가의 양을 알면 한 묶음 = 가 ÷ 가의 비.');
hint('g6circ','원주 = 지름 × 원주율.','반지름이 주어지면 2배 해서 지름을 만들어요. 원주를 알면 원주 ÷ 원주율 = 지름.');
hint('g6carea','반지름 × 반지름 × 원주율.','지름이 주어지면 반으로 나눠 반지름을 써요. 원주를 알면 원주 ÷ 원주율 ÷ 2 = 반지름.');
hint('g6cyl','높이는 밑면에 수직인 선이에요.','원뿔의 높이는 꼭짓점에서 밑면에 수직인 선분, 모선은 꼭짓점과 밑면 둘레를 잇는 선분. 원기둥 전개도에서 옆면의 가로는 밑면의 둘레와 같아요.');
}

[add4,add5,add6].forEach(function(f){try{f()}catch(e){if(W.console)console.error('grades456 '+f.name,e)}});
try{H.ready()}catch(e){}
/* 새 탐험가 화면이 이 파일보다 먼저 그려졌으면 학년 버튼을 다시 그린다(누른 학년 그대로 한 번 더 누름) */
try{if(typeof document!=='undefined'){var gb=document.querySelector('#pGrade .gbt[aria-pressed="true"]');if(gb&&gb.offsetParent)gb.click()}}catch(e){}
})();
