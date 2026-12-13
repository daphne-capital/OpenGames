#!/usr/bin/env node
/** Search the local Ant Games catalog. The network is used only for explicit downloads. */
import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const home='https://antgames.ai/assets/';
const catalog=JSON.parse(await fs.readFile(new URL('../assets/catalog.json',import.meta.url),'utf8'));
const help=`OpenGames asset library

node tools/assets.mjs packs [--genre fantasy] [--type sprite] [--json]
node tools/assets.mjs search [words] [--genre sci-fi] [--type model] [--limit 10] [--json]
node tools/assets.mjs show <pack/item> [--json]
node tools/assets.mjs fetch <pack/item> [...] --out <directory> [--json]
node tools/assets.mjs pack <pack> --out <directory> [--json]

Search filters include --format glb, --max-kb 500, --max-triangles 20000,
--min-width 1024, --transparent, --no-draco, --max-seconds 2.
Run packs to see available genre and type pairs. Search works offline.
Free personal and commercial project use. Credit optional. No standalone
repackaging, redistribution or resale. https://antgames.ai/assets/license.txt`;
const norm=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const match=(a,b)=>norm(a).replaceAll(' ','')===norm(b).replaceAll(' ','');
function parse(argv){
 const rest=[], flags={};
 const switches=['json','transparent','no-draco'];
 const numeric=['limit','max-kb','min-width','max-triangles','max-seconds'];
 for(let i=0;i<argv.length;i++){
   const arg=argv[i];
   if(!arg.startsWith('--')){rest.push(arg);continue}
   const key=arg.slice(2);
   if(switches.includes(key)){flags[key]=true;continue}
   if(!['genre','type','format','out',...numeric].includes(key))throw Error('Unknown option '+arg);
   const next=argv[++i];
   if(!next||next.startsWith('--'))throw Error('Missing value for '+arg);
   flags[key]=next;
   if(numeric.includes(key)){
     if(!Number.isFinite(Number(next))||Number(next)<=0||(key==='limit'&&!Number.isInteger(+next)))throw Error('Invalid number for '+arg);
     flags[key]=Number(next);
   }
 }
 return {rest,flags};
}
function facet(o,f){
 return (!f.genre||match(o.genre,f.genre))&&(!f.type||match(o.type,f.type)||match(o.category??'',f.type));
}
export function search(words,f={}){
 const tokens=norm(words).split(' ').filter(Boolean);
 const selected=[];
 for(const r of catalog.assets) {
   const [pack]=r.id.split('/');
   const collection=catalog.collections.find(p=>p.id===pack);
   if(!facet(collection,f)||f.format&&!match(r.format,f.format))continue;
   if(f.transparent&&!r.alpha||f['no-draco']&&r.extensions?.includes('KHR_draco_mesh_compression'))continue;
   if(f['min-width']&&!(r.width>=f['min-width'])||f['max-kb']&&r.bytes>f['max-kb']*1000||
      f['max-triangles']&&!(r.triangles<=f['max-triangles'])||f['max-seconds']&&!(r.seconds<=f['max-seconds']))continue;
   const fields=[r.name,r.tags.join(' '),r.genre+' '+r.type+' '+r.format+' '+r.id,r.description].map(x=>norm(x).split(' '));
   const scores=tokens.map(t=>fields.reduce((n,list,i)=>Math.max(n,list.includes(t)?10-i*2:list.some(w=>w.startsWith(t))?3-i:0),0));
   if(scores.some(n=>!n))continue;
   selected.push({r,score:scores.reduce((a,b)=>a+b,0)+(match(words,r.name)?30:0)});
 }
 return selected.sort((a,b)=>b.score-a.score||a.r.bytes-b.r.bytes).slice(0,f.limit??10).map(x=>x.r);
}
const digest=b=>createHash('sha256').update(b).digest('hex');
async function getFile(row,dir,zip){
 const url=zip?row.zip:row.url, size=zip?row.zipBytes:row.bytes, expected=zip?row.zipSha256:row.sha256;
 if(!/^https:\/\/antgames\.ai\/assets\/(?:files\/[a-z0-9-]+\/[a-z0-9-]+\.(?:glb|png|webp|jpg|mp3|wav)|packs\/[a-z0-9-]+\.zip)$/.test(url))throw Error('Invalid asset address');
 const filename=path.basename(url);
 const dest=path.resolve(dir,zip?filename:row.id.split('/')[0]+'--'+filename);
 const details={id:row.id,path:dest,bytes:size,sha256:expected,license:catalog.license.url};
 let data;
 try{data=await fs.readFile(dest)}catch(e){if(e.code!=='ENOENT')throw e}
 if(data){
  if(digest(data)!==expected)throw Error('Refusing to overwrite '+dest);
  return {...details,status:'verified'};
 }
 const response=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(180000)});
 if(!response.ok)throw Error(url+' returned HTTP '+response.status);
 data=Buffer.from(await response.arrayBuffer());
 if(data.length!==size||digest(data)!==expected)throw Error('Checksum failed for '+row.id);
 await fs.mkdir(path.dirname(dest),{recursive:true});
 await fs.writeFile(dest,data,{flag:'wx'});
 return {...details,status:'downloaded'};
}
async function main([cmd,...args]){
 if(!cmd||cmd==='help'||cmd==='--help'){console.log(help);return}
 const {rest,flags:f}=parse(args);
 const print=(list,fmt)=>console.log(f.json?JSON.stringify(list):list.map(fmt).join('\n')||'No matches.');
 switch(cmd){
 case 'packs':return print(catalog.collections.filter(p=>facet(p,f)),p=>`${p.id}  ${p.genre} / ${p.category}  ${p.count} files  ${p.manifest}`);
 case 'search':return print(search(rest.join(' '),f),x=>`${x.id}  ${x.name}  ${x.format}  ${x.bytes} bytes\n  ${x.description}\n  ${x.url}`);
 case 'show':
 case 'pack':
 case 'fetch':{
   const zip=cmd==='pack';
   if(!rest.length||cmd!=='fetch'&&rest.length!==1)throw Error('Supply '+(zip?'one pack ID':'an asset ID'));
   const rows=rest.map(id=>{
     const row=(zip?catalog.collections:catalog.assets).find(r=>r.id===id);
     if(!row)throw Error('Unknown ID '+id);
     return row;
   });
   if(cmd==='show'){console.log(JSON.stringify(rows[0],null,f.json?0:2));return}
   if(!f.out)throw Error('Provide --out <directory>');
   const results=[];
   for(const row of rows)results.push(await getFile(row,f.out,zip));
   return print(results,x=>`${x.status} ${x.path}\n  ${x.license}`);
 }
 default:throw Error('Unknown command. Try node tools/assets.mjs --help');
 }
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))main(process.argv.slice(2)).catch(e=>{
 console.error(process.argv.includes('--json')?JSON.stringify({error:e.message}):e.message);
 process.exitCode=1;
});
