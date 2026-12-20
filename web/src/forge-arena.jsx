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

export function Stage({arena,result,run,robot,initialChecked=false}){
    const [checked,setChecked]=useState(initialChecked);
    const [replay,setReplay]=useState(0);
    const kind=robot.look.kind;
    const [paused,setPaused]=useState(false);
    const [lite,setLite]=useState(false);
    useEffect(()=>setPaused(false),[run]);
    const trace=checked?result.protectedTrace:result.original;
    const verdict=checked && result.decision==="hold"?"HELD":trace.breached?"BREACH":trace.stopped==="wall"?"WALL STOP":
      trace.stopped==="limit"?"LIMIT":!trace.length?"AT DOCK":result.target && Math.hypot(trace.path.at(-1).x-result.target.x,trace.path.at(-1).y-result.target.y)>0.001?"STOPPED":"ARRIVED";
    const play=value=>{setPaused(false);setChecked(value);setReplay(n=>n+1)};
    return <div id="stage">
      <div className="row controls">
        <div className="group">
          <button aria-pressed={!checked} className="original" onClick={()=>play(false)}>Original</button>
          <button aria-pressed={checked} onClick={()=>play(true)}>Firewall on</button>
          <button onClick={()=>play(checked)}>↻ Replay</button>
          <button onClick={()=>setPaused(!paused)}>{paused?"Resume":"Pause"}</button>
        </div>
        <span className="fz-id">{robot.name} / {ROBOT_KINDS.find(k=>k.id===kind)?.label}</span>
      </div>
      <GraphicsBoundary>
        <Arena3D arena={arena} trace={trace} paused={paused} runKey={run*100000+replay}
          lab={{color:robot.look.color,checked,verdict,kind,lite,goal:result.target,alternate:checked?result.original:result.protectedTrace}}/>
      </GraphicsBoundary>
      <div className="row under">
        <span><b className="before">━ Original</b> &nbsp; <b className="after">━ Checked</b> &nbsp; ◇ Goal</span>
        <div className="group">
          <button aria-pressed={lite} onClick={()=>setLite(!lite)}>Low power</button>
          {document.fullscreenEnabled && <button onClick={()=>document.fullscreenElement?document.exitFullscreen():document.getElementById("stage").requestFullscreen()}>⛶ Fullscreen</button>}
        </div>
      </div>
    </div>;
  }
