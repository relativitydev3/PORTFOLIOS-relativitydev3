import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'

const base = process.env.BASE_URL ?? 'http://localhost:5173/'
const dir = process.env.CAPTURES ?? 'docs/capturas'
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
const errors = []
const desktop = { width: 1440, height: 900 }
const mobile = { width: 390, height: 844 }
const only = process.argv[2]
const selected = (name) => !only || only === name
async function visit(viewport, scenario = 'normal') {
  const page = await browser.newPage({
    viewport,
    hasTouch: viewport.width <= 768,
    reducedMotion: scenario === 'reduced' ? 'reduce' : 'no-preference',
  })
  page.setDefaultTimeout(12000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (msg) => {
    if (msg.type() !== 'error') return
    if (['failure', 'svg'].includes(scenario) && /Failed to load resource/i.test(msg.text())) return
    errors.push(msg.text().slice(0, 200))
  })
  if (['webgl', 'svg'].includes(scenario))
    await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (id, ...args) {
        return id === 'webgl2' ? null : get.call(this, id, ...args)
      }
    })
  if (scenario === 'svg') await page.route('**/studio.webp', (r) => r.abort())
  if (scenario === 'failure') await page.route('**/johan.glb', (r) => r.abort())
  if (['slow', 'skip', 'jump'].includes(scenario)) await page.route('**/johan.glb', () => {})
  await page.goto(base, { waitUntil: 'domcontentloaded' })
  await page.locator('h1').waitFor()
  assert.equal(await page.locator('h1').count(), 1)
  console.log('Entrada', viewport.width, scenario)
  return page
}
async function capture(p, label) {
  await p.waitForTimeout(420)
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth === innerWidth),
    'Ancho en ' + label,
  )
  await p.screenshot({ path: dir + '/' + label + '.png' })
}
async function at(p, fraction) {
  await p.evaluate((n) => window.scrollTo(0, Math.round(innerHeight * 1.8 * n)), fraction)
  await p.waitForTimeout(300)
}
async function project(p) {
  await p.waitForFunction(() => {
    const el = document.getElementById('proyectos')
    return (
      Math.abs(el.getBoundingClientRect().top) < 3 &&
      !el.inert &&
      parseFloat(getComputedStyle(el).opacity) > 0.99
    )
  })
}
async function menu(p, id) {
  const button = p.getByRole('button', { name: 'Abrir menú' })
  if (await button.isVisible()) await button.click()
  await p.locator('nav a[href="#' + id + '"]').click()
  if (id === 'proyectos') await project(p)
  else
    await p.waitForFunction(
      (id) => document.getElementById(id).getBoundingClientRect().top < innerHeight * 0.6,
      id,
    )
}
const button = (p, name) => p.getByRole('button', { name, exact: true })
async function order(p) {
  assert(await button(p, 'Enviar pedido').isDisabled())
  await button(p, 'Agregar producto').click()
  await button(p, 'Enviar pedido').click()
  await p.getByText(/1 × Hamburguesa clásica/).waitFor()
  await button(p, 'En preparación').click()
  await p.getByText('En preparación ✓', { exact: true }).waitFor()
}
async function reset(p) {
  await button(p, 'Reiniciar').click()
  assert(await button(p, 'Enviar pedido').isDisabled())
}
async function skip(p) {
  await p.getByRole('link', { name: 'Ver proyectos', exact: true }).click()
  await project(p)
}
async function ready(p) {
  await button(p, 'Pausar movimiento').waitFor()
  await p.waitForFunction(() => document.querySelectorAll('canvas').length === 1)
  await p.evaluate(
    () =>
      new Promise((resolve) => {
        const t = performance.now()
        let n = 0
        const tick = () =>
          ++n >= 32 && performance.now() - t > 1450 ? resolve() : requestAnimationFrame(tick)
        tick()
      }),
  )
}
try {
  if (selected('desktop')) {
    const p = await visit(desktop)
    await ready(p)
    await capture(p, '01-inicio')
    await p.mouse.move(1050, 322)
    await button(p, 'Pausar movimiento').click()
    await button(p, 'Reanudar movimiento').click()
    for (const [k, label] of [
      [0.21, '02-arco'],
      [0.37, '03-hombro'],
      [0.89, '04-monitor'],
      [0.94, '05-empalme'],
      [1, '06-menova'],
    ]) {
      await at(p, k)
      await capture(p, label)
    }
    await project(p)
    await order(p)
    await capture(p, '07-pedido')
    await at(p, 0.85)
    await capture(p, '08-regreso')
    await at(p, 0)
    await skip(p)
    assert(await p.getByText('En preparación ✓').isVisible())
    await reset(p)
    await p.reload({ waitUntil: 'domcontentloaded' })
    await project(p)
    await menu(p, 'experiencia')
    await capture(p, '09-experiencia')
    await menu(p, 'contacto')
    await capture(p, '10-contacto')
    await p.locator('header a[href="#inicio"]').click()
    await p.waitForFunction(() => scrollY === 0)
    await p.mouse.wheel(0, 2400)
    await p.waitForFunction(() => scrollY > 1600)
    await p.mouse.wheel(0, -3000)
    await p.waitForFunction(() => scrollY < 2)
    await skip(p)
    await p.setViewportSize(mobile)
    await p.waitForTimeout(700)
    await project(p)
    await menu(p, 'proyectos')
    await p.setViewportSize(desktop)
    await p.waitForTimeout(700)
    await project(p)
    await menu(p, 'proyectos')
    await p.locator('header a[href="#inicio"]').click()
    await button(p, 'Pausar movimiento').waitFor()
    assert.equal(await p.locator('canvas').count(), 1)
    await p.close()
  }
  if (selected('compact'))
    for (const viewport of [mobile, { width: 768, height: 1024 }]) {
      const p = await visit(viewport)
      await ready(p)
      const prefix = String(viewport.width)
      await capture(p, prefix + '-inicio')
      await menu(p, 'proyectos')
      await capture(p, prefix + '-menova')
      await order(p)
      await reset(p)
      await button(p, 'Convertir en registro').click()
      await p.getByText('20 min', { exact: true }).waitFor()
      await button(p, 'Ver transcripción').evaluate((b) =>
        b.parentElement.scrollIntoView({ block: 'center' }),
      )
      await capture(p, prefix + '-voz')
      await button(p, 'Ver transcripción').click()
      await button(p, 'Generar señal').click()
      await button(p, 'Evaluar señal').click()
      await p.getByText(/no se confirmó/).waitFor()
      await p
        .locator('#mercados button')
        .evaluate((b) => b.parentElement.scrollIntoView({ block: 'center' }))
      await capture(p, prefix + '-mercados')
      await menu(p, 'experiencia')
      await menu(p, 'contacto')
      await p.close()
    }
  if (selected('fallback'))
    for (const scenario of ['reduced', 'webgl', 'failure', 'slow', 'skip', 'jump', 'svg']) {
      const p = await visit(scenario === 'webgl' ? mobile : desktop, scenario)
      if (scenario === 'jump') {
        await skip(p)
      } else {
        if (scenario === 'webgl') {
          await button(p, 'Abrir menú').click()
          assert.equal(await p.evaluate(() => document.activeElement.textContent), 'Proyectos')
          await p.keyboard.press('Escape')
          assert.equal(
            await p.evaluate(() => document.activeElement.getAttribute('aria-label')),
            'Abrir menú',
          )
        }
        if (scenario === 'skip') await p.getByText(/Saltar intro/).click()
        await p.waitForFunction(
          () => !document.querySelector('canvas') && !document.body.textContent.includes('Saltar intro'),
          undefined,
          { timeout: 9000 },
        )
        await p.waitForFunction(() => document.images[0].naturalWidth > 0)
        if (['reduced', 'webgl'].includes(scenario)) await capture(p, scenario)
        if (scenario === 'svg') assert((await p.locator('img').getAttribute('src')).endsWith('.svg'))
        if (scenario === 'reduced') {
          assert(!(await p.locator('html').evaluate((e) => e.classList.contains('lenis'))))
          await p.keyboard.press('Tab')
          assert.equal(await p.evaluate(() => document.activeElement.textContent), 'Saltar al contenido')
          await p.keyboard.press('Enter')
          await project(p)
          await p.keyboard.press('Tab')
          assert.equal(
            await p.evaluate(() => document.activeElement.textContent.trim()),
            'Visitar Menova',
          )
        } else await menu(p, 'proyectos')
      }
      await order(p)
      await reset(p)
      await menu(p, 'contacto')
      await p.close()
    }
  assert.deepEqual(errors, [])
  console.log('OK', only || 'todos los modos')
} finally {
  if (errors.length) console.error(errors)
  await browser.close()
}
