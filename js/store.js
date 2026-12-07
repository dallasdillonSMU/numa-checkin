/* Persistence: browser localStorage, seeded with SYNTHETIC demo clients on first load.
   Real deployment would replace this with an encrypted, HIPAA/Part 2-compliant backend. */
(function(){
const KEY="numa_checkin_demo_v1";
let db=null;
function load(){if(db)return db;try{db=JSON.parse(localStorage.getItem(KEY)||"null");}catch(e){db=null;}if(!db||!db.clients){db=Seed.build();persist();}return db;}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(db));}catch(e){console.warn("storage failed",e);}}
function reset(){db=Seed.build();persist();return db;}
function uid(p){return p+"-"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
function client(id){return load().clients.find(c=>c.id===id);}
function sessionsFor(id){return load().sessions.filter(s=>s.clientId===id).sort((a,b)=>a.startedAt.localeCompare(b.startedAt));}
function session(id){return load().sessions.find(s=>s.id===id);}
function upsertSession(s){const d=load();const i=d.sessions.findIndex(x=>x.id===s.id);if(i>=0)d.sessions[i]=s;else d.sessions.push(s);persist();}
function addClient(c){load().clients.push(c);persist();return c;}
function addAlert(a){const d=load();const ex=d.alerts.find(x=>x.sessionId===a.sessionId&&x.level===a.level&&x.status==="open");if(ex){if(!ex.reason.includes(a.reason)){ex.reason+="; "+a.reason;persist();}return;}d.alerts.push(Object.assign({id:uid("AL"),created:new Date().toISOString(),status:"open"},a));persist();}
function ackAlert(id,by,note){const a=load().alerts.find(x=>x.id===id);if(a){a.status="acknowledged";a.ackBy=by;a.ackAt=new Date().toISOString();a.note=note||"";persist();}}
function latest(id){const s=sessionsFor(id);return s[s.length-1];}
function riskOf(clientId){const s=sessionsFor(clientId).filter(x=>x.analysis);const recent=s.slice(-3);let lv="low";recent.forEach(x=>lv=Safety.maxLevel(lv,x.analysis.riskLevel));if(load().alerts.some(a=>a.clientId===clientId&&a.status==="open"))lv=Safety.maxLevel(lv,load().alerts.filter(a=>a.clientId===clientId&&a.status==="open").reduce((m,a)=>Safety.maxLevel(m,a.level),"low"));return lv;}
function exportJSON(){return JSON.stringify(load(),null,2);}
window.Store={load,persist,reset,uid,client,sessionsFor,session,upsertSession,addClient,addAlert,ackAlert,latest,riskOf,exportJSON,KEY};
})();
