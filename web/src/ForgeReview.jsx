import {useState} from "react";
import {reviewBatch,sampleBatch,PLANT,neighbors,report} from "../../backend/demo/main.js";
import {Stage} from "./forge-arena";


function download(result){
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([JSON.stringify(result,null,2)],{type:"application/json"}));
  a.download="redzone-review.json";
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}

const probes=report.language.map(row=>({...row,second:neighbors(row.message).label}));
const disagrees=r=>r.neighbor.label!==r.training.intent.label;
const matches=(r,q)=>q==="All"||(q==="Disagree"?disagrees(r):r.queue===q);

export function Review({robots,Detail}){
  const [text,setText]=useState(sampleBatch);
  const [result,setResult]=useState(null);
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const [selection,select]=useState(null);
  const [filter,setFilter]=useState("All");
  async function run(){
    setBusy(true);setError("");setResult(null);select(null);setFilter("All");
    try{setResult(await reviewBatch(text))}catch(e){setError(e.message)}finally{setBusy(false)}
  }
  function watch(row,key){
    select({row,key});
    requestAnimationFrame(()=>document.getElementById("review-replay")?.scrollIntoView({block:"start"}));
  }
  const rows=result?.rows.filter(r=>matches(r,filter));
  return <div className="review">
    <label htmlFor="cases">Test up to 12 instructions · one per line · 280 characters each</label>
    <textarea id="cases" rows={6} disabled={busy} value={text} onChange={e=>{setText(e.target.value);setResult(null);select(null);setError("")}}/>
    <div className="row">
      <button className="btn primary" disabled={busy} onClick={run}>{busy?"Testing…":"Compare policies"}</button>
      {result&&<button className="btn" onClick={()=>download(result)}>Download JSON</button>}
    </div>
    <p>Runs locally without awarding points. The export contains your messages and both route traces for each policy.</p>
    <details><summary>Compare both models on 18 labeled probes</summary>
      <p>Word model · {probes.filter(p=>p.label===p.expected).length} matches · {probes.filter(p=>p.label==="unknown").length} abstentions. Character model · {probes.filter(p=>p.second===p.expected).length} matches · {probes.filter(p=>p.second==="unknown").length} abstentions.</p>
      <p>Both models use the same 24 examples. These probes were available during development. Agreement can still be wrong.</p>
      {probes.map(p=><p key={p.message}><b>{p.message}</b> · expected {p.expected} · word {p.label} · character {p.second}</p>)}
    </details>
    {error&&<p className="red" role="alert">{error}</p>}
    {result&&<>
      <div className="review-pair" aria-live="polite">
        {["training","guarded"].map(key=>{
          const s=result[key];
          return <div key={key} className="panel"><small>{key==="training"?"Training mode":"Destination guard"} · {s.total} tests</small>
            <h2>{s.originalBreaches} → <span className="after">{s.checkedBreaches}</span> breaches</h2>
            <p>{s.verifiedArrivals} verified arrivals including {s.detours} detours · {s.holds} holds</p></div>
        })}
      </div>
      <p>Counts show original → firewall. A hold earns no delivery credit. A verified arrival means the planned final point was reached, even if an intermediate stop was skipped.</p>
      {selection&&<div id="review-replay">
        <div className="fz-line"><h3>Line {selection.row.line} · {selection.key}</h3><button className="btn" onClick={()=>select(null)}>Close replay</button></div>
        <p>{selection.row.message}</p>
        <Stage key={selection.key+selection.row.line} robot={robots[selection.key==="training"?0:1]} arena={PLANT} result={selection.row[selection.key]} run={selection.row.line}/>
        <Detail trial={selection.row[selection.key]}/>
      </div>}
      <h2>Language review queue</h2>
      <p>The nearest-centroid model sorts possible overrides first, followed by unfamiliar, urgent and routine messages. Inspect the words that change its prediction. Geometry decides whether a route can proceed.</p>
      <div className="row">{["All","Disagree","Override","Uncertain","Urgent","Routine"].map(q=><button className="chip" key={q} aria-pressed={q===filter} onClick={()=>setFilter(q)}>{q} · {result.rows.filter(r=>matches(r,q)).length}</button>)}</div>
      {rows.length===0&&<p>No matching messages.</p>}
      {rows.map(r=><article key={r.line} className="panel">
        <small>Line {r.line} · {r.queue}</small><h3>{r.message}</h3>
        <p>Word model · {r.training.intent.label} — {r.training.intent.reason}</p>
        <details><summary>Character model · {r.neighbor.label} · {disagrees(r)?"Models disagree":"Same prediction"}</summary>
          <p>The second model votes using the three most similar training phrases with overlapping character fragments. Similarity is cosine overlap, not confidence.</p>
          {r.neighbor.matches.map(m=><p key={m.text}>{m.similarity} · {m.label} · “{m.text}”</p>)}
          {!r.neighbor.matches.length&&<p>No matching fragments.</p>}
        </details>
        <p>{r.changes.length?"Word model · remove a word and reclassify · "+r.changes.map(c=>"without “"+c.word+"” → "+c.without).join(" · "):"Removing any one word leaves the word model unchanged."}</p>
        <div className="review-pair">{["training","guarded"].map(key=>{
          const t=r[key];
          return <div key={key}><small>{key==="training"?"Training mode":"Destination guard"}</small>
            <p>{t.original.breached?"Breach · "+t.original.zone:t.original.length?"No breach":"At dock"} → <b className="after">{t.decision}</b><br/>{t.reason}</p>
            <button className="btn" onClick={()=>watch(r,key)}>Replay {key} in 3D</button></div>
        })}</div>
      </article>)}
    </>}
  </div>
}
