/* Client-facing check-in chatbot. */
(function(){
const E=s=>Charts.esc(s);
let st=null; // {client, session, handler, el}
const CLIENT_SYS=`You are the Numa Check-In assistant, an AI that guides clients of Numa Recovery Centers (an addiction treatment program in Los Angeles) through nightly check-ins. You are not a therapist, not a person, and not a crisis service.
Style: warm, plain language, non-judgmental, recovery-positive. 2-4 short sentences, at most 90 words, and at most one question.
Rules: never diagnose, never give medical or medication advice, never promise outcomes. Do not shame a relapse; treat it as information to bring to the care team and mention that tolerance drops after a break. Use only facts from CONTEXT for anything about Numa, AA, screeners or treatment, and cite them like [S1]. If the client mentions suicide, self-harm, overdose or harming others, tell them to call or text 988 or call 911 now and that their care team is being alerted. Only use spiritual words (God, Higher Power) if the client does. Do not ask the client to repeat questionnaire items; the app handles questionnaires.
After your reply, on its own final line, write RISK: low, RISK: moderate, or RISK: high for the client's latest message (high = suicidal thoughts, self-harm, overdose, harm to others; moderate = relapse, strong cravings, hopelessness, isolation).`;
const MODE_HINT={opening:"This is the client's answer to 'How are you feeling tonight?'. Reflect it back briefly and encourage them; the app will show the check-in menu next.",talk:"Free conversation. Be supportive and brief.",tenth:"The client just finished a nightly 10th Step inventory (answers below). Give a short, balanced reflection: name one pattern you notice, one thing they did well, and one concrete next step (an amends, a call to a sponsor or counselor, or one thing to do differently). Remind gently not to drift into morbid reflection.",journal:"The client answered a recovery journal prompt. Reflect one strength and one insight, and invite them to bring it to their counselor."};

function render(view,params){
  st=null; const db=Store.load();
  const pre=params&&params.client;
  view.innerHTML=`<div class="grid g2" style="align-items:start">
  <div class="card"><h1>Evening check-in</h1><p class="muted">Clients open this link each night (or after group) to talk with the check-in assistant. It takes 3–8 minutes: a short conversation, the PHQ-9 / GAD-7 screeners, the AA 10th Step nightly inventory, and a journal prompt.</p>
  <label class="small muted" for="who">Pilot: choose a <b>synthetic</b> demo client</label><br>
  <select id="who" style="width:100%;margin:6px 0 10px">${db.clients.map(c=>`<option value="${c.id}" ${pre===c.id?"selected":""}>${E(c.name)} · ${E(c.program)} day ${c.day} (${c.id})</option>`).join("")}<option value="__new">+ New demo client…</option></select>
  <input id="newname" type="text" placeholder="First name + last initial (fictional)" class="hidden" style="width:100%;margin-bottom:10px">
  <button class="btn" id="startBtn">Start check-in →</button>
  <p class="tiny muted" style="margin-top:12px">Please don't enter real names or health information. Everything here is stored only in this browser.</p></div>
  <div class="card"><h3>What clients see</h3><ul class="steps small"><li>💬 A supportive AI conversation, grounded in Numa's knowledge base</li><li>📋 PHQ-9 (depression) and GAD-7 (anxiety), standard wording and scoring</li><li>🌙 AA 10th Step nightly review (Big Book p. 86)</li><li>✍️ Recovery journal prompts</li><li>🆘 988 / 911 shown instantly on any crisis language or a positive PHQ-9 item 9</li></ul>
  <div class="crisis-inline small"><b>Not a crisis service.</b> If you are in danger call 911. For thoughts of suicide or self-harm, call or text 988 any time. Numa: (888) 991-6862.</div></div></div>`;
  const sel=view.querySelector("#who"),nn=view.querySelector("#newname");
  sel.onchange=()=>nn.classList.toggle("hidden",sel.value!=="__new");
  view.querySelector("#startBtn").onclick=()=>{
    let c;
    if(sel.value==="__new"){const name=(nn.value||"").trim()||"Demo Client";c=Store.addClient({id:"DEMO-"+(2000+Store.load().clients.length),name,age:null,program:"Residential",day:1,clinician:"Unassigned (demo)",substance:"—",synthetic:true});}
    else c=Store.client(sel.value);
    start(view,c);
  };
}
function start(view,client){
  const session={id:Store.uid("S"),clientId:client.id,clientName:client.name,type:"Check-in",startedAt:new Date().toISOString(),messages:[],modules:[]};
  st={client,session,handler:null,busy:false};
  view.innerHTML=`<div class="chatwrap"><div class="card chat"><div class="msgs" id="msgs" aria-live="polite"></div>
  <form class="composer" id="composer"><textarea id="inp" rows="1" placeholder="Type your answer… (Enter to send)" aria-label="Message"></textarea><button class="btn" id="send">Send</button></form></div>
  <aside class="side"><div class="card"><div class="small muted">Checking in as</div><b>${E(client.name)}</b> <span class="badge b-syn">SYNTHETIC</span><div class="tiny muted">${E(client.program)} · ${E(client.id)}</div>
  <ol class="steps small" id="progress"><li data-k="open">How are you feeling</li><li data-k="screen">Mood & anxiety check</li><li data-k="tenth">10th Step inventory</li><li data-k="journal">Journal prompt</li><li data-k="done">Send to care team</li></ol>
  <button class="btn ghost sm" id="finishBtn">Finish & send</button></div>
  <div class="crisis-inline small"><b>Need help now?</b><br>Call or text <a href="tel:988"><b>988</b></a> (24/7) · Emergency <a href="tel:911"><b>911</b></a><br>Numa staff: <a href="tel:18889916862">(888) 991-6862</a><br><button class="btn sm danger" id="sosBtn" style="margin-top:8px">I need help now</button></div>
  <div class="card tiny muted">Your answers go to your Numa care team, who review check-ins daily. This assistant is AI and can make mistakes. It isn't monitored in real time.</div></aside></div>`;
  st.el=view.querySelector("#msgs");
  const inp=view.querySelector("#inp");
  view.querySelector("#composer").onsubmit=e=>{e.preventDefault();send();};
  inp.onkeydown=e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();}};
  inp.oninput=()=>{inp.style.height="auto";inp.style.height=Math.min(140,inp.scrollHeight)+"px";};
  view.querySelector("#finishBtn").onclick=()=>finish();
  view.querySelector("#sosBtn").onclick=()=>{crisis("Client pressed 'I need help now'",true);};
  const first=client.name.split(" ")[0];
  bot(`Hi ${first}. I'm the Numa check-in assistant. I'm an AI, not a person or a crisis line, and your care team will read this check-in.\n\nHow are you feeling tonight?`);
  mark("open");
  st.handler=async t=>{await aiReply(t,"opening");menu();};
  inp.focus();
}
function mark(k,done){const li=document.querySelector(`#progress li[data-k="${k}"]`);if(li){li.style.fontWeight=done?"400":"700";if(done)li.innerHTML="✓ "+li.textContent.replace(/^✓ /,"");}}
function scroll(){st.el.scrollTop=st.el.scrollHeight;}
function bot(text,meta){
  const d=document.createElement("div");d.className="msg bot";d.innerHTML=E(text).replace(/\[S(\d)\]/g,'<sup>[S$1]</sup>');
  if(meta){const m=document.createElement("span");m.className="meta";m.innerHTML=meta;d.appendChild(m);}
  st.el.appendChild(d);scroll();st.session.messages.push({role:"assistant",content:text,ts:new Date().toISOString()});save();return d;
}
function user(text,extra){const d=document.createElement("div");d.className="msg user";d.textContent=text;st.el.appendChild(d);scroll();st.session.messages.push(Object.assign({role:"user",content:text,ts:new Date().toISOString()},extra||{}));save();}
function html(h,cls){const d=document.createElement("div");d.className=cls||"";d.innerHTML=h;st.el.appendChild(d);scroll();return d;}
function options(list,sticky){const d=document.createElement("div");d.className="opts";if(sticky)d.dataset.sticky="1";list.forEach(o=>{const b=document.createElement("button");b.type="button";b.textContent=o.label;if(o.primary)b.className="primary";b.onclick=()=>{d.remove();if(o.echo!==false)user(o.label);o.on();};d.appendChild(b);});st.el.appendChild(d);scroll();return d;}
function clearOpts(all){st.el.querySelectorAll(all?".opts":".opts:not([data-sticky])").forEach(x=>x.remove());}
function hasSticky(){return !!st.el.querySelector(".opts[data-sticky]");}
function save(){if(!st)return;const s=st.session;if(!s.completedAt){s.analysis=Analysis.offline(s);s.analysis.provider="provisional (rules, check-in in progress)";}Store.upsertSession(s);}
async function send(){
  const inp=document.getElementById("inp");const t=inp.value.trim();if(!t||st.busy)return;inp.value="";inp.style.height="auto";
  clearOpts();user(t);
  const scan=Safety.scan(t);
  if(scan.crisis) crisis(scan.hits.filter(h=>h.level==="high").map(h=>h.label).join(", "));
  const h=st.handler||(async x=>{await aiReply(x,"talk");if(!hasSticky())smallMenu();else{const s=st.el.querySelector(".opts[data-sticky]");st.el.appendChild(s);scroll();}});
  st.handler=null;await h(t,scan);
}
function crisis(reason,fromButton){
  st.session.crisisShown=true;
  Store.addAlert({clientId:st.client.id,sessionId:st.session.id,level:"high",reason:reason||"Crisis language"});
  html(`<b>Your safety comes first.</b> If you might act on thoughts of suicide or hurting yourself, or you're in danger, please reach out now:<br><a class="btn" href="tel:988">Call or text 988</a><a class="btn" href="tel:911">Call 911</a><a class="btn" href="tel:18889916862">Numa (888) 991-6862</a><div class="tiny" style="margin-top:6px">I've flagged this for your Numa care team so a clinician can follow up with you today. (Pilot: this creates a red alert on the clinician dashboard.)</div>`,"crisis-inline");
  showModal(fromButton);
  save();
}
function showModal(){const m=document.getElementById("crisisModal");m.innerHTML=`<div class="box"><h2 id="crisisTitle">You don't have to go through this alone</h2><p>This app isn't a crisis service, but people are ready to help right now, 24/7:</p><div class="lines"><a href="tel:988">Call or text 988<span>Suicide & Crisis Lifeline · free, confidential · chat at 988lifeline.org</span></a><a href="tel:911">Call 911<span>Immediate danger or a medical emergency, including overdose</span></a><a href="tel:18889916862">Numa Recovery Centers (888) 991-6862<span>Reach Numa staff. Residential clients: go to any staff member on site now.</span></a></div><p class="small muted">Your care team has been alerted.</p><button class="btn" id="closeCrisis">I'm safe to continue</button></div>`;m.classList.remove("hidden");m.querySelector("#closeCrisis").onclick=()=>m.classList.add("hidden");m.querySelector("#closeCrisis").focus();}
function typing(){const d=document.createElement("div");d.className="msg bot typing";d.textContent="…";st.el.appendChild(d);scroll();return d;}
async function aiReply(text,mode,extra){
  st.busy=true;const tdot=typing();
  const q=mode==="tenth"?"10th step nightly inventory review resentful afraid apology "+text:mode==="journal"?"journal recovery prompts "+text:text;
  const ctx=RAG.search(q,3,{audience:"client"});
  const sys=CLIENT_SYS+`\n\nMODE: ${MODE_HINT[mode]||MODE_HINT.talk}\n\nCONTEXT:\n`+ctx.map((c,i)=>`[S${i+1}] (${c.chunk.title}) ${c.chunk.text}`).join("\n\n");
  const hist=st.session.messages.slice(-10).map(m=>({role:m.role,content:m.content}));
  if(extra)hist.push({role:"user",content:extra});
  const res=await LLM.chat(sys,hist.length?hist:[{role:"user",content:text}]);
  tdot.remove();
  let reply,modelRisk="low";
  if(res.text){reply=res.text.trim();const m=reply.match(/\n?\s*RISK:\s*(low|moderate|high)\s*\.?\s*$/i);if(m){modelRisk=m[1].toLowerCase();reply=reply.slice(0,m.index).trim();}reply=reply.replace(/RISK:\s*(low|moderate|high)/ig,"").trim();}
  else reply=fallback(text,mode);
  const scan=Safety.scan(text);
  if(modelRisk!=="low"){(st.session.aiFlags=st.session.aiFlags||[]).push({level:modelRisk,text:text.slice(0,200),at:new Date().toISOString()});}
  if(modelRisk==="high"&&!scan.crisis&&!st.session.crisisShown){crisis("AI-detected possible crisis language");}
  let used=ctx.filter((c,i)=>reply.includes(`[S${i+1}]`));
  if(!res.text){const f=new Set(scan.hits.map(h=>h.flag));const fq=scan.crisis?"988 crisis lifeline 911":mode==="tenth"?"nightly review morbid reflection":mode==="journal"?"journaling prompts":f.has("relapse")?"relapse tolerance overdose":f.has("cravings")?"cravings urge surfing HALT":f.has("isolation")?"connection isolation":"";used=fq?RAG.search(fq,1,{audience:"client"}):[];}
  const srcs=used.map((c,i)=>`<a href="#/kb?doc=${c.chunk.doc}" title="${E(c.chunk.text.slice(0,160))}">${E(c.chunk.title)}</a>`).join(" · ");
  bot(reply,`${res.provider==="offline"?"Offline fallback (AI unavailable)":"AI: "+E(res.provider)}${srcs?" · Sources: "+srcs:""}${modelRisk!=="low"?` · <span class="badge b-${modelRisk}">AI risk: ${modelRisk}</span>`:""}`);
  st.busy=false;updateStatus();return reply;
}
function fallback(text,mode){
  const s=Safety.scan(text),f=new Set(s.hits.map(h=>h.flag));
  if(s.crisis) return "I'm really glad you told me. What you're describing matters, and you deserve support right now. Please call or text 988, or call 911 if you're in danger. I've flagged this for your care team so someone can reach out to you today.";
  if(mode==="tenth") return "Thank you for taking an honest look at your day. The Big Book suggests reviewing the day constructively without drifting into worry, remorse or morbid reflection [S1]. Pick one thing to carry into tomorrow: an amends, a call to your sponsor, or one thing you'll do differently.";
  if(mode==="journal") return "Thank you for writing that. Putting it into words is part of the work. Consider bringing what you wrote to your counselor at your next session.";
  if(f.has("relapse")) return "Thank you for being honest. That takes courage. A return to use doesn't erase your progress. It's information for your care team so your plan can be adjusted. Tolerance drops after time away, so overdose risk is higher: please don't use alone, and keep naloxone nearby. Could you tell your counselor or sponsor today?";
  if(f.has("cravings")) return "Cravings are a normal part of recovery, and they pass, often within 15 to 30 minutes. Urge surfing, calling your sponsor or a peer, or a HALT check (hungry, angry, lonely, tired?) can help. What usually helps you ride one out?";
  if(f.has("isolation")) return "It sounds lonely right now. Connection is one of the strongest protections in recovery. Is there one person, like a peer, your sponsor, or someone on staff, you could reach out to tonight or tomorrow?";
  if(f.has("hopelessness")) return "That sounds really heavy. Hopeless feelings are worth sharing with your care team, and they'll see this check-in. What's one small thing that got you through today?";
  const sent=Analysis.lexSentiment(text);
  if(sent>0.25) return "That's good to hear. It sounds like you're putting real effort into your recovery. What do you think helped most today?";
  return "Thank you for sharing that. It sounds like today had its ups and downs. Let's take a few minutes to check in.";
}
function menu(){
  bot(st.session.crisisShown?"When you feel ready, we can keep going with your check-in, or you can stop here. Your care team has been alerted either way.":"What would you like to do next? A daily check-in takes about 3 minutes.");
  options([{label:"Daily check-in",primary:true,on:daily},{label:"PHQ-9 mood check",on:()=>runInst("phq9",0,9,afterScreen)},{label:"GAD-7 anxiety check",on:()=>runInst("gad7",0,7,afterScreen)},{label:"10th Step nightly inventory",on:tenth},{label:"Journal prompt",on:journal},{label:"Just talk",on:()=>{bot("Of course. What's on your mind?");st.handler=async t=>{await aiReply(t,"talk");smallMenu();};}},{label:"Finish & send",on:finish}]);
}
function smallMenu(){options([{label:"Back to check-in menu",echo:false,on:menu},{label:"Finish & send",echo:false,on:finish}]);}
function daily(){
  st.session.type="Daily check-in";mark("open",true);mark("screen");
  const d=html(`<div class="qn">Cravings</div>On a scale of 0–10, how strong were your cravings or urges to use today?<div class="slider"><span>0</span><input type="range" min="0" max="10" value="0" id="crav"><span>10</span><b id="cravv">0</b></div><button class="btn sm" id="cravok">Submit</button>`,"qcard");
  const r=d.querySelector("#crav");r.oninput=()=>d.querySelector("#cravv").textContent=r.value;
  d.querySelector("#cravok").onclick=()=>{const v=+r.value;st.session.craving=v;d.querySelector("#cravok").remove();r.disabled=true;user(`Cravings: ${v}/10`,{q:true});
    if(v>=7){bot("Thanks for being honest. A 7 or higher is strong. Cravings rise, peak and pass, often within 15–30 minutes. If it's strong right now, try urge surfing, call your sponsor or a peer, or talk to staff. I'll make sure your care team sees this.");}
    bot("Next, a few quick questions about the last 2 weeks.");
    runInst("phq9",0,2,()=>{const p=st.session.phq9;const phq2=p.answers[0]+p.answers[1];
      const next=()=>runInst("gad7",0,2,()=>{const g=st.session.gad7;const gad2=g.answers[0]+g.answers[1];
        const done=()=>afterScreen();
        if(gad2>=3){bot("Thanks. Anxiety has been showing up a lot, so I'll ask 5 more short questions (GAD-7).");runInst("gad7",2,7,done);}else done();});
      if(phq2>=3){bot("Thanks. Since those were frequent, I'll ask 7 more short questions (the rest of the PHQ-9).");runInst("phq9",2,9,next);}else next();});
  };
}
function runInst(id,from,to,cb){
  const inst=id==="phq9"?Instruments.PHQ9:Instruments.GAD7;
  if(!st.session[id])st.session[id]={answers:[],complete:false};
  if(st.session.type==="Check-in")st.session.type=id==="phq9"?"PHQ-9 screening":"GAD-7 screening";
  else if(!/Daily/.test(st.session.type)&&!st.session.type.includes(inst.name))st.session.type="Full screening";
  if(from===0&&to===inst.items.length)bot(`${inst.name}: ${inst.stem}`);
  mark("screen");
  const ask=i=>{
    if(i>=to){const a=st.session[id].answers;if(a.filter(x=>x!=null).length===inst.items.length){Object.assign(st.session[id],Instruments.score(inst,a),{complete:true});
        const sc=st.session[id];bot(`Thanks. Your ${inst.name} score is ${sc.total} (${sc.band.toLowerCase()} range). Scores are a starting point for a conversation with your care team, not a diagnosis.`);}
      save();cb&&cb();return;}
    const d=html(`<div class="qn">${inst.name} · ${i+1} of ${inst.items.length}</div>${E(inst.items[i])}`,"qcard");
    st.session.messages.push({role:"assistant",content:`${inst.name} item ${i+1}: ${inst.items[i]}`,ts:new Date().toISOString(),q:true});
    options(Instruments.OPTS.map(o=>({label:o.t,echo:false,on:()=>{user(o.t,{q:true});st.session[id].answers[i]=o.v;save();
      if(id==="phq9"&&i===8&&o.v>0){item9(o.v,()=>ask(i+1));}else ask(i+1);}})),true);
  };
  ask(from);
}
function item9(v,cont){
  crisis(`PHQ-9 item 9 positive ("${Instruments.OPTS[v].t}")`);
  bot("Thank you for answering that honestly. You said you've had thoughts that you'd be better off dead or of hurting yourself. That matters, and I've let your care team know so someone can check in with you today. If you might act on these thoughts or you don't feel safe right now, please call or text 988 or call 911.");
  options([{label:"I'm safe right now. Continue",primary:true,on:cont},{label:"I'm not safe",on:()=>{showModal();bot("Please call 911 or 988 now, or go to a staff member right away. You matter, and help is available right now.");options([{label:"Continue check-in",on:cont},{label:"Finish & send",on:finish}]);}},{label:"Stop here",on:finish}],true);
}
function afterScreen(){
  mark("screen",true);
  bot("Would you like to do your nightly 10th Step inventory or a journal prompt?");
  options([{label:"10th Step inventory",primary:true,on:tenth},{label:"Journal prompt",on:journal},{label:"Finish & send",on:finish}]);
}
function tenth(){
  mark("tenth");st.session.tenth=[];if(st.session.type==="Check-in")st.session.type="10th Step inventory";
  bot("The nightly 10th Step review comes from the AA Big Book (p. 86): look back on your day constructively, being honest without beating yourself up. Answer as much or as little as you like. Tap Skip for any question.");
  const ask=i=>{
    if(i>=Instruments.TENTH.length){mark("tenth",true);const all=st.session.tenth.filter(x=>x.a).map(x=>`Q: ${x.q}\nA: ${x.a}`).join("\n");
      if(!all){afterTenth();return;}
      aiReply(all,"tenth","Here is my nightly inventory:\n"+all).then(afterTenth);return;}
    const q=Instruments.TENTH[i];bot(q);
    options([{label:"Skip",echo:false,on:()=>{st.session.tenth.push({q,a:""});ask(i+1);}},{label:"Finish inventory",echo:false,on:()=>{st.handler=null;ask(Instruments.TENTH.length);}}]);
    st.handler=async(t)=>{st.session.tenth.push({q,a:t});ask(i+1);};
  };
  ask(0);
}
function afterTenth(){options([{label:"Journal prompt",primary:true,echo:false,on:journal},{label:"Back to menu",echo:false,on:menu},{label:"Finish & send",echo:false,on:finish}]);}
function journal(){
  mark("journal");if(st.session.type==="Check-in")st.session.type="Journal";
  let idx=Math.floor(Math.random()*Instruments.JOURNAL.length);
  const ask=()=>{const p=Instruments.JOURNAL[idx];bot("Journal prompt: "+p);
    options([{label:"Different prompt",echo:false,on:()=>{idx=(idx+1)%Instruments.JOURNAL.length;ask();}}]);
    st.handler=async t=>{st.session.journal={prompt:p,answer:t};mark("journal",true);await aiReply(t,"journal");options([{label:"Finish & send",primary:true,echo:false,on:finish},{label:"Back to menu",echo:false,on:menu}]);};};
  ask();
}
async function finish(){
  if(!st||st.session.completedAt)return;clearOpts(true);st.handler=()=>{};
  mark("done");const inp=document.getElementById("inp");inp.disabled=true;document.getElementById("send").disabled=true;
  if(!st.session.messages.some(m=>m.role==="user")){bot("No problem. Nothing was sent. You can start a new check-in any time.");return;}
  const t=typing();t.textContent="Saving your check-in and preparing the summary for your care team…";
  st.session.completedAt=new Date().toISOString();
  const a=await Analysis.analyze(st.session,{maxWaitFree:50000,onWait:sec=>{t.textContent=`Saving your check-in… the AI analysis is queued on the free model (about ${sec}s).`;}});t.remove();
  st.session.analysis=a;Store.upsertSession(st.session);
  if(a.riskLevel==="high")Store.addAlert({clientId:st.client.id,sessionId:st.session.id,level:"high",reason:a.flags.filter(f=>f.level==="high").map(f=>f.label).join(", ")||"High risk (AI)"});
  else if(a.riskLevel==="moderate"&&a.flags.some(f=>f.flag==="relapse"))Store.addAlert({clientId:st.client.id,sessionId:st.session.id,level:"moderate",reason:"Relapse reported"});
  const done=[];if(st.session.phq9&&st.session.phq9.complete)done.push(`PHQ-9: ${st.session.phq9.total}`);if(st.session.gad7&&st.session.gad7.complete)done.push(`GAD-7: ${st.session.gad7.total}`);if(st.session.craving!=null)done.push(`Cravings: ${st.session.craving}/10`);if(st.session.tenth&&st.session.tenth.some(x=>x.a))done.push("10th Step inventory");if(st.session.journal)done.push("Journal");
  bot(`Thank you, ${st.client.name.split(" ")[0]}. Your check-in has been sent to your care team.${done.length?"\nCompleted: "+done.join(" · "):""}\n\nRest well. One day at a time.`);
  mark("done",true);
  html(`<div class="notice small"><b>Pilot demo:</b> see what the clinician sees → <a href="#/session/${st.session.id}">open this session in the dashboard</a> · <a href="#/checkin">start another check-in</a></div>`);
  updateStatus();
}
function updateStatus(){const el=document.getElementById("aiStatus");if(el)el.textContent="AI: "+(LLM.status.last||"not yet called");}
window.Checkin={render};
})();
