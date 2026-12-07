/* Client-side retrieval (BM25) over the knowledge base. No server needed. */
(function(){
const STOP=new Set("a an the and or but if of to in on at for with by from as is are was were be been being it its this that these those i me my we our you your he she they them their do does did have has had not no so than then there here what which who whom how when where why can could should would will just about into over under very more most also any each other some such only own same too s t don now".split(" "));
const SYN={suicide:["suicidal","988","crisis","die","dead"],suicidal:["suicide","988","crisis"],kill:["suicide","crisis"],craving:["cravings","urge","relapse"],cravings:["craving","urge","relapse"],urge:["craving","urges"],drink:["alcohol","relapse","use"],drank:["alcohol","relapse","use"],used:["relapse","use"],relapse:["relapsed","craving","use"],anxious:["anxiety","gad","worry"],anxiety:["anxious","gad"],depressed:["depression","phq","hopeless"],depression:["phq","depressed"],lonely:["isolation","connection","alone"],alone:["isolation","lonely"],tenth:["step","inventory","10th"],inventory:["step","tenth","nightly"],insurance:["ppo","admissions"],phone:["call","contact"],score:["scoring","severity"],resentful:["resentment"],resentment:["resentful"],afraid:["fear"],fear:["afraid"],sorry:["apology","amends"],apology:["amends"],overdose:["naloxone","911"]};
function tok(s){return (s||"").toLowerCase().replace(/[^a-z0-9\-\s]/g," ").split(/\s+/).map(w=>w.replace(/^-+|-+$/g,"")).filter(w=>w&&!STOP.has(w)).map(stem);}
function stem(w){if(w.length>4&&w.endsWith("ing"))return w.slice(0,-3);if(w.length>3&&w.endsWith("es"))return w.slice(0,-2);if(w.length>3&&w.endsWith("s")&&!w.endsWith("ss"))return w.slice(0,-1);if(w.length>4&&w.endsWith("ed"))return w.slice(0,-2);return w;}
const chunks=[];
(window.KB_DOCS||[]).forEach(d=>{d.text.split(/\n\s*\n/).forEach((p,i)=>{p=p.trim();if(!p)return;const t=tok(d.title+" "+p);chunks.push({id:d.id+"#"+(i+1),doc:d.id,title:d.title,source:d.source,url:d.url,audience:d.audience,text:p,tokens:t,len:t.length});});});
const N=chunks.length, avg=chunks.reduce((a,c)=>a+c.len,0)/Math.max(1,N), df={};
chunks.forEach(c=>{new Set(c.tokens).forEach(w=>df[w]=(df[w]||0)+1);c.tf={};c.tokens.forEach(w=>c.tf[w]=(c.tf[w]||0)+1);});
function idf(w){const n=df[w]||0;return Math.log(1+(N-n+0.5)/(n+0.5));}
function search(q,k=4,opts={}){
  let qt=tok(q); const extra=[]; qt.forEach(w=>{(SYN[w]||[]).forEach(s=>extra.push(stem(s)));});
  const terms=[...qt.map(w=>[w,1]),...extra.map(w=>[w,0.5])];
  const k1=1.4,b=0.75;
  let res=chunks.filter(c=>!opts.audience||c.audience==="both"||c.audience===opts.audience).map(c=>{let s=0;terms.forEach(([w,wt])=>{const f=c.tf[w];if(f)s+=wt*idf(w)*(f*(k1+1))/(f+k1*(1-b+b*c.len/avg));});return {chunk:c,score:s};}).filter(r=>r.score>0).sort((a,b)=>b.score-a.score);
  // diversity: at most 2 chunks per document
  const per={},out=[];for(const r of res){per[r.chunk.doc]=(per[r.chunk.doc]||0)+1;if(per[r.chunk.doc]<=2)out.push(r);if(out.length>=k)break;}
  return out;
}
window.RAG={search,chunks,docs:window.KB_DOCS,tokenize:tok};
})();
