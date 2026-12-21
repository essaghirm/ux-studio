// Run explicitly with Playwright and Chrome available:
// node --test tests/editor-races.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { start } from '../site-studio/scripts/studio.mjs'

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH || 'playwright')

async function setup(t) {
  fs.mkdirSync('.scratch',{recursive:true})
  const dir = fs.mkdtempSync('.scratch/editor-')
  t.after(() => fs.rmSync(dir,{recursive:true,force:true}))
  const file = path.join(dir,'index.html')
  fs.writeFileSync(file,'<!doctype html><html><body><button class="one">One</button><button class="two">Two</button></body></html>')
  const studio = await start(file,{dataRoot:path.join(dir,'state')})
  t.after(studio.close)
  const browser = await chromium.launch({channel:'chrome'})
  t.after(() => browser.close())
  const context = await browser.newContext()
  context.setDefaultTimeout(4000)
  const local = await context.newPage(), remote = await context.newPage()
  await Promise.all([local.goto(studio.url),remote.goto(studio.url+'/editor')])
  const choose = async name => {
    await remote.frameLocator('iframe').locator('.'+name).click()
    await local.locator('#selection').filter({hasText:name}).waitFor()
  }
  await choose('one')
  return {local,remote,choose,file}
}

test('focusing a field before the replacement frame loads cannot overwrite a newer revision', async t => {
  const {local,remote} = await setup(t)
  const held = Promise.withResolvers()
  await local.route('**/preview?*',route => held.resolve(route),{times:1})
  const text = remote.locator('#prop-text')
  await text.fill('Remote')
  await text.press('Tab')
  const request = await Promise.race([held.promise, new Promise((_,reject) => setTimeout(() => reject(Error('No preview reload')),4000).unref())])
  assert.equal(await local.locator('#apply').isDisabled(),true)
  const input = local.locator('#prop-text')
  await input.focus()
  await request.continue()
  await local.frameLocator('iframe').getByText('Remote').waitFor()
  if (await input.inputValue() === 'One') {
    await input.fill('Stale')
    await input.press('Tab')
    await local.evaluate(() => chain)
    assert.equal(await local.locator('#error').isVisible(),true)
  }
  assert.equal(await local.locator('#prop-text').inputValue(),'Remote')
  assert.equal(await remote.locator('#prop-text').inputValue(),'Remote')
  assert.equal(await local.evaluate(async () => (await (await fetch('state')).json()).changes[0].endsWith('Remote')),true)
})

for (const [name,selector,value] of [['radius','#radius','47'],['color','input[aria-label="Text color picker"]','#aa0055']]) {
  test(name+' ignores late native input when another tab changes selection', async t => {
    const {local,choose} = await setup(t)
    const control = local.locator(selector)
    await control.focus()
    await control.dispatchEvent('pointerdown')
    await choose('two')
    // Native dialogs can return focus before dispatching their final input.
    await control.blur()
    await control.focus()
    // Simulate a late event from an already-open native control.
    const change = () => control.evaluate((el,value) => {
      el.value = value
      el.dispatchEvent(new Event('input'))
      el.dispatchEvent(new Event('change'))
    },value)
    await change()
    await local.evaluate(() => chain)
    const current = () => local.evaluate(async () => (await (await fetch('state')).json()).changes)
    assert.deepEqual(await current(),[])
    await choose('one')
    await change()
    await local.evaluate(() => chain)
    assert.deepEqual(await current(),[], 'Returning to the same ID cannot revive a stale gesture')
    await control.dispatchEvent('pointerdown')
    await change()
    await local.evaluate(() => chain)
    assert.equal((await current()).length,1)
  })
}

async function setText(page,value) {
  const text=page.locator('#prop-text')
  await text.fill(value)
  await text.press('Tab')
  await page.frameLocator('iframe').getByText(value).waitFor()
}

test('a concurrent edit invalidates the displayed diff until it is refreshed', async t => {
  const {local,remote,file}=await setup(t)
  await setText(remote,'Reviewed')
  await local.frameLocator('iframe').getByText('Reviewed').waitFor()
  await local.locator('#status').click()
  await local.locator('#diff').click()
  await local.locator('pre').filter({hasText:'Reviewed'}).waitFor()
  await setText(remote,'Replacement')
  await local.locator('pre').filter({hasText:'Reopen Source diff'}).waitFor()
  await local.locator('#closeModal').click()
  await local.frameLocator('iframe').getByText('Replacement').waitFor()
  assert.equal(await local.locator('#apply').isDisabled(),true)
  assert.doesNotMatch(fs.readFileSync(file,'utf8'),/Replacement/)
  await local.locator('#diff').click()
  await local.locator('pre').filter({hasText:'Replacement'}).waitFor()
  await local.locator('#closeModal').click()
  await local.locator('#apply').click()
  await local.locator('#status').filter({hasText:'Changes applied'}).waitFor()
  assert.match(fs.readFileSync(file,'utf8'),/Replacement/)
})

test('two Chrome tabs applying simultaneously commit a shared revision once', {timeout:15000}, async t => {
  const {local,remote,file}=await setup(t)
  await setText(remote,'Shared')
  const tabs=[local,remote]
  const requests=[], gate=Promise.withResolvers()
  await local.context().route('**/action',async route=>{
    requests.push(route.request().postDataJSON())
    if (requests.length===2) gate.resolve()
    await gate.promise
    await route.continue()
  })
  await Promise.all(tabs.map(tab=>tab.locator('#apply').click()))
  await Promise.all(tabs.map(tab=>tab.evaluate(()=>chain)))
  assert.equal(requests.length,2)
  assert.equal(requests[0].type,'apply')
  assert.deepEqual(requests[0],requests[1])
  for(const tab of tabs){
    assert.equal(await tab.evaluate(()=>state.rev),requests[0].rev+1)
    assert.equal(await tab.locator('#error').isVisible(),false)
    assert.equal(await tab.locator('#apply').isDisabled(),true)
  }
  assert.equal(fs.readFileSync(file,'utf8').match(/Shared/g)?.length,1)
})

test('an open diff cannot approve the next draft after another tab applies',async t=>{
  const {local,remote}=await setup(t)
  await setText(remote,'First')
  await local.frameLocator('iframe').getByText('First').waitFor()
  await local.locator('#status').click()
  await local.locator('#diff').click()
  await local.locator('pre').filter({hasText:'First'}).waitFor()
  await remote.locator('#apply').click()
  await remote.locator('#status').filter({hasText:'Changes applied'}).waitFor()
  await setText(remote,'Second')
  await local.locator('pre').filter({hasText:'Reopen Source diff'}).waitFor()
  await local.locator('#closeModal').click()
  await local.frameLocator('iframe').getByText('Second').waitFor()
  assert.equal(await local.locator('#apply').isDisabled(),true)
})
