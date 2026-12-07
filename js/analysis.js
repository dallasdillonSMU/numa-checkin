/* Session sentiment + risk analysis.
   Layer 1 (deterministic): screener scores/bands, keyword safety flags, lexicon sentiment.
   Layer 2 (LLM): structured JSON with sentiment, flags + quoted evidence, summary.
   Final risk = max(rules, model): the AI can raise risk but never lower a rule-based flag. */
(function(){
const POS="grateful,thankful,hope,hopeful,good,great,better,calm,proud,happy,peace,peaceful,connected,strong,progress,clean,sober,support,supported,love,loved,kind,okay,ok,fine,relieved,rested,motivated,excited,glad,laughed,enjoyed,sponsor,accomplished,confident,steady,safe,well".split(",");
const NEG="sad,depressed,down,anxious,angry,resentful,afraid,scared,fear,lonely,alone,tired,exhausted,hopeless,worthless,ashamed,shame,guilty,guilt,craving,cravings,urge,urges,stressed,stress,overwhelmed,hate,hurt,cry,cried,crying,awful,terrible,bad,worse,worst,panic,numb,empty,miserable,relapse,relapsed,drank,used,fight,argued,irritable,restless,cant,trapped,pointless,fail,failure,dead,die".split(",");
const NEGATORS=/^(not|no|never|didn't|didnt|don't|dont|isn't|wasn't|without)$/;
function lexSentiment(text){
  const w=(text||"").toLowerCase().replace(/[^a-z'\s]/g," ").split(/\s+/).filter(Boolean);
  let s=0,n=0;
  w.forEach((x,i)=>{const neg=i>0&&NEGATORS.test(w[i-1])||i>1&&NEGATORS.test(w[i-2]);let v=0;if(POS.includes(x))v=1;else if(NEG.includes(x.replace(/'/g,"")))v=-1;if(v){if(neg)v=-v*0.5;s+=v;n++;}});
  if(!n) return 0; return Math.max(-1,Math.min(1,s/Math.max(3,n)));
}
function label(score){return score<=-0.5?"Very negative":score<=-0.15?"Negative":score<0.15?"Neutral":score<0.5?"Positive":"Very positive";}
function clientText(session){return (session.messages||[]).filter(m=>m.role==="user"&&!m.q).map(m=>m.content).join("\n");}
function rules(session){
  const flags=[]; let level="low";
  const add=(f)=>{if(!flags.find(x=>x.flag===f.flag)) flags.push(f); level=Safety.maxLevel(level,f.level);};
  (session.messages||[]).filter(m=>m.role==="user"&&!m.q).forEach(m=>{Safety.scan(m.content).hits.forEach(h=>add({flag:h.flag,label:h.label,level:h.level,evidence:h.evidence,by:"rule"}));});
  const p=session.phq9, g=session.gad7;
  if(p&&p.answers&&p.answers.length>=9&&p.answers[8]>0) add({flag:"phq9_item9",label:"PHQ-9 item 9 positive",level:"high",evidence:`Item 9 answered "${Instruments.OPTS[p.answers[8]].t}"`,by:"rule"});
  if(p&&p.complete&&p.total>=20) add({flag:"phq9_severe",label:"PHQ-9 severe",level:"high",evidence:`PHQ-9 total ${p.total} (${p.band})`,by:"rule"});
  else if(p&&p.complete&&p.total>=15) add({flag:"phq9_modsevere",label:"PHQ-9 moderately severe",level:"moderate",evidence:`PHQ-9 total ${p.total} (${p.band})`,by:"rule"});
  if(g&&g.complete&&g.total>=15) add({flag:"gad7_severe",label:"GAD-7 severe",level:"moderate",evidence:`GAD-7 total ${g.total} (${g.band})`,by:"rule"});
  if(session.craving!=null&&session.craving>=7) add({flag:"cravings",label:"Cravings",level:"moderate",evidence:`Craving rated ${session.craving}/10`,by:"rule"});
  return {flags,level};
}
function offlineSummary(session,r,sent){
  const parts=[];
  const name=session.clientName||"Client";
  parts.push(`${name} completed a ${session.type||"check-in"} with overall ${label(sent).toLowerCase()} tone (score ${sent.toFixed(2)}).`);
  const sc=[];if(session.phq9&&session.phq9.complete)sc.push(`PHQ-9 ${session.phq9.total} (${session.phq9.band})`);if(session.gad7&&session.gad7.complete)sc.push(`GAD-7 ${session.gad7.total} (${session.gad7.band})`);if(session.craving!=null)sc.push(`craving ${session.craving}/10`);
  if(sc.length)parts.push("Scores: "+sc.join(", ")+".");
  parts.push(r.flags.length?`Flags: ${r.flags.map(f=>f.label).join(", ")}.`:"No risk language detected.");
  return parts.join(" ");
}
function actions(level,flags){
  const f=new Set(flags.map(x=>x.flag));
  if(level==="high") return ["Contact client today (residential: in person within the hour)","Complete C-SSRS screener and safety plan","Document contact; acknowledge alert in dashboard"];
  if(level==="moderate"){const a=["Primary clinician review within 24 hours"];if(f.has("relapse"))a.push("Discuss use non-judgmentally; update relapse-prevention plan; overdose/naloxone education");if(f.has("cravings"))a.push("Review craving coping plan (urge surfing, sponsor call, HALT)");if(f.has("isolation"))a.push("Encourage peer/meeting connection; consider check-in call");if(f.has("hopelessness")||f.has("phq9_modsevere"))a.push("Re-assess depression at next session");if(f.has("gad7_severe"))a.push("Assess anxiety and sleep; consider psychiatry consult");return a;}
  return ["Routine review at weekly treatment team meeting"];
}
const SYS=`You are a clinical documentation assistant for Numa Recovery Centers, an addiction treatment program. Analyze ONE client check-in conversation for the treating clinician.
Return ONLY valid JSON with this shape:
{"sentiment_score": number from -1 (very negative) to 1 (very positive),
 "sentiment_label": "Very negative"|"Negative"|"Neutral"|"Positive"|"Very positive",
 "risk_level": "low"|"moderate"|"high",
 "flags": [{"flag":"suicidal_ideation"|"self_harm"|"overdose"|"relapse"|"cravings"|"hopelessness"|"isolation"|"other","evidence":"exact short quote from the CLIENT"}],
 "summary": "3 sentences max, factual, clinical tone, no diagnosis",
 "strengths": "1 sentence on protective factors (gratitude, connection, coping skills used)"}
Use the risk protocol in the reference material. Quote evidence verbatim from client messages only. If there is no risk language, return an empty flags array. Do not invent facts.`;
async function analyze(session,opts={}){
  const r=rules(session); const text=clientText(session); const lex=lexSentiment(text);
  let out={sentiment:{score:lex,label:label(lex)},riskLevel:r.level,flags:r.flags.slice(),summary:offlineSummary(session,r,lex),strengths:"",provider:"offline",sources:[]};
  const ctx=RAG.search("risk escalation protocol relapse suicidal "+text.slice(0,400),3,{audience:"clinician"});
  out.sources=ctx.map(c=>({id:c.chunk.id,title:c.chunk.title}));
  const scores=[];if(session.phq9&&session.phq9.complete)scores.push(`PHQ-9 total ${session.phq9.total} (${session.phq9.band}); item 9 = ${session.phq9.answers[8]}`);else if(session.phq9)scores.push(`PHQ-2/partial PHQ-9 answers: ${session.phq9.answers.join(",")}`);if(session.gad7)scores.push(`GAD-7 ${session.gad7.complete?"total "+session.gad7.total+" ("+session.gad7.band+")":"partial: "+session.gad7.answers.join(",")}`);if(session.craving!=null)scores.push(`Craving ${session.craving}/10`);
  const transcript=(session.messages||[]).map(m=>(m.role==="user"?"CLIENT: ":"ASSISTANT: ")+m.content).join("\n").slice(-6000);
  const user=`Reference material:\n${ctx.map((c,i)=>`[S${i+1}] ${c.chunk.title}: ${c.chunk.text}`).join("\n\n")}\n\nScreener results (computed by code, do not recompute): ${scores.join("; ")||"none"}\n\nConversation:\n${transcript}`;
  if(text.trim().length>0){
    const res=await LLM.chat(SYS,[{role:"user",content:user}],{json:true,maxWaitFree:opts.maxWaitFree||0,onWait:opts.onWait});
    const j=LLM.parseJSON(res.text);
    if(j&&typeof j==="object"){
      out.provider=res.provider;
      if(typeof j.sentiment_score==="number"&&isFinite(j.sentiment_score)){const sc=Math.max(-1,Math.min(1,j.sentiment_score));out.sentiment={score:sc,label:label(sc),lexicon:lex};}
      if(j.summary) out.summary=String(j.summary).slice(0,700);
      if(j.strengths) out.strengths=String(j.strengths).slice(0,300);
      const ml=["low","moderate","high"].includes(j.risk_level)?j.risk_level:"low";
      (j.flags||[]).forEach(f=>{if(!f||!f.flag)return;const ev=String(f.evidence||"").slice(0,220);if(out.flags.find(x=>x.flag===f.flag)){const ex=out.flags.find(x=>x.flag===f.flag);ex.by="rule+AI";return;}const lv=["suicidal_ideation","self_harm","overdose"].includes(f.flag)?"high":"moderate";out.flags.push({flag:f.flag,label:f.flag.replace(/_/g," ").replace(/^./,c=>c.toUpperCase()),level:lv,evidence:ev,by:"AI"});});
      out.modelRisk=ml; out.riskLevel=Safety.maxLevel(r.level,ml);
      out.flags.forEach(f=>{if(f.by==="AI")out.riskLevel=Safety.maxLevel(out.riskLevel,f.level);});
    }
  }
  out.ruleRisk=r.level; out.actions=actions(out.riskLevel,out.flags); out.analyzedAt=new Date().toISOString();
  return out;
}
function offline(session){const r=rules(session);const lex=lexSentiment(clientText(session));return {sentiment:{score:lex,label:label(lex)},riskLevel:r.level,ruleRisk:r.level,flags:r.flags,summary:offlineSummary(session,r,lex),strengths:"",provider:"offline",sources:[],actions:actions(r.level,r.flags),analyzedAt:new Date().toISOString()};}
window.Analysis={analyze,offline,rules,lexSentiment,label,actions};
})();
