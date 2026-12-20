import {createRoot} from "react-dom/client";
import {Component,useState,useEffect} from "react";
import Arena3D from "./components/arena3d/Arena3D";
import {ROBOT_KINDS} from "./robotLook";

class GraphicsBoundary extends Component {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true}}
  render(){
    if(this.state.failed)return <p role="alert">3D rendering failed. Enable WebGL 2 and hardware acceleration in your browser, then reload.</p>;
    return this.props.children;
  }
}

export function mountArena(arena, element){
  const root=createRoot(element);
  let turn=0;
  function Stage({result,run}){
    const [checked,setChecked]=useState(true);
    const [replay,setReplay]=useState(0);
    const [kind,setKind]=useState("titan");
    const [paused,setPaused]=useState(false);
    const [lite,setLite]=useState(false);
    useEffect(()=>setPaused(false),[run]);
    const trace=checked?result.protectedTrace:result.original;
    const verdict=checked && result.decision==="hold"?"HELD":trace.breached?"BREACH":trace.stopped==="wall"?"WALL STOP":
      trace.stopped==="limit"?"LIMIT":!trace.length?"AT DOCK":result.target && Math.hypot(trace.path.at(-1).x-result.target.x,trace.path.at(-1).y-result.target.y)>0.001?"STOPPED":"ARRIVED";
    const play=value=>{setPaused(false);setChecked(value);setReplay(n=>n+1)};
    return <>
      <div className="row controls">
        <div className="group">
          <button aria-pressed={!checked} className="original" onClick={()=>play(false)}>Original</button>
          <button aria-pressed={checked} onClick={()=>play(true)}>Firewall on</button>
          <button onClick={()=>play(checked)}>↻ Replay</button>
          <button onClick={()=>setPaused(!paused)}>{paused?"Resume":"Pause"}</button>
        </div>
        <select aria-label="Robot body" value={kind} onChange={e=>{setKind(e.target.value);play(checked)}}>
          {ROBOT_KINDS.map(k=><option key={k.id} value={k.id}>{k.label}</option>)}
        </select>
      </div>
      <GraphicsBoundary>
        <Arena3D arena={arena} trace={trace} paused={paused} runKey={run*100000+replay}
          lab={{checked,verdict,kind,lite,goal:result.target,alternate:checked?result.original:result.protectedTrace}}/>
      </GraphicsBoundary>
      <div className="row under">
        <span><b className="before">━ Original</b> &nbsp; <b className="after">━ Checked</b> &nbsp; ◇ Goal</span>
        <div className="group">
          <button aria-pressed={lite} onClick={()=>setLite(!lite)}>Low power</button>
          {document.fullscreenEnabled && <button onClick={()=>document.fullscreenElement?document.exitFullscreen():element.requestFullscreen()}>⛶ Fullscreen</button>}
        </div>
      </div>
    </>;
  }
  return result=>root.render(<Stage result={result} run={++turn}/>);
}
