/* Model access with graceful degradation.
   Order: (1) Google Gemini if a key is set in Settings (kept only in this browser),
          (2) free keyless community endpoint (Pollinations.ai, OpenAI-compatible),
          (3) offline rule-based engine (always works, labelled "Offline"). */
(function(){
const DEF={provider:"auto",geminiKey:"",geminiModel:"gemini-flash-latest",timeoutMs:22000};
function settings(){try{const stored=JSON.parse(localStorage.getItem("numa_ai_settings")||"{}");if(stored&&typeof stored==="object"&&!String(stored.geminiKey||"").trim())delete stored.geminiKey;return Object.assign({},DEF,(window.APP_CONFIG||{}),stored);}catch(e){return Object.assign({},DEF,(window.APP_CONFIG||{}));}}
function save(s){localStorage.setItem("numa_ai_settings",JSON.stringify(s));}
function withTimeout(p,ms){return Promise.race([p,new Promise((_,rej)=>setTimeout(()=>rej(new Error("timeout after "+ms+"ms")),ms))]);}
async function gemini(sys,messages,s,json){
  const url=`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(s.geminiModel)}:generateContent?key=${encodeURIComponent(s.geminiKey)}`;
  const body={systemInstruction:{parts:[{text:sys}]},contents:messages.map(m=>({role:m.role==="assistant"?"model":"user",parts:[{text:m.content}]})),generationConfig:{temperature:json?0.2:0.7,maxOutputTokens:json?900:400}};
  if(json) body.generationConfig.responseMimeType="application/json";
  const r=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
  if(!r.ok) throw new Error("Gemini HTTP "+r.status);
  const d=await r.json(); const t=d?.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("")||"";
  if(!t.trim()) throw new Error("Gemini empty response"); return t;
}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let freeCooldownUntil=+(sessionStorage.getItem("numa_free_cd")||0); // keyless tier: ~1 reply per 45 s per IP from browsers
async function pollinations(sys,messages,s,json){
  const body={model:"openai",messages:[{role:"system",content:sys},...messages],temperature:json?0.2:0.7,private:true,referrer:"numa-checkin-prototype"};
  if(json) body.response_format={type:"json_object"};
  const r=await fetch("https://text.pollinations.ai/openai",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
  if(!r.ok){let b="";try{b=(await r.text()).slice(0,200);}catch(e){}const m=b.match(/Retry after (\d+)s/i);freeCooldownUntil=Date.now()+(m?(+m[1]+1)*1000:45000);if(r.status!==402&&r.status!==429)freeCooldownUntil=Date.now()+10000;throw new Error("Free LLM HTTP "+r.status+" "+b);}
  freeCooldownUntil=Date.now()+46000;
  const d=await r.json(); const t=d?.choices?.[0]?.message?.content||"";
  if(!t.trim()) throw new Error("Free LLM empty response"); return t;
}
function freeWait(){try{sessionStorage.setItem("numa_free_cd",freeCooldownUntil);}catch(e){}return Math.max(0,freeCooldownUntil-Date.now());}
const status={last:null,errors:[]};
async function chat(sys,messages,{json=false,maxWaitFree=0,onWait=null}={}){
  const s=settings(); const order=[];
  if(s.provider==="offline") return {text:null,provider:"offline"};
  if((s.provider==="auto"||s.provider==="gemini")&&s.geminiKey) order.push(["Gemini",gemini]);
  if(s.provider==="auto"||s.provider==="free") order.push(["Free LLM",pollinations]);
  for(const [name,fn] of order){
    if(fn===pollinations&&freeWait()>0){
      if(freeWait()<=maxWaitFree){if(onWait)onWait(Math.ceil(freeWait()/1000));await wait(freeWait());}
      else{status.errors.push({at:new Date().toISOString(),provider:name,error:"skipped: free tier cooling down ("+Math.ceil(freeWait()/1000)+"s)"});continue;}
    }
    try{const t=await withTimeout(fn(sys,messages,s,json),s.timeoutMs); status.last=name; return {text:t,provider:name};}
    catch(e){status.errors.push({at:new Date().toISOString(),provider:name,error:String(e.message||e)}); console.warn(name,"failed:",e);}
  }
  status.last="offline"; return {text:null,provider:"offline"};
}
function parseJSON(t){if(!t)return null;try{return JSON.parse(t);}catch(e){}const m=t.match(/\{[\s\S]*\}/);if(m){try{return JSON.parse(m[0]);}catch(e){}}return null;}
window.LLM={chat,settings,save,parseJSON,status,freeWait,hasKey:()=>!!settings().geminiKey};
})();
