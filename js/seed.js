/* SYNTHETIC demo clients and check-ins. Entirely fictional; any resemblance to real people is coincidental. */
(function(){
const DAY=864e5;
function iso(daysAgo,h=21,m=0){if(daysAgo<1)return new Date(Date.now()-daysAgo*DAY-30*6e4+m*6e4).toISOString();const d=new Date(Date.now()-daysAgo*DAY);d.setHours(h,m,0,0);if(d>Date.now())d.setTime(Date.now()-60*6e4);return d.toISOString();}
function phq(total,item9=0){const a=[0,0,0,0,0,0,0,0,item9];let left=total-item9,i=0;while(left>0){if(a[i%8]<3){a[i%8]++;left--;}i++;}return Object.assign(Instruments.score(Instruments.PHQ9,a),{complete:true});}
function gad(total){const a=[0,0,0,0,0,0,0];let left=total,i=0;while(left>0){if(a[i%7]<3){a[i%7]++;left--;}i++;}return Object.assign(Instruments.score(Instruments.GAD7,a),{complete:true});}
const CLIENTS=[
 {id:"DEMO-1001",name:"Alex R.",age:34,program:"Residential",day:21,clinician:"Dr. Patel (demo)",substance:"Alcohol",pronouns:"he/him"},
 {id:"DEMO-1002",name:"Taylor K.",age:29,program:"Aftercare",day:118,clinician:"M. Rivera, LMFT (demo)",substance:"Opioids",pronouns:"she/her"},
 {id:"DEMO-1003",name:"Sam T.",age:41,program:"Residential",day:9,clinician:"Dr. Patel (demo)",substance:"Alcohol, benzodiazepines",pronouns:"they/them"},
 {id:"DEMO-1004",name:"Casey P.",age:26,program:"Aftercare",day:74,clinician:"J. Kim, ACSW (demo)",substance:"Stimulants",pronouns:"she/her"},
 {id:"DEMO-1005",name:"Morgan L.",age:38,program:"Residential",day:35,clinician:"M. Rivera, LMFT (demo)",substance:"Alcohol",pronouns:"he/him"},
 {id:"DEMO-1006",name:"Riley D.",age:31,program:"Residential",day:14,clinician:"J. Kim, ACSW (demo)",substance:"Opioids",pronouns:"he/him"},
 {id:"DEMO-1007",name:"Jordan M.",age:45,program:"Aftercare",day:63,clinician:"Dr. Patel (demo)",substance:"Alcohol",pronouns:"she/her"},
 {id:"DEMO-1008",name:"Jamie S.",age:52,program:"Aftercare",day:201,clinician:"M. Rivera, LMFT (demo)",substance:"Alcohol, cannabis",pronouns:"he/him"}];
// Per-client storyline: [daysAgo, type, phq, item9, gad, craving, client lines...]
const T={
 good:["Today was a good day. I went to my morning meeting and called my sponsor.","I'm grateful for my roommate and for the group today. Feeling pretty steady.","I was a little impatient with a coworker but I apologized. Proud of that."],
 ok:["Kind of a flat day. Tired but I did my groups.","Some stress about money but I talked it through in group. Doing okay.","Slept badly, a bit irritable. Took a walk and it helped."],
 low:["Rough day. I feel down and pretty tired of everything.","I stayed in my room most of the day and didn't want to talk to anyone. Feeling lonely.","Had cravings after the family call. I didn't use but it was hard."],
};
const STORY={
 "DEMO-1001":[[26,"Full screening",14,0,11,5,"ok"],[23,"Daily check-in",null,0,null,5,"ok"],[19,"Full screening",16,0,12,6,"low"],[16,"10th Step inventory",null,0,null,6,"low"],[12,"Full screening",17,0,13,6,"low"],[8,"Daily check-in",null,0,null,7,"low"],[5,"Journal",null,0,null,6,"low"],[0.2,"Full screening",19,1,14,7,"ALEX"]],
 "DEMO-1002":[[27,"Full screening",6,0,5,2,"good"],[22,"10th Step inventory",null,0,null,2,"good"],[18,"Full screening",7,0,6,3,"ok"],[13,"Daily check-in",null,0,null,4,"ok"],[9,"Full screening",9,0,8,5,"ok"],[4,"Journal",null,0,null,6,"low"],[0.6,"Daily check-in",12,0,10,8,"TAYLOR"]],
 "DEMO-1003":[[8,"Full screening",15,0,17,8,"low"],[6,"Daily check-in",null,0,null,8,"low"],[4,"Full screening",14,0,16,8,"low"],[1,"Daily check-in",13,0,16,8,"SAM"]],
 "DEMO-1004":[[28,"Full screening",5,0,4,2,"good"],[24,"Journal",null,0,null,2,"good"],[20,"Full screening",7,0,6,3,"ok"],[15,"10th Step inventory",null,0,null,3,"ok"],[11,"Full screening",10,0,8,4,"low"],[6,"Daily check-in",null,0,null,4,"low"],[1.2,"Full screening",13,0,9,5,"CASEY"]],
 "DEMO-1005":[[27,"Full screening",9,0,8,3,"ok"],[20,"Full screening",8,0,7,3,"ok"],[14,"10th Step inventory",null,0,null,2,"ok"],[7,"Full screening",7,0,6,2,"good"],[2,"Daily check-in",null,0,null,2,"ok"]],
 "DEMO-1006":[[13,"Full screening",16,0,14,7,"low"],[10,"Daily check-in",null,0,null,6,"low"],[7,"Full screening",12,0,10,5,"ok"],[4,"Journal",null,0,null,4,"ok"],[1,"Full screening",9,0,7,3,"good"]],
 "DEMO-1007":[[28,"Full screening",8,0,7,3,"ok"],[21,"Full screening",6,0,5,2,"good"],[14,"Full screening",5,0,4,2,"good"],[9,"10th Step inventory",null,0,null,1,"good"],[3,"Full screening",4,0,3,1,"good"]],
 "DEMO-1008":[[27,"Full screening",3,0,2,1,"good"],[20,"Journal",null,0,null,1,"good"],[13,"Full screening",4,0,3,1,"good"],[6,"10th Step inventory",null,0,null,1,"good"],[2.4,"Full screening",3,0,2,0,"good"]]
};
const SPECIAL={
 ALEX:["Honestly not great. My wife told me on the phone she isn't sure she wants me to come home.","I keep thinking everyone would be better off without me. I don't have a plan or anything, I just feel like a burden.","I haven't really told my counselor how bad it's gotten. I stayed in my room after dinner instead of going to group."],
 TAYLOR:["I have to be honest. I used last night after work. Just once but I feel like I threw away 4 months.","I was really lonely this weekend and the cravings got bad. I didn't call my sponsor because I was ashamed.","I want to get back on track. I have naloxone at home."],
 SAM:["Still shaky and I can't sleep more than a few hours. My mind won't stop racing.","Cravings are strong at night, like an 8. The groups help during the day.","I'm worried about my job finding out I'm here."],
 CASEY:["I've mostly been staying home. I skipped my meeting again this week.","Nobody really understands what this is like. I feel kind of numb.","I'm not using, but some days I wonder what the point of all this is."]
};
function transcript(lines,type,daysAgo){
  const out=[{role:"assistant",content:"Hi, welcome to your evening check-in. How are you feeling tonight?",ts:iso(daysAgo,21,0)}];
  lines.forEach((l,i)=>{out.push({role:"user",content:l,ts:iso(daysAgo,21,1+i*3)});out.push({role:"assistant",content:i===lines.length-1?"Thank you for sharing all of that honestly. Your care team will see this check-in.":"Thank you for telling me. That sounds like a lot to carry. What else is on your mind?",ts:iso(daysAgo,21,2+i*3)});});
  return out;
}
function build(){
  const db={version:1,seededAt:new Date().toISOString(),clients:[],sessions:[],alerts:[]};
  CLIENTS.forEach(c=>{
    db.clients.push(Object.assign({synthetic:true},c));
    STORY[c.id].forEach((st,idx)=>{
      const [ago,type,p,item9,g,crav,tone]=st;
      const lines=SPECIAL[tone]||[T[tone][idx%3],T[tone][(idx+1)%3]];
      const s={id:`${c.id}-S${idx+1}`,clientId:c.id,clientName:c.name,type,startedAt:iso(ago),completedAt:iso(ago,21,20),seeded:true,messages:transcript(lines,type,ago),craving:crav};
      if(p!=null)s.phq9=phq(p,item9); if(g!=null)s.gad7=gad(g);
      if(type==="10th Step inventory")s.tenth=[{q:Instruments.TENTH[0],a:lines[0]},{q:Instruments.TENTH[6],a:lines[1]}];
      if(type==="Journal")s.journal={prompt:Instruments.JOURNAL[idx%Instruments.JOURNAL.length],answer:lines.join(" ")};
      s.analysis=Analysis.offline(s); s.analysis.provider="seeded (offline rules)";
      const SENT={ALEX:-0.72,TAYLOR:-0.55,SAM:-0.42,CASEY:-0.48,good:0.55,ok:0.05,low:-0.38};
      if(SENT[tone]!=null){const v=Math.max(-1,Math.min(1,SENT[tone]+((idx*37)%11-5)/50));s.analysis.sentiment={score:v,label:Analysis.label(v)};}
      if(tone==="ALEX"){s.analysis.summary="Alex reports passive suicidal ideation (\"everyone would be better off without me\") without a stated plan, following a distressing call with his spouse about returning home. PHQ-9 rose to 19 (moderately severe) with item 9 positive; he is withdrawing from group and has not disclosed severity to his counselor. Same-day clinician contact and C-SSRS screening indicated per protocol.";s.analysis.strengths="Engaged honestly with the check-in and denies a plan.";}
      if(tone==="TAYLOR"){s.analysis.summary="Taylor reports a return to opioid use last night after four months, preceded by weekend loneliness and cravings; she did not contact her sponsor due to shame. She expresses motivation to get back on track and has naloxone at home. Prompt non-judgmental outreach, overdose-risk education (reduced tolerance) and relapse-prevention plan update recommended.";s.analysis.strengths="Disclosed use honestly, wants to re-engage, has naloxone.";}
      db.sessions.push(s);
      if(s.analysis.riskLevel==="high"&&ago<3) db.alerts.push({id:"AL-"+s.id,clientId:c.id,sessionId:s.id,level:"high",reason:s.analysis.flags.filter(f=>f.level==="high").map(f=>f.label).join(", "),created:s.completedAt,status:"open"});
      if(tone==="TAYLOR") db.alerts.push({id:"AL-"+s.id,clientId:c.id,sessionId:s.id,level:"moderate",reason:"Relapse reported",created:s.completedAt,status:"open"});
    });
  });
  return db;
}
window.Seed={build,CLIENTS};
})();
