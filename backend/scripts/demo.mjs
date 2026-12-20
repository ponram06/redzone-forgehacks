import {build} from "esbuild";
import {readFileSync,writeFileSync} from "node:fs";
const bundle = await build({entryPoints:["demo/main.js"],bundle:true,jsx:"automatic",define:{"process.env.NODE_ENV":'"production"'},minify:true,write:false,platform:"browser",legalComments:"none"});
const html=readFileSync("demo/index.html","utf8").replace(/\r\n/g,"\n").replace("/*BUNDLE*/",()=>bundle.outputFiles[0].text.replace(/^[ \t]+/gm, indent=>indent.replace(/\t/g,"  ")).replace(/[ \t]+$/gm,"").replace(/<\/script/gi,"<\\/script"));
const path="../web/public/firewall.html";
if(process.argv.includes("--check")){
  if(readFileSync(path,"utf8").replace(/\r\n/g,"\n")!==html) throw new Error("Run npm run demo to refresh the offline bundle");
} else writeFileSync(path,html);
