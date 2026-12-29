import { CanvasTexture, SRGBColorSpace } from 'three'
export function paint(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d')!)
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  return map
}
export function night() {
  return paint(1536, 768, (c) => {
    let seed = 127
    const rand = () => {
      seed = (seed * 16807) % 2147483647
      return seed / 2147483647
    }
    const fill = c.createLinearGradient(0, 0, 0, 768)
    ;['#060811', '#10172d', '#364473', '#171b34', '#080c1a'].forEach((col, i) =>
      fill.addColorStop(i / 4, col),
    )
    c.fillStyle = fill
    c.fillRect(0, 0, 1536, 768)
    for (let layer = 0; layer < 3; layer++) {
      for (let x = 0; x < 1536;) {
        const w = 20 + layer * 20 + rand() * 48
        const y = 412 + 65 * layer - rand() * (115 + 75 * layer)
        c.fillStyle = ['#222c49', '#131c35', '#0d1327'][layer]
        c.fillRect(x, y, w, 800 - y)
        c.fillRect(x + w * 0.23, y - 9, w * 0.6, 11)
        if (rand() < 0.38) {
          c.fillRect(x + w * 0.64, y - 31, 3, 33)
          c.fillStyle = '#ff7d83'
          c.fillRect(x + w * 0.64, y - 31, 4, 4)
        }
        for (let i = x + 4; i < x + w - 5; i += 7 + layer * 3)
          for (let j = y + 6; j < 700; j += 11 + layer * 2) {
            if (rand() < 0.64) continue
            c.globalAlpha = 0.15 + 0.8 * rand()
            c.fillStyle = ['#a5cfff', '#7189da', '#ffd09a', '#5d86f0', '#feb57b'][Math.floor(rand() * 5)]
            c.fillRect(i, j, 3 + layer * 1.6, 4 + layer)
          }
        c.globalAlpha = 1
        x += w + rand() * 7
      }
    }
    c.filter = 'blur(4px)'
    c.drawImage(c.canvas, 0, 0)
    c.filter = 'none'
    for (const x of [117, 452, 985, 1310]) {
      c.fillStyle = '#0a0e1a'
      c.fillRect(x, 0, 26, 768)
      c.fillStyle = '#273454'
      c.fillRect(x + 26, 0, 3, 768)
    }
    c.fillStyle = '#090d17'
    c.fillRect(0, 546, 1536, 222)
    c.fillStyle = '#202a48'
    c.fillRect(0, 540, 1536, 6)
  })
}
export function contact() {
  return paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, '#010108f5')
    g.addColorStop(0.6, '#01010877')
    g.addColorStop(1, '#01010800')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
}
// Rasteriza las cajas, iconos y textos del panel local, nunca contenido externo.
// Solo al cambiar el pedido o el tamaño. No se lee el DOM en useFrame.
export function drawScreen(map: CanvasTexture, board: HTMLElement) {
  const c = (map.image as HTMLCanvasElement).getContext('2d')!
  const bounds = board.getBoundingClientRect()
  if (!bounds.width) return
  c.resetTransform()
  c.fillStyle = '#121924'
  c.fillRect(0, 0, c.canvas.width, c.canvas.height)
  const scale = Math.min(c.canvas.width / bounds.width, c.canvas.height / bounds.height)
  c.translate((c.canvas.width - bounds.width * scale) / 2, (c.canvas.height - bounds.height * scale) / 2)
  c.scale(scale, scale)
  c.translate(-bounds.left, -bounds.top)
  function draw(el: Element) {
    const style = getComputedStyle(el)
    const { x, y, width: w, height: h } = el.getBoundingClientRect()
    if (el instanceof SVGSVGElement) {
      c.save()
      c.translate(x, y)
      c.scale(w / el.viewBox.baseVal.width, h / el.viewBox.baseVal.height)
      for (const item of el.children) {
        const shape = getComputedStyle(item)
        c.fillStyle = shape.fill
        c.strokeStyle = shape.stroke
        c.lineWidth = parseFloat(shape.strokeWidth)
        c.lineCap = 'round'
        c.lineJoin = 'round'
        const path = new Path2D(item.getAttribute('d') ?? '')
        if (item instanceof SVGRectElement)
          path.roundRect(
            item.x.baseVal.value,
            item.y.baseVal.value,
            item.width.baseVal.value,
            item.height.baseVal.value,
            item.rx.baseVal.value,
          )
        if (shape.fill !== 'none') c.fill(path)
        if (shape.stroke !== 'none') c.stroke(path)
      }
      c.restore()
      return
    }
    c.beginPath()
    c.roundRect(x, y, w, h, Math.min(parseFloat(style.borderRadius) || 0, h / 2))
    c.fillStyle = style.backgroundColor
    c.fill()
    if (parseFloat(style.borderTopWidth)) {
      c.strokeStyle = style.borderTopColor
      c.lineWidth = 1
      c.stroke()
    } else {
      c.fillStyle = style.borderLeftColor
      c.fillRect(x, y, parseFloat(style.borderLeftWidth), h)
      c.fillStyle = style.borderBottomColor
      c.fillRect(x, y + h - 1, w, parseFloat(style.borderBottomWidth))
    }
    for (const node of el.childNodes) {
      if (node instanceof Element) {
        draw(node)
        continue
      }
      if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) continue
      const range = new Range()
      range.selectNodeContents(node)
      const r = range.getBoundingClientRect()
      c.font = [style.fontWeight, style.fontSize, style.fontFamily].join(' ')
      c.letterSpacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing
      c.fillStyle = style.color
      c.textBaseline = 'middle'
      c.fillText(
        style.textTransform === 'uppercase' ? node.textContent.toUpperCase() : node.textContent,
        r.x,
        r.y + r.height * 0.5 + parseFloat(style.fontSize) * 0.14,
        r.width + 1,
      )
    }
  }
  draw(board)
  map.needsUpdate = true
}
