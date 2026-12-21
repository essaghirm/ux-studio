import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createHash,randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { render } from './html.mjs';

const hash = data => createHash('sha256').update(data).digest('hex');
export function storeFor(file, dataRoot) {
  const id = hash(fs.realpathSync(file));
  const root = dataRoot || process.env.UX_STUDIO_DATA || process.env.SITE_STUDIO_DATA;
  if (root) return path.join(path.resolve(root), id);
  // Keep using each existing project's state in place, including its session lock.
  const parent = path.join(os.homedir(), '.local/state');
  const previous = path.join(parent, 'site-studio', id);
  const current = path.join(parent, 'ux-studio', id);
  return fs.existsSync(previous) && !fs.existsSync(current) ? previous : current;
}
export function writeAtomic(file, content, mode=0o600, check=()=>{}) {
  const tmp=path.join(path.dirname(file),'.studio-'+randomUUID());
  const fd=fs.openSync(tmp,'wx',mode);
  try {
    fs.writeFileSync(fd,content);
    fs.fsyncSync(fd);
    fs.closeSync(fd);
    check();
    fs.renameSync(tmp,file);
  } catch (err) {
    try {fs.closeSync(fd)} catch {}
    fs.rmSync(tmp,{force:true});
    throw err;
  }
}
function readLocal(file) {
  const s=fs.lstatSync(file);
  if(!s.isFile() || s.nlink!==1 || s.size>4_000_000) throw Error('Select a regular, unlinked HTML file under 4 MB.');
  return new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(fs.readFileSync(file));
}
const bad=message=>{throw Error(message)};
function label(value,max=80) {
  if(typeof value!=='string'||!value.trim()||value.length>max) bad('Enter 1–'+max+' characters.');
  return value.trim();
}
const fields=['type','id','scope','device','prop','value','state','kind','html'];
function cleanEdit(a,agent){
  const edit=Object.fromEntries(fields.filter(k=>Object.hasOwn(a,k)).map(k=>[k,a[k]]));
  if(!['insert','edit','reset'].includes(edit.type)) bad('Unknown edit.');
  if(Object.values(edit).some(v=>typeof v!=='string')) bad('Expected string edit values.');
  if(!edit.id || edit.id.length>120) bad('Select an element first.');
  if(edit.type==='insert'){
    if(!['services','cta','faq','pricing','contact'].includes(edit.kind) && !(agent&&edit.kind==='custom'&&edit.html)) bad('Unknown section.');
    edit.instance=randomUUID();
    if(edit.kind!=='custom') delete edit.html;
  } else {
    delete edit.html;
    if(!['element','component','section','page','global'].includes(edit.scope)) bad('Choose an edit scope.');
    if(!['all','phone','tablet','desktop'].includes(edit.device)) bad('Choose a device range.');
    edit.state ||= 'base';
    if(!['base','hover','focus','active'].includes(edit.state)) bad('Unknown interaction state.');
    if(!edit.prop||edit.prop.length>90|| (edit.type==='edit' && (edit.value===undefined || edit.value.length>12000))) bad('Invalid property or value.');
  }
  return edit;
}
const sameSlot=(x,y)=>['id','prop','scope','device','state'].every(k=>x[k]===y[k]);
const describe=e=>e.type==='insert'?'Add '+e.kind+' after '+e.id:
  [e.id,e.scope,e.device,e.state==='base'?'':e.state,e.prop+' → '+e.value.slice(0,80)].filter(Boolean).join(' · ');

export class Project {
  constructor(target,options={}){
    const input=path.resolve(target);
    if(!/\.html?$/i.test(input)||fs.lstatSync(input).isSymbolicLink()) bad('Choose a local HTML file, not a link.');
    this.file=fs.realpathSync(input);
    this.dir=storeFor(this.file,options.dataRoot);
    fs.mkdirSync(this.dir,{recursive:true,mode:0o700});
    if(fs.realpathSync(this.dir)!==this.dir|| (fs.statSync(this.dir).mode&0o077)) bad('Use a private, non-linked session directory.');
    this.saveFile=path.join(this.dir,'draft.json');
    this.options={file:path.basename(this.file),singlePage:!!options.singlePage};
    const current=readLocal(this.file);
    let state=fs.existsSync(this.saveFile)?JSON.parse(fs.readFileSync(this.saveFile,'utf8')):null;
    if(state && options.fresh) {
      fs.renameSync(this.saveFile,path.join(this.dir,'archive-'+randomUUID()+'.json'));
      state=null;
    }
    if(state?.pending){
      if(hash(current)===state.pending.digest) Object.assign(state,state.pending);
      delete state.pending;
    }
    if(state && (state.file!==this.file || state.digest!==hash(current))) bad('Source changed outside Studio. Preserve the draft and run with --fresh to start from disk.');
    this.s=state||{file:this.file,source:current,digest:hash(current),rev:0,version:0,selected:null,draft:[],applied:[],undo:[],redo:[],requests:[],snapshots:[],message:'Ready'};
    this.ids=this.build(this.s).ids;
    if(hash(this.output(this.s.applied))!==this.s.digest) bad('The saved project was rendered with different settings. Reopen with its original flags or --fresh.');
    this.save(this.s);
  }
  output(edits,preview=false,ids) {
    return render(this.s.source,edits,{...this.options,preview,ids});
  }
  build(next){
    if(next.draft.length>500) bad('Draft limit reached. Apply and start a fresh session.');
    const ids=new Set();
    this.output(next.draft,true,ids);
    const cooked=this.output(next.draft);
    if(Buffer.byteLength(cooked)>4_000_000) bad('The resulting page exceeds 4 MB.');
    return {ids,cooked};
  }
  save(next) {
    const raw=JSON.stringify(next);
    if(Buffer.byteLength(raw)>30_000_000) bad('Session history is too large. Archive and start a fresh session.');
    writeAtomic(this.saveFile,raw);
  }
  state(){
    const s=this.s;
    const dirty=JSON.stringify(s.draft)!==JSON.stringify(s.applied);
    const before=new Set(s.applied.map(a=>JSON.stringify(a)));
    const delta=s.draft.filter(a=>!before.has(JSON.stringify(a))).map(describe);
    if(dirty&&delta.length===0) delta.push('Restore earlier values');
    return {theme:s.draft.filter(e=>e.type==="theme"),title:this.options.file,rev:s.rev,version:s.version,selected:s.selected,dirty,
      undo:!!s.undo.length,redo:!!s.redo.length,snapshots:s.snapshots.map(({id,name})=>({id,name})),
      changes:delta,requests:s.requests,message:s.message,singlePage:this.options.singlePage};
  }
  diff(){
    this.assertCurrent();
    const tmp=path.join(this.dir,'review.html');
    const after=this.output(this.s.draft);
    writeAtomic(tmp,after);
    try {
      const result=spawnSync('/usr/bin/diff',['-U','2',this.file,tmp],{encoding:'utf8',maxBuffer:8_500_000});
      if(![0,1].includes(result.status)) throw Error('Could not compare source.');
      return result.stdout.split('\n').slice(2).join('\n')||'No source changes';
    } finally {fs.rmSync(tmp,{force:true})}
  }
  assertCurrent(){
    if(fs.realpathSync(this.file)!==this.file||hash(readLocal(this.file))!==this.s.digest)
      bad('File changed on disk. Your draft is safe. Reconcile the changes before applying.');
  }
  action(a,agent=false){
    const s=this.s;
    if(!a||!Number.isSafeInteger(a.rev)||a.rev!==s.rev){
      if(a?.type==='apply'&&a.rev===s.lastApplied && Number.isSafeInteger(a.rev)) return this.state();
      throw Object.assign(Error('Another view updated the draft. Review the current version and retry.'),{status:409});
    }
    const n={...s,rev:s.rev+1,message:''};
    const stage=draft=>{
      n.undo=[...s.undo.slice(-79),s.draft];n.redo=[];n.draft=draft;
    };
    const checkId=id=>{
      if(!this.ids.has(id)) bad('Selection no longer available.');
    };
    switch(a.type){
      case 'themeReset':case 'theme':{
        if(agent||!['all','phone','tablet','desktop'].includes(a.device))bad('Invalid theme request')
        const changes=s.draft.filter(e=>e.type!=='theme'||e.device!==a.device||(a.type==='theme'&&e.prop!==a.prop))
        if(a.type==='theme'&&a.value!=='')changes.push({type:'theme',prop:a.prop,device:a.device,value:a.value})
        if(JSON.stringify(changes)===JSON.stringify(s.draft))bad('No theme changes to reset.')
        stage(changes);n.message='Page theme updated';break
      }
      case 'select':
        if(a.id!==null) checkId(a.id);
        n.selected=a.id;break;
      case 'edit':case 'insert':case 'reset':case 'propose':{
        let changes=[...s.draft],ops=[a];
        if(a.type==='propose'){
          if(!Array.isArray(a.ops)||!a.ops.length||a.ops.length>40) bad('Expected a local proposal.');
          ops=a.ops;
          if(!agent && (!s.selected || a.ops.some(x=>x?.id!==s.selected || !['edit','insert'].includes(x.type)))) bad('Limit this proposal to the selected element.');
          if(!agent && a.request) bad('Only a connected agent can resolve queued requests.');
          if(a.request){
            if(!s.requests.some(q=>q.id===a.request && q.status==='queued')) bad('This request is no longer pending.');
            n.requests=s.requests.map(q=>q.id===a.request?{...q,status:'proposed'}:q);
          }
        }
        for(const op of ops){
          const x=cleanEdit(op,agent);
          checkId(x.id);
          if(x.type!=='insert') changes=changes.filter(y=>y.type!=='edit'||!sameSlot(x,y));
          if(x.type!=='reset') changes.push(x);
        }
        if(JSON.stringify(changes)===JSON.stringify(s.draft)) bad('No matching change for this selection and scope.');
        stage(changes);n.message=a.type==='propose'?'New proposal ready for review':'Preview updated';break;
      }
      case 'request':
        if(a.id) checkId(a.id);
        if(s.requests.filter(q=>q.status==='queued').length>=20) bad('Review pending requests before adding more.');
        n.requests=[...s.requests.filter(q=>q.status==='queued'),...s.requests.filter(q=>q.status!=='queued').slice(-10),
          {id:randomUUID(),target:a.id||s.selected,scope:label(a.scope||'element',16),device:label(a.device||'all',16),text:label(a.text,3000),status:'queued'}];
        n.message='Queued for local agent'; break;
      case 'undo':case 'redo':{
        const key=a.type,other=key==='undo'?'redo':'undo';
        if(!s[key].length) bad('Nothing to '+key);
        n.draft=s[key].at(-1);n[key]=s[key].slice(0,-1);n[other]=[...s[other],s.draft];break;
      }
      case 'discard':stage(s.applied);n.message='Draft reverted';break;
      case 'snapshot':
        if(s.snapshots.length>=80) bad('Snapshot limit reached. Archive and start a fresh session.');
        n.snapshots=[...s.snapshots,{name:label(a.name),id:randomUUID(),draft:s.draft}];n.message='Snapshot saved';break;
      case 'restore':{
        const snap=s.snapshots.find(x=>x.id===a.id);
        if(!snap) bad('Snapshot not found.');
        stage(snap.draft);n.message='Review restored draft before applying';break;
      }
      case 'apply':{
        if(a.version!==undefined && a.version!==s.version) bad('Draft changed. Reopen Source diff before applying.');
        if(!this.state().dirty) bad('No pending edits.');
        this.assertCurrent();
        const {cooked}=this.build(n);
        const pending={digest:hash(cooked),applied:s.draft,lastApplied:a.rev,rev:n.rev,message:'Changes applied'};
        this.save({...s,pending});
        writeAtomic(this.file,cooked,fs.statSync(this.file).mode&0o777,()=>this.assertCurrent());
        Object.assign(n,pending);
        if(hash(readLocal(this.file))!==n.digest) bad('Source verification failed. Reopen the session.');
        break;
      }
      default:bad('Unknown action.');
    }
    let ids=this.ids;
    if(n.draft!==s.draft){
      ids=this.build(n).ids;
      n.version++;
      // Inserted IDs encode their slot in this draft. A history branch can
      // reuse that slot, even for a new instance of the same section.
      const before=s.draft.filter(x=>x.type==='insert');
      const after=n.draft.filter(x=>x.type==='insert');
      const retained=id=>{
        if(!ids.has(id)) return false;
        const slot=/^i(\d+)e/.exec(id);
        if(!slot) return true;
        const i=Number(slot[1])-1;
        return before[i]?.instance ? before[i].instance===after[i]?.instance :
          JSON.stringify(before[i])===JSON.stringify(after[i]);
      };
      if(n.selected&&!retained(n.selected)) n.selected=null;
      n.requests=n.requests.map(q=>q.status==='queued'&&q.target&&!retained(q.target)?{...q,status:'expired'}:q);
    }
    this.save(n);this.ids=ids;this.s=n;return this.state();
  }
}
