import type { CanvasTexture } from 'three'
import { portfolio } from '../data/portfolio'
import { paint } from './materials'

// En móvil el detalle se lee en el flujo normal, justo debajo del estudio.
export function monitorTexture(tour: boolean) {
  return paint(tour ? 2048 : 1024, tour ? 1024 : 512, (c) => {
    c.fillStyle = '#101924'
    c.fillRect(0, 0, c.canvas.width, c.canvas.height)
    if (tour) return
    c.font = '600 52px Segoe UI'
    c.fillStyle = '#8ec5ff'
    c.fillText('Mi stack', 56, 84)
    c.font = '600 40px Segoe UI'
    c.fillStyle = '#f4f2eb'
    portfolio.stack.forEach(([, tools], i) => c.fillText(tools, 56, 168 + 72 * i, 912))
  })
}

// Reproduce el texto del HTML en el plano 3D, únicamente al cambiar el tamaño.
// Así la cabeza y las manos ocultan el monitor de forma natural durante el giro.
export function drawStack(texture: CanvasTexture, stack: HTMLElement) {
  const bounds = stack.getBoundingClientRect()
  const c = (texture.image as HTMLCanvasElement).getContext('2d')!
  c.setTransform(c.canvas.width / bounds.width, 0, 0, c.canvas.height / bounds.height, 0, 0)
  c.fillStyle = getComputedStyle(stack).backgroundColor
  c.fillRect(0, 0, bounds.width, bounds.height)
  c.translate(-bounds.x, -bounds.y)
  const range = document.createRange()
  for (const element of stack.querySelectorAll('h2, div, strong, article, b, p, button')) {
    if (element.closest('dialog')) continue
    const style = getComputedStyle(element)
    const rect = element.getBoundingClientRect()
    if (element.tagName === 'ARTICLE') {
      c.fillStyle = '#414d61'
      if (parseFloat(style.borderTopWidth)) c.fillRect(rect.left, rect.top, rect.width, 1)
      c.fillRect(rect.left, rect.bottom - 1, rect.width, 1)
    }
    c.fillStyle = style.color
    c.font = [style.fontWeight, style.fontSize, style.fontFamily].join(' ')
    c.letterSpacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing
    c.textBaseline = 'middle'
    for (const node of element.childNodes) {
      if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) continue
      range.selectNodeContents(node)
      const r = range.getBoundingClientRect()
      c.fillText(
        node.textContent.trim(),
        r.left,
        r.top + r.height / 2 + parseFloat(style.fontSize) * 0.06,
        r.width,
      )
    }
  }
  const icon = stack.querySelector('button svg')
  const arrow = icon?.querySelector('path')?.getAttribute('d')
  if (icon && arrow) {
    const r = icon.getBoundingClientRect()
    c.translate(r.left, r.top)
    c.scale(r.width / 24, r.height / 24)
    c.strokeStyle = getComputedStyle(icon).color
    c.lineWidth = 1.8
    c.stroke(new Path2D(arrow))
  }
  texture.needsUpdate = true
}
