/* GHKIT v1 — 깃허브 대시보드 탭용 '암호화 봉투' 생성기 (브라우저 전용, 외부 라이브러리 없음)
   GHKIT.pack(html, pw, {title, slot, asof}) → 봉투 HTML 문자열
   · html : 보기 전용으로 완성된 HTML 전체 (업로드·추출 기능 제거본)
   · 압축(deflate-raw) → PBKDF2-SHA256(250,000회) → AES-256-GCM, blob = base64(salt16 + iv12 + 암호문)
   · 봉투는 비밀번호 확인 후 document.write 로 원본 HTML을 그대로 띄움
   · sessionStorage 'dash_ok' 공유 → 메인 대시보드와 비밀번호가 같으면 한 번만 로그인
   · 원본 HTML에 nav.js(하단 메뉴 탭)가 없으면 자동 삽입 */
var GHKIT=(function(){
var IT=250000;
function b64(u8){var s='';for(var i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s);}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
async function enc(text,pw){
  var comp=new Uint8Array(await new Response(new Blob([text]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());
  var salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
  var km=await crypto.subtle.importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);
  var key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:salt,iterations:IT,hash:'SHA-256'},km,{name:'AES-GCM',length:256},false,['encrypt']);
  var ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:iv},key,comp));
  var all=new Uint8Array(28+ct.length);all.set(salt,0);all.set(iv,16);all.set(ct,28);return b64(all);
}
function addNav(html){
  if(/src=["']\.\/nav\.js["']/.test(html))return html;
  var tag='<script src="./nav.js" defer></'+'script>',i=html.toLowerCase().lastIndexOf('</body>');
  return i<0?html+tag:html.slice(0,i)+tag+html.slice(i);
}
async function pack(html,pw,o){
  o=o||{};if(!(window.crypto&&crypto.subtle))throw new Error('보안 연결(https) 또는 최신 브라우저에서만 추출할 수 있습니다.');
  if(!pw||pw.length<4)throw new Error('비밀번호를 4자 이상 입력하세요.');
  var blob=await enc(addNav(html),pw),S='</'+'script>',t=esc(o.title||'대시보드');
  return '<!DOCTYPE html>\n<html lang="ko"><head><meta charset="utf-8">\n'
  +'<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="robots" content="noindex,nofollow">\n'
  +'<meta name="gh-slot" content="'+esc(o.slot||'')+'"><meta name="gh-built" content="'+new Date().toISOString()+'"><meta name="gh-asof" content="'+esc(o.asof||'')+'">\n'
  +'<link rel="icon" type="image/x-icon" href="./icons/favicon.ico"><link rel="apple-touch-icon" sizes="180x180" href="./icons/apple-touch-icon.png">\n'
  +'<title>'+t+'</title>\n<style>\n*{box-sizing:border-box}body{margin:0;font-family:"Pretendard Variable","Pretendard","Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",system-ui,sans-serif;background:linear-gradient(160deg,#e8eeeb,#d9e4df);min-height:100vh}\n'
  +'#gate{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px}\n'
  +'.gbox{background:#fff;border-radius:20px;padding:28px 24px;width:100%;max-width:340px;box-shadow:0 10px 40px rgba(20,40,60,.18);text-align:center}\n'
  +'h1{font-size:18px;margin:0 0 4px;color:#1d2733}p{font-size:13px;color:#4b5663;margin:0 0 16px}\n'
  +'input{width:100%;padding:12px;border:1px solid #cfd8d5;border-radius:12px;font:inherit;font-size:16px}\n'
  +'button{margin-top:12px;width:100%;padding:12px;border:0;border-radius:12px;background:#34405a;color:#fff;font:inherit;font-weight:700;font-size:15px;cursor:pointer}\n'
  +'button:disabled{opacity:.6}.err{min-height:18px;margin-top:10px;font-size:12.5px;color:#b4501f}.home{display:inline-block;margin-top:12px;font-size:12.5px;color:#4b5663}\n'
  +'</style></head><body>\n'
  +'<div id="gate" role="dialog" aria-modal="true" aria-label="접속 확인"><form class="gbox" id="gform" autocomplete="off">\n'
  +'<h1>'+t+'</h1><p>'+(o.asof?esc(o.asof)+' 기준 · ':'')+'접속 비밀번호를 입력하세요</p>\n'
  +'<input id="gpw" type="password" placeholder="비밀번호" autocomplete="current-password" aria-label="비밀번호">\n'
  +'<button type="submit" id="gbtn">확인</button><div class="err" id="gerr" role="alert"></div>'
  +'<a class="home" href="./">← 메인 대시보드</a></form></div>\n'
  +'<script>\n(function(){\nvar BLOB="'+blob+'",IT='+IT+',KEY="dash_ok";\n'
  +'var $=function(i){return document.getElementById(i);};\n'
  +'function u8(s){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;}\n'
  +'async function open(pw){var r=u8(BLOB),km=await crypto.subtle.importKey("raw",new TextEncoder().encode(pw),"PBKDF2",false,["deriveKey"]);\n'
  +' var key=await crypto.subtle.deriveKey({name:"PBKDF2",salt:r.slice(0,16),iterations:IT,hash:"SHA-256"},km,{name:"AES-GCM",length:256},false,["decrypt"]);\n'
  +' var pt=await crypto.subtle.decrypt({name:"AES-GCM",iv:r.slice(16,28)},key,r.slice(28));\n'
  +' return await new Response(new Blob([pt]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text();}\n'
  +'async function go(pw,silent){var err=$("gerr"),btn=$("gbtn");\n'
  +' if(!(window.crypto&&crypto.subtle)){err.textContent="보안 연결(https)에서만 열 수 있습니다.";return;}\n'
  +' btn.disabled=true;btn.textContent="확인 중…";err.textContent="";\n'
  +' try{var h=await open(pw);show(pw,h);}\n'
  +' catch(e){btn.disabled=false;btn.textContent="확인";if(!silent){err.textContent="비밀번호가 올바르지 않습니다.";$("gpw").value="";$("gpw").focus();}}}\n'
  +'$("gform").addEventListener("submit",function(e){e.preventDefault();var v=$("gpw").value;if(v)go(v,false);});\n'
  +'function show(pw,h){try{sessionStorage.setItem(KEY,pw);}catch(e){}document.open();document.write(h);document.close();}\n'
  +'(async function(){var ks=[];try{var a=sessionStorage.getItem(KEY);if(a)ks.push(a);var m=JSON.parse(sessionStorage.getItem("elNavKeys")||"{}")||{};for(var k in m)if(m[k]&&ks.indexOf(m[k])<0)ks.push(m[k]);}catch(e){}\n'
  +' for(var i=0;i<ks.length;i++){try{var h=await open(ks[i]);show(ks[i],h);return;}catch(e){}}$("gpw").focus();})();\n'
  +'})();\n'+S+'\n</body></html>\n';
}
function download(html,name){
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([html],{type:'text/html'}));a.download=name;
  document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},2000);
}
return {pack:pack,download:download,version:1};
})();
