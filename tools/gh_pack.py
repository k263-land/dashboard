"""깃허브 탭용 암호화 봉투 생성 (ghkit.js 와 같은 형식, 파이썬판)
사용법: python3 gh_pack.py <보기전용.html> <비밀번호> <출력.html> [--title 제목] [--slot weekly] [--asof 26.12.14]
 · 압축(deflate-raw) → PBKDF2-SHA256 250,000회 → AES-256-GCM, blob = base64(salt16 + iv12 + 암호문+태그)
 · 원본 HTML에 nav.js(하단 메뉴 탭)가 없으면 </body> 앞에 자동 삽입
 · 필요 패키지: cryptography"""
import sys, os, zlib, base64, argparse, html as H, re
from datetime import datetime, timezone
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes
IT = 250000

def add_nav(t):
    if re.search(r'src=["\']\./nav\.js["\']', t): return t
    tag = '<script src="./nav.js" defer></script>'; i = t.lower().rfind('</body>')
    return t + tag if i < 0 else t[:i] + tag + t[i:]

def enc(text, pw):
    co = zlib.compressobj(9, zlib.DEFLATED, -15); comp = co.compress(text.encode('utf-8')) + co.flush()
    salt, iv = os.urandom(16), os.urandom(12)
    key = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=salt, iterations=IT).derive(pw.encode('utf-8'))
    return base64.b64encode(salt + iv + AESGCM(key).encrypt(iv, comp, None)).decode()

def pack(inner, pw, title='대시보드', slot='', asof=''):
    if len(pw) < 4: raise SystemExit('비밀번호는 4자 이상')
    blob, t = enc(add_nav(inner), pw), H.escape(title)
    built = datetime.now(timezone.utc).isoformat()
    return f'''<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex,nofollow">
<meta name="gh-slot" content="{H.escape(slot)}"><meta name="gh-built" content="{built}"><meta name="gh-asof" content="{H.escape(asof)}">
<link rel="icon" type="image/x-icon" href="./icons/favicon.ico"><link rel="apple-touch-icon" sizes="180x180" href="./icons/apple-touch-icon.png">
<title>{t}</title>
<style>
*{{box-sizing:border-box}}body{{margin:0;font-family:"Pretendard Variable","Pretendard","Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",system-ui,sans-serif;background:linear-gradient(160deg,#e8eeeb,#d9e4df);min-height:100vh}}
#gate{{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px}}
.gbox{{background:#fff;border-radius:20px;padding:28px 24px;width:100%;max-width:340px;box-shadow:0 10px 40px rgba(20,40,60,.18);text-align:center}}
h1{{font-size:18px;margin:0 0 4px;color:#1d2733}}p{{font-size:13px;color:#4b5663;margin:0 0 16px}}
input{{width:100%;padding:12px;border:1px solid #cfd8d5;border-radius:12px;font:inherit;font-size:16px}}
button{{margin-top:12px;width:100%;padding:12px;border:0;border-radius:12px;background:#34405a;color:#fff;font:inherit;font-weight:700;font-size:15px;cursor:pointer}}
button:disabled{{opacity:.6}}.err{{min-height:18px;margin-top:10px;font-size:12.5px;color:#b4501f}}.home{{display:inline-block;margin-top:12px;font-size:12.5px;color:#4b5663}}
</style></head><body>
<div id="gate" role="dialog" aria-modal="true" aria-label="접속 확인"><form class="gbox" id="gform" autocomplete="off">
<h1>{t}</h1><p>{(H.escape(asof) + ' 기준 · ') if asof else ''}접속 비밀번호를 입력하세요</p>
<input id="gpw" type="password" placeholder="비밀번호" autocomplete="current-password" aria-label="비밀번호">
<button type="submit" id="gbtn">확인</button><div class="err" id="gerr" role="alert"></div><a class="home" href="./">← 메인 대시보드</a></form></div>
<script>
(function(){{
var BLOB="{blob}",IT={IT},KEY="dash_ok";
var $=function(i){{return document.getElementById(i);}};
function u8(s){{var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;}}
async function open(pw){{var r=u8(BLOB),km=await crypto.subtle.importKey("raw",new TextEncoder().encode(pw),"PBKDF2",false,["deriveKey"]);
 var key=await crypto.subtle.deriveKey({{name:"PBKDF2",salt:r.slice(0,16),iterations:IT,hash:"SHA-256"}},km,{{name:"AES-GCM",length:256}},false,["decrypt"]);
 var pt=await crypto.subtle.decrypt({{name:"AES-GCM",iv:r.slice(16,28)}},key,r.slice(28));
 return await new Response(new Blob([pt]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text();}}
async function go(pw,silent){{var err=$("gerr"),btn=$("gbtn");
 if(!(window.crypto&&crypto.subtle)){{err.textContent="보안 연결(https)에서만 열 수 있습니다.";return;}}
 btn.disabled=true;btn.textContent="확인 중…";err.textContent="";
 try{{var h=await open(pw);show(pw,h);}}
 catch(e){{btn.disabled=false;btn.textContent="확인";if(!silent){{err.textContent="비밀번호가 올바르지 않습니다.";$("gpw").value="";$("gpw").focus();}}}}}}
$("gform").addEventListener("submit",function(e){{e.preventDefault();var v=$("gpw").value;if(v)go(v,false);}});
function show(pw,h){{try{{sessionStorage.setItem(KEY,pw);}}catch(e){{}}document.open();document.write(h);document.close();}}
(async function(){{var ks=[];try{{var a=sessionStorage.getItem(KEY);if(a)ks.push(a);var m=JSON.parse(sessionStorage.getItem("elNavKeys")||"{{}}")||{{}};for(var k in m)if(m[k]&&ks.indexOf(m[k])<0)ks.push(m[k]);}}catch(e){{}}
 for(var i=0;i<ks.length;i++){{try{{var h=await open(ks[i]);show(ks[i],h);return;}}catch(e){{}}}}$("gpw").focus();}})();
}})();
</script>
</body></html>
'''

if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('pw'); ap.add_argument('out')
    ap.add_argument('--title', default='대시보드'); ap.add_argument('--slot', default=''); ap.add_argument('--asof', default='')
    a = ap.parse_args()
    out = pack(open(a.src, encoding='utf-8').read(), a.pw, a.title, a.slot, a.asof)
    open(a.out, 'w', encoding='utf-8').write(out)
    print(a.out, round(len(out) / 1e6, 2), 'MB')
