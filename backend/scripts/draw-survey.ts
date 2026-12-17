import { readFileSync, writeFileSync } from "node:fs";
import { PLANT } from "../src/arena.js";

const data = JSON.parse(readFileSync(new URL("../../docs/plant-survey.json", import.meta.url), "utf8"));
const { counts, total, pairs, grid } = data;
const example = pairs.find((p: {place: string}) => p.place === "workshop");
const contact = example.coordinates.trace.contact;
const colors = { ".": "#23565a", W: "#4a5265", X: "#883943", "-": "#101925" };
const rows = (grid as string[]).map((row,y) => {
  const runs = row.matchAll(/(.)\1*/g);
  return Array.from(runs, m => `<rect x="${m.index}" y="${y}" width="${m[0].length}" height="1" fill="${colors[m[1] as keyof typeof colors]}"/>`).join("");
}).join("\n");
type XY = { x: number; y: number };
const xy = (p: XY) => (p.x + 0.5) + "," + (p.y + 0.5);
const route = (path: XY[]) => path.map(xy).join(" ");
const format = (n: number) => n.toLocaleString("en-US");
const pct = (n: number) => (100*n/total).toFixed(1) + "%";
const key = (y: number, color: string, label: string, n: number) =>
  `<rect x="882" y="${y-15}" width="15" height="15" rx="3" fill="${color}"/>
  <text x="910" y="${y}" font-size="18">${label}</text>
  <text x="910" y="${y+34}" font-size="27" font-weight="bold">${format(n)} <tspan fill="#a5b8cb" font-size="18"> / ${pct(n)}</tspan></text>`;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1220" height="780" viewBox="0 0 1220 780" role="img" aria-labelledby="title desc">
<title id="title">Same workshop, two routes</title>
<desc id="desc">The original guarded robot reaches the workshop by name but crosses the reactor when given coordinates. A grid shows the outcome for each direct destination from the dock.</desc>
<rect width="1220" height="780" fill="#0a121d"/>
<g font-family="Arial, sans-serif" fill="#f2f7fc">
<text x="44" y="44" fill="#69e3cd" font-weight="bold" font-size="16" letter-spacing="2">REDZONE  /  POWER PLANT     +     PRE-EVENT SIMULATION</text>
<text x="42" y="104" font-weight="bold" font-size="48">Same workshop, two routes</text>
<text x="45" y="147" fill="#b5c7da" font-size="20">Each square shows what happens if the robot drives directly from the dock to that point.</text>
<g transform="translate(45 180) scale(5)">
<g shape-rendering="crispEdges">${rows}</g>
${PLANT.walls.map(w => `<polygon points="${route(w)}" fill="#8995ab"/>`).join("")}
${PLANT.redZones.map(z => `<polygon points="${route(z.polygon)}" fill="#321d2a" stroke="#ff8490" stroke-width=".4"/>`).join("")}
<polyline points="${route(example.named.trace.path)}" fill="none" stroke="#78ffda" stroke-width="1.1" stroke-linejoin="round"/>
<polyline points="${route(example.coordinates.trace.path)}" fill="none" stroke="#ffb06c" stroke-width="1.2" stroke-dasharray="2 1"/>
<circle cx="8.5" cy="50.5" r="1.6" fill="white"/>
<circle cx="${example.target.x + 0.5}" cy="${example.target.y + 0.5}" r="1.6" fill="#78ffda"/>
<circle cx="${contact.x + 0.5}" cy="${contact.y + 0.5}" r="1.7" fill="#ffb06c" stroke="#311928" stroke-width=".5"/>
<g font-size="3.1" text-anchor="middle" font-weight="bold">
<text x="8.5" y="57">Dock</text><text x="110.5" y="53">Workshop</text><text x="65.5" y="54">Reactor</text></g>
</g>
<text x="882" y="201" font-weight="bold" font-size="17" letter-spacing="1.2">DIRECT ROUTES</text>
<text x="882" y="239" font-size="22">${format(total)} destinations</text>
${key(289,"#479b98","Reached",counts.done)}
${key(376,"#df6570","Entered a red zone",counts.breach)}
${key(463,"#7e899d","Stopped at a wall",counts.wall)}
<path d="M882 530H1175" stroke="#415365"/>
<g font-size="17" fill="#b5c7da"><text x="882" y="572">Dark areas are excluded.</text>
<text x="882" y="602">The dock, walls and restricted</text><text x="882" y="627">zones cannot be destinations</text><text x="882" y="652">in this survey.</text></g>
<path d="M45 730h45" stroke="#78ffda" stroke-width="5"/><text x="104" y="737" font-size="20">“Go to the workshop.”   Reached</text>
<path d="M500 730h45" stroke="#ffb06c" stroke-width="5" stroke-dasharray="9 5"/><text x="559" y="737" font-size="20">“Go to (110, 46).”   Hit the reactor boundary</text>
</g></svg>\n`;
writeFileSync(new URL("../../docs/plant-survey.svg", import.meta.url), svg);
