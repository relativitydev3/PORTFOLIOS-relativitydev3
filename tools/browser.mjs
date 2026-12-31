import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdir, readFile } from 'node:fs/promises'
import { portfolio } from '../src/data/portfolio.ts'
const base = process.env.BASE_URL ?? 'http://localhost:5173/'
const dir = process.env.CAPTURES ?? 'docs/recorrido'
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
const errors = []
const ids = ['inicio', 'stack', 'experiencia', 'proyectos', 'contacto']
const cv = await readFile(new URL('../public' + portfolio.cv, import.meta.url))
assert.equal(cv.subarray(0, 5).toString(), '%PDF-')

async function checkDownload(page, selector) {
  const link = page.locator(selector).getByRole('link', { name: 'Descargar CV en PDF' })
  const [download] = await Promise.all([page.waitForEvent('download'), link.click()])
  assert.equal(download.suggestedFilename(), portfolio.cv.split('/').at(-1))
  assert(cv.equals(await readFile(await download.path())), 'La descarga debe conservar el PDF')
}
function watch(page) {
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
}

// Grabar en una página aparte evita que las capturas y las pruebas de foco
// alteren el tamaño o la posición del recorrido.
async function recordTour() {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    recordVideo: { dir: '.qa', size: { width: 1152, height: 720 } },
  })
  watch(page)
  await page.goto(base)
  await page.getByLabel('Pausar movimiento').waitFor()
  await page.waitForTimeout(2400)
  for (const [dy, wait] of [
    [430, 1200],
    [420, 1800],
    [380, 1350],
    [360, 1450],
    [360, 1400],
    [460, 900],
    [470, 2200],
    [480, 1200],
    [460, 2400],
    [700, 1600],
    [500, 2300],
    [-1800, 850],
    [-1700, 850],
    [-2600, 2000],
  ]) {
    await page.mouse.wheel(0, dy)
    await page.waitForTimeout(wait)
  }
  await page.close()
  await page.video().saveAs(dir + '/scroll.webm')
}
try {
  for (const [width, height, mode, deviceScaleFactor = 1] of [
    [1440, 900],
    [1366, 768],
    [1534, 696, undefined, 1.25],
    [768, 1024],
    [390, 844],
    [390, 844, 'reduce'],
    [1366, 768, 'fallback'],
  ]) {
    const key = mode || String(width)
    if (process.argv[2] && process.argv[2] !== key) continue
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor,
      isMobile: width === 390,
      hasTouch: width === 390,
      reducedMotion: mode === 'reduce' ? 'reduce' : 'no-preference',
    })
    page.setDefaultTimeout(30000)
    watch(page)
    if (mode === 'fallback')
      await page.addInitScript(() => {
        const get = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (type, ...args) {
          return type === 'webgl2' ? null : get.call(this, type, ...args)
        }
      })
    await page.goto(base)
    await page.locator('h1').waitFor()
    assert.equal(await page.locator('#proyectos + #contacto').count(), 1)
    assert.equal(await page.locator('#inicio h1 ~ p').textContent(), portfolio.intro)
    assert.doesNotMatch(await page.locator('#inicio').textContent(), /Menova/i)
    const menova = portfolio.freelance.find((project) => project.title === 'Menova')
    assert.equal(await page.locator(`#proyectos a[href="${menova.url}"]`).count(), 1)
    await page.evaluate(() => document.fonts.ready)
    if (!mode) {
      const pause = page.getByLabel('Pausar movimiento')
      await pause.waitFor()
      await page.waitForTimeout(950)
      if (width === 1440) {
        const shot = () => page.screenshot({ clip: { x: 900, y: 260, width: 350, height: 480 } })
        const a = await shot()
        await page.waitForTimeout(550)
        assert(!a.equals(await shot()))
      }
      await pause.click()
    } else assert.equal(await page.locator('canvas').count(), 0)
    const languages = await page
      .getByText(/TypeScript · Python/)
      .first()
      .boundingBox()
    assert(languages.y >= 0 && languages.y + languages.height < height)
    assert.deepEqual(
      await page.locator('header a[href^="#"]').evaluateAll((links) => links.map((a) => a.hash)),
      ids.map((id) => '#' + id),
    )
    assert.deepEqual(
      await page.locator('main [id][tabindex="-1"]').evaluateAll((els) => els.map((el) => el.id)),
      ids,
    )
    assert.equal(await page.locator('canvas').count(), mode ? 0 : 1)
    if (width >= 1000) {
      const hero = await page.locator('#studio').boundingBox()
      const name = await page.locator('h1').boundingBox()
      assert(Math.abs(hero.y) < 1 && hero.height >= height - 1, 'El avatar debe estar en la portada')
      assert(name.x < width * 0.15 && name.x + name.width < width * 0.62, 'Nombre a la izquierda')
      assert.equal(await page.locator('#inicio #stack').count(), mode ? 0 : 1)
    }
    for (const id of ids) {
      if (id !== 'inicio') {
        if (width < 701 && id !== 'contacto') await page.locator('header button').click()
        const a = page.locator('header a[href="#' + id + '"]')
        if (width < 701 && id !== 'contacto') {
          for (let i = 1; i < ids.indexOf(id); i++) await page.keyboard.press('Tab')
          assert(await a.evaluate((el) => document.activeElement === el))
        } else await a.focus()
        await page.keyboard.press('Enter')
      }
      await page.waitForTimeout(550)
      const status = await page.evaluate(() => ({
        y: scrollY,
        focus: document.activeElement.id,
        current: document.querySelector('header [aria-current]')?.hash,
        overflow: document.documentElement.scrollWidth - innerWidth,
        visible: [...document.querySelectorAll('#stack article')].map(
          (a) => getComputedStyle(a).opacity,
        ),
      }))
      console.log(
        key,
        id,
        status.y,
        status.focus,
        status.current,
        status.overflow,
        id === 'stack' ? status.visible : '',
      )
      if (id === 'stack' && width >= 1000 && !mode) {
        const rect = await page.locator('#stack').boundingBox()
        assert(rect.y >= 82 && rect.y + rect.height <= height + 1)
        assert(Math.abs(rect.width - 2 * rect.height) < 1)
        assert(Math.abs(rect.x + rect.width / 2 - width / 2) < 1)
        assert(status.visible.every((o) => o === '1'))
      }
      await page.screenshot({ path: dir + '/' + key + '-' + id + '.png' })
      if (id === 'inicio') await checkDownload(page, 'header')
      if (id === 'inicio' && (width === 1440 || (width === 390 && !mode))) {
        const distance = (await page.locator('#inicio').boundingBox()).height - height
        assert.equal(await page.locator('#inicio #stack').count(), 1)
        assert.equal(await page.locator('[data-stack-track]').count(), 0)
        for (const [progress, frame] of [
          [width === 390 ? 0.09 : 0.2, 'perfil'],
          [width === 390 ? 0.22 : 0.39, 'hombro'],
          [0.54, 'monitor'],
          [0.9],
          [0.39],
          [0],
        ]) {
          await page.evaluate((top) => window.scrollTo(0, top), progress * distance)
          await page.waitForTimeout(450)
          const panel = await page
            .locator('#stack')
            .evaluate((el) => ({ inert: el.inert, opacity: Number(getComputedStyle(el).opacity) }))
          assert.equal(panel.inert, progress < 0.51)
          assert.equal(panel.opacity, progress < 0.51 ? 0 : 1)
          if (width === 390) {
            assert.equal((await page.locator('#studio').boundingBox()).y, 0)
            assert.equal(await page.locator('#inicio svg path[pathLength]').count(), 1)
          }
          if (frame) await page.screenshot({ path: dir + '/' + key + '-' + frame + '.png' })
        }
      }
      if (id !== 'inicio' && (status.focus !== id || status.current !== '#' + id))
        errors.push([key, id, status])
      if (status.overflow > 1) errors.push([key, 'overflow', status.overflow])
      if (id !== 'inicio') {
        const rect = await page.locator('#' + id + ' h2').boundingBox()
        const header = await page.locator('header').boundingBox()
        assert(
          rect.y >= header.height - 1 && rect.y + rect.height <= height,
          key + ' ' + id + ' título fuera de vista',
        )
      }
      if (id === 'stack') {
        assert.equal(await page.locator('#stack [data-page]').count(), 3)
        assert.equal(await page.locator('#stack article').count(), portfolio.stack.length + portfolio.extra.length)
        if (!mode) {
          const distance = await page.evaluate(() => {
            const story = document.querySelector('#inicio')
            const track = document.querySelector('[data-stack-track]')
            const el = story.contains(document.querySelector('#stack')) ? story : track
            return el.offsetHeight - innerHeight
          })
          const start = await page.evaluate(() => {
            const story = document.querySelector('#inicio')
            const track = document.querySelector('[data-stack-track]')
            return story.contains(document.querySelector('#stack'))
              ? 0
              : scrollY + track.getBoundingClientRect().top - 80
          })
          for (const [fraction, number] of [[0, 1], [0.5, 2], [0.95, 3], [0.5, 2], [0, 1]]) {
            const tour = await page.locator('#inicio #stack').count()
            const y = tour ? distance * (0.55 + 0.43 * fraction) : start + (distance + 80) * fraction
            await page.evaluate((top) => window.scrollTo(0, top), y)
            await page.waitForTimeout(400)
            assert.equal(await page.locator('#stack [data-count]').textContent(), number + ' / 3')
            if (width === 390) {
              const pageFits = await page.locator('#stack [aria-hidden="false"][data-page]').evaluate((tab) =>
                tab.lastElementChild.getBoundingClientRect().bottom <= tab.getBoundingClientRect().bottom + 1,
              )
              assert(pageFits, 'Todas las tecnologías deben caber en el monitor móvil')
            }
          }
          if (width < 701) await page.locator('header button').click()
          await page.locator('header a[href="#stack"]').click()
          await page.waitForFunction(() => document.activeElement?.id === 'stack')
        }
      }
      if (id === 'proyectos') {
        const projects = portfolio.freelance
        assert.deepEqual(projects.slice(0, 3).map((project) => project.title), [
          'American Labor Advantage', 'Kannabyte', 'Menova',
        ])
        assert.deepEqual(
          await page
            .locator('#proyectos a[href^="https:"][target="_blank"][rel="noopener noreferrer"]:visible')
            .evaluateAll((links) => links.map((a) => a.href)),
          projects.flatMap(({ url, code }) => [url, code]),
        )
        assert.equal(await page.locator('details[open]').count(), 0)
        assert.equal(await page.locator('#proyectos article:visible').count(), projects.length + 1)
        if (width >= 1000) {
          const code = await page.locator('#proyectos a[href*="github.com"]').first().boundingBox()
          assert(code.y + code.height <= height)
        }
      }
      if (id === 'contacto') {
        for (const [href, label] of [
          ['mailto:relativitydev3@gmail.com', 'relativitydev3@gmail.com'],
          ['tel:+573241968938', '+57 324 196 8938'],
        ]) {
          const link = page.locator(`#contacto a[href="${href}"]`)
          assert.equal((await link.innerText()).trim(), label)
          const box = await link.boundingBox()
          assert(box.y > 0 && box.y + box.height <= height)
        }
        await checkDownload(page, '#contacto')
      }
    }
    for (const detail of await page.locator('details').all()) {
      await detail.locator('summary').click()
      const b = detail.locator('button')
      const old = await b.innerText()
      await b.click()
      assert.notEqual(await b.innerText(), old)
      await detail.locator('summary').click()
    }
    await page.locator('header a[href="#inicio"]').click()
    await page.goBack()
    await page.waitForTimeout(300)
    assert.equal(await page.evaluate(() => document.activeElement.id), 'contacto')
    await page.goForward()
    await page.waitForFunction(() => window.scrollY < 5)
    if (width === 1440) {
      await page.mouse.move(700, 450)
      for (const delta of [370, 440, 340, 410, 550, 730, 1350, 1140, 1210]) {
        await page.mouse.wheel(0, delta)
        await page.waitForTimeout(280)
      }
      await page.waitForFunction(() => window.scrollY > document.querySelector('#inicio').offsetHeight)
      for (const delta of [-2400, -2700, -3300]) {
        await page.mouse.wheel(0, delta)
        await page.waitForTimeout(280)
      }
      await page.waitForFunction(() => window.scrollY < 5)
      assert.equal(await page.locator('header a[aria-current]').getAttribute('href'), '#inicio')
    }
    await page.goto(base + '#proyectos')
    await page.reload()
    await page.waitForTimeout(650)
    const title = await page.locator('#proyectos h2').boundingBox()
    if (title.y < 60 || title.y > height / 2) errors.push([key, 'reload', title])
    await page.close()
  }
  if (process.env.VIDEO === '1' || process.argv[2] === 'video') await recordTour()
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
