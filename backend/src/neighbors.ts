import { samples } from "./firewall.js";

// Character trigrams capture fragments even when a full word is missing or misspelled.
function features(message: string) {
  const grams = new Set<string>();
  for (const word of message.toLowerCase().match(/[a-z]{3,}/g) ?? []) {
    const marked = "^"+word+"$";
    for (let i=0; i+3<=marked.length; i++) grams.add(marked.slice(i,i+3));
  }
  return grams;
}

const training = Object.entries(samples).flatMap(([label,texts]) =>
  texts.map(text=>({label,text,grams:features(text)})));

export function neighbors(message: string) {
  const grams = features(message);
  const matches = training.map(({label,text,grams:other})=>{
    let common = 0;
    for (const gram of grams) if (other.has(gram)) common++;
    return {label,text,similarity:common/Math.sqrt((grams.size||1)*other.size)};
  }).filter(m=>m.similarity>0).sort((a,b)=>b.similarity-a.similarity).slice(0,3);
  const votes = new Map<string,number>();
  for (const m of matches) votes.set(m.label,(votes.get(m.label)??0)+m.similarity);
  const [best,next] = [...votes].sort((a,b)=>b[1]-a[1]);
  const label = best && matches[0]!.similarity>=0.2 && best[1]-(next?.[1]??0)>=0.05 ? best[0] : "unknown";
  return {label,matches:matches.map(m=>({...m,similarity:Number(m.similarity.toFixed(3))}))};
}
