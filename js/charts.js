/* Tiny dependency-free SVG charts (no CDN = nothing to break during a live demo). */
(function(){
function esc(s){return String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));}
function line(series,o={}){
  const W=o.width||640,H=o.height||220,P={l:34,r:12,t:12,b:26};
  const all=series.flatMap(s=>s.points);if(!all.length)return `<p class="muted small">No data yet.</p>`;
  const xs=all.map(p=>+new Date(p.x));let x0=Math.min(...xs),x1=Math.max(...xs);if(x1-x0<864e5){x0-=864e5;x1+=864e5;}
  const y0=o.yMin??Math.min(...all.map(p=>p.y)),y1=o.yMax??Math.max(...all.map(p=>p.y));
  const X=v=>P.l+(+new Date(v)-x0)/(x1-x0)*(W-P.l-P.r),Y=v=>H-P.b-(v-y0)/((y1-y0)||1)*(H-P.t-P.b);
  let g="";
  (o.bands||[]).forEach(b=>{g+=`<rect x="${P.l}" y="${Y(b.to)}" width="${W-P.l-P.r}" height="${Y(b.from)-Y(b.to)}" fill="${b.color}" opacity=".5"/><text x="${W-P.r-4}" y="${Y(b.to)+11}" font-size="9" text-anchor="end" fill="#8a8578">${esc(b.label)}</text>`;});
  (o.ticks||[y0,(y0+y1)/2,y1]).forEach(t=>{g+=`<line x1="${P.l}" x2="${W-P.r}" y1="${Y(t)}" y2="${Y(t)}" stroke="#e8e3d8"/><text x="${P.l-6}" y="${Y(t)+4}" font-size="10" text-anchor="end" fill="#8a8578">${t}</text>`;});
  if(o.zero!=null)g+=`<line x1="${P.l}" x2="${W-P.r}" y1="${Y(o.zero)}" y2="${Y(o.zero)}" stroke="#b9b2a2" stroke-dasharray="4 3"/>`;
  const days=Math.round((x1-x0)/864e5);[0,.5,1].forEach(f=>{const t=x0+f*(x1-x0);const d=new Date(t);g+=`<text x="${P.l+f*(W-P.l-P.r)}" y="${H-8}" font-size="10" text-anchor="${f==0?"start":f==1?"end":"middle"}" fill="#8a8578">${d.toLocaleDateString(undefined,{month:"short",day:"numeric"})}</text>`;});
  series.forEach(s=>{const pts=s.points.slice().sort((a,b)=>new Date(a.x)-new Date(b.x));if(!pts.length)return;
    if(s.bars){pts.forEach(p=>{const bw=Math.max(4,(W-P.l-P.r)/Math.max(days,1)*0.5);g+=`<rect x="${X(p.x)-bw/2}" y="${Y(p.y)}" width="${bw}" height="${H-P.b-Y(p.y)}" fill="${s.color}" opacity=".75"><title>${esc(s.name)}: ${p.y}</title></rect>`;});return;}
    g+=`<polyline fill="none" stroke="${s.color}" stroke-width="2.5" stroke-linejoin="round" points="${pts.map(p=>X(p.x)+","+Y(p.y)).join(" ")}"/>`;
    pts.forEach(p=>{g+=`<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="${p.hot?6:4}" fill="${p.hot?"#b42318":s.color}" stroke="#fff" stroke-width="1.5"><title>${esc(s.name)}: ${typeof p.y==="number"?Math.round(p.y*100)/100:p.y} · ${new Date(p.x).toLocaleDateString()}</title></circle>`;});});
  const leg=`<div class="legend">${series.map(s=>`<span><i style="background:${s.color}"></i>${esc(s.name)}</span>`).join("")}${o.legendExtra||""}</div>`;
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label||"chart")}">${g}</svg>${leg}`;
}
function spark(vals,o={}){const W=o.w||90,H=o.h||24;if(vals.length<2)return "";const mn=o.min??-1,mx=o.max??1;const pts=vals.map((v,i)=>`${i/(vals.length-1)*(W-4)+2},${H-2-(v-mn)/(mx-mn)*(H-4)}`).join(" ");const last=vals[vals.length-1];const col=last<=-0.3?"#b42318":last<0.15?"#b54708":"#177245";return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><line x1="0" x2="${W}" y1="${H/2}" y2="${H/2}" stroke="#e3ded3"/><polyline fill="none" stroke="${col}" stroke-width="2" points="${pts}"/></svg>`;}
window.Charts={line,spark,esc};
})();
