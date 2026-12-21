import { parse, parseFragment } from './parser.mjs'

const media = {
  all: '',
  phone: '(max-width: 767px)',
  tablet: '(min-width: 768px) and (max-width: 1023px)',
  desktop: '(min-width: 1024px)'
}
const sections = {
  services: '<section class="services"><h2>Services</h2><article><h3>Consultation</h3><p>Discuss your goals and priorities.</p></article><article><h3>Planning</h3><p>Outline the next steps together.</p></article></section>',
  cta: '<section class="cta"><h2>Ready to get started?</h2><a href="mailto:hello@example.com">Get in touch</a></section>',
  faq: '<section class="faq"><h2>Frequently asked questions</h2><details><summary>Where do I begin?</summary><p>Send us a short description of your project.</p></details></section>',
  pricing: '<section class="pricing"><h2>Pricing</h2><article><h3>Essential</h3><p>One consultation</p><a href="mailto:hello@example.com">Request a quote</a></article><article><h3>Complete</h3><p>Consultation and ongoing support</p><a href="mailto:hello@example.com">Request a quote</a></article></section>',
  contact: '<section class="contact"><h2>Contact</h2><p>Tell us about your project.</p><a href="mailto:hello@example.com">Email us</a></section>'
}

const properties = new Set(`color background background-color opacity box-shadow text-shadow
font-family font-size font-weight font-style line-height letter-spacing word-spacing text-align
text-transform text-decoration white-space text-wrap width height min-width min-height max-width
max-height aspect-ratio margin padding gap column-gap row-gap border border-width border-color
border-style border-radius outline outline-offset display position inset top right bottom left
z-index flex flex-grow flex-shrink flex-basis flex-direction flex-wrap justify-content align-items
align-self align-content order grid-template-columns grid-template-rows grid-column grid-row
overflow overflow-x overflow-y transform transform-origin transition transition-duration
transition-timing-function animation animation-duration animation-delay object-fit object-position
cursor visibility box-sizing filter backdrop-filter`.split(/\s+/))
for (const side of ['top','right','bottom','left']) {
  for (const prop of ['margin','padding','border']) properties.add(prop + '-' + side)
  for (const part of ['width','style','color']) properties.add('border-' + side + '-' + part)
}
const functions = new Set(`rgb rgba hsl hsla oklch oklab lab lch color color-mix linear-gradient
radial-gradient calc clamp min max var translate translatex translatey translate3d scale scalex
scaley rotate rotatex rotatey skew matrix blur brightness contrast grayscale drop-shadow
saturate cubic-bezier steps repeat minmax fit-content`.split(/\s+/))

function check(ok, message) {
  if (!ok) throw new Error(message)
}
const escape = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const attr = (node, name) => node.attrs.find(a => a.name === name)?.value

// No CSS escapes, comments, declaration boundaries or arbitrary functions.
function validateCSS(prop, value) {
  check(properties.has(prop), 'Unsupported CSS property: ' + prop)
  const error = 'Unsafe or unsupported CSS value for ' + prop
  check(value.trim() && value.length <= 512 && /^[a-z0-9 #.%+*,()_'"\/-]+$/i.test(value)
    && !value.includes('/*'), error)
  const plain = value.replace(/"[^"]*"|'[^']*'/g, ' ')
  check(!/['"]/.test(plain), error)
  let depth = 0
  for (const [, name, token] of plain.matchAll(/([\w-]*)([()])/g)) {
    if (token === '(') {
      check(functions.has(name.toLowerCase()) || (!name && depth > 0), error)
      depth++
    } else check(--depth >= 0, error)
  }
  check(depth === 0, error)
}

function validateURL(prop, value) {
  const allowed = prop === 'href' ? ['https:', 'http:', 'mailto:', 'tel:'] : ['https:', 'http:']
  const url = URL.parse(value, 'https://local.invalid/')
  check(value.trim() && !/[\x00-\x1f\x7f\\]/.test(value) && !value.trim().startsWith('//')
    && url && allowed.includes(url.protocol), 'Unsupported or unsafe ' + prop + ' URL')
}

const staticTags = new Set('section article div h1 h2 h3 h4 h5 h6 p a span img strong em small ul ol li details summary blockquote br hr figure figcaption header footer aside b i'.split(' '))
function validateSection(root, html) {
  const children = root.childNodes.filter(n => n.nodeName !== '#text' || n.value.trim())
  const section = children[0]
  check(children.length === 1 && section?.tagName === 'section' && section.sourceCodeLocation?.endTag
    && html.startsWith('<section') && section.sourceCodeLocation.endOffset === html.length, 'Insert one complete static <section>')
  // Fragment parsing silently drops some tags (e.g. <body onload=...>).
  // Account for every markup delimiter before copying the fragment into a page.
  const accepted = new Set()
  function visit(node, depth) {
    if (node.nodeName === '#text') return
    check(depth < 64 && staticTags.has(node.tagName), 'Unsupported custom section element')
    const location = node.sourceCodeLocation
    check(location?.startTag && (location.endTag || ['img','hr','br'].includes(node.tagName)),
      'Close each custom section element explicitly')
    accepted.add(location.startOffset)
    if (location.endTag) accepted.add(location.endTag.startOffset)
    for (const { name, value } of node.attrs) {
      check(['class','id','title','lang','dir','aria-label','role','alt','width','height','loading','href','src'].includes(name),
        'Unsupported custom section attribute: ' + name)
      if (name === 'href' || name === 'src') validateURL(name, value)
    }
    node.childNodes.forEach(child => visit(child, depth + 1))
  }
  visit(section, 0)
  for (let i=0; i<html.length; i++) {
    if (html[i] === '<') check(accepted.has(i), 'Unsupported markup in custom section')
  }
}

function matches(item, selected, scope) {
  if (scope === 'element') return item === selected
  if (scope === 'component') {
    if (selected.explicit) return item.explicit === selected.explicit
    return !item.explicit && item.tag === selected.tag && item.firstClass === selected.firstClass
  }
  return item.tag === selected.tag && (scope !== 'section' || item.section === selected.section)
}

function patch(doc, start, end, value) {
  doc.patches.push({start, end, value})
}

function assemble(doc) {
  const parts = []
  let offset = 0
  for (const { start, end, value } of doc.patches.sort((a,b) => a.start - b.start || a.end - b.end)) {
    check(start >= offset && end >= start, 'Overlapping HTML edits. Check the source structure.')
    parts.push(doc.source.slice(offset, start), value)
    offset = end
  }
  return parts.join('') + doc.source.slice(offset)
}

function writeText(item, rules) {
  const { node, loc, doc, copy } = item
  const children = node.childNodes

  check(!['textarea','option','select','title','table','tbody','thead','tfoot','tr','colgroup','optgroup','datalist'].includes(item.tag)
    && (children.length || loc.endTag), 'Select an editable text leaf')
  let start = loc.startTag.endOffset
  let end = loc.endTag?.startOffset ?? loc.endOffset
  if (children.length === 1 && children[0].nodeName === '#text') {
    const text = children[0].sourceCodeLocation
    start = text.startOffset
    end = text.endOffset
  } else if (children.length) {
    // A reopened page can already contain responsive labels.
    const seen = new Set()
    for (const child of children) {
      const key = child.tagName === 'span' && attr(child, 'data-copy-device')
      check(Object.hasOwn(media, key) && !seen.has(key) && child.childNodes.every(c => c.nodeName === '#text')
        && child.attrs.every(a => a.name === 'data-copy-device' || a.name === 'hidden'),
        'Select a single text leaf without nested markup')
      seen.add(key)
      if (!copy.has(key)) copy.set(key, child.childNodes[0]?.value ?? '')
    }
    check(seen.has('all'), 'Missing shared text')
  }
  if (copy.size === 1 && copy.has('all')) return patch(doc,start,end,escape(copy.get('all')))
  const base = copy.has('all') ? escape(copy.get('all')) : doc.source.slice(start,end)
  let html = '<span data-copy-device="all">' + base + '</span>'
  for (const [key, value] of copy) {
    if (key === 'all') continue
    html += '<span data-copy-device="' + key + '" hidden>' + escape(value) + '</span>'
    const selector = '[data-copy-device="all"]:has(~ [data-copy-device="' + key + '"])'
    rules[key].add(selector + '{display:none !important}[data-copy-device="' + key + '"]{display:inline !important}')
  }
  patch(doc,start,end,html)
}

// Each token is independent. The low-specificity defaults let scoped inspector edits win.
const themeGroups = {
  primary:['background-color','button,.btn,.button,.action,[role="button"],input[type=submit]'],
  secondary:['background-color','article,.card,.panel,aside,[data-surface]'],
  canvas:['background-color','body,main'],
  ink:['color','body,main,p,li,label,article,aside,small'],
  title:['color','h1,h2,h3,h4,h5,h6'],
  contrast:['color','button,.btn,.button,.action,[role="button"],input[type=submit]'],
  link:['color','a:not(.button,.btn,.action,[role=button])'],
  bodyFont:['font-family','body,main,p,li,a,label,button,input,select,textarea,span,article,aside,small'],
  headingFont:['font-family','h1,h2,h3,h4,h5,h6'],
  bodySize:['font-size','body,p,li,label,button,.action,.button,.btn,input,select,textarea'],
  titleSize:['font-size','h1,h2,h3,h4,h5,h6'],
  weight:['font-weight','h1,h2,h3,h4,h5,h6'],
  leading:['line-height','body,p,li,label,small'],
  tracking:['letter-spacing','body,h1,h2,h3,h4,h5,h6,p,li,a,label,button'],
  margin:['margin','body :is(section,article,aside,div,header,footer,nav,main,button,h1,h2,h3,h4,h5,h6,p,ul,ol,li,img,input,textarea,select,.button,.action,.btn)'],
  padding:['padding','body :is(section,article,aside,div,header,footer,nav,main,button,h1,h2,h3,h4,h5,h6,p,ul,ol,li,img,input,textarea,select,.button,.action,.btn)'],
  gap:['gap','body,main,section,article,div,header,footer,nav,ul,ol,form,aside'],
  width:['max-width','main,section,.container'],
  sectionSpace:['padding','section'],
  cardSpace:['padding','article,.card,.panel,aside'],
  buttonSpace:['padding','button,.action,.button,.btn,[role=button],input[type=submit]']
}
for(const [key,prop] of Object.entries({radius:'border-radius',stroke:'border-color',thickness:'border-width',line:'border-style',shadow:'box-shadow'})){
  themeGroups[key]=[prop,'button,.btn,.button,.action,[role=button],article,aside,.card,.panel,input,select,textarea,img,figure']
}

function addToken({prop,value,device},rules) {
  check(Object.hasOwn(rules,device) && typeof prop==='string' && typeof value==='string','Invalid theme change')
  const custom=/^--[a-zA-Z_][\w-]{0,59}$/.test(prop)
  check(custom||Object.hasOwn(themeGroups,prop),'Unknown theme token')
  const [name,targets]=custom?['color',null]:themeGroups[prop]
  validateCSS(name,value)
  const variable=custom?prop:'--ux-'+prop.replace(/[A-Z]/g,c=>'-'+c.toLowerCase())
  rules[device].add(':root{'+variable+':'+value+' !important}')
  if(targets)rules[device].add(':where('+targets+'){'+name+':var('+variable+') !important}')
}

export function render(source, edits, {preview=false, file='index.html', singlePage=false, ids}={}) {
  check(typeof source === 'string' && source.length <= 4_000_000 && Array.isArray(edits) && edits.length <= 2000,
    'HTML or edit history exceeds local editor limits')
  if (!preview && !edits.length) return source
  const docs = []
  const items = new Map()
  const rules = Object.fromEntries(Object.keys(media).map(k => [k,new Set()]))
  const usedKeys = new Map()
  let sheetAt, work = 0, size = source.length

  function register(html, after) {
    const prefix = after ? 'i' + docs.length : ''
    const doc = {source:html, patches:[], after}
    docs.push(doc)
    const options = {sourceCodeLocationInfo:true}
    if (after) options.onParseError = () => { throw new Error('Malformed custom section') }
    const root = after ? parseFragment(html, options) : parse(html, options)
    if (after) validateSection(root, html)
    // A CSS selector can also hit uneditable elements, including SVG descendants.
    const pending = [root]
    while (pending.length) {
      const node = pending.pop()
      const key = node.attrs && attr(node,'data-style-key')
      if (key) usedKeys.set(key, (usedKeys.get(key) ?? 0) + 1)
      if (node.content) pending.push(node.content)
      for (const child of node.childNodes ?? []) pending.push(child)
    }
    function walk(node, section, depth, block) {
      const tag = node.tagName
      const loc = node.sourceCodeLocation
      if (!tag || node.namespaceURI !== 'http://www.w3.org/1999/xhtml'
        || ['script','style','template','noscript','iframe','xmp','plaintext','noembed','noframes','title','link','meta','base'].includes(tag)) return
      check(depth < 256 && items.size < 20000, 'HTML is too large or deeply nested')
      if (tag === 'span' && attr(node,'data-copy-device') !== undefined) return
      if (loc?.startTag) {
        check(html.slice(loc.startOffset + 1, loc.startOffset + 1 + tag.length).toLowerCase() === tag,
          'Unsupported legacy HTML tag. Normalize it before editing.')
        const id = prefix + 'e' + loc.startOffset
        check(!items.has(id) && attr(node,'data-studio-id') === undefined && attr(node,'data-studio-source') === undefined,
          'Ambiguous source location or reserved preview attribute')
        const explicit = attr(node,'data-studio-component')
        const firstClass = attr(node,'class')?.trim().split(/\s+/,1)[0]
        const item = {id,tag,node,doc,loc,explicit,firstClass,section,attrs:new Map(),copy:new Map(),css:new Map()}
        if (tag === 'section') item.section = section = item
        if (['section','header','main','footer','article','div','aside','nav'].includes(tag)) block = item
        item.block = block
        items.set(id,item)
        ids?.add(id)
      }
      for (const child of node.childNodes) walk(child, section, depth + 1, block)
    }
    if (after) root.childNodes.forEach(child => walk(child, null, 0))
    else {
      const htmlNode = root.childNodes.find(n => n.tagName === 'html')
      const head = htmlNode?.childNodes.find(n => n.tagName === 'head')
      const body = htmlNode?.childNodes.find(n => n.tagName === 'body')
      check(body, 'An HTML body is required')
      // Append after earlier sheets, including those previously written inside <body>.
      const lastSheet = body.childNodes.findLast(n => n.tagName === 'style' && n.sourceCodeLocation?.endTag)
      sheetAt = head?.sourceCodeLocation?.endTag?.startOffset ?? lastSheet?.sourceCodeLocation.endOffset
        ?? body.sourceCodeLocation?.startOffset
        ?? body.childNodes[0]?.sourceCodeLocation?.startOffset ?? html.length
      walk(body, null, 0)
    }
  }
  register(source)
  // Component spacing overrides general spacing regardless of the order of edits.
  const order = Object.keys(themeGroups)
  const themes = edits.filter(e => e?.type === 'theme')
  themes.sort((a, b) => order.indexOf(a.prop) - order.indexOf(b.prop))
  for (const change of themes) addToken({device:'all', ...change}, rules)
  for (const edit of edits) {
    const {type,id,scope='element',device='all',state='base',prop,value} = edit
    if (type === 'theme') continue
    const selected = items.get(id)
    check(selected, 'Selection is unavailable. Select an element in the current preview.')
    if (type === 'insert') {
      const html = edit.kind === 'custom' ? edit.html?.trim() : Object.hasOwn(sections, edit.kind) && sections[edit.kind]
      check(typeof html === 'string' && html.length <= 64000 && docs.length <= 100 && (size += html.length) <= 5_000_000,
        'Unknown section or section size limit exceeded')
      const anchor = selected.section ?? selected.block
      check(anchor?.loc.endTag,
        'Select a section or a complete block to insert after')
      register(html, anchor)
      continue
    }
    check(type === 'edit' && typeof value === 'string' && value.length <= 16000 && !value.includes('\0'), 'Invalid edit value')
    check(['element','component','section','page','global'].includes(scope), 'Unknown scope')
    check(scope !== 'global' || singlePage === true, 'Global edits require a single-page site')
    check(scope !== 'section' || selected.section, 'Select an element in a section')
    check(scope !== 'component' || selected.explicit || selected.firstClass, 'A component needs a class or data-studio-component')
    check(typeof device === 'string' && Object.hasOwn(media,device) && ['base','hover','focus','active'].includes(state), 'Unknown device or state')
    const attribute = ['alt','href','src'].includes(prop)
    if (attribute || prop === 'text') {
      check(state === 'base', 'Interaction states only support CSS')
      if (attribute) {
        check(device === 'all', 'Image and link attributes require All devices')
        if (prop !== 'alt') validateURL(prop, value)
      }
    } else validateCSS(prop, value)

    const candidates = scope === 'element' ? [selected] : items.values()
    for (const item of candidates) {
      check(++work <= 2_000_000, 'Too many scoped edits')
      if (!matches(item, selected, scope)) continue
      check((size += value.length + 128) <= 8_000_000, 'Scoped changes are too large')
      if (attribute) {
        const allowed = {href:['a'], alt:['img'], src:['img','video','audio','source']}
        check(allowed[prop].includes(item.tag), 'Unsupported attribute for ' + item.tag)
        if (prop === 'src') {
          check(!attr(item.node,'srcset') && item.node.parentNode?.tagName !== 'picture',
            'Responsive sources require a coordinated picture or srcset edit')
        }
        item.attrs.set(prop,value)
      } else if (prop === 'text') item.copy.set(device,value)
      else {
        const key = [device,state,prop].join('/')
        item.css.delete(key)
        item.css.set(key,{device,state,prop,value})
      }
    }
  }

  for (const item of items.values()) {
    const {node,id,loc,doc,attrs} = item
    if (item.copy.size) writeText(item,rules)
    if (item.css.size) {
      let key = attr(node,'data-style-key')
      if (key !== undefined) {
        check(usedKeys.get(key) === 1 && /^v-(?:i\d+)?e\d+-*$/.test(key),
          'Existing or duplicate data-style-key conflicts with scoped styles')
      } else {
        key = 'v-' + id
        while (usedKeys.has(key)) key += '-'
        usedKeys.set(key,1)
        attrs.set('data-style-key',key)
      }
      for (const {device,state,prop,value} of item.css.values()) {
        // Device overrides must survive shared edits in a later session too.
        const target = '[data-style-key="' + key + '"]'
        const selector = target.repeat(device === 'all' ? 1 : 2) + (state === 'base' ? '' : ':' + state)
        rules[device].add(selector + '{' + prop + ':' + value + ' !important}')
      }
    }
    if (preview) {
      attrs.set('data-studio-id',id)
      attrs.set('data-studio-source',file + ':' + loc.startLine)
      if (item.explicit === undefined) attrs.set('data-studio-component',item.firstClass || item.tag)
    }
    let extra = ''
    for (const [name,value] of attrs) {
      const range = loc.startTag.attrs?.[name]
      const pair = name + '="' + escape(value) + '"'
      if (range) patch(doc,range.startOffset,range.endOffset,pair)
      else extra += ' ' + pair
    }
    const pos = loc.startOffset + 1 + item.tag.length
    if (extra) patch(doc,pos,pos,extra)
  }
  let css = ''
  for (const [device,list] of Object.entries(rules)) {
    if (!list.size) continue
    const body = [...list].join('\n')
    css += (device === 'all' ? body : '@media ' + media[device] + '{' + body + '}') + '\n'
  }
  if (css) patch(docs[0],sheetAt,sheetAt,'<style>\n' + css + '</style>\n')
  // Resolve fragments from the leaves upward so later edits can target inserted nodes.
  for (const doc of docs.slice(1).reverse()) {
    const {loc,doc:parent} = doc.after
    patch(parent,loc.endOffset,loc.endOffset,'\n' + assemble(doc))
  }
  return assemble(docs[0])
}
