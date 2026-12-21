#!/usr/bin/env node
import {storeFor} from './session.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {parseArgs} from 'node:util';
import {fileURLToPath} from 'node:url';
import {setTimeout as sleep} from 'node:timers/promises';

export function connect(file,root){
 const handle=JSON.parse(fs.readFileSync(path.join(storeFor(file,root),'active.json'),'utf8'));
 if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(handle.url))throw Error('Invalid local session.');
 const call=async(endpoint,body)=>{
  const res=await fetch(handle.url+endpoint,{method:body?'POST':'GET',redirect:'error',headers:{'X-Agent':handle.agentKey,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});
  const data=await res.json();
  if(!res.ok)throw Error(data.error||'Session unavailable');
  return data;
 };
 return call;
}

async function main(){
 const {values,positionals:[op,file,input]}=parseArgs({allowPositionals:true,options:{data:{type:'string'}}});
 if(!file||!['inbox','context','propose','wait'].includes(op))throw Error('node agent.mjs inbox|context|wait|propose FILE.html [PROPOSAL.json] [--data DIR]');
 const call=connect(file,values.data);
 if(op==='propose'){
   const proposal=JSON.parse(fs.readFileSync(input,'utf8'));
   return call('/action',{type:'propose',rev:proposal.rev,request:proposal.request,ops:proposal.ops});
 }
 if(op==='context')return call('/agent');
 const end=Date.now()+(op==='wait'?60000:0);
 do{
   const s=await call('/state');
   const queued=s.requests.filter(q=>q.status==='queued');
   if(queued.length||Date.now()>=end)return {rev:s.rev,selected:s.selected,changes:s.changes,queued};
   await sleep(800);
 }while(true);
}
if(process.argv[1] && fs.existsSync(process.argv[1]) && fs.realpathSync(process.argv[1])===fs.realpathSync(fileURLToPath(import.meta.url))) main().then(x=>console.log(JSON.stringify(x,null,2))).catch(e=>{console.error(e.message);process.exitCode=1});
