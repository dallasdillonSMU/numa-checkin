/* Clinician dashboard: triage list, alerts, client profiles, session detail, KB Q&A. */
(function(){
const E=s=>Charts.esc(s??"");
const RISKTXT={high:"High",moderate:"Moderate",low:"Low"};
const badge=l=>`<span class="badge b-${l}">${RISKTXT[l]||l}</span>`;
function ago(iso){const m=(Date.now()-new Date(iso))/6e4;if(m<60)return Math.max(1,Math.round(m))+" min ago";if(m<1440)return Math.round(m/60)+" h ago";return Math.round(m/1440)+" d ago";}
function lastScore(ss,k){for(let i=ss.length-1;i>=0;i--)if(ss[i][k]&&ss[i][k].complete)return ss[i][k];return null;}
let filter="all";
function render(view){
  const db=Store.load();
  const rows=db.clients.map(c=>{const ss=Store.sessionsFor(c.id);const last=ss[ss.length-1];return {c,ss,last,risk:Store.riskOf(c.id),phq:lastScore(ss,"phq9"),gad:lastScore(ss,"gad7"),sent:ss.filter(s=>s.analysis).map(s=>s.analysis.sentiment.score)};});
  rows.sort((a,b)=>Safety.RANK[b.risk]-Safety.RANK[a.risk]||((b.last&&b.last.startedAt)||"").localeCompare((a.last&&a.last.startedAt)||""));
  const open=db.alerts.filter(a=>a.status==="open").sort((a,b)=>Safety.RANK[b.level]-Safety.RANK[a.level]||b.created.localeCompare(a.created));
  const wk=db.sessions.filter(s=>Date.now()-new Date(s.startedAt)<7*864e5);
  const shown=rows.filter(r=>filter==="all"||r.risk===filter);
  view.innerHTML=`<div class="profile-head"><div><h1>Clinician dashboard</h1><p class="muted small">Pilot view for the Numa treatment team · ${db.clients.length} synthetic clients · sorted by risk, then most recent check-in</p></div>
  <div><a class="btn" href="#/checkin">+ New check-in</a></div></div>
  <div class="grid g4" style="margin-bottom:16px">
   <div class="card tile ${open.some(a=>a.level==="high")?"alert":""}"><div class="n">${open.filter(a=>a.level==="high").length}</div><div class="l">Open high-risk alerts</div></div>
   <div class="card tile"><div class="n">${rows.filter(r=>r.risk==="moderate").length}</div><div class="l">Clients at moderate risk</div></div>
   <div class="card tile"><div class="n">${wk.length}</div><div class="l">Check-ins, last 7 days</div></div>
   <div class="card tile"><div class="n">${(wk.reduce((a,s)=>a+(s.analysis?s.analysis.sentiment.score:0),0)/Math.max(1,wk.length)).toFixed(2)}</div><div class="l">Avg sentiment, 7 days (−1 to +1)</div></div></div>
  ${open.length?`<div class="card" style="margin-bottom:16px"><h3>🚨 Needs attention now</h3>${open.map(a=>{const c=Store.client(a.clientId)||{name:a.clientId};return `<div class="alertrow ${a.level}"><div>${badge(a.level)} <b>${E(c.name)}</b> · ${E(a.reason)} <span class="muted small">· ${ago(a.created)}</span></div><div><a class="btn sm ghost" href="#/session/${a.sessionId}">Review chat</a> <button class="btn sm" data-ack="${a.id}">Acknowledge</button></div></div>`;}).join("")}
  <p class="tiny muted">Protocol: High = same-day contact + C-SSRS; Moderate = review within 24 h. <a href="#/kb?doc=escalation">See escalation protocol</a></p></div>`:""}
  <div class="card"><div class="toolbar"><h3 style="margin:0 auto 0 0">Clients</h3><div class="seg">${["all","high","moderate","low"].map(f=>`<button data-f="${f}" class="${filter===f?"on":""}">${f[0].toUpperCase()+f.slice(1)}</button>`).join("")}</div></div>
  <div style="overflow-x:auto"><table><thead><tr><th>Client</th><th>Risk</th><th>Program</th><th>Last check-in</th><th>PHQ-9</th><th>GAD-7</th><th>Craving</th><th>Sentiment trend</th><th>Latest flags</th></tr></thead><tbody>
  ${shown.map(r=>`<tr class="click row-${r.risk}" data-c="${r.c.id}"><td><b>${E(r.c.name)}</b><div class="tiny muted">${E(r.c.id)} <span class="badge b-syn">SYN</span></div></td><td>${badge(r.risk)}</td><td class="small">${E(r.c.program)}<div class="tiny muted">day ${r.c.day}</div></td><td class="small">${r.last?ago(r.last.startedAt):"—"}<div class="tiny muted">${r.last?E(r.last.type):""}</div></td>
  <td class="small">${r.phq?`<b>${r.phq.total}</b> <span class="tiny muted">${E(r.phq.band)}</span>${r.phq.answers[8]>0?' <span class="chip high">item 9</span>':""}`:"—"}</td><td class="small">${r.gad?`<b>${r.gad.total}</b> <span class="tiny muted">${E(r.gad.band)}</span>`:"—"}</td><td class="small">${r.last&&r.last.craving!=null?r.last.craving+"/10":"—"}</td>
  <td>${Charts.spark(r.sent.slice(-8))} <span class="tiny">${r.sent.length?r.sent[r.sent.length-1].toFixed(2):""}</span></td><td>${r.last&&r.last.analysis?r.last.analysis.flags.slice(0,3).map(f=>`<span class="chip ${f.level}">${E(f.label)}</span>`).join(""):""}</td></tr>`).join("")}
  </tbody></table></div></div>
  <div class="card" style="margin-top:16px"><h3>Ask the protocol (RAG)</h3><p class="small muted">Clinician questions answered from Numa's knowledge base: screener scoring, escalation protocol, relapse prevention, Numa services. Every answer cites its sources.</p>
  <div class="toolbar"><input id="q" type="text" style="flex:1;min-width:240px" placeholder="e.g. What do I do if a client's PHQ-9 item 9 is positive?"><button class="btn" id="ask">Ask</button></div>
  <div class="toolbar small">${["What do I do if PHQ-9 item 9 is positive?","How is the GAD-7 scored?","Client relapsed after 4 months, what does the protocol say?","What are the Big Book nightly review questions?"].map(x=>`<button class="btn ghost sm" data-ex="${E(x)}">${E(x)}</button>`).join("")}</div><div id="ans"></div></div>`;
  view.querySelectorAll("[data-ack]").forEach(b=>b.onclick=()=>{const n=prompt("Acknowledge alert. Note for the record (e.g. 'Called client 9:40pm, safe, C-SSRS done'):","");if(n===null)return;Store.ackAlert(b.dataset.ack,"Clinician (demo)",n);render(view);});
  view.querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{filter=b.dataset.f;render(view);});
  view.querySelectorAll("tr[data-c]").forEach(tr=>tr.onclick=()=>location.hash="#/client/"+tr.dataset.c);
  const ask=()=>askKB(view.querySelector("#q").value,view.querySelector("#ans"));
  view.querySelector("#ask").onclick=ask;view.querySelector("#q").onkeydown=e=>{if(e.key==="Enter")ask();};
  view.querySelectorAll("[data-ex]").forEach(b=>b.onclick=()=>{view.querySelector("#q").value=b.dataset.ex;ask();});
}
async function askKB(q,el){
  q=(q||"").trim();if(!q)return;el.innerHTML=`<p class="muted">Searching the knowledge base…</p>`;
  const ctx=RAG.search(q,4);
  const sys=`You answer questions from clinicians at Numa Recovery Centers using ONLY the CONTEXT. Cite sources like [S1]. If the answer is not in the context, say so. Be concise (under 150 words), use short bullet points when listing steps. Not legal or medical advice.\n\nCONTEXT:\n`+ctx.map((c,i)=>`[S${i+1}] (${c.chunk.title}) ${c.chunk.text}`).join("\n\n");
  const r=await LLM.chat(sys,[{role:"user",content:q}],{maxWaitFree:50000,onWait:sec=>{el.innerHTML=`<p class="muted">Free AI tier is rate-limited; answering in about ${sec}s… (add a Gemini key in Settings for instant answers)</p>`;}});
  const ans=r.text?r.text.replace(/\n?RISK:.*$/i,""):(ctx.length?"AI is unavailable, so here are the most relevant knowledge-base passages:\n\n"+ctx.slice(0,2).map((c,i)=>`[S${i+1}] ${c.chunk.text}`).join("\n\n"):"No matching knowledge-base content.");
  el.innerHTML=`<div class="card" style="background:#fbfaf7"><div class="answer">${E(ans).replace(/\[S(\d)\]/g,"<sup>[S$1]</sup>")}</div><div class="src" style="margin-top:8px">${r.text?"AI: "+E(r.provider):"Offline fallback"} · Retrieved: ${ctx.map((c,i)=>`[S${i+1}] <a href="#/kb?doc=${c.chunk.doc}">${E(c.chunk.title)}</a> (BM25 ${c.score.toFixed(1)})`).join(" · ")}</div></div>`;
  const st=document.getElementById("aiStatus");if(st)st.textContent="AI: "+(LLM.status.last||"—");
}
function profile(view,id){
  const c=Store.client(id);if(!c){view.innerHTML="<p>Client not found.</p>";return;}
  const ss=Store.sessionsFor(id);const risk=Store.riskOf(id);const db=Store.load();
  const phq=ss.filter(s=>s.phq9&&s.phq9.complete).map(s=>({x:s.startedAt,y:s.phq9.total,hot:s.phq9.answers[8]>0}));
  const gad=ss.filter(s=>s.gad7&&s.gad7.complete).map(s=>({x:s.startedAt,y:s.gad7.total}));
  const sent=ss.filter(s=>s.analysis).map(s=>({x:s.startedAt,y:s.analysis.sentiment.score,hot:s.analysis.riskLevel==="high"}));
  const crav=ss.filter(s=>s.craving!=null).map(s=>({x:s.startedAt,y:s.craving}));
  const alerts=db.alerts.filter(a=>a.clientId===id);
  const sv=sent.map(p=>p.y);let trend="";if(sv.length>=4){const recent=sv.slice(-2).reduce((a,b)=>a+b)/2,base=sv.slice(0,-2).reduce((a,b)=>a+b)/(sv.length-2);const d=recent-base;trend=d<=-0.4?`<span class="badge b-high">Sentiment down ${d.toFixed(2)} vs baseline</span>`:d<=-0.15?`<span class="badge b-moderate">Sentiment declining (${d.toFixed(2)})</span>`:d>=0.15?`<span class="badge b-low">Improving (+${d.toFixed(2)})</span>`:`<span class="badge b-info">Stable</span>`;}
  view.innerHTML=`<p><a href="#/dashboard">← Dashboard</a></p><div class="card profile-head" style="margin-bottom:16px"><div><h1 style="margin-bottom:4px">${E(c.name)} ${badge(risk)}</h1><div class="muted small">${E(c.id)} · <span class="badge b-syn">SYNTHETIC DEMO CLIENT</span></div></div>
  <dl class="kv"><dt>Program</dt><dd>${E(c.program)}, day ${c.day}</dd><dt>Primary clinician</dt><dd>${E(c.clinician)}</dd><dt>Substance(s)</dt><dd>${E(c.substance)}</dd><dt>Check-ins</dt><dd>${ss.length} · last ${ss.length?new Date(ss[ss.length-1].startedAt).toLocaleString():"—"}</dd></dl>
  <div><a class="btn" href="#/checkin?client=${c.id}">Start check-in as client</a></div></div>
  ${alerts.filter(a=>a.status==="open").map(a=>`<div class="alertrow ${a.level}"><div>${badge(a.level)} ${E(a.reason)} · ${new Date(a.created).toLocaleString()}</div><a class="btn sm" href="#/session/${a.sessionId}">Review</a></div>`).join("")}
  <div class="grid g2" style="margin-bottom:16px">
   <div class="card"><h3>PHQ-9 & GAD-7 over time</h3>${Charts.line([{name:"PHQ-9",color:"#1f5f5b",points:phq},{name:"GAD-7",color:"#c27c2c",points:gad}],{yMin:0,yMax:27,ticks:[0,5,10,15,20,27],bands:[{from:10,to:14,color:"#fff4e0",label:"moderate"},{from:15,to:19,color:"#ffe9d6",label:"mod. severe"},{from:20,to:27,color:"#fdecea",label:"severe"}],label:"PHQ-9 and GAD-7 scores",legendExtra:'<span><i style="background:#b42318"></i>item 9 positive</span>'})}</div>
   <div class="card"><h3>Sentiment trend ${trend}</h3>${Charts.line([{name:"Session sentiment (AI)",color:"#2f7d77",points:sent}],{yMin:-1,yMax:1,ticks:[-1,-0.5,0,0.5,1],zero:0,label:"Sentiment trend",legendExtra:'<span><i style="background:#b42318"></i>high-risk session</span>'})}
   ${crav.length?`<h3 style="margin-top:10px">Cravings (0–10)</h3>`+Charts.line([{name:"Craving",color:"#c27c2c",bars:true,points:crav}],{yMin:0,yMax:10,ticks:[0,5,10],height:130,label:"Cravings"}):""}</div></div>
  <div class="card" style="margin-bottom:16px"><div class="toolbar"><h3 style="margin:0 auto 0 0">AI profile summary</h3><button class="btn sm" id="psum">Generate trend summary</button></div><div id="psumOut" class="small muted">Summarizes all of this client's check-ins for the treatment team meeting, grounded in the escalation protocol.</div></div>
  <div class="card"><h3>Check-in history</h3><table><thead><tr><th>Date</th><th>Type</th><th>Risk</th><th>Scores</th><th>Sentiment</th><th>Flags</th><th></th></tr></thead><tbody>
  ${ss.slice().reverse().map(s=>{const a=s.analysis||{};return `<tr class="click row-${a.riskLevel||"low"}" data-s="${s.id}"><td class="small">${new Date(s.startedAt).toLocaleDateString(undefined,{month:"short",day:"numeric"})} ${new Date(s.startedAt).toLocaleTimeString([], {hour:"numeric",minute:"2-digit"})}</td><td class="small">${E(s.type)}${s.completedAt?"":' <span class="badge b-info">in progress</span>'}</td><td>${badge(a.riskLevel||"low")}</td><td class="small">${s.phq9&&s.phq9.complete?"PHQ-9 "+s.phq9.total:""} ${s.gad7&&s.gad7.complete?"· GAD-7 "+s.gad7.total:""} ${s.craving!=null?"· crav "+s.craving:""}</td><td class="small">${a.sentiment?a.sentiment.score.toFixed(2):""}</td><td>${(a.flags||[]).slice(0,3).map(f=>`<span class="chip ${f.level}">${E(f.label)}</span>`).join("")}</td><td><a href="#/session/${s.id}">Open →</a></td></tr>`;}).join("")}</tbody></table></div>`;
  view.querySelectorAll("tr[data-s]").forEach(tr=>tr.onclick=()=>location.hash="#/session/"+tr.dataset.s);
  view.querySelector("#psum").onclick=async()=>{const out=view.querySelector("#psumOut");out.textContent="Summarizing…";
    const lines=ss.map(s=>`${s.startedAt.slice(0,10)} ${s.type}: risk ${s.analysis?.riskLevel}, sentiment ${s.analysis?.sentiment.score.toFixed(2)}, ${s.phq9&&s.phq9.complete?"PHQ-9 "+s.phq9.total+(s.phq9.answers[8]>0?" (item 9 positive)":""):""} ${s.gad7&&s.gad7.complete?"GAD-7 "+s.gad7.total:""} ${s.craving!=null?"craving "+s.craving:""}; flags: ${(s.analysis?.flags||[]).map(f=>f.label).join(", ")}; summary: ${s.analysis?.summary||""}`).join("\n");
    const ctx=RAG.search("risk escalation protocol moderate high relapse sentiment trend",3,{audience:"clinician"});
    const r=await LLM.chat(`You prepare a brief treatment-team summary of one client's check-in history for clinicians at Numa Recovery Centers. Use the protocol in CONTEXT and cite [S#]. 4-6 bullet points: trajectory of scores and sentiment, key risk events with dates, protective factors, and recommended next steps per protocol. No diagnosis.\n\nCONTEXT:\n${ctx.map((c,i)=>`[S${i+1}] ${c.chunk.text}`).join("\n\n")}`,[{role:"user",content:`Client ${c.name} (${c.program}, day ${c.day}). Check-ins oldest to newest:\n${lines}`}],{maxWaitFree:50000,onWait:sec=>{out.textContent=`Queued on the free AI tier, about ${sec}s…`;}});
    const fb=()=>{const p=phq.map(x=>x.y);return `• PHQ-9 ${p.length?p[0]+" → "+p[p.length-1]:"n/a"}; sentiment ${sv.length?sv[0].toFixed(2)+" → "+sv[sv.length-1].toFixed(2):"n/a"}.\n• Current risk: ${risk}. Open alerts: ${alerts.filter(a=>a.status==="open").length}.\n• Recommended: ${Analysis.actions(risk,[]).join("; ")}.`;};
    out.className="small";out.innerHTML=`<div class="answer">${E(r.text||fb()).replace(/\[S(\d)\]/g,"<sup>[S$1]</sup>")}</div><div class="src">${r.text?"AI: "+E(r.provider):"Offline fallback (AI unavailable)"} · Sources: ${ctx.map((x,i)=>`[S${i+1}] ${E(x.chunk.title)}`).join(" · ")}</div>`;};
}
function highlight(text,flags){let h=E(text);(flags||[]).forEach(f=>{const ev=(f.evidence||"").trim();if(ev.length>6&&text.includes(ev)){h=h.replace(E(ev),`<mark class="flag ${f.level}" title="${E(f.label)}">${E(ev)}</mark>`);}});const fl=new Set((flags||[]).map(f=>f.flag));Safety.RULES.forEach(r=>{const m=text.match(r.re);if(m&&fl.has(r.flag)&&!h.includes("<mark")){h=h.replace(E(m[0]),`<mark class="flag ${r.level}" title="${E(r.label)}">${E(m[0])}</mark>`);}});return h;}
function sessionView(view,id){
  const s=Store.session(id);if(!s){view.innerHTML="<p>Session not found.</p>";return;}
  const c=Store.client(s.clientId)||{name:s.clientName};const a=s.analysis||Analysis.offline(s);
  const al=Store.load().alerts.filter(x=>x.sessionId===id);
  const items=(inst,sc)=>sc?`<table class="items">${inst.items.map((it,i)=>`<tr class="${inst.id==="phq9"&&i===8&&sc.answers[i]>0?"hot":""}"><td>${i+1}. ${E(it)}</td><td>${sc.answers[i]!=null?Instruments.OPTS[sc.answers[i]].t+" ("+sc.answers[i]+")":"—"}</td></tr>`).join("")}<tr><td><b>Total</b></td><td><b>${sc.complete?sc.total+" · "+E(sc.band):sc.answers.filter(x=>x!=null).length===2?(inst.id==="phq9"?"PHQ-2":"GAD-2")+" = "+(sc.answers[0]+sc.answers[1])+(sc.answers[0]+sc.answers[1]>=3?" (positive screen)":" (negative screen, < 3)"):"partial ("+sc.answers.filter(x=>x!=null).length+" items)"}</b></td></tr></table>`:"";
  view.innerHTML=`<p><a href="#/client/${s.clientId}">← ${E(c.name)}</a> · <a href="#/dashboard">Dashboard</a></p>
  <div class="grid g2" style="align-items:start"><div>
   <div class="card" style="margin-bottom:16px"><div class="profile-head"><div><h2 style="margin-bottom:2px">${E(c.name)} · ${E(s.type)}</h2><div class="small muted">${new Date(s.startedAt).toLocaleString()} · ${E(s.id)} ${s.seeded?'· <span class="badge b-syn">SEEDED DEMO</span>':""}</div></div><div style="text-align:right">${badge(a.riskLevel)}<div class="tiny muted">rules: ${E(a.ruleRisk||"-")}${a.modelRisk?" · AI: "+E(a.modelRisk):""}</div></div></div>
   <h3 style="margin-top:12px">AI clinician summary</h3><p>${E(a.summary)}</p>${a.strengths?`<p class="small"><b>Protective factors:</b> ${E(a.strengths)}</p>`:""}
   <p class="small"><b>Sentiment:</b> ${a.sentiment.score.toFixed(2)} (${E(a.sentiment.label)})${a.sentiment.lexicon!=null?` <span class="muted">· lexicon cross-check ${a.sentiment.lexicon.toFixed(2)}</span>`:""}</p>
   <h3>Risk flags & evidence</h3>${a.flags.length?a.flags.map(f=>`<div><span class="chip ${f.level}">${E(f.label)}</span> <span class="tiny muted">detected by ${E(f.by||"rule")}</span><div class="evidence ${f.level}">“${E(f.evidence)}”</div></div>`).join(""):'<p class="small muted">No risk flags.</p>'}
   <h3>Recommended actions (protocol)</h3><ul class="small">${(a.actions||[]).map(x=>`<li>${E(x)}</li>`).join("")}</ul>
   <div class="tiny muted">Analysis by: ${E(a.provider)}${a.analyzedAt?" · "+new Date(a.analyzedAt).toLocaleString():""}${(a.sources||[]).length?" · grounded in: "+a.sources.map(x=>E(x.title)).join("; "):""}. AI output supports, never replaces, clinical judgment.</div>
   <div style="margin-top:10px"><button class="btn sm ghost" id="reanalyze">Re-run AI analysis</button></div></div>
   ${al.length?`<div class="card" style="margin-bottom:16px"><h3>Alerts</h3>${al.map(x=>`<div class="alertrow ${x.level}"><div>${badge(x.level)} ${E(x.reason)}<div class="tiny muted">${x.status==="open"?"OPEN since "+new Date(x.created).toLocaleString():"Acknowledged by "+E(x.ackBy)+" "+new Date(x.ackAt).toLocaleString()+(x.note?": "+E(x.note):"")}</div></div>${x.status==="open"?`<button class="btn sm" data-ack="${x.id}">Acknowledge</button>`:""}</div>`).join("")}</div>`:""}
   ${s.phq9||s.gad7||s.craving!=null?`<div class="card"><h3>Screeners</h3>${s.craving!=null?`<p class="small">Craving today: <b>${s.craving}/10</b></p>`:""}${s.phq9?"<h3 class='small'>PHQ-9</h3>"+items(Instruments.PHQ9,s.phq9):""}${s.gad7?"<h3 class='small'>GAD-7</h3>"+items(Instruments.GAD7,s.gad7):""}</div>`:""}
  </div><div>
   <div class="card"><h3>Transcript</h3><div class="transcript">${s.messages.filter(m=>!m.q||m.role==="user").map(m=>`<div class="msg ${m.role==="user"?"user":"bot"}" ${m.role==="user"?'style="background:#eef4f2;color:var(--ink)"':""}>${m.role==="user"&&!m.q?highlight(m.content,a.flags):E(m.content)}</div>`).join("")}</div></div>
   ${s.tenth&&s.tenth.some(x=>x.a)?`<div class="card" style="margin-top:16px"><h3>10th Step inventory</h3>${s.tenth.filter(x=>x.a).map(x=>`<p class="small"><b>${E(x.q)}</b><br>${E(x.a)}</p>`).join("")}</div>`:""}
   ${s.journal?`<div class="card" style="margin-top:16px"><h3>Journal</h3><p class="small"><b>${E(s.journal.prompt)}</b><br>${E(s.journal.answer)}</p></div>`:""}
  </div></div>`;
  view.querySelectorAll("[data-ack]").forEach(b=>b.onclick=()=>{const n=prompt("Note for the record:","");if(n===null)return;Store.ackAlert(b.dataset.ack,"Clinician (demo)",n);sessionView(view,id);});
  view.querySelector("#reanalyze").onclick=async e=>{e.target.disabled=true;e.target.textContent="Analyzing…";const na=await Analysis.analyze(s,{maxWaitFree:50000,onWait:sec=>{e.target.textContent=`Queued on free AI tier (${sec}s)…`;}});if(s.seeded&&na.provider==="offline"){e.target.textContent="AI unavailable, kept seeded analysis";return;}s.analysis=na;Store.upsertSession(s);if(na.riskLevel==="high")Store.addAlert({clientId:s.clientId,sessionId:s.id,level:"high",reason:na.flags.filter(f=>f.level==="high").map(f=>f.label).join(", ")||"High risk (AI)"});sessionView(view,id);};
}
function kb(view,params){
  const docs=RAG.docs;
  view.innerHTML=`<h1>Knowledge base</h1><p class="muted">The check-in assistant and the clinician tools retrieve from these ${docs.length} documents (${RAG.chunks.length} passages) before every AI call (retrieval-augmented generation). Retrieval runs in the browser with BM25 keyword ranking plus a small recovery-specific synonym list; the top passages are inserted into the prompt and the AI is told to answer only from them and cite [S#].</p>
  <div class="card" style="margin-bottom:16px"><h3>Try retrieval</h3><div class="toolbar"><input id="kq" type="text" style="flex:1" placeholder="e.g. cravings at night, PHQ-9 severity, Numa insurance" value="${E(params.q||"")}"><select id="aud"><option value="">All audiences</option><option value="client">Client-facing only</option><option value="clinician">Clinician only</option></select><button class="btn" id="kgo">Search</button></div><div id="kres"></div></div>
  ${docs.map(d=>`<details class="card kbdoc" id="doc-${d.id}" ${params.doc===d.id?"open":""}><summary>${E(d.title)} <span class="badge b-info">${E(d.audience)}</span></summary><p class="small muted">Source: ${E(d.source)} ${d.url?`· <a href="${E(d.url)}" target="_blank" rel="noopener">${E(d.url)}</a>`:""}</p>${RAG.chunks.filter(c=>c.doc===d.id).map(c=>`<div class="kbchunk"><b class="tiny muted">${E(c.id)}</b><br>${E(c.text)}</div>`).join("")}</details>`).join("")}`;
  const go=()=>{const q=view.querySelector("#kq").value;const r=RAG.search(q,5,{audience:view.querySelector("#aud").value||undefined});view.querySelector("#kres").innerHTML=r.length?r.map((x,i)=>`<div class="kbchunk"><b>[S${i+1}] ${E(x.chunk.title)}</b> <span class="tiny muted">${E(x.chunk.id)} · BM25 score ${x.score.toFixed(2)}</span><br>${E(x.chunk.text)}</div>`).join(""):"<p class='muted small'>No matches.</p>";};
  view.querySelector("#kgo").onclick=go;view.querySelector("#kq").onkeydown=e=>{if(e.key==="Enter")go();};if(params.q)go();
  if(params.doc){const el=view.querySelector("#doc-"+params.doc);if(el)setTimeout(()=>el.scrollIntoView({behavior:"smooth"}),50);}
}
window.Dashboard={render,profile,sessionView,kb};
})();
