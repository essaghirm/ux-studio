import test from 'node:test'
import assert from 'node:assert/strict'
import { parse } from '../ux-studio/scripts/parser.mjs'
import { render } from '../ux-studio/scripts/html.mjs'

const source = `<!doctype html>
<html><head><title>A</title></head><body>
<section><a class="btn primary" href='/book'>Book</a><a class=btn>Buy</a><a>More</a></section>
<section><a class=btn>Find</a><p class=btn>Notes</p><img src="x"/></section>
</body></html>`
function nodes(html, tag) {
  const all = []
  function walk(node) {
    if (node.tagName === tag) all.push(Object.fromEntries(node.attrs.map(a => [a.name, a.value])))
    node.childNodes?.forEach(walk)
  }
  walk(parse(html))
  return all
}
const ids = (html, tag) => nodes(html, tag).map(n => n['data-studio-id'])
const preview = (s, edits = []) => render(s, edits, { preview: true })
const [id] = ids(preview(source), 'a')
const edit = (prop, value, options) => ({type: 'edit', id, prop, value, ...options})

test('pristine markup, stable preview IDs and escaped metadata', () => {
  assert.equal(render(source, []), source)
  const file = 'A"&<.html'
  const html = render(source, [edit('text', 'Another label')], {preview:true, file})
  assert.deepEqual(ids(html, 'a'), ids(preview(source), 'a'))
  assert.equal(nodes(html, 'a')[0]['data-studio-source'], file + ':3')
  assert.equal(nodes(html, 'a')[0]['data-studio-component'], 'btn')
  assert.equal(new Set(ids(html, 'a')).size, 4)
  assert.ok(ids(html, 'body')[0])
  assert.equal(ids(html, 'title')[0], undefined)
})

test('patches shared attributes and text without reformatting', () => {
  const result = render(source, [edit('href','?a=b&c=2'), edit('text','<b>&'),
    edit('alt','" onerror="bad', {id:ids(preview(source),'img')[0]})])
  assert.equal(result, source.replace("href='/book'>Book", 'href="?a=b&amp;c=2">&lt;b&gt;&amp;')
    .replace('<img ', '<img alt="&quot; onerror=&quot;bad" '))
  assert.equal(nodes(result,'img')[0].onerror, undefined)
})

test('scope limits, including explicit components and single-page global', () => {
  for (const [scope,count] of Object.entries({element:1,component:3,section:3,page:4,global:4})) {
    const result = render(source,[edit('text','new',{scope})], {singlePage:true})
    assert.equal(result.split('>new<').length - 1,count)
  }
  assert.throws(() => render(source,[edit('color','red',{scope:'global'})]),/single.page/i)
  const s = '<section><p data-studio-component="Card">A</p><b data-studio-component="Card">B</b><p>C</p></section>'
  const result = render(s,[edit('text','X',{scope:'component',id:ids(preview(s),'p')[0]})])
  assert.equal(result,s.replace('>A<','>X<').replace('>B<','>X<'))
})

test('responsive text and CSS survive newer shared edits, re-opened copy is editable', () => {
  const changes = [edit('text','Mobile',{device:'phone'}),edit('text','Shared'),
    edit('color','#abc',{device:'tablet'}),edit('color','red'),edit('color','green',{device:'desktop',state:'hover'})]
  const result = render(source,changes)
  assert.doesNotMatch(result,/data-studio-|<script/)
  assert.match(result, /data-copy-device="phone"[^>]*>Mobile</)
  assert.match(result, /data-copy-device="all"[^>]*>Shared</)
  assert.match(result, /max-width: *767px/)
  assert.match(result, /min-width: *768px.*max-width: *1023px/)
  assert.match(result, /min-width: *1024px.*:hover.*green/)
  assert.ok(result.indexOf('red !important') < result.indexOf('#abc !important'))
  const updated = render(result,[edit('text','New',{id:ids(preview(result),'a')[0]})])
  assert.match(updated,/>Mobile</)
  assert.match(updated,/>New</)
})

test('rejects unsafe edits and unsupported scope, state or device combinations', () => {
  for (const e of [edit('onclick','x'),edit('style','width:5px'),edit('color','blue;display:none'),
    edit('color','</style><script>'),edit('background','url(https://evil)'),edit('background','image-set("x" 1x)'),
    edit('background','u\\rl(x)'),edit('transform','rotate(3deg'),edit('font-family','"oops'),
    edit('href','java\nscript:alert(1)'),edit('href','data:text/html,hi'),edit('href','//evil'),
    edit('text','A',{state:'hover'}),edit('href','#abc',{device:'phone'}),edit('src','x'),
    edit('color','red',{state:'x'}),edit('color','red',{scope:'bogus'}),edit('color','red',{device:'x'}),
    edit('text','Oops',{id:ids(preview(source),'section')[0]}),edit('text','x',{id:'missing'})]) {
    assert.throws(() => render(source,[e]),undefined,JSON.stringify(e))
  }
})

test('supports sections, edits inside inserted markup, no shifting original IDs', () => {
  for (const kind of ['services','cta','faq','pricing','contact','custom']) {
    const insert = {type:'insert',kind,id,html:'<section><h2>News</h2></section>'}
    const html = preview(source,[insert])
    assert.equal(ids(html,'section').length,3)
    assert.equal(ids(html,'section')[2],ids(preview(source),'section')[1])
    const result = render(source,[insert,edit('text','Our offers',{id:ids(html,'h2')[0]})])
    assert.match(result, /Our offers/)
    assert.doesNotMatch(result,/data-studio-|<script/)
  }
  for (const html of ['<section onclick="bad()"></section>', '<section><script>x()</script></section>',
    '<section><a href="javascript:bad()">X</a></section>','<section>unclosed']) {
    assert.throws(() => render(source,[{type:'insert',kind:'custom',id,html}]))
  }
})

test('unclassed components, missing sections and duplicate style keys fail closed', () => {
  const s = '<button>OK</button>'
  for (const scope of ['section','component']) {
    assert.throws(() => render(s,[edit('text','Go',{id:'e0',scope})]))
  }
  const dup = '<a data-style-key="v-e0">One</a><a data-style-key="v-e0">Two</a>'
  assert.throws(() => render(dup,[edit('color','red',{id:'e0'})]), /duplicate/)
  assert.throws(() => render(source,[{type:'insert',id,kind:'custom',html:'<section><body onload="alert(1)"></section>'}]))
  assert.throws(() => render(source,[{type:'insert',id,kind:'custom',html:'<section><img src="ok" src="x"></section>'}]))
  assert.throws(() => render(source,[edit('text','x'.repeat(16001))]))
  assert.throws(() => render('<div>'.repeat(300),[],{preview:true}),/nested/)
})

test('responsive sources fail explicitly, regular media URLs and mixed-case attributes work', () => {
  const s = '<IMG SRC=old alt="Description"><video src="x"></video>'
  assert.equal(render(s,[edit('src','/file.png',{id:'e0'})]),s.replace('SRC=old','src="/file.png"'))
  assert.equal(render(s,[edit('src','/file.mp4',{id:ids(preview(s),'video')[0]})]),s.replace('src="x"','src="/file.mp4"'))
  assert.throws(() => render('<img src="x" srcset="y 2x">',[edit('src','/img.png',{id:'e0'})]),/srcset/)
})

test('nested sections stay independent and inserted fragments support cumulative operations', () => {
  const s = '<section><p>One</p><section><p>Two</p></section></section>'
  const [p] = ids(preview(s),'p')
  const changed = render(s,[edit('text','New',{id:p,scope:'section'})])
  assert.equal(changed,s.replace('One','New'))
  const first = {type:'insert',id:p,kind:'cta'}
  const [heading] = ids(preview(s,[first]),'h2')
  const second = {type:'insert',id:heading,kind:'faq'}
  const html = preview(s,[first,second])
  assert.equal(ids(html,'h2')[0], heading)
  assert.equal(new Set(ids(html,'h2')).size, 2)
  assert.ok(html.indexOf('Ready to get started') < html.indexOf('Frequently asked'))
})

test('styles use fixed property names and permit common CSS functions with balanced nesting', () => {
  const values = {
    'grid-template-columns':'repeat(3, minmax(0, 1fr))',
    'font-family':'"SF Pro", sans-serif',
    'font-size':'clamp(1rem, calc(2vw + 1rem), 3rem)',
    transform:'translateX(-3px) scale(1.2)', transition:'all 120ms ease-out',
    'background-color':'rgb(20 44 10 / 0.9)'
  }
  const result = render(source,Object.entries(values).map(([p,v])=>edit(p,v)))
  for (const [p,v] of Object.entries(values)) assert.ok(result.includes(p + ':' + v + ' !important'))
  assert.equal(nodes(result,'a').filter(n=>n['data-style-key']).length,1)
})

test('a later session wins the same style slot with an explicit body and omitted head end tag', () => {
  for (const initial of [
    '<body><button>Go</button>',
    '<head><title>X</title><body><button>Go</button></body>',
    '<body><style>[data-style-key="v-e6"]{color:black !important}</style><button data-style-key="v-e6">Go</button>'
  ]) {
    const apply = (s,value) => render(s,[edit('color',value,{id:ids(preview(s),'button')[0]})])
    const first = apply(initial,'red')
    const second = apply(first,'blue')
    const key = nodes(first,'button')[0]['data-style-key']
    assert.equal(nodes(second,'button')[0]['data-style-key'],key)
    const rule = '[data-style-key="' + key + '"]{color:'
    assert.ok(second.indexOf(rule + 'red !important}') > second.indexOf(rule + 'black !important}'))
    assert.ok(second.indexOf(rule + 'blue !important}') > second.indexOf(rule + 'red !important}'))
  }
})

test('scoped styles reserve keys on skipped subtrees and reject reused ambiguous keys', () => {
  const skipped = '<svg><g data-style-key="v-e0"></g></svg><template><p data-style-key="v-e0-"></p></template>'
  const changes = [edit('color','red',{id:'e0'})]
  const result = render('<button>Go</button>' + skipped,changes)
  assert.equal(nodes(result,'button')[0]['data-style-key'],'v-e0--')
  assert.match(result,/\[data-style-key="v-e0--"\]\{color:red/)
  assert.ok(result.endsWith(skipped))
  assert.throws(() => render('<button data-style-key="v-e0">Go</button>' + skipped,changes),/duplicate/)
})

test('global theme validates values and applies component spacing after general padding', () => {
  const theme = (prop, value) => ({type:'theme', prop, value, device:'all'})
  const out = render(source, [theme('buttonSpace','8px'), theme('padding','16px')])
  assert.ok(out.includes('--ux-padding:16px'))
  assert.ok(out.indexOf('--ux-button-space:8px') > out.indexOf('--ux-padding:16px'))
  for (const change of [theme('unknown','red'), theme('--brand','red;}body{color:blue'),
    theme('primary','url(https://example.com/a)'), {...theme('radius','8px'),device:'invalid'}]) {
    assert.throws(() => render(source, [change]))
  }
})
