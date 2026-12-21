import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {start} from '../site-studio/scripts/studio.mjs'
import {Project} from '../site-studio/scripts/session.mjs'
const src='<!doctype html><html><head></head><body><section><button class="buy">Order</button><button class="buy">Other</button></section></body></html>'
function setup(t){
 const dir=fs.mkdtempSync(path.join(fs.realpathSync(os.tmpdir()),'studio-test-'))
 const file=path.join(dir,'test.html'),dataRoot=path.join(dir,'state')
 fs.writeFileSync(file,src);t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
 return {dir,file,dataRoot}
}
const sample={type:'edit',id:'e'+src.indexOf('<button'),scope:'element',device:'all',prop:'text',value:'Buy'}
test('preview, snapshots, restart, restore and duplicate Apply',t=>{
 const {file,dataRoot}=setup(t);let p=new Project(file,{dataRoot})
 const act=a=>p.action({rev:p.state().rev,...a})
 const snap=act({type:'snapshot',name:'original'}).snapshots[0]
 act(sample);assert.match(p.diff(),/Buy/);act({type:'undo'});assert.equal(p.state().dirty,false)
 act({type:'redo'});assert.equal(fs.readFileSync(file,'utf8'),src)
 const rev=p.state().rev
 const first=act({type:'apply',rev})
 assert.deepEqual(act({type:'apply',rev}),first)
 assert.equal(fs.readFileSync(file,'utf8'),src.replace('Order','Buy'))
 p=new Project(file,{dataRoot})
 act({type:'restore',id:snap.id})
 assert.equal(fs.readFileSync(file,'utf8'),src.replace('Order','Buy'))
 act({type:'apply'});assert.equal(fs.readFileSync(file,'utf8'),src)
 assert.throws(()=>act({...sample,rev}),/Another view/)
})
test('disk conflicts cannot overwrite unrelated changes, including on restart',t=>{
 const {file,dataRoot}=setup(t),p=new Project(file,{dataRoot})
 p.action({...sample,rev:0})
 fs.appendFileSync(file,'<!--edited-->')
 assert.throws(()=>p.action({type:'apply',rev:1}),/changed on disk/)
 assert.throws(()=>new Project(file,{dataRoot}),/changed outside/)
 assert.equal(fs.readFileSync(file,'utf8'),src+'<!--edited-->')
 assert.equal(new Project(file,{dataRoot,fresh:true}).state().dirty,false)
})
test('connections outside the current session cannot change a draft',async t=>{
 const {file,dataRoot}=setup(t),s=await start(file,{dataRoot});t.after(s.close)
 const post=a=>fetch(s.url+'/action',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(a)})
 assert.equal((await post({...sample,rev:0})).status,403)
 const headers={'Sec-Fetch-Dest':'document','Sec-Fetch-Site':'none'}
 for(const route of ['/','/editor','/state','/agent','/preview','/diff','/events','/editor.js','/bad/editor']){
   const response=await fetch(s.origin+route,{headers})
   assert.equal(response.status,403)
   assert.equal(response.headers.has('set-cookie'),false)
 }
 assert.equal((await fetch(s.url+'/agent')).status,403)
 assert.equal((await fetch(s.url+'/state')).status,200)
 assert.equal(fs.statSync(s.launch).mode&0o777,0o600)
 assert.ok(fs.readFileSync(s.launch,'utf8').includes(s.url+'/'))
 await assert.rejects(start(file,{dataRoot}),/Already running/)
 assert.equal(fs.readFileSync(file,'utf8'),src)
})
test('local assistant reads requests and can only stage revisions',async t=>{
 const {file,dataRoot,dir}=setup(t),s=await start(file,{dataRoot});t.after(s.close)
 const run=async(op,payload)=>{
   const input=path.join(dir,'input.json')
   if(payload)fs.writeFileSync(input,JSON.stringify(payload))
   const {stdout}=await promisify(execFile)(process.execPath,['site-studio/scripts/agent.mjs',op,file,input,'--data',dataRoot])
   return JSON.parse(stdout)
 }
 const c=await run('context');assert.match(c.html,/data-studio-id/)
 assert.equal((await run('inbox')).queued.length,0)
 const result=await run('propose',{rev:c.rev,ops:[sample]})
 assert.equal(result.dirty,true)
 await assert.rejects(run('propose',{rev:c.rev,ops:[sample]}))
 await assert.rejects(run('propose',{rev:result.rev,ops:[{type:'apply'}]}))
 assert.equal(fs.readFileSync(file,'utf8'),src)
})
test('chat proposal is limited to the selected node, atomically rejects invalid edits',t=>{
 const {file,dataRoot}=setup(t),p=new Project(file,{dataRoot})
 p.action({type:'select',id:sample.id,rev:0})
 const propose=ops=>p.action({type:'propose',ops,rev:1})
 assert.throws(()=>propose([sample,{...sample,id:'e1'}]),/selection|selected/i)
 assert.throws(()=>propose([{type:'insert',kind:'custom',id:sample.id,html:'<section>Demo</section>'}]))
 assert.throws(()=>propose([{...sample,prop:'color',value:'bad;display:none'}]))
 assert.equal(p.state().dirty,false)
 assert.equal(propose([sample]).dirty,true)
 assert.equal(fs.readFileSync(file,'utf8'),src)
})
test('MCP stdio reads the local queue and stages edits but cannot Apply',async t=>{
 const {file,dataRoot}=setup(t),s=await start(file,{dataRoot});t.after(s.close)
 const {spawn}=await import('node:child_process')
 const child=spawn(process.execPath,['site-studio/scripts/mcp.mjs',file,'--data',dataRoot])
 let stdout=''
 child.stdout.on('data',b=>stdout+=b)
 const result=new Promise(resolve=>child.on('close',resolve))
 const calls=[['initialize',{protocolVersion:'2025-06-18'}],['tools/list'],['tools/call',{name:'studio_inbox'}],['tools/call',{name:'studio_propose',arguments:{rev:0,ops:[sample]}}],['tools/call',{name:'apply'}]]
 child.stdin.end(calls.map(([method,params],id)=>JSON.stringify({jsonrpc:'2.0',id,method,params})).join('\n')+'\n')
 assert.equal(await result,0)
 const r=stdout.trim().split('\n').map(x=>JSON.parse(x))
 assert.equal(r[0].result.protocolVersion,'2025-06-18')
 assert.deepEqual(r[1].result.tools.map(x=>x.name),['studio_inbox','studio_propose'])
 assert.equal(JSON.parse(r[2].result.content[0].text).rev,0)
 assert.equal(JSON.parse(r[3].result.content[0].text).applied,false)
 assert.equal(r[4].error.code,-32602)
 assert.equal(fs.readFileSync(file,'utf8'),src)
})

for (const type of ['undo','discard','restore']) test(type+' expires requests and selections when an insertion slot is reused',t=>{
 const {file,dataRoot}=setup(t),p=new Project(file,{dataRoot})
 const act=a=>p.action({rev:p.state().rev,...a})
 const id='i1e0'
 const insert=kind=>act({type:'insert',id:sample.id,kind})
 let snapshot
 if(type==='restore'){
   insert('contact')
   snapshot=act({type:'snapshot',name:'Contact'}).snapshots[0].id
   act({type:'undo'})
 }
 act({type:'request',id:sample.id,text:'Preserve this request'})
 insert('pricing')
 act({type:'select',id})
 const request=act({type:'request',id,text:'Revise pricing'}).requests.at(-1).id
 act({type,id:snapshot})
 if(type!=='restore')insert('contact')
 const state=p.state()
 assert.equal(state.selected,null)
 assert.deepEqual(state.requests.map(q=>q.status),['queued','expired'])
 assert.throws(()=>p.action({type:'propose',request,rev:state.rev,ops:[{...sample,id,prop:'color',value:'red'}]},true),/no longer pending/)
 assert.equal(act({type:'select',id}).selected,id)
})

test('Apply rejects an outdated diff even with the latest revision',t=>{
 const {file,dataRoot}=setup(t),p=new Project(file,{dataRoot})
 const {version}=p.action({...sample,rev:0})
 const {rev}=p.action({...sample,rev:1,value:'Changed'})
 assert.throws(()=>p.action({type:'apply',rev,version}),/Reopen Source diff/)
 assert.equal(fs.readFileSync(file,'utf8'),src)
})
