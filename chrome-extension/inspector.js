// Runs in Chrome's isolated world only after an explicit toolbar or shortcut action.
;(() => {
  if (globalThis.__uxStudioToggle) return globalThis.__uxStudioToggle()
  const host = document.createElement('div')
  host.setAttribute('data-ux-studio-inspector', '')
  host.style.cssText =
    'all:initial!important;display:block!important;position:fixed!important;inset:0!important;pointer-events:none!important;z-index:2147483647!important'
  const root = host.attachShadow({ mode: 'open' })
  const css = new CSSStyleSheet()
  css.replaceSync(`
 *{box-sizing:border-box}
 [hidden]{display:none!important}
 aside,#launch,#tag{font:13px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#18181c;direction:ltr;letter-spacing:normal}
 aside,#launch{position:fixed;top:14px;right:14px;background:white;box-shadow:0 12px 50px #14142229,0 0 0 1px #1112;border-radius:17px;width:min(311px,calc(100vw - 28px));max-height:calc(100vh - 28px);overflow:auto;overscroll-behavior:contain;pointer-events:auto;padding:15px;color-scheme:light}
 aside.left{left:14px;right:auto}
 header,footer,.row{display:flex;align-items:center;gap:6px}
 header{margin-bottom:14px}
 strong{font-size:17px;font-weight:660;letter-spacing:-.5px;margin-right:auto}
 strong:before{content:"";display:inline-block;width:10px;height:10px;border-radius:3px;background:#ef4036;margin-right:7px}
 button,select,input,textarea{font:inherit;color:inherit;background:#f2f2f5;border-radius:8px;border:1px solid #00000008;padding:7px 9px;min-width:0}
 button{font-weight:550;cursor:pointer}
 button:hover{background:#e6e6eb}
 button:disabled{opacity:.45;cursor:default}
 :focus-visible{outline:2px solid #246aff;outline-offset:2px}
 #launch,[aria-pressed=true]{width:auto;background:#17171b;color:white}
 #launch{top:auto;bottom:16px;padding:10px 16px}
 #launch:hover,[aria-pressed=true]:hover{background:#303037}
 #node{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:ui-monospace,monospace;color:#414149;font-size:12px}
 #controls{display:grid;grid-template-columns:1fr 1fr;gap:10px 12px;margin:14px 0}
 label{display:grid;gap:3px;color:#45454c;font-size:12px;min-width:0}
 label>*{width:100%;font-size:13px;color:#17171a}
 textarea{resize:vertical;min-height:55px}
 label:has(textarea){grid-column:1/-1}
 input,select{height:32px}
 input[type=color]{padding:2px 4px;cursor:pointer}
 footer{border-top:1px solid #e8e8ec;margin-top:12px;padding-top:12px}
 footer button{flex:1}
 #notice{color:#63636e;font-size:12px;margin-top:10px}
 #outline{position:fixed;outline:2px solid #2563eb;outline-offset:1px;background:#2563eb08;pointer-events:none}
 #tag{position:fixed;background:#1e55c8;color:white;padding:2px 6px;border-radius:4px;font-size:12px}
 `)
  root.adoptedStyleSheets = [css]
  function add(parent, tag, text = '', id = '') {
    const el = document.createElement(tag)
    if (text) el.textContent = text
    if (id) el.id = id
    parent.append(el)
    return el
  }
  function button(parent, name, fn) {
    const el = add(parent, 'button', name)
    el.type = 'button'
    el.onclick = fn
    return el
  }
  const outline = add(root, 'div', '', 'outline'),
    tag = add(root, 'span', '', 'tag')
  const panel = add(root, 'aside')
  panel.setAttribute('aria-label', 'UX Studio inspector')
  const header = add(panel, 'header')
  add(header, 'strong', 'UX Studio')
  button(header, 'Move', () => panel.classList.toggle('left'))
  button(header, 'Hide', () => toggle(true))
  const close = button(header, '×', dispose)
  close.setAttribute('aria-label', 'Close and revert changes')
  close.title = 'Close and revert changes'
  const row = add(panel, 'div')
  row.className = 'row'
  const pick = button(row, 'Select', () => setPicking(!picking))
  const nodeName = add(row, 'span', 'Pick an element', 'node')
  const parent = button(row, 'Parent', () => select(selected?.parentElement))
  const controls = add(panel, 'div', '', 'controls')
  const footer = add(panel, 'footer')
  const undo = button(footer, 'Undo', () => step(history, future))
  const redo = button(footer, 'Redo', () => step(future, history))
  const reset = button(footer, 'Reset', resetAll)
  const notice = add(panel, 'div', '', 'notice')
  notice.setAttribute('role', 'status')
  const launch = button(root, 'Edit with UX Studio', () => toggle(false))
  launch.id = 'launch'
  launch.hidden = true
  const history = [],
    future = []
  const abort = new AbortController()
  let selected = null,
    hover = null,
    picking = true,
    frame = 0
  const eligible = (el) =>
    el instanceof HTMLElement &&
    !el.matches('html,head,meta,link,title,base,noscript,template') &&
    el !== host &&
    el !== document.documentElement &&
    !el.isContentEditable &&
    !el.closest('input,textarea,select,option,iframe,object,embed,script,style,noscript,[role="textbox"]')
  function draw() {
    frame = 0
    const el = hover || selected
    outline.hidden = tag.hidden = panel.hidden || !el?.isConnected
    if (outline.hidden) return
    const r = el.getBoundingClientRect()
    if (r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth || !r.width || !r.height) {
      outline.hidden = tag.hidden = true
      return
    }
    Object.assign(outline.style, {
      left: r.left + 'px',
      top: r.top + 'px',
      width: r.width + 'px',
      height: r.height + 'px',
    })
    tag.textContent = el.localName
    tag.style.left = Math.max(3, Math.min(r.left, innerWidth - 90)) + 'px'
    tag.style.top = Math.max(3, r.top > 24 ? r.top - 22 : r.top + 2) + 'px'
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw)
  }
  function status() {
    undo.disabled = reset.disabled = !history.length
    redo.disabled = !future.length
    parent.disabled = !eligible(selected?.parentElement)
    notice.textContent = picking
      ? 'Click an element to inspect it. Esc stops selection.'
      : 'Preview only. Reload or close to clear your changes.'
    schedule()
  }
  function setPicking(value) {
    picking = value
    hover = null
    pick.setAttribute('aria-pressed', String(picking))
    status()
  }
  function toggle(hide) {
    panel.hidden = hide
    launch.hidden = !hide
    setPicking(!hide && !selected)
  }
  globalThis.__uxStudioToggle = () => toggle(!panel.hidden)
  function dispose() {
    abort.abort()
    resetAll()
    cancelAnimationFrame(frame)
    host.remove()
    delete globalThis.__uxStudioToggle
  }
  // Restore only the properties we modified, preserving unrelated changes made by the page.
  function properties(key) {
    const sides = ['top', 'right', 'bottom', 'left']
    if (key === 'margin' || key === 'padding') return sides.map((side) => key + '-' + side)
    if (key === 'border-radius')
      return ['top-left', 'top-right', 'bottom-left', 'bottom-right'].map(
        (corner) => 'border-' + corner + '-radius',
      )
    if (key.startsWith('border-')) return sides.map((side) => 'border-' + side + '-' + key.slice(7))
    return [key]
  }
  function read(el, key) {
    return key === 'text'
      ? [el.data, '']
      : [el.style.getPropertyValue(key), el.style.getPropertyPriority(key)]
  }
  function write(el, key, [value, priority]) {
    if (key === 'text') el.data = value
    else if (value) el.style.setProperty(key, value, priority)
    else el.style.removeProperty(key)
  }
  function change(el, key, value, group) {
    if (!el.isConnected) return
    const changes = properties(key).map((prop) => ({ el, key: prop, before: read(el, prop) }))
    write(el, key, [value, 'important'])
    for (const item of changes) item.after = read(el, item.key)
    const prev = history.at(-1)
    if (prev?.group === group) prev.changes.forEach((item, i) => (item.after = changes[i].after))
    else history.push({ changes, group })
    future.length = 0
    status()
  }
  function restore(entry, undoing) {
    for (const { el, key, before, after } of entry.changes) {
      const [value, priority] = read(el, key)
      const expected = undoing ? after : before
      if (value === expected[0] && priority === expected[1]) write(el, key, undoing ? before : after)
    }
  }
  function step(from, to) {
    const entry = from.pop()
    if (!entry) return
    restore(entry, from === history)
    to.push(entry)
    select(selected)
  }
  function resetAll() {
    while (history.length) restore(history.pop(), true)
    future.length = 0
    select(selected)
  }
  function select(el) {
    selected = eligible(el) && el.isConnected ? el : null
    controls.replaceChildren()
    setPicking(false)
    nodeName.textContent = selected ? el.localName : 'Pick an element'
    if (!selected) return
    const cs = getComputedStyle(el)
    const field = (title, key, type, initial, target = el) => {
      const label = add(controls, 'label', title)
      const input = add(label, type === 'text' ? 'textarea' : Array.isArray(type) ? 'select' : 'input')
      if (Array.isArray(type)) {
        for (const name of new Set([initial, ...type])) add(input, 'option', name)
      } else if (type !== 'text') input.type = type
      if (type === 'number') {
        input.min = key === 'margin' ? '-100' : '0'
        input.max = '500'
        input.step = 'any'
      }
      input.value = initial
      let group = {}
      input.oninput = () => {
        if (type === 'number' && (!input.value || !input.validity.valid)) return
        change(target, key, input.value + (type === 'number' ? 'px' : ''), group)
      }
      input.onchange = () => {
        group = {}
      }
    }
    if (
      el.childNodes.length === 1 &&
      el.firstChild.nodeType === Node.TEXT_NODE &&
      el.firstChild.data.trim()
    ) {
      field('Text', 'text', 'text', el.firstChild.data, el.firstChild)
    }
    for (const [name, key] of [
      ['Text color', 'color'],
      ['Background', 'background-color'],
      ['Border color', 'border-color'],
    ]) {
      const rgb = cs.getPropertyValue(key).match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/)
      const hex = rgb
        ? '#' +
          rgb
            .slice(1)
            .map((n) => Number(n).toString(16).padStart(2, '0'))
            .join('')
        : '#000000'
      field(name, key, 'color', hex)
    }
    field('Border style', 'border-style', ['none', 'solid', 'dashed', 'dotted', 'double'], cs.borderStyle)
    for (const [name, key] of [
      ['Border', 'border-width'],
      ['Radius', 'border-radius'],
      ['Font size', 'font-size'],
      ['Line height', 'line-height'],
      ['Padding', 'padding'],
      ['Margin', 'margin'],
    ]) {
      const value = cs.getPropertyValue(key)
      field(name + ' (px)', key, 'number', /^-?[\d.]+px$/.test(value) ? parseFloat(value) : '')
    }
    field('Font', 'font-family', ['system-ui', 'Arial', 'Georgia', 'monospace'], cs.fontFamily)
    field('Weight', 'font-weight', ['300', '400', '500', '600', '700', '800'], cs.fontWeight)
  }
  function outside(e) {
    return picking && e.target !== host
  }
  function target(e) {
    const el = e.target instanceof SVGElement ? e.target.closest('svg')?.parentElement : e.target
    return eligible(el) ? el : null
  }
  function listen(type, handler) {
    window.addEventListener(type, handler, { capture: true, signal: abort.signal })
  }
  listen('pointerover', (e) => {
    hover = outside(e) ? target(e) : null
    schedule()
  })
  for (const event of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) {
    listen(event, (e) => {
      if (!outside(e)) return
      e.preventDefault()
      e.stopImmediatePropagation()
      if (event === 'click') {
        const el = target(e)
        if (el) select(el)
        else notice.textContent = 'Choose an element outside a form field or embedded frame.'
      }
    })
  }
  listen('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) {
      e.stopImmediatePropagation()
      if (picking) setPicking(false)
      else toggle(true)
    }
  })
  listen('resize', schedule)
  listen('scroll', schedule)
  document.documentElement.append(host)
  setPicking(true)
})()
