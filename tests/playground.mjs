import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
const { chromium, webkit, firefox } = createRequire(import.meta.url)(
  process.env.PLAYWRIGHT_PATH || 'playwright',
)
const engine = process.env.FIREFOX ? firefox : process.env.WEBKIT ? webkit : chromium
const browser = await engine.launch(engine === chromium ? { channel: 'chrome' } : {})
const origin = process.env.PLAYGROUND || 'http://127.0.0.1:57261/'
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 970 }, reducedMotion: 'reduce' })
  p.setDefaultTimeout(9000)
  const err = []
  p.on('pageerror', (e) => err.push(e.message))
  p.on('request', (r) => {
    if (new URL(r.url()).origin !== new URL(origin).origin) err.push('unexpected connection')
  })
  await p.goto(origin)
  const frame = p.frameLocator('#canvas')
  assert.equal(await p.getAttribute('#canvas', 'src'), 'canvas.html')
  assert.match(
    await frame.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content'),
    /script-src 'none'/,
  )
  const inside = (selector) => frame.locator(selector)
  const click = (s) => p.locator(s).first().click()
  const act = (x) => click('#dock [data-act="' + x + '"]')
  const tab = (x) => click('#dock [data-tab="' + x + '"]')
  const input = async (s, v) => {
    const e = p.locator(s).first()
    await e.fill(v)
    await e.press('Tab')
  }
  const radius = () => inside('#site .buy').evaluateAll((els) => els.map((e) => e.style.borderRadius))
  const examples = {
    framework: ['Title 1', 'Card 1'],
    research: ['Title 1', 'Card 1'],
    shop: ['Photo 1', 'Card 1'],
    pay: ['Balance', 'Payment summary'],
    tasks: ['Task name 1', 'Task 1'],
    bills: ['Notice title', 'Notice text'],
    agency: ['Print tile 1', 'Workshop print'],
    app: ['Issue name 1', 'Issue 1'],
  }
  assert.equal(await p.locator('[data-site]').count(), 3)
  assert.equal(await p.locator('footer #credits li a').count(), 11)
  assert.equal(await inside('#site a').count(), 0)
  const selected = async (id) => assert.equal(await p.locator('#element').inputValue(), id)
  const pick = (id) => inside('#site [data-edit="' + id + '"]').click()
  const load = async (name) => {
    const before = p.url()
    const tab = p.locator('[data-site="' + name + '"]')
    if (await tab.count()) await tab.click()
    else await p.selectOption('#demoPicker', name)
    await inside('#site.' + name + ' [data-edit]')
      .first()
      .waitFor()
    assert.equal(p.url(), before)
    assert.ok(!new URL(p.url()).searchParams.has('demo'))
  }
  await inside('#site.bootstrap [data-picked]').waitFor()
  await load('framework')
  for (const section of ['features', 'install', 'playground']) {
    await click('nav a[href="#' + section + '"]')
    await p.waitForURL(new URL('#' + section, origin).href)
    assert.equal(await p.getAttribute('[data-site="framework"]', 'aria-pressed'), 'true')
  }
  assert.ok(await p.locator('.top .brand img').evaluate((img) => img.clientWidth <= 136))
  assert.equal(await p.locator('#features article').count(), 9)
  assert.equal(await p.locator('#demoPicker optgroup option').count(), 11)
  assert.ok(
    await p
      .locator('[data-site] img')
      .evaluateAll(
        (icons) => icons.length === 3 && icons.every((i) => i.naturalWidth > 0 && i.clientWidth > 0),
      ),
  )
  for (const [name, child, parent] of [
    ['bootstrap', 'Agents', 'Actions'],
    ['lenis', 'Headline', 'Title group'],
    ['parallax', 'Lighthouse', 'Beacon'],
  ]) {
    await load(name)
    const ids = await inside('#site [data-edit]').evaluateAll((els) => els.map((el) => el.dataset.edit))
    assert.equal(new Set(ids).size, ids.length)
    await pick(child)
    await selected(child)
    await click('[data-parent="' + parent + '"]')
    await selected(parent)
    for (const size of ['phone', 'tablet', 'desktop']) {
      await click('[data-size="' + size + '"]')
      assert.ok(await inside('#site').evaluate((e) => e.scrollWidth <= e.clientWidth + 1), name + ' ' + size)
    }
    await tab('Theme')
    await p.locator('[data-token="Primary"]').evaluate((e) => {
      e.value = '#123456'
      e.dispatchEvent(new Event('input'))
    })
    assert.ok(
      await inside('#site .buy').evaluateAll(
        (els) => els.length && els.every((e) => getComputedStyle(e).backgroundColor === 'rgb(18, 52, 86)'),
      ),
    )
    await click('[data-act=undo]')
    console.log('PASS', name)
  }
  for (const [name, [child, parent]] of Object.entries(examples)) {
    await load(name)
    const ids = await inside('#site [data-edit]').evaluateAll((els) => els.map((el) => el.dataset.edit))
    assert.equal(new Set(ids).size, ids.length)
    assert.ok(ids.length > 30)
    if (name === 'framework' || name === 'research') {
      const logo = inside('#site img[data-edit=Brand]')
      assert.equal(await logo.getAttribute('alt'), name === 'framework' ? 'Laravel' : 'Anthropic')
      await logo.evaluate((img) => img.decode())
      assert.ok(await logo.evaluate((img) => img.naturalWidth > 0))
      assert.equal(await inside('script,iframe,a,form').count(), 0)
      await pick('Brand')
      await selected('Brand')
    }
    await pick(child)
    await selected(child)
    await click('[data-parent="' + parent + '"]')
    await selected(parent)
    await pick('Title 2')
    await selected('Title 2')
    await click('[data-parent="Card 2"]')
    await selected('Card 2')
    await inside('#site').focus()
    await p.keyboard.press('ArrowRight')
    await selected('Card 3')
    await p.keyboard.press('ArrowUp')
    await selected('Card layout')
    await p.keyboard.press('ArrowDown')
    await selected('Card 1')
    await inside('#site [data-edit="Headline"]').dblclick()
    assert.ok(await p.evaluate(() => document.activeElement.matches('textarea[data-prop="text"]')))
    const title = await inside('#site [data-edit="Title 1"]').innerText()
    await act('layers')
    await p.fill('#search', title.split(' ').pop())
    await click('[data-id="Title 1"]')
    await selected('Title 1')
    await pick('Button')
    for (const size of ['phone', 'tablet', 'desktop']) {
      await click('[data-size="' + size + '"]')
      assert.ok(await inside('#site').evaluate((e) => e.scrollWidth <= e.clientWidth + 1), name + ' ' + size)
    }
    await tab('Theme')
    await click('#dock summary:has-text("Borders")')
    await input('[data-token="Radius"]', '18')
    assert.deepEqual(await radius(), Array(4).fill('18px'))
    await click('summary:has-text("Spacing")')
    await input('[data-token="Padding"]', '12')
    assert.equal(
      await inside('#site .buy')
        .first()
        .evaluate((e) => e.style.padding),
      '12px',
    )
    await tab('Design')
    await input('[data-prop="border-radius"]', '9')
    await tab('Theme')
    await input('[data-token="Radius"]', '24')
    assert.deepEqual(await radius(), ['9px', '24px', '24px', '24px'])
    await tab('Design')
    await p.selectOption('#device', 'Phone')
    await input('[data-prop="text"]', 'Hello ' + name)
    await click('[data-size="desktop"]')
    assert.ok(!(await inside('#site .buy').first().innerText()).includes('Hello'))
    await click('[data-size="phone"]')
    assert.equal(await inside('#site .buy').first().innerText(), 'Hello ' + name)
    await tab('Changes')
    await act('save')
    await act('add')
    await click('[data-title="FAQ"]')
    assert.equal(await inside('.extra').count(), 1)
    await tab('Changes')
    await act('restore')
    assert.equal(await inside('.extra').count(), 0)
    await act('diff')
    await p.waitForSelector('#sheet[open]')
    await p.keyboard.press('Escape')
    await act('apply')
    assert.ok(await p.isDisabled('[data-act="apply"]'))
    await act('layers')
    await click('[data-id="Button"]')
    await tab('AI')
    await input('#prompt', 'blue please')
    await act('queue')
    await act('proposal')
    assert.equal(
      await inside('#site .buy')
        .first()
        .evaluate((e) => e.style.backgroundColor),
      'rgb(36, 93, 233)',
    )
    console.log('PASS', name)
  }
  await load('shop')
  await click('[data-size=phone]')
  assert.equal(await inside('#site .buy').first().innerText(), 'Hello shop')
  await click('[data-act=reset]')
  await click('[data-act=undo]')
  assert.equal(await inside('#site .buy').first().innerText(), 'Hello shop')
  const popup = p.waitForEvent('popup')
  await act('open')
  const q = await popup
  await q.waitForSelector('#dock #element')
  await q.locator('[data-prop="border-radius"]').first().fill('15')
  await p.waitForFunction(
    () =>
      document.querySelector('#canvas').contentDocument.querySelector('#site .buy').style.borderRadius ===
      '15px',
  )
  await load('tasks')
  await pick('Task name 2')
  await q.waitForFunction(() => document.querySelector('#element')?.value === 'Task name 2')
  await q.locator('[data-parent="Task 2"]').click()
  await p.waitForFunction(() => document.querySelector('#element')?.value === 'Task 2')
  await q.close()
  await click('#editPage')
  await input('#floating [data-prop=text]', 'Testing')
  assert.equal(await p.locator('h1 span').textContent(), 'Testing')
  await click('#floating [data-tab=Theme]')
  await click('#floating summary:has-text("Spacing")')
  await input('#floating [data-token="Margin"]', '45')
  assert.ok(await p.locator('#command').isVisible())
  await click('#floating [data-act=reset]')
  assert.equal(await p.locator('h1 span').textContent(), 'Edit visually.')
  await click('#editPage')
  await click('#openUrl')
  for (const invalid of [
    'javascript:alert(1)',
    'data:text/html,Hello',
    'https://name@example.org',
    'file:///tmp/site.html',
  ]) {
    await p.fill('#website', invalid)
    await click('#urlForm button')
    assert.ok(await p.locator('#website').evaluate((field) => !field.validity.valid))
  }
  await p.fill('#website', origin + '?demo=research#playground')
  const opened = p.waitForEvent('popup')
  await click('#urlForm button')
  const external = await opened
  await external.waitForLoadState('domcontentloaded')
  assert.equal(await external.evaluate(() => window.opener), null)
  await external.frameLocator('#canvas').locator('#site.research [data-picked]').waitFor()
  assert.equal(external.url(), new URL('#playground', origin).href)
  await external.goto(new URL('?demo=framework#features', origin).href)
  await external.frameLocator('#canvas').locator('#site.framework [data-picked]').waitFor()
  assert.equal(external.url(), new URL('#features', origin).href)
  await external.goto(new URL('?ref=docs&demo=missing#install', origin).href)
  await external.frameLocator('#canvas').locator('#site.bootstrap [data-picked]').waitFor()
  assert.equal(external.url(), new URL('?ref=docs#install', origin).href)
  await external.close()
  await click('#watch')
  await click('#pause')
  await click('#stop')
  for (const width of [320, 390, 535, 536, 700, 767, 768, 820, 890, 891, 1023, 1024, 1131, 1280]) {
    await p.setViewportSize({ width, height: 850 })
    await p.waitForTimeout(120)
    assert.ok(
      await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
      'overflow at ' + width,
    )
  }
  assert.deepEqual(err, [])
  console.log('PASS tabs, reset, landing page controls, tour, breakpoints')
} finally {
  await browser.close()
}
