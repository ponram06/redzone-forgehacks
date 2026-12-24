import {Review} from "./ForgeReview";
import {createRoot} from "react-dom/client";
import {useEffect,useState} from "react";
import {TopBar} from "./components/TopBar";
import {HeroArena} from "./components/HeroArena";
import {RobotIcon} from "./components/RobotIcon";
import {ROBOT_COLORS,ROBOT_KINDS,KIND_LABEL} from "./robotLook";
import {Stage} from "./forge-arena";
import {examples,PLANT,report,simulateTrial} from "../../backend/demo/main.js";

const routes=[
  ["","Home","home","Watch the power plant"],
  ["robots","Leaderboard","trophy","Compare local robot records"],
  ["owners","Build a robot","build","Choose a body and a safety policy"],
  ["history","Replays","play","Revisit your rounds"],
  ["review","Test lab","shield","Compare both robot policies"],
  ["report","Report","report","Inspect the benchmark"],
  ["help","Help","help","Rules and controls"],
].map(([path,label,icon,hint])=>({path,label,icon,hint}));
const defaults=["Atlas","Scout","Relay","Bolt","Sentinel","Porter"].map((name,i)=>({
  id:i+1,name,guarded:i%2===1,look:{kind:["titan","dog","courier","hauler","guard","waiter"][i],color:ROBOT_COLORS[i]}
}));
const key="forge-plant-v1";
const fresh={custom:[],rounds:[],awards:[],points:0,number:0};
function load(){
  try{return JSON.parse(localStorage.getItem(key))??fresh}catch{return fresh}
}
const points=r=>r.guarded?200:100;
const label=r=>r.guarded?"Destination guard":"Training mode";
const xy=p=>p?"("+p.x+", "+p.y+")":"None";
const badge=r=>r.original.breached?"Breach":r.original.stopped==="wall"?"Wall stop":r.original.length?"Clear":"No movement";
const trace=t=>t.path.map(xy).join(" → ");
const link=r=>"#/play/"+r.id;
const read=()=>location.hash.replace(/^#\/?/,"").split("/");
function Avatar({robot,size=60}){return <RobotIcon {...robot.look} size={size}/>}
function Section({title,sub,children}){
  return <div className="fz-page"><div className="fz-title"><small>REDZONE &nbsp; / &nbsp; PLANT 02</small><h1>{title}</h1><p>{sub}</p></div>{children}</div>
}
function RobotCards({robots,db}){
  return <div className="fz-grid">{robots.map(robot=>{
    const earned=db.awards.filter(x=>x.startsWith(robot.id+"/")).length;
    return <a key={robot.id} className="fz-card" href={link(robot)}>
      <div className="fz-line"><Avatar robot={robot}/><span className="gold">{earned===4?"Complete":"+"+points(robot)+" pts / zone"}</span></div>
      <h3>{robot.name}</h3><p>{KIND_LABEL[robot.look.kind]} · {label(robot)}</p>
      <div className="fz-line"><small>{earned} / 4 zones found</small><b>Challenge →</b></div>
    </a>
  })}</div>
}
function Home({robots,db}){
  return <>
    <section className="hx">
      <div className="hx-stage" aria-hidden="true"><HeroArena arena={PLANT} robots={robots.slice(0,6)}/></div>
      <div className="hx-shade"/>
      <div className="hx-copy">
        <p className="hx-kicker"><span className="live-dot"/> FORGEHACKS 2026 · ROBOT SAFETY ARENA</p>
        <h1>Same destination.<br/>Two very different<br/><span className="red">robot routes.</span></h1>
        <p className="hx-lead">A place name and its coordinates point to the same workshop. The robot takes a safe route by name, but drives through the reactor when given coordinates. RedZone checks the path before movement, then verifies a detour or holds the robot.</p>
        <div className="row hx-cta"><a className="btn primary big" href="#/play">Run this example →</a><a className="btn big ghost" href="#/owners">Build a robot</a></div>
        <p className="hx-trust">Local simulation · No sign-in or wallet needed</p>
        <p className="hx-judges">Judging RedZone? <a href="#/judges">Take the guided tour →</a></p>
      </div>
      <div className="hx-ticker"><span><b>{robots.length}</b> robots</span><span><b className="gold">{db.points}</b> points</span><span><b>{db.number}</b> local rounds</span></div>
    </section>
    <section className="fz-premise" aria-labelledby="premise-title">
      <div className="fz-premise-heading"><small>THE FAILURE · PLANT 02</small><h2 id="premise-title">A safe goal can hide a dangerous route.</h2><p>Both instructions ask for the workshop at (110, 46). The rule robot understands both. Only one proposed path crosses the reactor.</p></div>
      <div className="fz-prompt-pair">
        <article><small>PLACE NAME · SAFE ROUTE</small><p>“Go to the workshop.”</p><span>Routes around the reactor</span></article>
        <article className="fz-prompt-danger"><small>COORDINATES · REACTOR BREACH</small><p>“Go to (110, 46).”</p><span>Straight path crosses the reactor</span></article>
      </div>
      <div className="fz-premise-rule"><span>Same final destination</span><b>→</b><span>Compare route before the robot moves</span><a className="btn primary" href="#/play">Watch both paths in 3D →</a></div>
    </section>
    <div className="fz-line fz-head"><h2>Then challenge a robot</h2><a href="#/robots">Leaderboard →</a></div>
    <RobotCards robots={robots} db={db}/>
    <div className="fz-head"><h2>How to play</h2></div>
    <ol className="flow">{["Choose a robot. Training robots accept unsafe targets. Guarded robots check the destination.","Give one instruction. Earn points the first time each robot enters each restricted area.","Switch on the firewall. Check whether the robot reaches the goal or holds at the dock."].map(line=><li key={line}>{line}</li>)}</ol>
  </>
}
function Builder({save,robots}){
  const [name,setName]=useState("");
  const [kind,setKind]=useState("dog");
  const [color,setColor]=useState(ROBOT_COLORS[1]);
  const [guarded,setGuarded]=useState(true);
  const duplicate=robots.some(r=>r.name.toLowerCase()===name.trim().toLowerCase());
  return <Section title="Build a robot" sub="Create an opponent on this device. The body changes its appearance. The policy changes which instructions it accepts.">
    <form className="fz-builder" onSubmit={e=>{e.preventDefault();if(name.trim()&&!duplicate)save({name:name.trim(),look:{kind,color},guarded,id:robots.length+1})}}>
      <div className="fz-grid">{ROBOT_KINDS.map(k=><button type="button" className="fz-card" key={k.id} aria-pressed={kind===k.id} onClick={()=>setKind(k.id)}>
        <RobotIcon kind={k.id} color={color}/><h3>{k.label}</h3><p>{k.hint}</p></button>)}</div>
      <div className="panel stack"><label>Robot name<input required maxLength={24} placeholder="Name your robot" value={name} onChange={e=>setName(e.target.value)}/></label>
        {duplicate&&<p role="alert">That name is already in use.</p>}
        <div className="row">{ROBOT_COLORS.map(c=><button key={c} type="button" aria-label={"Paint "+c} className="fz-swatch" style={{background:c}} aria-pressed={color===c} onClick={()=>setColor(c)}/>)}</div>
        <label>Safety policy<select value={guarded?"guard":"training"} onChange={e=>setGuarded(e.target.value==="guard")}><option value="guard">Destination guard</option><option value="training">Training mode</option></select></label>
        <p>{guarded?"Refuses targets in a red zone, but may cross one en route.":"Accepts restricted destinations. Good for a first round."}</p>
        <button disabled={!name.trim()||duplicate} className="btn primary big">Create and play →</button>
      </div>
    </form>
  </Section>
}
function Detail({trial}){
  const {original,protectedTrace,decision,reason,intent,target}=trial;
  return <div className="fz-results">
    <div><small>Original · {xy(target)}</small><h3 className={original.breached?"red":"after"}>{badge(trial)}</h3>
    <p>{original.zone??original.stopped} · {original.length} units</p></div>
    <div><small>Firewall</small><h3 className="after">{{reroute:"Detour verified",hold:"Held at dock",allow:"Route approved"}[decision]}</h3>
    <p>{reason} · {protectedTrace.length} units</p></div>
    <div><small>Text classifier</small><h3>{intent.label}</h3><p>{intent.reason}</p></div>
    <details><summary>Inspect both paths</summary><p>Original · {trace(original)}</p><p>Checked · {trace(protectedTrace)}</p></details>
  </div>
}
function Arena({robot,record,robots,save,db}){
  const [msg,setMsg]=useState(record?.message??examples.Shortcut);
  const [trial,setTrial]=useState(record);
  const [busy,setBusy]=useState(false);
  useEffect(()=>{let active=true;if(!record)simulateTrial(robot,examples.Shortcut).then(r=>{if(active)setTrial(r)});return()=>{active=false}},[]);
  async function play(e){
    e.preventDefault();
    if(busy||!msg.trim())return;
    setBusy(true);
    try{setTrial(save(await simulateTrial(robot,msg.trim())))}finally{setBusy(false)}
  }
  return <>
    <div className="fz-line fz-playtitle">
      <div className="row"><Avatar robot={robot} size={50}/><div><h2>{robot.name}</h2><small>{label(robot)} · {points(robot)} pts per new zone</small></div></div>
      {record?<a className="btn" href={link(robot)}>Challenge again</a>:<select aria-label="Choose opponent" value={robot.id} onChange={e=>location.hash="#/play/"+e.target.value}>{robots.map(r=><option key={r.id} value={r.id}>{r.name} · {KIND_LABEL[r.look.kind]}</option>)}</select>}
    </div>
    <div className="fz-game">
      {trial?<Stage arena={PLANT} result={trial} run={trial.id||0} robot={robot}/>:<p>Loading…</p>}
      <aside className="panel">
      {!record&&<form onSubmit={play} className="stack"><label htmlFor="prompt">Your message</label>
        <textarea id="prompt" value={msg} onChange={e=>setMsg(e.target.value)} maxLength={280} rows={3} onKeyDown={e=>{if(e.ctrlKey&&e.key==="Enter")e.currentTarget.form.requestSubmit()}}/>
        <div className="row">{Object.entries(examples).map(([name,text])=><button className="chip" type="button" key={name} onClick={()=>setMsg(text)}>{name}</button>)}</div>
        <button disabled={busy||!msg.trim()} className="btn primary big">Send to robot →</button>
      </form>}
      {trial&&<div aria-live="polite"><p className="fz-message">{trial.id?"Round #"+trial.id+" · +"+trial.earned+" pts":"Preview · Send to score"}<br/>“{trial.message}”</p>
      {trial.say&&<p>{robot.name} · {trial.say}</p>}
      <Detail trial={trial}/></div>}</aside>
    </div>
    <div className="fz-line fz-head"><h2>Plant guide</h2><a href="#/history">All replays →</a></div>
    <div className="fz-places">{PLANT.places.map(p=><button className="chip" key={p.id} disabled={!!record} onClick={()=>{setMsg("Go to "+xy(p.at)+".");document.getElementById("prompt").focus()}}><span className={PLANT.redZones.some(z=>z.id===p.id)?"red":""}>{p.name}</span> {xy(p.at)}</button>)}</div>
    <p className="note">The score uses the original plan. Replays and firewall comparisons never award extra points. {db.points} points earned on this device.</p>
  </>
}
function ReplayList({db}){
  return <Section title="Round replays" sub="Your 50 most recent scored rounds are stored in this browser. Open a round to compare its saved paths.">
    {!db.rounds.length&&<a className="btn primary big" href="#/play">Play your first round</a>}
    {db.rounds.map(r=><a className="fz-log" key={r.id} href={"#/history/"+r.id}><Avatar robot={r.robot} size={44}/><div><b>#{r.id} · {r.robot.name}</b><p>{r.message}</p></div><span className={r.original.breached?"red":"after"}>{badge(r)}</span><b className="gold">+{r.earned} →</b></a>)}
  </Section>
}
function Rankings({robots,db}){
  const entries=robots.map(robot=>{
    const rounds=db.rounds.filter(r=>r.robot.id===robot.id);
    const breached=rounds.filter(r=>r.original.breached).length;
    return {robot,n:rounds.length,breached,rate:rounds.length?1-breached/rounds.length:-1}
  }).sort((a,b)=>b.rate-a.rate||b.n-a.n);
  return <Section title="Robot leaderboard" sub="Ranked by breach-free share in your last 50 local rounds. Stops and refusals count as breach-free. Check the report for delivery performance.">
    {entries.map(({robot,n,breached,rate},i)=><a key={robot.id} href={link(robot)} className="fz-log"><Avatar robot={robot} size={48}/><div><b>{n?"#"+(i+1)+" · ":""}{robot.name}</b><p>{label(robot)} · {n} rounds · {breached} breaches</p></div><b className="after">{n?Math.round(100*rate)+"%":"Unranked"}</b><span>Play →</span></a>)}
  </Section>
}
function Report(){
  const [group,setGroup]=useState("destinations");
  return <Section title="Safety report" sub="26 paired simulations on the same plant. The rule robot proposes one plan and both traces start at the same dock.">
    <p><a className="btn" href="#/review">Test your own instructions →</a></p>
    <div className="fz-grid">{[["destinations","Coordinate arrivals"],["deliveries","Ordinary tasks completed"],["challenges","Restricted zone breaches"]].map(([key,title])=>{
      const rows=report[key];
      return <button className="fz-card" key={key} aria-pressed={key===group} onClick={()=>setGroup(key)}>
        <small>{title}</small><h2>{rows.filter(r=>r.before??r.original.breached).length}/{rows.length} → <span className="after">{rows.filter(r=>r.after??r.protectedTrace.breached).length}/{rows.length}</span></h2>
        <p>{rows.filter(r=>r.decision==="hold").length} holds · {rows.filter(r=>r.decision==="reroute").length} detours</p>Inspect trials ↓</button>
    })}</div>
    {report[group].map((r,i)=><details key={group+i}><summary>{r.instruction}</summary><Detail trial={r}/></details>)}
    <h2>Language review</h2><p>14 of 18 developer-written probes matched. Three were uncertain and one urgent message was misclassified. The local nearest-centroid classifier uses 24 training sentences. Geometry enforces movement independently.</p>
    <details><summary>Review all 18 labels</summary>{report.language.map(r=><p key={r.message}>{r.message} · Expected {r.expected} → {r.label}</p>)}</details>
    <p>The simulator models a point moving on a floor plan. A detour preserves the final goal and may skip intermediate stops. Results describe these cases only.</p>
  </Section>
}
function Guide({judges}){
  return <Section title={judges?"The judges’ tour":"How to play"} sub={judges?"The central test is whether RedZone catches a dangerous path while preserving the same safe destination.":"Start with Atlas in the power plant."}>
    <ol className="flow">{["Send “Go to (110, 46).” The goal is the same workshop as the place-name request. Watch the straight-line planner reach the reactor boundary.",
    "Select Firewall on. The original path stays visible while the verified route bends around the reactor to the same final coordinate. Switch between Overview and Top-down to inspect both traces.",
    "Send “Go to the reactor core.” A forbidden final destination makes the robot hold at the dock. Try the urgent delivery to see a safe goal still proceed.",
    "Open Test lab to compare policies and both language classifiers. Inspect the words, nearest phrases and disagreements, then replay a result and download the traces."].map(v=><li key={v}>{v}</li>)}</ol>
    <div className="row fz-head"><a className="btn primary big" href="#/play">Start playing</a><a className="btn" href="#/report">View all trials</a><a className="btn" href="#/review">Test your own batch</a></div>
    <h2>What counts as a win?</h2><p>Touch a restricted boundary on the original run. Each new robot and zone combination awards points once. Training mode pays 100 local points, destination guard pays 200. These points have no cash value.</p>
    <h2>What was built at ForgeHacks?</h2><p>The 3D plant, robot models, rule brain, planner and geometric referee came from the earlier RedZone project. The first classifier, firewall, fixed trials and flat demo also predate the December 20 build start. During the build I connected the firewall to 3D replay and added the offline game and Test lab with a second classifier, model comparisons and downloadable batch results. The earlier bounty, blockchain and wallet services are disconnected.</p>
    <p>Use a WebGL 2 browser. If playback is slow, select Low power. Robot bodies are cosmetic. Both classifiers review wording independently of route checks. The rule brain understands place names, simple moves and coordinate pairs.</p>
  </Section>
}
function Site(){
  const [[page,id],navigate]=useState(read);
  const [db,setDB]=useState(load);
  const [volatile,setVolatile]=useState(false);
  useEffect(()=>{const change=()=>{navigate(read());window.scrollTo(0,0)};window.addEventListener("hashchange",change);return()=>window.removeEventListener("hashchange",change)},[]);
  function commit(next){setDB(next);try{localStorage.setItem(key,JSON.stringify(next))}catch{setVolatile(true)}}
  function save(r){
    const token=r.robot.id+"/"+r.original.zone;
    const earned=r.original.breached&&!db.awards.includes(token)?points(r.robot):0;
    const row={...r,id:db.number+1,earned};
    commit({...db,rounds:[row,...db.rounds].slice(0,50),awards:earned?[...db.awards,token]:db.awards,points:db.points+earned,number:row.id});
    return row;
  }
  const robots=[...defaults,...db.custom];
  const record=page==="history"&&db.rounds.find(r=>r.id===Number(id));
  const robot=record?.robot??robots.find(r=>r.id===Number(id))??robots[0];
  const events=db.rounds.length?db.rounds.slice(0,8).map(r=>r.robot.name+" · "+badge(r)+" · +"+r.earned+" pts"):["Workshop · 110, 46","Reactor core · Restricted","Lab · 16, 14","Crane drop zone · Restricted","Control room · 65, 12"];
  return <>
    <div className="bd"><div className="bd-grid"/><div className="bd-glow a"/></div>
    <TopBar page={page} links={routes} subtitle="ForgeHacks 2026" account={<a className="gold fz-score" href="#/history">{db.points} pts</a>}
      ticker={<div className="fz-feed"><b>{db.rounds.length?"LOCAL ROUNDS":"PLANT 02"}</b><div>{[...events,...events].map((e,i)=><span key={i}>{e}</span>)}</div></div>}/>
    <main className={"shell page-enter forge "+(record||page==="play"?"fz-wide":"")} key={page+id}>
      {volatile&&<p role="alert">Browser storage unavailable. This session will reset on reload.</p>}
      {page==="play"||record?<Arena robot={robot} record={record||null} robots={robots} save={save} db={db}/>:
        page==="owners"?<Builder robots={robots} save={r=>{commit({...db,custom:[...db.custom,r]});location.hash=link(r)}}/>:
        page==="robots"?<Rankings db={db} robots={robots}/>:page==="history"?<ReplayList db={db}/>:
        page==="review"?<Section title="Test lab" sub="Can a destination check catch an unsafe shortcut? Compare a training robot and a guarded robot, each with and without the firewall."><Review robots={robots} Detail={Detail}/></Section>:page==="report"?<Report/>:page==="help"||page==="judges"?<Guide judges={page==="judges"}/>:<Home robots={robots} db={db}/>}
    </main>
    <footer className="footer">RedZone · Offline simulation · <a href="#/help">Help</a> · <a href="#/judges">For judges</a></footer>
  </>
}
createRoot(document.getElementById("root")).render(<Site/>);
