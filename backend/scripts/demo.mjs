import {build} from "esbuild";
import {readFileSync,writeFileSync} from "node:fs";
const bundle = await build({entryPoints:["../web/src/ForgeSite.jsx"],bundle:true,jsx:"automatic",define:{"process.env.NODE_ENV":'"production"'},minify:true,write:false,platform:"browser",legalComments:"none"});
const fonts = ["inter", "space-grotesk", "jetbrains-mono"].map((name,i)=>{
  const folder="node_modules/@fontsource-variable/"+name;
  const data=readFileSync(folder+"/files/"+name+"-latin-wght-normal.woff2").toString("base64");
  const license=readFileSync(folder+"/LICENSE","utf8");
  return `/* ${license} */\n@font-face{font-family:"${["Inter","Space Grotesk","JetBrains Mono"][i]}";font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64,${data}) format("woff2")}`;
}).join("\n");
const css=fonts+readFileSync("../web/src/styles.css","utf8").replace(/^@import.*$/m,"")+readFileSync("demo/site.css","utf8");
const html=readFileSync("demo/index.html","utf8").replace(/\r\n/g,"\n").replace("/*STYLE*/",()=>css.replace(/\r\n/g,"\n")).replace("/*BUNDLE*/",()=>bundle.outputFiles[0].text.replace(/^[ \t]+/gm, indent=>indent.replace(/\t/g,"  ")).replace(/[ \t]+$/gm,"").replace(/<\/script/gi,"<\\/script"));
const path="../web/public/firewall.html";
if(process.argv.includes("--check")){
  if(readFileSync(path,"utf8").replace(/\r\n/g,"\n")!==html) throw new Error("Run npm run demo to refresh the offline bundle");
} else writeFileSync(path,html);
