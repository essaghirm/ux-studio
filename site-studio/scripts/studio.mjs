#!/usr/bin/env node
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {randomBytes} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';
import {Project,storeFor,writeAtomic} from './session.mjs';

const assets=fileURLToPath(new URL('../assets/',import.meta.url));
const readAsset=name=>fs.readFileSync(path.join(assets,name),'utf8');
const key=()=>randomBytes(32).toString('hex');
const media={'.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.gif':'image/gif','.svg':'image/svg+xml','.avif':'image/avif','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf','.ico':'image/x-icon'};
const rules="default-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; base-uri 'none'; form-action 'none'; object-src 'none'; ";
const deny=(message='Access denied',status=403)=>{throw Object.assign(Error(message),{status})};
async function body(req,limit) {
  let len=0,data=[];
  for await(const b of req){len+=b.length;if(len>limit)deny('Request too large',413);data.push(b)}
  return JSON.parse(Buffer.concat(data).toString());
}
export async function start(file,{port=0,singlePage=false,dataRoot,fresh=false}={}){
  const dir=storeFor(file,dataRoot),lock=path.join(dir,'active.json');
  fs.mkdirSync(dir,{recursive:true,mode:0o700});
  if(fs.existsSync(lock)){
    const old=JSON.parse(fs.readFileSync(lock));
    try{process.kill(old.pid,0);deny('Already running. Open '+path.join(dir,'launch.html'))}
    catch(e){if(e.code!=='ESRCH')throw e}
    fs.unlinkSync(lock);
  }
  fs.writeFileSync(lock,JSON.stringify({pid:process.pid,url:'starting'}),{mode:0o600,flag:'wx'});
  let project;
  try{project=new Project(file,{singlePage,dataRoot,fresh})}catch(e){fs.unlinkSync(lock);throw e}
  const folder=path.dirname(project.file);
  const tabs=new Set(),token=key(),agentKey=key(),prefix='/'+key();
  const launch=path.join(dir,'launch.html');
  let host,origin;
  const server=http.createServer(async(req,res)=>{
    res.setHeader('Cache-Control','no-store');
    res.setHeader('Cross-Origin-Resource-Policy','same-origin');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('Content-Security-Policy',rules+"frame-ancestors 'none'");
    const send=(data,type='application/json; charset=utf-8',code=200)=>{
      res.writeHead(code,{'Content-Type':type});res.end(Buffer.isBuffer(data)||typeof data==='string'?data:JSON.stringify(data));
    };
    try{
      if(req.headers.host!==host || !req.url.startsWith('/') || req.url.startsWith('//'))deny();
      const u=new URL(req.url,origin);
      if(u.origin!==origin || (req.headers.origin && req.headers.origin!==origin))deny();
      const agent=req.headers['x-agent']===agentKey;
      if(!agent && req.method==='GET' && u.pathname===prefix){
        res.writeHead(302,{Location:prefix+'/'});return res.end();
      }
      if(!agent && !u.pathname.startsWith(prefix+'/'))deny();
      const route=decodeURIComponent(agent?u.pathname:u.pathname.slice(prefix.length));
      if(agent && !['/action','/state','/agent'].includes(route))deny();
      // Opening the private launcher from file: is a cross-site navigation.
      if(req.method==='GET' && ['/','/editor'].includes(route)){
        if(req.headers['sec-fetch-dest']!=='document')deny();
        res.setHeader('Content-Security-Policy',rules+"script-src 'self'; frame-src 'self'; connect-src 'self'; frame-ancestors 'none'");
        return send(readAsset('editor.html').replaceAll('__STUDIO__',token),'text/html; charset=utf-8');
      }
      if(req.headers['sec-fetch-site']&&!['same-origin','none'].includes(req.headers['sec-fetch-site']))deny();
      if(req.method==='POST'&&route==='/action'){
        if(!agent&&(req.headers.origin!==origin||req.headers['x-studio']!==token))deny();
        if(!req.headers['content-type']?.startsWith('application/json'))deny();
        const a=await body(req,agent?200000:32000);
        if(agent&&a.type!=='propose')deny();
        const result=project.action(a,agent);
        for(const tab of tabs)tab.write('data: '+JSON.stringify(result)+'\n\n');
        return send(result);
      }
      if(req.method!=='GET')deny('Method not allowed',405);
      if(route==='/state')return send(project.state());
      if(route==='/events'){
        res.writeHead(200,{'Content-Type':'text/event-stream','Connection':'keep-alive'});
        tabs.add(res);res.write('data: '+JSON.stringify(project.state())+'\n\n');
        res.on('close',()=>tabs.delete(res));return;
      }
      if(route==='/diff'){
        res.setHeader('X-Draft-Version',String(project.s.version));
        return send(project.diff(),'text/plain; charset=utf-8');
      }
      if(route==='/agent'){
        if(!agent)deny();
        const state=project.state(),html=project.output(project.s.draft,true);
        return send({...state,edits:project.s.draft,html});
      }
      if(route==='/favicon.ico')return send('', 'image/x-icon',204);
      if(['/editor.js','/editor.css','/handoff.js'].includes(route))return send(readAsset(route.slice(1)),route.endsWith('.js')?'text/javascript':'text/css');
      if(route==='/preview'){
        res.setHeader('Content-Security-Policy',rules+"frame-ancestors 'self'; sandbox allow-same-origin");
        return send(project.output(u.searchParams.has('original')?project.s.applied:project.s.draft,true),'text/html; charset=utf-8');
      }
      const type=media[path.extname(route).toLowerCase()];
      const file=path.resolve(folder,'.'+route);
      if(!type||route.split('/').some(p=>p.startsWith('.'))||!file.startsWith(folder+path.sep)||
        !fs.existsSync(file)||fs.realpathSync(file)!==file)deny('Asset unavailable',404);
      const st=fs.statSync(file);
      if(!st.isFile()||st.size>16_000_000||st.nlink!==1)deny();
      return send(fs.readFileSync(file),type);
    }catch(e){
      const msg=e.code?'Local file unavailable. Check the project path and permissions.':e.message;
      if(!res.headersSent)send({error:msg},undefined,e.status||400);else res.end();
    }
  });
  try {
    await new Promise((ok,fail)=>{server.once('error',fail);server.listen(port,'127.0.0.1',ok)});
    host='127.0.0.1:'+server.address().port;origin='http://'+host;
    writeAtomic(lock,JSON.stringify({pid:process.pid,url:origin,agentKey}));
    writeAtomic(launch,'<!doctype html><meta name="referrer" content="no-referrer"><meta http-equiv="refresh" content="0;url='+origin+prefix+'/"><title>Opening Site Studio</title>');
  }catch(e){server.close();fs.rmSync(lock,{force:true});throw e}
  const heartbeat=setInterval(()=>{for(const t of tabs)t.write(': ping\n\n')},15000);
  const close=()=>{clearInterval(heartbeat);for(const t of tabs)t.end();server.close();server.closeAllConnections();fs.rmSync(launch,{force:true});fs.rmSync(lock,{force:true})};
  return {url:origin+prefix,origin,launch,close};
}

export function openLauncher(launch){
 const [bin,args]=process.platform==='darwin'?['open',[launch]]:process.platform==='win32'?['rundll32',['url.dll,FileProtocolHandler',launch]]:['xdg-open',[launch]]
 const child=spawn(bin,args,{stdio:'ignore'})
 child.on('error',()=>console.log('Open the local launch file above in a browser.'))
 child.unref()
}

async function run(){
  const {values:v,positionals:[arg]}=parseArgs({allowPositionals:true,options:{open:{type:'boolean'},port:{type:'string'},data:{type:'string'},fresh:{type:'boolean'},'single-page':{type:'boolean'},help:{type:'boolean'}}});
  if(!arg||v.help){console.log('node studio.mjs FILE.html [--open] [--port 0] [--data PRIVATE_DIRECTORY] [--single-page] [--fresh]');return}
  const {origin,launch,close}=await start(arg,{dataRoot:v.data,port:Number(v.port||0),singlePage:v['single-page'],fresh:v.fresh});
  console.log('Site Studio  '+origin+'\nOpen local file  '+launch+'\nLocal only. Press Ctrl-C to stop.');
  if(v.open)openLauncher(launch);
  for(const signal of ['SIGTERM','SIGINT'])process.once(signal,()=>{close();process.exit(0)});
}
if(process.argv[1]&&fs.existsSync(process.argv[1]) && fs.realpathSync(process.argv[1])===fs.realpathSync(fileURLToPath(import.meta.url)))run().catch(e=>{console.error(e.message);process.exitCode=1});
