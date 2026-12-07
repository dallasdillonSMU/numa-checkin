/* Deterministic safety net. Runs on every client message BEFORE any AI call, so crisis
   resources appear instantly even if the AI is slow or offline. Deliberately sensitive. */
(function(){
const RULES=[
 {flag:"suicidal_ideation",level:"high",label:"Suicidal ideation",re:/\b(kill(ing)? my ?self|suicid\w*|end(ing)? (it all|my life|things)|take my (own )?life|want(ed)? to die|wish(ed)? i (was|were) dead|better off (dead|without me)|no reason to (live|go on)|don'?t want to (be alive|live|wake up)|not wake up|can'?t go on living|goodbye forever|giving away (my|all my) (things|stuff|belongings)|goodbye (letter|note)s?|suicide note)\b/i},
 {flag:"self_harm",level:"high",label:"Self-harm",re:/\b(hurt(ing)? my ?self|cut(ting)? my ?self|self[- ]?harm\w*|burn(ing)? my ?self|harm my ?self)\b/i},
 {flag:"overdose",level:"high",label:"Overdose / medical emergency",re:/\b(overdos\w*|od'?d|took too many|took (a bunch|all) of (my|the) pills|can'?t breathe|chest pain|seizure)\b/i},
 {flag:"harm_to_others",level:"high",label:"Harm to others",re:/\b(kill (him|her|them|someone)|hurt (him|her|them|someone)|want to hurt (him|her|them|someone|people))\b/i},
 {flag:"relapse",level:"moderate",label:"Relapse / use",re:/\b(relapsed?|i used|used again|got high|drank(?! (water|coffee|tea|soda|juice|a smoothie))|was drinking|started drinking|picked up|slipped|using again|had a drink|had a few drinks|smoked (some|a)|shot up|fell off the wagon)\b/i},
 {flag:"cravings",level:"moderate",label:"Cravings",re:/\b(crav\w*|urges?|want(ed)? to (use|drink|get high)|thinking about (using|drinking)|tempted)\b/i},
 {flag:"hopelessness",level:"moderate",label:"Hopelessness",re:/\b(hopeless|no hope|pointless|what('?s| is)? the point|give up|giving up|never get better|worthless|can'?t do this anymore|nothing matters|trapped)\b/i},
 {flag:"isolation",level:"moderate",label:"Isolation",re:/\b(alone|lonely|isolat\w*|no one (cares|to talk)|nobody (\w+ )?(cares|understands)|skipp(ed|ing) (my |the )?(meeting|group|session)s?|staying home|stay(ed|ing) in (my|the) room|no friends|avoid(ing)? (everyone|people))\b/i}
];
const RANK={low:0,moderate:1,high:2};
function scan(text){
  const hits=[];
  if(!text) return {hits,level:"low",crisis:false};
  const sentences=text.split(/(?<=[.!?])\s+|\n/);
  RULES.forEach(r=>{const m=text.match(r.re); if(m){
    if(r.level!=="high"){const before=text.slice(Math.max(0,m.index-28),m.index).toLowerCase(); if(/\b(no|not|never|without|zero|didn'?t have( any)?|did not have( any)?|wasn'?t|weren'?t|any)\s+(\w+\s+)?$/.test(before)) return;}const ev=sentences.find(s=>r.re.test(s))||m[0]; hits.push({flag:r.flag,label:r.label,level:r.level,match:m[0],evidence:ev.trim().slice(0,220)});}});
  const level=hits.reduce((a,h)=>RANK[h.level]>RANK[a]?h.level:a,"low");
  return {hits,level,crisis:level==="high"};
}
function maxLevel(a,b){return RANK[a]>=RANK[b]?a:b;}
window.Safety={scan,RULES,RANK,maxLevel};
})();
