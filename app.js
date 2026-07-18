const QUESTIONS=[
  "三の場面で、ごんがしたことの順番",
  "最初にいわしを持っていったときの気持ち",
  "何度もくりを持っていった理由",
  "松たけまで持っていったことから分かる気持ち",
  "ごんの気持ちの変化"
];
const CORRECT=[
  "いわしを持っていく → くりを持っていく → くりを置き続ける → くりと松たけを持っていく",
  "兵十におわびをしたい。",
  "兵十の役に立ち、もっと喜んでほしいと思ったから。",
  "兵十への思いやりが強くなり、もっと喜んでほしいと思っていた。",
  "おわびしたい → 喜ばせたい → つぐない続けたい → 感謝・思いやり・愛着"
];
const SAMPLE=[
  {timestamp:"2026/07/13 16:21:38",score:10,name:"鳥屋尾珀",className:"1年1組",answers:[CORRECT[0],CORRECT[1],CORRECT[2],CORRECT[3],CORRECT[4]]},
  {timestamp:"2026/07/13 16:27:56",score:4,name:"めっちゃエロいマン",className:"19ねん45組",answers:[CORRECT[0],"自分でいわしを食べたい。","自分の食べ物を兵十の家に隠そうとしたから。","兵十にいたずらをして驚かせようと思っていた。",CORRECT[4]]},
  {timestamp:"2026/07/13 16:29:08",score:10,name:"澤",className:"7年3組",answers:[CORRECT[0],CORRECT[1],CORRECT[2],CORRECT[3],CORRECT[4]]},
  {timestamp:"2026/07/13 16:31:53",score:4,name:"小田陽",className:"3年1組",answers:[CORRECT[0],CORRECT[1],"自分の食べ物を兵十の家に隠そうとしたから。","兵十にいたずらをして驚かせようと思っていた。","いたずらしたい → 食べたい → ほめられたい → 帰りたい"]},
  {timestamp:"2026/07/13 16:35:29",score:10,name:"全裸主義です",className:"8",answers:[CORRECT[0],CORRECT[1],CORRECT[2],CORRECT[3],CORRECT[4]]}
];

let records=loadRecords();
const $=id=>document.getElementById(id);
const rows=$("gradeRows"),search=$("searchInput"),filter=$("gradeFilter"),detail=$("detailDialog"),importDialog=$("importDialog");

function clean(value){return String(value??"").trim().replace(/[\u3000]+/g," ")}
function isCorrect(answer,index){return clean(answer)===clean(CORRECT[index])}
function gradeFor(count,total){if(total===2)return count===2?"A":count===1?"B":"C";return count===3?"A":count===2?"B":"C"}
function enrich(record,index){
  const result=record.answers.map(isCorrect);const knowledge=gradeFor(result.slice(0,2).filter(Boolean).length,2);const thinking=gradeFor(result.slice(2).filter(Boolean).length,3);
  const saved=localStorage.getItem(`gonthefox-attitude-${record.timestamp}-${record.name}`)||"pending";
  const suspiciousName=/(エロ|全裸|裸|sex|fuck)/i.test(record.name);const suspiciousClass=!/^(?:[1-9]|1[0-2])年?\s*[-・]?\s*(?:[1-9]|1[0-9])組?$/.test(record.className.replace(/[、,]/g,"年"));
  return {...record,id:index,result,knowledge,thinking,attitude:saved,warning:suspiciousName||suspiciousClass};
}
function overall(item){if(item.attitude==="pending")return null;const n={A:3,B:2,C:1};const avg=(n[item.knowledge]+n[item.thinking]+n[item.attitude])/3;return avg>=2.5?"A":avg>=1.5?"B":"C"}
function pill(value){return value?`<span class="grade-pill grade-${value}">${value}</span>`:`<span class="grade-pill grade-pending">保留</span>`}
function escapeHtml(value){return String(value).replace(/[&<>'"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[c]))}
function initials(name){return [...name].slice(0,1).join("")||"?"}
function render(){
  const data=records.map(enrich);const q=clean(search.value).toLowerCase();const f=filter.value;
  const visible=data.filter(x=>{const text=(x.name+x.className).toLowerCase();const matchText=!q||text.includes(q);const matchFilter=f==="all"||[x.knowledge,x.thinking,x.attitude].includes(f)||(f==="pending"&&x.attitude==="pending")||(f==="warning"&&x.warning);return matchText&&matchFilter});
  rows.innerHTML=visible.map(x=>`<tr>
    <td><div class="person"><span class="avatar">${escapeHtml(initials(x.name))}</span><span><strong>${escapeHtml(x.name)}${x.warning?'<span class="warning-tag">要確認</span>':''}</strong><small>${escapeHtml(x.className)} ・ ${escapeHtml(x.timestamp)}</small></span></div></td>
    <td><div class="score-cell"><strong>${x.score}/10</strong><div class="score-bar"><i style="width:${x.score*10}%"></i></div></div></td>
    <td>${pill(x.knowledge)}</td><td>${pill(x.thinking)}</td>
    <td><select class="attitude-select" data-index="${x.id}" aria-label="${escapeHtml(x.name)}の主体的に取り組む態度"><option value="pending" ${x.attitude==="pending"?"selected":""}>要観察</option><option value="A" ${x.attitude==="A"?"selected":""}>A</option><option value="B" ${x.attitude==="B"?"selected":""}>B</option><option value="C" ${x.attitude==="C"?"selected":""}>C</option></select></td>
    <td>${overall(x)?pill(overall(x)):'<span class="overall-pending">態度入力後</span>'}</td>
    <td><button class="detail-button" data-detail="${x.id}" aria-label="${escapeHtml(x.name)}の回答詳細">›</button></td></tr>`).join("");
  $("emptyState").hidden=visible.length>0;$("shownCount").textContent=`${visible.length}件を表示`;
  $("totalCount").textContent=data.length;$("averageScore").textContent=data.length?Math.round(data.reduce((a,b)=>a+b.score,0)/data.length*10):0;$("aCount").textContent=data.filter(x=>x.knowledge==="A").length;$("warningCount").textContent=data.filter(x=>x.warning).length;
  document.querySelectorAll(".attitude-select").forEach(el=>el.addEventListener("change",setAttitude));document.querySelectorAll("[data-detail]").forEach(el=>el.addEventListener("click",showDetail));
}
function setAttitude(event){const x=enrich(records[Number(event.target.dataset.index)],Number(event.target.dataset.index));localStorage.setItem(`gonthefox-attitude-${x.timestamp}-${x.name}`,event.target.value);render();toast("態度評価を保存しました")}
function showDetail(event){const x=enrich(records[Number(event.currentTarget.dataset.detail)],Number(event.currentTarget.dataset.detail));const correctCount=x.result.filter(Boolean).length;
  $("detailContent").innerHTML=`<p class="eyebrow">回答詳細</p><h2 class="detail-name">${escapeHtml(x.name)} ${x.warning?'<span class="warning-tag">入力要確認</span>':''}</h2><div class="detail-meta"><span>${escapeHtml(x.className)}</span><span>${escapeHtml(x.timestamp)}</span><span>${correctCount}/5問正解</span></div>
  <div class="detail-grades"><article><small>知識・技能</small><strong>${x.knowledge}</strong></article><article><small>思考・判断・表現</small><strong>${x.thinking}</strong></article><article><small>主体的に取り組む態度</small><strong>${x.attitude==="pending"?"要観察":x.attitude}</strong></article></div>
  <div class="answers">${QUESTIONS.map((q,i)=>`<article class="answer ${x.result[i]?"correct":"incorrect"}"><div class="answer-head"><span>問${i+1} ${escapeHtml(q)}</span><span>${x.result[i]?"✓ 正解":"△ 再確認"}</span></div><p>${escapeHtml(x.answers[i]||"未回答")}</p></article>`).join("")}</div>
  <div class="teacher-note"><strong>見取りのヒント：</strong>${commentFor(x)}</div>`;detail.showModal()}
function commentFor(x){if(x.knowledge==="A"&&x.thinking==="A")return"出来事の順序と登場人物の気持ちの変化を的確に捉えています。授業中の発言や振り返りも確認し、態度評価を入力してください。";if(x.knowledge==="A")return"出来事や基本的な内容は捉えています。行動の理由と気持ちの変化を本文の言葉と結び付けて考えられるよう支援しましょう。";return"出来事の順序と、ごんの行動に込められた気持ちを本文に戻って一緒に確かめるとよいでしょう。"}
function loadRecords(){try{const saved=JSON.parse(localStorage.getItem("gonthefox-records")||"null");if(Array.isArray(saved)&&saved.length)return saved}catch{}return structuredClone(SAMPLE)}
function saveRecords(){localStorage.setItem("gonthefox-records",JSON.stringify(records))}
function parseDelimited(text){
  const raw=text.replace(/^\uFEFF/,"").trim();if(!raw)throw new Error("データが空です。");const delimiter=raw.split("\n")[0].includes("\t")?"\t":",";const table=delimiter==="\t"?raw.split(/\r?\n/).map(r=>r.split("\t")):parseCsv(raw);if(table.length<2)throw new Error("見出しと1件以上の回答が必要です。");
  const header=table[0].map(clean);const idx=(text,fallback)=>{const found=header.findIndex(h=>h.includes(text));return found>=0?found:fallback};const qIndexes=[1,2,3,4,5].map(n=>idx(`問${n}`,3+n));
  return table.slice(1).filter(r=>r.some(clean)).map((r,i)=>{const scoreText=clean(r[idx("スコア",1)]);return{timestamp:clean(r[idx("タイムスタンプ",0)])||`行${i+2}`,score:Number((scoreText.match(/\d+(?:\.\d+)?/)||[0])[0]),name:clean(r[idx("名前",2)])||"名前未入力",className:clean(r[idx("学年・組",3)])||"未入力",answers:qIndexes.map(q=>clean(r[q]))}});
}
function parseCsv(text){const out=[];let row=[],field="",quote=false;for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'&&quote&&text[i+1]==='"'){field+='"';i++}else if(c==='"'){quote=!quote}else if(c===','&&!quote){row.push(field);field=""}else if((c==='\n'||c==='\r')&&!quote){if(c==='\r'&&text[i+1]==='\n')i++;row.push(field);out.push(row);row=[];field=""}else field+=c}row.push(field);if(row.some(Boolean))out.push(row);return out}
function exportCsv(){const header=["タイムスタンプ","名前","学年・組","得点","知識・技能","思考・判断・表現","主体的に取り組む態度","総合評価","入力確認","所見案"];const lines=[header,...records.map((r,i)=>{const x=enrich(r,i);return[x.timestamp,x.name,x.className,x.score,x.knowledge,x.thinking,x.attitude==="pending"?"要観察":x.attitude,overall(x)||"保留",x.warning?"要確認":"",commentFor(x)]})].map(row=>row.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(","));const blob=new Blob(["\uFEFF"+lines.join("\r\n")],{type:"text/csv;charset=utf-8"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="ごんぎつね_三観点成績.csv";a.click();URL.revokeObjectURL(a.href);toast("CSVを書き出しました")}
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2200)}

search.addEventListener("input",render);filter.addEventListener("change",render);$("printButton").addEventListener("click",()=>print());$("exportButton").addEventListener("click",exportCsv);$("importButton").addEventListener("click",()=>importDialog.showModal());
$("fileInput").addEventListener("change",async e=>{const file=e.target.files[0];if(file)$("pasteInput").value=await file.text()});
$("applyImport").addEventListener("click",()=>{try{records=parseDelimited($("pasteInput").value);saveRecords();$("importError").textContent="";importDialog.close();render();toast(`${records.length}件を読み込みました`)}catch(e){$("importError").textContent=e.message}});
$("restoreSample").addEventListener("click",()=>{$("pasteInput").value="";records=structuredClone(SAMPLE);saveRecords();importDialog.close();render();toast("見本データに戻しました")});
$("resetButton").addEventListener("click",()=>{if(confirm("手入力した態度評価をすべて「要観察」に戻しますか？")){Object.keys(localStorage).filter(k=>k.startsWith("gonthefox-attitude-")).forEach(k=>localStorage.removeItem(k));render();toast("態度評価をリセットしました")}});
render();
