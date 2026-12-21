import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
import { mkdtemp, cp, writeFile, rm, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { resolve, join } from 'node:path'
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright')
const dir = await mkdtemp(join(tmpdir(), 'ux-chrome-'))
const ext = resolve(process.env.EXT_DIR || 'chrome-extension')
const manifest = JSON.parse(await readFile(join(ext, 'manifest.json'), 'utf8'))
assert.deepEqual(manifest.permissions, ['activeTab', 'scripting'])
assert.equal(manifest.host_permissions, undefined)
assert.equal(manifest.content_scripts, undefined)
async function launch(folder) {
  const context = await chromium.launchPersistentContext('', {
    channel: 'chromium',
    headless: true,
    viewport: { width: 1280, height: 800 },
    args: ['--disable-extensions-except=' + folder, '--load-extension=' + folder],
  })
  context.setDefaultTimeout(6000)
  return context
}
async function load(context) {
  const worker = context.serviceWorkers()[0] || (await context.waitForEvent('serviceworker'))
  const page = context.pages()[0] || (await context.newPage())
  await page.goto('http://127.0.0.1:57261/')
  await page.locator('#element').waitFor()
  const run = () =>
    worker.evaluate(async () => {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
      await openInspector(tab)
    })
  return { worker, page, run }
}
let ctx
try {
  ctx = await launch(ext)
  const regular = await load(ctx)
  await regular.run()
  assert.equal(
    await regular.page.locator('[data-ux-studio-inspector]').count(),
    0,
    'No access before user action',
  )
  assert.equal(await regular.worker.evaluate(() => chrome.runtime.getManifest().version), manifest.version)
  await ctx.close()
  // Headless automation cannot press the Chrome toolbar. Use a separate test-only copy granted loopback access.
  await cp(ext, dir, { recursive: true })
  await writeFile(
    join(dir, 'manifest.json'),
    JSON.stringify({ ...manifest, host_permissions: ['http://127.0.0.1/*'] }),
  )
  ctx = await launch(dir)
  const { page: p, run } = await load(ctx)
  const host = p.locator('[data-ux-studio-inspector]')
  await run()
  await host.waitFor({ state: 'attached' })
  const press = (name) => host.getByRole('button', { name, exact: true }).click()
  const headline = p.locator('h1 span')
  const before = await headline.innerText()
  await headline.evaluate((e) => (e.style.paddingLeft = '3px'))
  await headline.click()
  await host.locator('textarea').fill('Design visually.')
  assert.equal(await headline.innerText(), 'Design visually.')
  await press('Undo')
  assert.equal(await headline.innerText(), before)
  await press('Redo')
  assert.equal(await headline.innerText(), 'Design visually.')
  await host.getByLabel('Font size (px)').fill('66')
  assert.equal(await headline.evaluate((e) => e.style.fontSize), '66px')
  if (process.env.EXT_SCREENSHOT) await p.screenshot({ path: process.env.EXT_SCREENSHOT })
  await host.getByLabel('Padding (px)').fill('12')
  assert.equal(await headline.evaluate((e) => e.style.paddingRight), '12px')
  await press('Parent')
  assert.equal(await host.locator('#node').innerText(), 'h1')
  await press('Reset')
  assert.equal(await headline.innerText(), before)
  assert.equal(await headline.evaluate((e) => e.style.fontSize), '')
  assert.equal(await headline.evaluate((e) => e.style.paddingLeft), '3px')
  assert.equal(await headline.evaluate((e) => e.style.paddingRight), '')
  await press('Hide')
  await press('Edit with UX Studio')
  await press('Select')
  await p.locator('.brand').click()
  assert.equal(new URL(p.url()).hash, '')
  await run()
  await host.locator('#launch').waitFor()
  await run()
  await press('Close and revert changes')
  assert.equal(await host.count(), 0)
  await run()
  await p.reload()
  assert.equal(await host.count(), 0)
  console.log('PASS packaged extension permissions and loopback inspector interaction')
} finally {
  await ctx?.close()
  await rm(dir, { recursive: true, force: true })
}
