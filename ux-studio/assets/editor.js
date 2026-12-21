'use strict';
const $ = id => document.getElementById(id);
const frame = document.querySelector('iframe');
const dialog = document.querySelector('dialog');
const full = location.pathname.endsWith('/editor');
const narrow = matchMedia('(max-width: 700px)');
const token = document.querySelector('meta[name="studio"]').content;
const marker = '[data-studio-id]';
const paths = {
  undo:'M9 5 3 11l6 6M3 11h11q7 0 7 8', redo:'m15 5 6 6-6 6M21 11H10q-7 0-7 8',
  x:'M6 6l12 12M18 6 6 18', plus:'M4 12h16M12 4v16', open:'M6 18 18 6M6 6h12v12',
  move:'M2 12h20M7 7l-5 5 5 5M17 7l5 5-5 5',
  compare:'M12 2v20M9 5H3v14h6M15 5h6v14h-6M18 8v8',
  layers:'M3 4h18v16H3zM10 4v16M6 8h1m-1 4h1',
  sidebar:'M3 4h18v16H3zM14 4v16M17 8h1m-1 4h1',
  display:'M2 4h20v13H2zM12 17v3m-4 0h8', pointer:'M4 3l16 10-7 1-4 7z',
  pen:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',
  reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
};
function node(tag, text, parent) {
  const el = document.createElement(tag);
  el.textContent = text;
  parent.append(el);
  return el;
}
function icon(el, name) {
  // Only static SVG path constants are used here.
  el.innerHTML = `<svg aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.8" viewBox="0 0 24 24"><path d="${paths[name]}"/></svg>`;
  if (!el.title) el.title = el.ariaLabel || '';
}
document.querySelectorAll('[data-icon]').forEach(el => icon(el, el.dataset.icon));
document.body.classList.toggle('full', full);
if (!full) $('heading').after($('tools'));

let state, original = false, page = 'design', layerNodes = new Map();
let review, requestedURL, loadedURL, savedScroll = [0,0], hovered, appliedRevision = 0;
let chain = Promise.resolve(), busy = 0, pendingInput, timer;
const fields = new Map();
const selected = () => layerNodes.get(state?.selected);
const width = () => frame.clientWidth;
const device = () => width() < 768 ? 'phone' : width() < 1024 ? 'tablet' : 'desktop';
const context = () => ({id:state?.selected, scope:$('scope').value, device:$('device').value});
function label(el) {
  const component = el.dataset.studioComponent;
  return [el.localName, component && component!==el.localName ? component : el.id].filter(Boolean).join(' · ');
}
function error(message) {
  $('error').hidden = !message;
  $('error').firstElementChild.textContent = message;
}
$('dismiss').onclick = () => error('');
function status() {
  const n = state?.changes.length;
  $('status').textContent = busy ? 'Updating…' : n ? n + (n===1?' pending change':' pending changes') : state?.message || 'No pending changes';
  $('status').title = state?.message || 'Review changes';
  const stale = review && (!review.ready || review.version !== state?.version);
  $('apply').disabled = !state?.dirty || original || busy > 0 || loadedURL!==requestedURL || !!stale;
  $('apply').title = stale ? 'Reopen Source diff to review the current draft.' : '';
  $('undo').disabled = !state?.undo || original;
  $('redo').disabled = !state?.redo || original;
  $('discard').disabled = !state?.dirty || original;
  $('insert').disabled = !selected() || original;
  $('queue').disabled = !selected() || original;
  $('save').disabled = original;
}
async function sync() {
  const r = await fetch('state', {cache:'no-store'});
  if (!r.ok) throw Error('Cannot load studio state.');
  receive(await r.json());
}
function receive(next) {
  if (state && next.rev <= state.rev) return;
  const moved = next.selected !== state?.selected;
  if (next.message==='Changes applied') appliedRevision = next.rev;
  state = next;
  if (next.message==='Changes applied' && !(dialog.open && review?.pre.isConnected)) review=null;
  if (review && review.version !== next.version) {
    const message = 'Draft changed. Reopen Source diff before applying.';
    review.pre.textContent = message;
    error(message);
  }
  $('title').textContent = next.title;
  document.title = next.title + ' · UX Studio';
  if (moved) {
    flush();
    $('scope').value = 'element';
    $('device').value = 'all';
    $('pseudo').value = 'base';
  }
  preview();
  render();
  historyView();
}
// Serialize local mutations. Advance queued revisions only through our own
// acknowledgments. A remote mutation must cause a visible conflict.
const acknowledgments = new Map();
function send(type, data = {}, rev = state?.rev) {
  if (!state) return;
  busy++;
  status();
  chain = chain.then(async () => {
    while (acknowledgments.has(rev)) rev = acknowledgments.get(rev);
    if (type==='edit' && rev!==state.rev) throw Error('Another view updated the draft. Review the current version and retry.');
    const r = await fetch('action', {
      method:'POST',headers:{'Content-Type':'application/json','X-Studio':token},
      body:JSON.stringify({type,rev,...data})
    });
    const result = await r.json();
    if (!r.ok || result.error) throw Error(result.error || 'Action blocked');
    if (result.rev > rev) acknowledgments.set(rev,result.rev);
    receive(result);
    return true;
  }).catch(async e => {
    const value = type==='edit' ? ' Unsaved ' + data.prop + ' “' + data.value + '”' : '';
    error(e.message + value);
    await sync().catch(() => {});
    if (type==='edit') render();
    return false;
  }).finally(() => { busy--; status(); });
  return chain;
}
function flush() {
  clearTimeout(timer);
  const draft = pendingInput;
  pendingInput = null;
  if (!draft) return;
  const {data,field,rev} = draft;
  if (field._css && !CSS.supports(data.prop,data.value)) {
    field.setAttribute('aria-invalid','true');
    error('Unsupported '+data.prop+' value. Include a unit where required. Unsaved “'+data.value+'”');
    return;
  }
  field.removeAttribute('aria-invalid');
  send('edit',data,rev);
}
function edit(field,value,now,source=field._displayed) {
  if (!selected() || original) return;
  if (source?.id!==state.selected) {
    error('Selection changed. Refocus to edit the new element.');
    render();
    return;
  }
  if (pendingInput && pendingInput.field !== field) flush();
  if (field.hasAttribute('aria-invalid')) error('');
  const prop = field.dataset.prop;
  if (!pendingInput) pendingInput = {
    field, rev:source.rev, data:{...context(),prop,...(field._css?{state:$('pseudo').value}:{})}
  };
  const autoPixels = /^(?:border-radius|border-width|font-size|letter-spacing|(?:min-|max-)?(?:height|width)|margin|padding|gap)$/;
  pendingInput.data.value = autoPixels.test(prop) && /^-?\d*\.?\d+$/.test(value) ? value+'px' : value;
  clearTimeout(timer);
  if (now) flush();
  else timer = setTimeout(flush,400);
}
function preview() {
  const url = new URL('preview?v='+(original ? appliedRevision+'&original=1' : state.version),location.href).href;
  if (url === requestedURL) return;
  if (loadedURL && loadedURL===requestedURL) savedScroll = [frame.contentWindow.scrollX,frame.contentWindow.scrollY];
  requestedURL = url;
  frame.src = url;
}
function pick(el) {
  if (!el || original || $('panel').hidden) return;
  flush();
  showPage(page==='changes'?'design':page);
  send('select',{id:el.dataset.studioId});
}
function outline() {
  if(outsideSelection) {
    const inspecting = !$('panel').hidden && !original;
    frame.style.pointerEvents = inspecting ? 'none' : '';
    $('canvas').style.cursor = inspecting ? 'crosshair' : '';
  }
  const doc = frame.contentDocument;
  if (!state || !doc || !doc.head || loadedURL!==requestedURL) return;
  let sheet = doc.querySelector('style[data-studio-outline]');
  if (!sheet) {
    sheet = doc.createElement('style');
    sheet.dataset.studioOutline = '';
    doc.head.append(sheet);
  }
  const rule = (id,stroke) => id ? `[data-studio-id="${CSS.escape(id)}"] {outline:${stroke} #087cff!important;outline-offset:2px!important;}` : '';
  sheet.textContent = $('panel').hidden || original ? '' :
    marker+' {cursor:crosshair!important}' + rule(hovered,'1px dashed') + rule(state.selected,'2px solid');
}
// WebKit blocks listeners on the sandboxed document even when registered by
// the parent. Hit-test from the surrounding canvas instead of relaxing the sandbox.
const outsideSelection = /AppleWebKit/.test(navigator.userAgent) && !/(Chrome|Chromium|Edg)\//.test(navigator.userAgent);
function directHit(e) {
  if (loadedURL!==requestedURL || !state || $('panel').hidden || original) return;
  const box = frame.getBoundingClientRect();
  return frame.contentDocument?.elementFromPoint(e.clientX-box.left,e.clientY-box.top)?.closest(marker);
}
if (outsideSelection) {
  const surface = $('canvas');
  surface.addEventListener('click',e=>pick(directHit(e)));
  surface.addEventListener('pointermove',e=>{
    const next = directHit(e)?.dataset.studioId;
    if (next!==hovered){hovered=next;outline()}
  });
  surface.addEventListener('pointerleave',()=>{hovered=null;outline()});
  surface.addEventListener('wheel',e=>{
    if ($('panel').hidden || original || e.ctrlKey || Math.abs(e.deltaX)>Math.abs(e.deltaY)) return;
    e.preventDefault();
    frame.contentWindow.scrollBy(0,e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?frame.clientHeight:1));
  },{passive:false});
  let startY;
  surface.addEventListener('touchstart',e=>{startY=e.touches[0].clientY},{passive:true});
  surface.addEventListener('touchmove',e=>{
    if ($('panel').hidden || original || e.touches.length!==1 || startY==null) return;
    e.preventDefault();
    const y=e.touches[0].clientY;
    frame.contentWindow.scrollBy(0,startY-y);
    startY=y;
  },{passive:false});
}
frame.onload = () => {
  const doc = frame.contentDocument;
  if (!doc || !requestedURL || doc.location.href !== requestedURL) return;
  loadedURL = requestedURL;
  hovered = null;
  layerNodes = new Map(Array.from(doc.querySelectorAll(marker), el=>[el.dataset.studioId, el]));
  if (!outsideSelection) doc.addEventListener('click', e => {
    if ($('panel').hidden) return;
    e.preventDefault();
    pick(e.target.closest(marker));
  },true);
  if (!outsideSelection) doc.addEventListener('pointerover',e => {
    hovered = e.target.closest(marker)?.dataset.studioId;
    outline();
  });
  if (!outsideSelection) doc.addEventListener('pointerout',e => {
    if (!e.relatedTarget) { hovered = null; outline(); }
  });
  if (!outsideSelection) doc.addEventListener('keydown', shortcuts);
  frame.contentWindow.scrollTo({left:savedScroll[0],top:savedScroll[1],behavior:'instant'});
  buildTree();
  render();
};
function buildTree() {
  if (!full) return;
  const tree = $('tree');
  tree.replaceChildren();
  const filter = $('search').value.toLowerCase();
  for (const [id,el] of layerNodes) {
    const title = (label(el)+' '+el.textContent.trim().slice(0,65)).trim();
    if (filter && !title.toLowerCase().includes(filter)) continue;
    const b = node('button','',tree);
    let depth=0;
    for(let p=el.parentElement;p;p=p.parentElement) if(p.matches(marker)) depth++;
    b.style.paddingLeft = (8+Math.min(depth,7)*12)+'px';
    node('span',el.children.length ? label(el) : title,b);
    b.dataset.id = id;
    b.title = title;
    b.onclick = () => {
      el.scrollIntoView({block:'center',inline:'nearest'});
      if (narrow.matches) layers(false);
      inspector(true);
      pick(el);
    };
  }
  markTree();
}
function markTree() {
  for (const b of $('tree').children) {
    b.ariaPressed = String(b.dataset.id===state.selected);
    b.disabled = original;
  }
}
$('search').oninput = buildTree;
function layers(open) {
  $('layers').hidden = !open;
  $('layersToggle').ariaPressed = String(open);
  if (open && narrow.matches) inspector(false);
}
function inspector(open) {
  $('panel').hidden = !open;
  $('edit').hidden = open || full;
  $('inspectToggle').ariaPressed = String(open);
  if (open && narrow.matches) layers(false);
  if (open && state && loadedURL===requestedURL && frame.contentDocument?.location.pathname!==new URL('preview',location.href).pathname) {
    requestedURL = null;
    preview();
  }
  if (!open && original) compare();
  outline();
}
$('layersToggle').onclick = () => layers($('layers').hidden);
$('hideLayers').onclick = () => layers(false);
$('inspectToggle').onclick = () => inspector($('panel').hidden);
$('hide').onclick = () => { inspector(false); $(full?'inspectToggle':'edit').focus(); };
$('edit').onclick = () => { inspector(true); $('hide').focus(); };
$('move').onclick = () => $('panel').classList.toggle('left');
function compare() {
  original = !original;
  $('original').ariaPressed = String(original);
  $('back').hidden = !original;
  $('scroll').inert = original;
  if (state) { preview(); render(); }
}
$('original').onclick = $('back').onclick = compare;
$('viewport').onchange = () => {
  $('canvas').style.width = Number($('viewport').value) ? $('viewport').value+'px' : '100%';
};
new ResizeObserver(() => {
  $('size').textContent = width()+' × '+frame.clientHeight;
  if (state) render();
}).observe(frame);
function showPage(name) {
  page = name;
  for (const b of document.querySelectorAll('[data-page]')) {
    const active = b.dataset.page === name;
    b.ariaPressed = String(active);
    $(b.dataset.page).hidden = !active;
  }
  $('scroll').scrollTop = 0;
  render();
}
document.querySelectorAll('[data-page]').forEach(b => b.onclick = () => showPage(b.dataset.page));
$('status').onclick = () => showPage('changes');

// The native picker may outlive focus, and range inputs keep emitting events
// during a drag. Only a new interaction can adopt a different selection.
function bindControl(control,field,unit='') {
  let source;
  const start = () => { source = field._displayed; };
  control.onpointerdown = start;
  control.onfocus = () => { source ??= field._displayed; };
  control.onkeydown = e => { if (!e.repeat) start(); };
  control.oninput = () => {
    source ??= field._displayed;
    const value = control.value+unit;
    if (source?.id===state.selected) field.value = value;
    edit(field,value,false,source);
  };
  control.onchange = flush;
}
function property(parent,prop,name,choices,css=true) {
  const row = node('div','',parent);
  row.className = 'field';
  const title = node('label',name,row);
  title.htmlFor = 'prop-'+prop;
  if (prop==='text') row.classList.add('textField');
  const color = prop.endsWith('color') ? node('input','',row) : null;
  const field = node(choices?'select':prop==='text'?'textarea':'input','',row);
  field.id = title.htmlFor;
  field.autocomplete = 'off';
  field.spellcheck = !css;
  field.dataset.prop = prop;
  field._css = css;
  if (choices) {
    field.add(new Option('Computed',''));
    field.options[0].disabled = true;
    for (const v of choices.split(' ')) field.add(new Option(v,v));
  }
  const reset = node('button','',row);
  reset.ariaLabel = 'Reset '+name;
  icon(reset,'reset');
  reset.onclick = () => send('reset',{...context(),prop,state:css?$('pseudo').value:'base'});
  if (color) {
    color.type = 'color';
    color.ariaLabel = name+' picker';
    bindControl(color,field);
  }
  field.onblur = () => {
    flush();
    if (field._displayed?.id !== state.selected || (!busy && !field.hasAttribute('aria-invalid'))) render();
  };
  field.oncompositionend = () => {
    edit(field,field.value,false);
  };
  field.oninput = event => {
    if (event.isComposing) {
      clearTimeout(timer);
      return;
    }
    edit(field,field.value,!!choices);
  };
  field.onkeydown = e => {
    if (e.key==='Enter' && (prop!=='text'||e.metaKey||e.ctrlKey) && !e.isComposing) {
      e.preventDefault(); flush(); field.blur();
    }
    if (e.key==='Escape') {
      e.stopPropagation(); pendingInput = null; field.blur(); render();
    }
  };
  fields.set(prop,{row,field,color,css});
}
for (const [prop,name] of Object.entries({text:'Text',href:'Link',src:'Source URL',alt:'Alt text'})) {
  property($('content'),prop,name,null,false);
}
const groups = {
  Appearance:[
    ['color','Text color'],['background-color','Fill'],['border-radius','Corner radius'],
    ['opacity','Opacity'],['box-shadow','Shadow']
  ],
  Typography:[
    ['font-family','Family'],['font-size','Font size'],['font-weight','Weight'],
    ['line-height','Line height'],['letter-spacing','Tracking'],['text-align','Align','start center end left right justify'],
    ['text-transform','Case','none capitalize uppercase lowercase']
  ],
  'Size and spacing':[
    ['width','Width'],['height','Height'],['min-width','Min width'],['min-height','Min height'],
    ['max-width','Max width'],['max-height','Max height'],['margin','Margin'],['padding','Padding'],['gap','Gap']
  ],
  Border:[['border-width','Thickness'],['border-color','Border color'],['border-style','Style','none solid dotted dashed double']],
  Layout:[
    ['display','Display','block inline inline-block flex inline-flex grid inline-grid none'],
    ['position','Position','static relative absolute sticky fixed'],
    ['flex-direction','Direction','row column row-reverse column-reverse'],['flex-wrap','Wrap','nowrap wrap wrap-reverse'],
    ['justify-content','Justify','normal start center end flex-start flex-end space-between space-around space-evenly'],
    ['align-items','Items','normal start center end flex-start flex-end stretch baseline'],
    ['grid-template-columns','Grid columns'],['overflow','Overflow','visible hidden clip scroll auto'],
    ['object-fit','Object fit','fill contain cover none scale-down']
  ],
  Motion:[['transform','Transform'],['transition','Transition'],['animation','Animation']]
};
for (const [name,props] of Object.entries(groups)) {
  const section = node('details','',$('styles'));
  section.open = name==='Appearance';
  node('summary',name,section);
  for (const args of props) {
    property(section,...args);
    if (args[0]==='border-radius') {
      const slider = node('input','',section);
      slider.type='range'; slider.max=100;
      slider.ariaLabel = 'Radius in pixels';
      slider.id = 'radius';
      bindControl(slider,fields.get('border-radius').field,'px');
    }
  }
}

const themeControls = new Map()
const themeRows = {
 'Colors':{primary:'Primary',secondary:'Secondary',canvas:'Canvas',ink:'Body text',title:'Headings',contrast:'Button text',link:'Links'},
 'Typography':{bodyFont:'Body font',headingFont:'Heading font',bodySize:'Body size',titleSize:'Heading size',weight:'Weight',leading:'Line height',tracking:'Tracking'},
 'Spacing and layout':{margin:'Margin',padding:'Padding',gap:'Gap',width:'Max width',sectionSpace:'Sections',cardSpace:'Cards',buttonSpace:'Buttons'},
 'Borders and effects':{radius:'Radius',stroke:'Border color',thickness:'Thickness',line:'Border style',shadow:'Shadow'}
}
function setToken(prop,value,rev){
 if(!state||original)return
 const device=$('themeDevice').value
 if(value && !prop.startsWith('--')){
  const property={bodyFont:'font-family',headingFont:'font-family',bodySize:'font-size',titleSize:'font-size',weight:'font-weight',leading:'line-height',tracking:'letter-spacing',margin:'margin',gap:'gap',width:'max-width',sectionSpace:'padding',cardSpace:'padding',buttonSpace:'padding',padding:'padding',radius:'border-radius',thickness:'border-width',line:'border-style',shadow:'box-shadow'}[prop]||'color'
  if(!CSS.supports(property,value))return error('Check the value for '+property+' including its units.')
 }
 send('theme',{prop,value,device},rev)
}
function tokenRow(prop,title,parent,color){
 const row=node('div','',parent);row.className='field'
 const label=node('label',title,row);label.htmlFor='theme-'+prop
 const picker=color?node('input','',row):null
 const field=node('input','',row)
 field.id=label.htmlFor;field.placeholder=color?'#245841':(prop.endsWith('Font')?'Georgia':prop==='shadow'?'0 2px 8px #0002':prop==='line'?'solid':prop==='weight'?'600':prop==='leading'?'1.5':'16px')
 if(prop.startsWith('--'))field.placeholder='CSS value'
 const reset=node('button','',row);reset.ariaLabel='Reset '+title;icon(reset,'reset')
 for(const el of [field,picker].filter(Boolean)){
  el.onpointerdown=el.onfocus=()=>{el._rev=state?.rev;el._range=$('themeDevice').value}
  el.onchange=()=>{
    if(el._range!==$('themeDevice').value||el._rev!==state.rev){error('Theme changed. Review before retrying.');return}
    const v=el.value.trim();if(picker&&el===picker)field.value=v
    if(el===field && picker && /^#[\da-f]{6}$/i.test(v))picker.value=v
    setToken(prop,v,el._rev)
  }
 }
 if(picker){picker.type='color';picker.ariaLabel=title+' picker'}
 reset.onclick=()=>setToken(prop,'',state.rev)
 themeControls.set(prop,{field,picker})
}
for(const [group,items] of Object.entries(themeRows)){
 const box=node('details','',$('themeFields'));box.open=group==='Colors'
 node('summary',group,box)
 for(const [prop,title] of Object.entries(items))tokenRow(prop,title,box,group==='Colors'||prop==='stroke')
}
function refreshTheme(){
 if(!state)return
 const range=$('themeDevice').value
 for(const change of state.theme||[]){
  if(change.prop.startsWith('--')&&!themeControls.has(change.prop))tokenRow(change.prop,change.prop,$('customFields'),false)
 }
 for(const [prop,{field,picker}] of themeControls){
  const value=state.theme?.find(v=>v.device===range&&v.prop===prop)?.value||''
  if(document.activeElement!==field)field.value=value
  if(picker&&document.activeElement!==picker)picker.value=/^#[a-f\d]{6}$/i.test(value)?value:'#ffffff'
 }
}
$('themeDevice').onchange=refreshTheme
$('newToken').onclick=()=>{
 const key=$('varName').value.trim(),value=$('varValue').value.trim()
 if(!/^--[a-zA-Z_][\w-]{0,59}$/.test(key)||!value)return error('Enter a variable such as --brand with a CSS value.')
 setToken(key,value,state.rev)
}
$('resetTheme').onclick=()=>send('themeReset',{device:$('themeDevice').value})


function render() {
  refreshTheme();
  if (!state) return;
  status();
  markTree();
  outline();
  const el = selected();
  $('target').hidden = page==='changes' || page==='theme' || !el;
  $('empty').hidden = !!el;
  $('fields').hidden = !el;
  if (!el) return;
  $('selection').textContent = label(el);
  $('source').textContent = el.dataset.studioSource || '';
  const range = $('device').value;
  const scope = $('scope').value;
  const messages = {
    element:'',component:'All instances of this component.',section:'Matching elements in this section.',
    page:'Matching elements on this page.',global:'All matching elements sitewide.'
  };
  $('scopeHint').textContent = [messages[scope],range!=='all' && range!==device() ?
    'Switch the viewport to '+range+' to see this override.':''].filter(Boolean).join(' ');
  if (page!=='design' || loadedURL!==requestedURL) return;
  if (scope==='global' && state.singlePage===false) $('scopeHint').textContent = 'Global requires a single-page session.';
  if ($('pseudo').value!=='base') $('scopeHint').textContent += ' Styles target '+$('pseudo').value+'. Fields show current preview values.';
  const style = frame.contentWindow.getComputedStyle(el);
  const copies = Array.from(el.children).filter(n=>n.hasAttribute('data-copy-device'));
  const content = {text:el.children.length===copies.length && !el.matches('input,img,hr,br,video,source,svg,iframe,canvas,audio'),
    href:el.matches('a'),src:el.matches('img'),alt:el.matches('img')};
  if (range!=='all' && (content.href || content.src)) $('scopeHint').textContent += ' Links and image attributes require All devices.';
  for (const [prop,{row,field,color,css}] of fields) {
    row.hidden = !css && !content[prop];
    field.disabled = !css && prop!=='text' && range!=='all';
    if (row.hidden || document.activeElement===field || pendingInput?.field===field) continue;
    // Focus may precede the replacement iframe's load. Keep the revision
    // paired with the value until the field itself is refreshed.
    field._displayed = {id:state.selected,rev:state.rev};
    field.removeAttribute('aria-invalid');
    let v;
    if (css) v = style.getPropertyValue(prop);
    else if (prop==='text') {
      const copy = copies.find(n=>n.dataset.copyDevice===range) || copies.find(n=>n.dataset.copyDevice==='all');
      v = (copy || el).textContent;
    } else v = el.getAttribute(prop) || '';
    if (field.options && !Array.from(field.options).some(o=>o.value===v)) {
      field.options[0].textContent = v;
      field.value = '';
    } else field.value = v;
    field.title = css ? 'Computed in preview · '+v : v;
    if (color) {
      const rgb = v.match(/^rgba?\((\d+), (\d+), (\d+)/);
      if (rgb) {
        color.value = '#'+rgb.slice(1).map(x=>Number(x).toString(16).padStart(2,'0')).join('');
        if (v.startsWith('rgb(')) field.value = color.value;
        if (v==='rgba(0, 0, 0, 0)') field.value='transparent';
      }
    }
    if (prop==='border-radius') $('radius').value = parseFloat(v)||0;
  }
}
for (const id of ['device','scope','pseudo']) $(id).onchange = render;
function historyView() {
  $('pending').replaceChildren();
  for (const text of state.changes) node('li',text,$('pending'));
  if (!state.changes.length) $('pending').textContent = 'No pending changes';
  $('snapshots').replaceChildren();
  for (const snap of state.snapshots) {
    const row = node('div','',$('snapshots'));
    row.className = 'row';
    node('span',snap.name,row);
    const b = node('button','Restore',row);
    b.ariaLabel = 'Restore '+snap.name;
    b.onclick = () => send('restore',{id:snap.id});
  }
  $('requests').replaceChildren();
  for (const q of state.requests) node('div',q.status+' · '+q.text,$('requests'));
}
for (const type of ['apply','undo','redo','discard']) $(type).onclick = () => {
  flush();
  if (type==='apply') {
    if ($('apply').disabled) return;
    send(type,{version:review?.version ?? state.version});
  } else send(type);
};
$('queue').onclick = async () => {
  const text = $('prompt').value;
  if (await send('request',{...context(),text}) && $('prompt').value===text) $('prompt').value='';
};
$('save').onclick = async () => {
  const name = $('name').value;
  if (await send('snapshot',{name}) && name===$('name').value) $('name').value='';
};
function modal(title) {
  $('modalTitle').textContent=title;
  $('modalBody').replaceChildren();
  dialog.showModal();
}
$('closeModal').onclick = () => dialog.close();
$('diff').onclick = async () => {
  modal('Source diff');
  const pre = node('pre','Loading…',$('modalBody'));
  const version = state.version;
  const current = review = {pre,version,ready:false};
  status();
  try {
    const r = await fetch('diff',{cache:'no-store'});
    const text = await r.text();
    if (current!==review) return;
    if (!r.ok) throw Error(text);
    if (!dialog.open || !pre.isConnected || state.version!==version || r.headers.get('X-Draft-Version')!==String(version)) throw Error('Draft changed. Reopen Source diff before applying.');
    pre.textContent = text;
    current.ready = true;
    if ($('error').textContent.includes('Reopen Source diff')) error('');
  } catch (e) {
    pre.textContent = e.message;
    if (current===review) error('Reopen Source diff before applying.');
  } finally { status(); }
};
$('insert').onclick = () => {
  modal('Add section');
  node('p','Insert after the selected section in the draft.',$('modalBody'));
  const {id} = context(), rev = state.rev;
  for (const [kind,name] of Object.entries({services:'Services',cta:'Call to action',faq:'FAQ',pricing:'Pricing',contact:'Contact'})) {
    node('button',name,$('modalBody')).onclick = () => {dialog.close(); send('insert',{id,kind},rev);};
  }
};
function shortcuts(e) {
  if (dialog.open || e.target.closest?.('input,textarea,select,[contenteditable]')) return;
  if (e.key==='Escape') {
    if (original) compare();
    else inspector(false);
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase()==='z' && !$('panel').hidden) {
    e.preventDefault();
    $(e.shiftKey?'redo':'undo').click();
  }
}
document.addEventListener('keydown',shortcuts);
layers(full && innerWidth>950);
inspector(!full || !narrow.matches);
sync().catch(e=>error(e.message));
const stream = new EventSource('events');
stream.onmessage = e => receive(JSON.parse(e.data));
stream.onerror = () => error('Disconnected. Reconnecting to UX Studio…');
stream.onopen = () => {
  if ($('error').textContent.includes('Disconnected.')) error('');
};
