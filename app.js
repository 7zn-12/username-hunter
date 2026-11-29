const $ = id => document.getElementById(id);
let current = [];
const alphabet = "abcdefghijklmnopqrstuvwxyz";
function randomInt(max){return Math.floor(Math.random()*max)}
function pick(s){return s[randomInt(s.length)]}
function makeName(platform, length){
  let chars = alphabet;
  if($("digits").checked) chars += "0123456789";
  if($("underscore").checked) chars += "_";
  if(platform === "tiktok" && $("dot").checked) chars += ".";
  let out = "";
  for(let i=0;i<length;i++) out += pick(chars);
  // Avoid punctuation at the beginning/end and repeated dots.
  out = out.replace(/^[._]+|[._]+$/g,"");
  if(!out) out = "user" + randomInt(9999);
  return out.slice(0, platform === "tiktok" ? 24 : 32);
}
function toast(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2100)}
function generate(){
  const platform=$("platform").value, length=Number($("length").value), count=Number($("count").value);
  const max=platform==="tiktok"?24:32;
  if(length<2||length>max){toast(`الطول المسموح من 2 إلى ${max}`);return}
  const seen=new Set();current=[];
  let attempts=0;
  while(current.length<count && attempts<count*30){attempts++;let n=makeName(platform,length);if(n.length>=2&&!seen.has(n)){seen.add(n);current.push(n)}}
  render();toast(`تم توليد ${current.length} اقتراح`)
}
function render(){
  $("result-count").textContent=current.length;
  $("empty").style.display=current.length?"none":"flex";
  $("list").innerHTML="";
  current.forEach(name=>{
    const row=document.createElement("div");row.className="item";
    const label=document.createElement("span");label.className="username";label.textContent=name;
    const btn=document.createElement("button");btn.className="copy-one";btn.textContent="نسخ";
    btn.addEventListener("click",()=>copyText(name));
    row.append(label,btn);$("list").append(row);
  });
}
async function copyText(text){
  try{await navigator.clipboard.writeText(text);toast("تم نسخ اليوزر")}
  catch{const t=document.createElement("textarea");t.value=text;document.body.append(t);t.select();document.execCommand("copy");t.remove();toast("تم النسخ")}
}
$("generate").addEventListener("click",generate);
$("copy-all").addEventListener("click",()=>current.length?copyText(current.join("\n")):toast("ولّد نتائج أولاً"));
$("save").addEventListener("click",()=>{
  if(!current.length){toast("ولّد نتائج أولاً");return}
  const platform=$("platform").value;
  const blob=new Blob([current.map(x=>`${platform}: ${x}`).join("\n")],{type:"text/plain;charset=utf-8"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="username-hunter.txt";a.click();URL.revokeObjectURL(a.href);toast("تم تجهيز ملف TXT");
});
$("platform").addEventListener("change",()=>{
  const tiktok=$("platform").value==="tiktok";
  $("dot-option").style.display=tiktok?"flex":"none";
  if(!tiktok)$("dot").checked=false;
  if(Number($("length").value)>(tiktok?24:32))$("length").value=tiktok?24:32;
});
