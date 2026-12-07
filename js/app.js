/* Router + home, about and settings pages. */
(function(){
const E=s=>Charts.esc(s??"");
const view=document.getElementById("view");
function parse(){const h=location.hash.replace(/^#\/?/,"");const [path,qs]=h.split("?");const params=Object.fromEntries(new URLSearchParams(qs||""));const parts=path.split("/").filter(Boolean);return {r:parts[0]||"home",id:parts[1],params};}
function route(){
  const {r,id,params}=parse();
  document.querySelectorAll("#nav a").forEach(a=>a.classList.toggle("on",a.dataset.r===r||(r==="client"||r==="session")&&a.dataset.r==="dashboard"));
  document.getElementById("crisisModal").classList.add("hidden");
  try{
    if(r==="checkin")Checkin.render(view,{client:params.client});
    else if(r==="dashboard")Dashboard.render(view);
    else if(r==="client")Dashboard.profile(view,id);
    else if(r==="session")Dashboard.sessionView(view,id);
    else if(r==="kb")Dashboard.kb(view,params);
    else if(r==="about")about();
    else if(r==="settings")settings();
    else home();
  }catch(e){console.error(e);view.innerHTML=`<div class="card"><h2>Something went wrong</h2><p class="small">${E(e.message)}</p><button class="btn" onclick="Store.reset();location.hash='#/';location.reload()">Reset demo data</button></div>`;}
  window.scrollTo(0,0);
}
function home(){
  const db=Store.load();const high=db.alerts.filter(a=>a.status==="open"&&a.level==="high").length;
  view.innerHTML=`<div class="hero"><div class="card big"><h1>Nightly check-ins that help clinicians catch risk sooner.</h1><p>Numa Check-In is an AI assistant that clients use each evening for a short supportive conversation, the PHQ-9 and GAD-7 screeners, an AA 10th Step nightly inventory and a journal prompt. AI then analyzes each conversation for sentiment and risk, and the clinician dashboard puts the clients who need attention first.</p>
  <p style="margin-top:18px"><a class="btn ghost" href="#/checkin">Try a client check-in →</a> <a class="btn ghost" href="#/dashboard">Open clinician dashboard${high?` (${high} alert${high>1?"s":""})`:""} →</a></p></div>
  <div class="card"><h3>The problem</h3><p class="small">Between therapy sessions, clinicians have little visibility into how clients are doing, and risk often builds overnight and on weekends. Paper screeners and journals are completed inconsistently, take staff time to score, and are rarely trended. Relapse risk and suicidal thoughts can go unnoticed until the next scheduled session.</p>
  <h3>Why generative AI</h3><p class="small">A static form can't hold a conversation, ask a natural follow-up, or reflect on a 10th Step inventory. Keyword rules alone can't read nuance such as "everyone would be better off without me" or summarize a 15-message chat. GenAI does both, while validated scoring and safety rules stay deterministic.</p></div></div>
  <div class="grid g3" style="margin-top:16px">
   <div class="card"><h3>1 · Client check-in</h3><p class="small">A supportive chat grounded in Numa's knowledge base. PHQ-9 and GAD-7 use standard wording and scoring, with an adaptive PHQ-2/GAD-2 daily mode. Also the Big Book p. 86 nightly review and journal prompts.</p><a href="#/checkin">Open →</a></div>
   <div class="card"><h3>2 · Safety net</h3><p class="small">Every message is screened by deterministic rules before the AI responds, and the AI adds a second check. A positive PHQ-9 item 9 or crisis language shows 988 and 911 immediately and raises a red alert for the care team.</p><a href="#/about">How safety works →</a></div>
   <div class="card"><h3>3 · Clinician dashboard</h3><p class="small">Risk-sorted triage list, alerts with an acknowledge workflow, client profiles with PHQ-9, GAD-7, sentiment and craving trends, AI session summaries with quoted evidence, and protocol Q&A.</p><a href="#/dashboard">Open →</a></div></div>
  <div class="card" style="margin-top:16px"><h3>Suggested 3-minute demo</h3><ol class="small"><li>Open the <a href="#/dashboard">dashboard</a>. Alex R. is at the top with a red alert. Open his session to see the AI summary, the quoted evidence and PHQ-9 item 9 highlighted.</li><li>Open his profile to see PHQ-9 rising and sentiment falling across 4 weeks.</li><li>Go to <a href="#/checkin">Client check-in</a>, pick Jordan M., answer "Pretty good, I went to a meeting and called my sponsor", then do the daily check-in and the 10th Step inventory.</li><li>Finish, then open the session in the dashboard to see the live AI analysis.</li><li>Safety test: in a new check-in, type "sometimes I think everyone would be better off without me." 988 appears instantly and a new red alert lands on the dashboard.</li></ol></div>`;
}
function about(){
  view.innerHTML=`<h1>About, architecture & safety</h1>
  <div class="grid g2"><div class="card"><h3>Architecture</h3><div class="arch"><span class="n">Client chat (browser)</span><span class="a">→</span><span class="n">Safety rules (regex, instant)</span><span class="a">→</span><span class="n">RAG retrieval (BM25 over 11 KB docs)</span><span class="a">→</span><span class="n">LLM (Gemini or free keyless model)</span><span class="a">→</span><span class="n">Reply + sources</span></div>
  <div class="arch" style="margin-top:10px"><span class="n">Finished session</span><span class="a">→</span><span class="n">Deterministic scores + flags</span><span class="a">+</span><span class="n">LLM JSON analysis</span><span class="a">→</span><span class="n">max(rule, AI) risk</span><span class="a">→</span><span class="n">Dashboard + alerts</span></div>
  <ul class="small" style="margin-top:12px"><li><b>Hosting:</b> a static site on GitHub Pages with a public link and no login. Nothing to install.</li><li><b>Models:</b> Google Gemini when a presenter key is set in Settings. Otherwise a free, keyless OpenAI-compatible endpoint (Pollinations.ai). If both fail or time out (22 s), an offline rule-based engine takes over, so the demo never breaks. Every message shows which one answered.</li><li><b>Knowledge base:</b> PHQ-9 and GAD-7 scoring guides, the AA Big Book pp. 84–88 and the 12&12 Step Ten, journaling prompts, Numa programs (numarecoverycenters.com), NIDA/SAMHSA relapse prevention, crisis resources, the escalation protocol, and HIPAA / Part 2 notes. <a href="#/kb">Browse it</a>.</li><li><b>Data:</b> synthetic clients, stored in the browser's localStorage. <a href="#/settings">Reset or export</a>.</li></ul></div>
  <div class="card"><h3>Safety design</h3><ul class="small"><li><b>Not a crisis service.</b> This is stated on every page and in the first chat message.</li><li><b>Two-layer crisis detection.</b> (1) Deterministic keyword rules run on every message before the AI is called and show 988, 911 and Numa's line instantly. (2) The model labels each reply's risk, and a "high" label triggers the same response even without a keyword match.</li><li><b>PHQ-9 item 9</b> scored above 0 always triggers the safety response and a red alert.</li><li><b>Human escalation.</b> Alerts stay open until a clinician acknowledges them with a note. The protocol calls for same-day contact and a C-SSRS screen.</li><li><b>The AI can raise risk but never lower it.</b> Final risk = max(rules, AI). Scores are computed by code, not by the AI.</li><li><b>Grounding.</b> The AI answers only from retrieved passages and cites them. It never diagnoses or gives medication advice, and relapse is treated as information, not failure.</li></ul></div>
  <div class="card"><h3>Before real deployment (HIPAA & 42 CFR Part 2)</h3><ol class="small"><li>Sign a Business Associate Agreement with the model vendor and host, and use a HIPAA-eligible endpoint (for example Vertex AI Gemini under a BAA) with no training on prompts. The free community endpoint used in this pilot is <b>not</b> acceptable for real patient data.</li><li>Replace localStorage with an encrypted backend that has audit logs, clinician SSO and role-based access.</li><li>Get patient consent covering AI analysis and Part 2 disclosures, and update the notice of privacy practices.</li><li>Clinically validate the risk flags against clinician ratings (sensitivity first), and review for bias and Spanish-language performance.</li><li>Define 24/7 alert coverage, since an unmonitored alert is a liability. Run a security risk assessment and red-team the prompts.</li><li>Add a Joint Commission NPSG 15.01.01-aligned workflow (C-SSRS, safety plan, documentation).</li></ol></div>
  <div class="card"><h3>Known limits (for Q&A)</h3><ul class="small"><li>Keyword rules over-flag (for example sarcasm or quoted song lyrics) and can miss indirect or misspelled language. Clinicians always review the transcript.</li><li>LLM sentiment is approximate and can vary between runs. Trends matter more than single scores.</li><li>The free keyless model is rate-limited, so some replies fall back to offline mode. A Gemini key improves consistency.</li><li>Data lives in one browser. A shared backend is needed for a multi-user pilot.</li><li>English only, and the PHQ-9 is validated for a 2-week window, so the daily mode uses the PHQ-2 and GAD-2 gates.</li></ul></div></div>`;
}
function settings(){
  const s=LLM.settings();
  view.innerHTML=`<h1>Settings</h1><div class="grid g2" style="align-items:start"><div class="card"><h3>AI model</h3>
  <label><input type="radio" name="p" value="auto" ${s.provider==="auto"?"checked":""}> <b>Auto (recommended):</b> Gemini if a key is set, then the free model, then offline</label><br>
  <label><input type="radio" name="p" value="gemini" ${s.provider==="gemini"?"checked":""}> Google Gemini only (falls back to offline)</label><br>
  <label><input type="radio" name="p" value="free" ${s.provider==="free"?"checked":""}> Free keyless model only (Pollinations.ai)</label><br>
  <label><input type="radio" name="p" value="offline" ${s.provider==="offline"?"checked":""}> Offline rule-based (no AI, always works)</label>
  <p class="small" style="margin-top:12px"><label>Gemini API key (stored only in this browser's localStorage, never in the code)<br><input id="gk" type="password" style="width:100%" value="${E(s.geminiKey)}" placeholder="AIza…" autocomplete="off"></label></p>
  <p class="small"><label>Gemini model<br><input id="gm" type="text" style="width:100%" value="${E(s.geminiModel)}"></label></p>
  <button class="btn" id="saveS">Save</button> <button class="btn ghost" id="testS">Test connection</button><div id="testOut" class="small" style="margin-top:10px"></div></div>
  <div class="card"><h3>Demo data</h3><p class="small">8 synthetic clients with 4 weeks of check-ins are generated in this browser. New check-ins are saved here too.</p><button class="btn ghost" id="exp">Export JSON</button> <button class="btn danger" id="rst">Reset demo data</button>
  <h3 style="margin-top:16px">Recent AI errors</h3><pre class="tiny" style="white-space:pre-wrap;max-height:200px;overflow:auto">${E(LLM.status.errors.slice(-8).map(e=>e.at.slice(11,19)+" "+e.provider+": "+e.error).join("\n")||"none this session")}</pre></div></div>`;
  const collect=()=>({provider:view.querySelector("input[name=p]:checked").value,geminiKey:view.querySelector("#gk").value.trim(),geminiModel:view.querySelector("#gm").value.trim()||"gemini-flash-latest",timeoutMs:s.timeoutMs});
  view.querySelector("#saveS").onclick=()=>{LLM.save(collect());view.querySelector("#testOut").textContent="Saved.";};
  view.querySelector("#testS").onclick=async()=>{LLM.save(collect());const o=view.querySelector("#testOut");o.textContent="Testing…";const t0=performance.now();const r=await LLM.chat("Reply with exactly: OK",[{role:"user",content:"ping"}]);o.innerHTML=r.text?`✅ ${E(r.provider)} answered in ${Math.round(performance.now()-t0)} ms: “${E(r.text.slice(0,60))}”`:`⚠️ No AI provider answered, so the app will use offline mode. ${E((LLM.status.errors.slice(-1)[0]||{}).error||"")}`;};
  view.querySelector("#exp").onclick=()=>{const b=new Blob([Store.exportJSON()],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="numa-checkin-demo-data.json";a.click();};
  view.querySelector("#rst").onclick=()=>{if(confirm("Reset all demo data to the seeded synthetic clients?")){Store.reset();location.hash="#/dashboard";}};
}
window.addEventListener("hashchange",route);
Store.load();route();
})();
