// 사용법: node src/build.cjs
// src/index.html(원본, 깃에 안 올라감) → index.html(비밀번호 암호화본) + calc.html(포딩용, 암호화 안 함)
const fs = require('fs'), path = require('path'), zlib = require('zlib'), crypto = require('crypto');
const { execFileSync } = require('child_process');
const dir = __dirname, root = path.join(dir, '..');
const srcFile = path.join(dir, 'index.html');
const password = fs.readFileSync(path.join(dir, 'password.txt'), 'utf8').trim();

// 1) 포딩용 calc.html
execFileSync(process.execPath, [path.join(dir, 'make_calc.cjs'), srcFile, path.join(root, 'calc.html')], { stdio: 'inherit' });

// 2) 내부용 index.html 암호화 (gzip → AES-256-GCM, 키 = PBKDF2-SHA256)
const ITER = 200000;
const salt = crypto.randomBytes(16), iv = crypto.randomBytes(12);
const key = crypto.pbkdf2Sync(password, salt, ITER, 32, 'sha256');
const gz = zlib.gzipSync(fs.readFileSync(srcFile), { level: 9 });
const c = crypto.createCipheriv('aes-256-gcm', key, iv);
const ct = Buffer.concat([c.update(gz), c.final(), c.getAuthTag()]);

const page = `<!DOCTYPE html>
<html lang="ko"><head><meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>경평물류 안전운임 조회</title>
<meta name="robots" content="noindex">
<style>
body{margin:0;font-family:-apple-system,'Malgun Gothic',sans-serif;background:#f1f5f9;display:flex;align-items:center;justify-content:center;min-height:100vh}
.box{background:#fff;padding:28px 24px;border-radius:14px;box-shadow:0 4px 20px rgba(0,0,0,.08);width:min(320px,calc(100vw - 32px));box-sizing:border-box}
h3{margin:0 0 16px;color:#1e3a8a;font-size:1.1rem}
input{width:100%;box-sizing:border-box;padding:12px;border:1.5px solid #cbd5e1;border-radius:8px;font-size:1rem}
button{width:100%;margin-top:10px;padding:12px;border:none;border-radius:8px;background:#1e3a8a;color:#fff;font-weight:700;font-size:1rem;cursor:pointer}
#msg{color:#dc2626;font-size:.85rem;min-height:1.2em;margin-top:8px}
</style></head><body>
<form class="box" id="f" style="display:none">
<h3>🔒 경평물류 안전운임 조회</h3>
<input type="password" id="pw" placeholder="비밀번호" autocomplete="current-password" autofocus>
<button type="submit" id="btn">들어가기</button>
<div id="msg"></div>
</form>
<script>
(function(){
var SALT="${salt.toString('base64')}",IV="${iv.toString('base64')}",ITER=${ITER},LS="kp_fare_key";
var DATA="${ct.toString('base64')}";
function b64(s){var b=atob(s),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;}
function toB64(buf){var u=new Uint8Array(buf),s="";for(var i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s);}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(e){return null;}}
async function derive(pw){
  var base=await crypto.subtle.importKey("raw",new TextEncoder().encode(pw),"PBKDF2",false,["deriveBits"]);
  return crypto.subtle.deriveBits({name:"PBKDF2",salt:b64(SALT),iterations:ITER,hash:"SHA-256"},base,256);
}
async function open(raw){
  var k=await crypto.subtle.importKey("raw",raw,"AES-GCM",false,["decrypt"]);
  var gz=await crypto.subtle.decrypt({name:"AES-GCM",iv:b64(IV)},k,b64(DATA));
  var html=await new Response(new Blob([gz]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
  DATA=null;
  document.open();document.write(html);document.close();
}
var f=document.getElementById("f"),msg=document.getElementById("msg"),btn=document.getElementById("btn");
var saved=ls(LS);
(saved?open(b64(saved)).catch(function(){ls(LS,null);f.style.display="";}):Promise.resolve(f.style.display=""));
f.onsubmit=async function(e){
  e.preventDefault();msg.textContent="";btn.disabled=true;btn.textContent="확인 중...";
  try{var raw=await derive(document.getElementById("pw").value);await open(raw);ls(LS,toB64(raw));}
  catch(err){msg.textContent="비밀번호가 맞지 않습니다.";btn.disabled=false;btn.textContent="들어가기";}
};
})();
</script></body></html>`;
fs.writeFileSync(path.join(root, 'index.html'), page);
console.log('index.html 암호화 완료', (page.length / 1048576).toFixed(1) + 'MB');
