import * as pdf from "./pdf.min.mjs";
import {books,q,paper} from "./data.js";
pdf.GlobalWorkerOptions.workerSrc="pdf.worker.min.mjs";
const $=id=>document.getElementById(id);
const get=k=>{try{return localStorage.getItem(k)}catch{return null}},set=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
let doc,page=1,zoom=1,key="",job=0;
books.forEach((b,bi)=>{const h=document.createElement("h3");h.textContent=b.n;$("side").append(h);
 b.u.forEach((name,ui)=>{const k=b.d+"-"+(ui+1),row=document.createElement("div");row.className="u";
  const c=document.createElement("input");c.type="checkbox";c.title="পড়া শেষ";c.checked=get("done"+k)==="1";c.onchange=()=>set("done"+k,c.checked?"1":"0");
  const btn=document.createElement("button");const list=q[bi][ui]?q[bi][ui].split("|"):[];
  const mark=list.some(x=>x.split(";")[1].includes(","))?" 🔴":list.length?" 🟡":"";
  btn.textContent=(ui+1)+". "+name+mark;btn.onclick=()=>open(b,ui,k,list,btn);
  row.append(c,btn);$("side").append(row);});});
async function open(b,ui,k,list,btn){
 const mine=++job;key=k;document.querySelector(".on")?.classList.remove("on");btn.classList.add("on");
 $("title").textContent=b.n+", ইউনিট "+(ui+1);$("book").textContent="";$("num").textContent="লোড হচ্ছে…";doc=null;
 $("q").innerHTML=list.length?list.map(x=>{const [t,y]=x.split(";");return `<p>${y.includes(",")?"🔴":"🟡"} ${t} (সাল: ${y})</p>`}).join(""):(paper[books.indexOf(b)]?`<p><a href="${paper[books.indexOf(b)]}" target="_blank" style="color:inherit">২০১৯ সালের প্রশ্নপত্রের ছবি দেখুন</a> (ইউনিট ভাগ করা হয়নি)</p>`:"<p>প্রশ্ন পাওয়া যায়নি।</p>");
 $("note").value=get("note"+k)||"";if(innerWidth<800)$("side").classList.add("hide");
 try{const d=await pdf.getDocument({url:`pdf/${b.d}/Unit-0${ui+1}.pdf`,cMapUrl:"cmaps/",cMapPacked:true,standardFontDataUrl:"standard_fonts/"}).promise;
  if(mine!==job)return;doc=d;page=Math.min(+get("page"+k)||1,d.numPages);show();}
 catch{if(mine===job)$("num").textContent="বই খোলা গেল না। ইন্টারনেট দেখে আবার ইউনিটে ক্লিক করুন।";}}
let turn=0;
const step=()=>$("stage").clientWidth>900?2:1;
async function show(){if(!doc)return;const me=++turn,d=doc,out=[];
 for(let n=page;n<page+step()&&n<=d.numPages;n++){const p=await d.getPage(n),base=p.getViewport({scale:1});
  const s=($("stage").clientWidth-40)/step()/base.width*zoom,v=p.getViewport({scale:Math.min(s,1.6*zoom)}),c=document.createElement("canvas"),r=devicePixelRatio||1;
  c.width=v.width*r;c.height=v.height*r;c.style.width=v.width+"px";c.style.height=v.height+"px";
  await p.render({canvasContext:c.getContext("2d"),viewport:v,transform:[r,0,0,r,0,0]}).promise;out.push(c);}
 if(me!==turn||d!==doc)return;$("book").replaceChildren(...out);$("stage").scrollTop=0;
 $("num").textContent=`পাতা ${page} / ${d.numPages}`;set("page"+key,page);}
const go=dir=>{if(!doc)return;const n=page+dir*step();if(n>=1&&n<=doc.numPages){page=n;show();}};
$("next").onclick=()=>go(1);$("prev").onclick=()=>go(-1);
addEventListener("keydown",e=>{if(e.target.tagName==="TEXTAREA")return;if(e.key==="ArrowRight")go(1);if(e.key==="ArrowLeft")go(-1)});
$("plus").onclick=()=>{zoom=Math.min(2,zoom+.2);show()};$("minus").onclick=()=>{zoom=Math.max(.6,zoom-.2);show()};
$("menu").onclick=()=>$("side").classList.toggle("hide");
$("note").oninput=()=>key&&set("note"+key,$("note").value);
$("theme").onchange=e=>{document.documentElement.dataset.t=e.target.value;set("theme",e.target.value)};
$("theme").value=get("theme")||"day";document.documentElement.dataset.t=$("theme").value;
let t;addEventListener("resize",()=>{clearTimeout(t);t=setTimeout(show,250)});
$("qb").onclick=()=>{const x=document.querySelector("details");x.open=!x.open;};
