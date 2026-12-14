/* 통합 메뉴 탭 (nav.js v1) — 모든 대시보드 페이지 공통 하단 탭바
   · 탭 추가/변경은 이 파일의 TABS만 고치면 전 페이지에 반영됩니다.
   · 아직 업로드되지 않은 페이지는 흐리게 표시됩니다.
   · 모바일(폴드 커버 360 / 펼침 882) 우선 : 하단 고정, 아래로 스크롤 시 숨김 → 위로 스크롤 시 표시 */
(function(){
if(window.__elNav)return;window.__elNav=1;
var I={
 main:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 daily:'<rect x="3" y="4.5" width="18" height="16" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4M7.5 14h3"/>',
 weekly:'<path d="M3 17l5-5 4 3 8-8"/><path d="M15 7h5v5"/>',
 psi:'<path d="M3 8l9-5 9 5-9 5-9-5z"/><path d="M3 8v8l9 5 9-5V8M12 13v8"/>'
};
var TABS=[
 {id:'main',  label:'판매·손익', href:'./',            files:['','index.html']},
 {id:'daily', label:'일 대시보드',href:'./daily.html',  files:['daily.html']},
 {id:'weekly',label:'주간실적',  href:'./weekly.html', files:['weekly.html','weekly_sales.html'],
   subs:[{label:'주간실적 종합',href:'./weekly.html',file:'weekly.html'},{label:'판매·매출 종합',href:'./weekly_sales.html',file:'weekly_sales.html'}]},
 {id:'psi',   label:'PSI 재고',  href:'./psi.html',    files:['psi.html']}
];
var file=(location.pathname.split('/').pop()||'').toLowerCase();
var cur=null;TABS.forEach(function(t){if(t.files.indexOf(file)>=0)cur=t;});
var css=''
+'#elNav{position:fixed;left:0;right:0;bottom:0;z-index:35;display:flex;flex-direction:column;align-items:center;pointer-events:none;transition:transform .22s ease;font-family:"Pretendard Variable","Pretendard","Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",system-ui,sans-serif}'
+'#elNav.hide{transform:translateY(calc(100% + 4px))}'
+'#elNav .bar{pointer-events:auto;display:flex;width:100%;background:rgba(35,43,51,.96);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);padding:4px 4px calc(4px + env(safe-area-inset-bottom));box-shadow:0 -4px 16px rgba(20,30,40,.18)}'
+'#elNav a{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 2px 5px;border-radius:12px;color:#aeb8c2;text-decoration:none;font-size:11px;font-weight:700;letter-spacing:-.02em;white-space:nowrap;-webkit-tap-highlight-color:transparent}'
+'#elNav a svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}'
+'#elNav a.on{color:#fff;background:rgba(156,201,181,.18)}#elNav a.on svg{stroke:#9cc9b5}'
+'#elNav a.off{opacity:.38}'
+'#elNav .sub{pointer-events:auto;display:flex;gap:4px;margin:0 0 6px;padding:4px;border-radius:99px;background:rgba(35,43,51,.92);box-shadow:0 4px 14px rgba(20,30,40,.22)}'
+'#elNav .sub a{flex:none;flex-direction:row;padding:7px 14px;border-radius:99px;font-size:12px}'
+'#elNav .sub a.on{background:#9cc9b5;color:#1d2733}'
+'#elNavToast{position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:36;background:#1d2733;color:#fff;font-size:12.5px;font-weight:600;padding:9px 14px;border-radius:12px;box-shadow:0 6px 18px rgba(0,0,0,.25);opacity:0;transition:opacity .2s;pointer-events:none;white-space:nowrap}'
+'#elNavToast.on{opacity:1}'
+'@media(min-width:760px){#elNav .bar{width:auto;min-width:460px;margin:0 0 12px;border-radius:18px;padding:4px}#elNav a{padding:7px 16px}}'
+'@media print{#elNav,#elNavSp{display:none!important}}';
function svg(id){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+I[id]+'</svg>';}
function build(){
 if(document.getElementById('elNav'))return;
 var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
 var nav=document.createElement('nav');nav.id='elNav';nav.setAttribute('aria-label','대시보드 메뉴');
 var h='';
 if(cur&&cur.subs){h+='<div class="sub">';cur.subs.forEach(function(s){h+='<a href="'+s.href+'" data-f="'+s.file+'"'+(s.file===file?' class="on" aria-current="page"':'')+'>'+s.label+'</a>';});h+='</div>';}
 h+='<div class="bar">';
 TABS.forEach(function(t){var on=cur===t;h+='<a href="'+t.href+'" data-f="'+t.files[t.files.length>1&&t.files[0]===''?1:0]+'"'+(on?' class="on" aria-current="page"':'')+'>'+svg(t.id)+'<span>'+t.label+'</span></a>';});
 h+='</div>';nav.innerHTML=h;document.body.appendChild(nav);
 var sp=document.createElement('div');sp.id='elNavSp';sp.style.height=(cur&&cur.subs?120:76)+'px';document.body.appendChild(sp);
 var toast=document.createElement('div');toast.id='elNavToast';toast.setAttribute('role','status');document.body.appendChild(toast);
 var tm;function say(t){toast.textContent=t;toast.classList.add('on');clearTimeout(tm);tm=setTimeout(function(){toast.classList.remove('on');},1800);}
 /* 업로드 여부 확인 (없는 페이지는 흐리게) */
 if(location.protocol.indexOf('http')===0){
  [].forEach.call(nav.querySelectorAll('a[data-f]'),function(a){
   var f=a.getAttribute('data-f');if(f===file||f==='index.html')return;
   var k='elNavHas_'+f,c=null;try{c=sessionStorage.getItem(k);}catch(e){}
   if(c==='0')a.classList.add('off');if(c)return;
   fetch(a.getAttribute('href'),{method:'HEAD',cache:'no-store'}).then(function(r){var ok=r.ok?'1':'0';try{sessionStorage.setItem(k,ok);}catch(e){}a.classList.toggle('off',!r.ok);}).catch(function(){});
  });
 }
 /* 화면별 비밀번호 기억 (이번 접속 동안) — 화면마다 비밀번호가 달라도 탭 이동 시 다시 묻지 않도록
    · 이 화면이 열리면 열 때 쓴 비밀번호(dash_ok)를 화면 이름과 함께 기록
    · 탭을 누르면 그 화면에 맞는 비밀번호를 dash_ok에 미리 넣어 자동 로그인 */
 var MK='elNavKeys',me=file||'index.html';
 function kmap(){try{return JSON.parse(sessionStorage.getItem(MK)||'{}')||{};}catch(e){return {};}}
 function rec(){try{var k=sessionStorage.getItem('dash_ok');if(!k)return;var m=kmap();m[me]=k;sessionStorage.setItem(MK,JSON.stringify(m));}catch(e){}}
 function gateOpen(){var g=document.getElementById('gate');return !!(g&&g.offsetParent!==null&&getComputedStyle(g).display!=='none');}
 (function wait(n){if(!gateOpen()){rec();return;}if(n<1200)setTimeout(function(){wait(n+1);},500);})(0);
 function prime(f){var m=kmap(),k=m[f||'index.html'];if(k)try{sessionStorage.setItem('dash_ok',k);}catch(e){}}
 nav.addEventListener('click',function(e){var a=e.target.closest('a');if(!a)return;
  if(!a.classList.contains('off'))prime(a.getAttribute('data-f'));
  if(a.classList.contains('off')){e.preventDefault();say('아직 업로드되지 않은 화면입니다');}
  else if(a.classList.contains('on')&&!(cur&&cur.subs&&a.parentNode.classList.contains('sub'))){e.preventDefault();window.scrollTo({top:0,behavior:'smooth'});}
 });
 /* 화면보다 넓은 페이지(가로 넘침)에서도 탭바가 실제 보이는 화면 하단에 붙도록 visualViewport 기준 보정 */
 var vv=window.visualViewport;
 function fit(){if(!vv)return;var over=document.documentElement.clientWidth>vv.width+1||innerHeight>vv.height+vv.offsetTop+1;
  if(!over){nav.style.left=nav.style.width=nav.style.bottom='';nav.style.right='';return;}
  nav.style.right='auto';nav.style.left=vv.offsetLeft+'px';nav.style.width=vv.width+'px';nav.style.bottom=Math.max(0,innerHeight-vv.height-vv.offsetTop)+'px';}
 if(vv){vv.addEventListener('resize',fit);vv.addEventListener('scroll',fit);window.addEventListener('load',fit);setTimeout(fit,300);fit();}
 /* 아래로 스크롤 시 숨김, 위로 올리면 표시 */
 var lastY=window.scrollY,ticking=false;
 window.addEventListener('scroll',function(){if(ticking)return;ticking=true;requestAnimationFrame(function(){
  var y=window.scrollY,dy=y-lastY;
  if(y<40||dy<-6)nav.classList.remove('hide');else if(dy>6)nav.classList.add('hide');
  if(Math.abs(dy)>6)lastY=y;ticking=false;});},{passive:true});
}
if(document.body)build();else document.addEventListener('DOMContentLoaded',build);
})();
