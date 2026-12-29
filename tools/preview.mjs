import { chromium } from 'playwright'
import { writeFile } from 'node:fs/promises'
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  await page.goto(process.env.BASE_URL ?? 'http://localhost:5173')
  await page.getByRole('button', { name: 'Pausar movimiento' }).waitFor({ timeout: 12000 })
  // La prueba puede usar un adaptador por software. Esperar a que termine Intro.
  await page.evaluate(
    () =>
      new Promise((resolve) => {
        const start = performance.now()
        let frames = 0
        function next() {
          if (++frames > 36 && performance.now() - start > 1450) resolve()
          else requestAnimationFrame(next)
        }
        next()
      }),
  )
  await page.addStyleTag({
    content:
      'header,section#inicio>div>div:not(:has(canvas)){visibility:hidden} div:has(canvas)::before,div:has(canvas)::after{display:none!important}',
  })
  const png = await page.locator('canvas').screenshot()
  const data = await page.evaluate(async (source) => {
    const img = new Image()
    img.src = 'data:image/png;base64,' + source
    await img.decode()
    const output = document.createElement('canvas')
    output.width = img.naturalWidth
    output.height = img.naturalHeight
    output.getContext('2d').drawImage(img, 0, 0)
    return output.toDataURL('image/webp', 0.93).split(',')[1]
  }, png.toString('base64'))
  await writeFile('public/studio.webp', Buffer.from(data, 'base64'))
} finally {
  await browser.close()
}
