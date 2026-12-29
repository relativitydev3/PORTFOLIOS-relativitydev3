export type Order = { quantity: number; status: 'draft' | 'sent' | 'cooking' }
export const initialOrder: Order = { quantity: 0, status: 'draft' }
export function changeOrder(o: Order, event: 'add' | 'remove' | 'send' | 'prepare' | 'reset'): Order {
  if (event === 'reset') return initialOrder
  if (event === 'prepare' && o.status === 'sent') return { ...o, status: 'cooking' }
  if (o.status !== 'draft') return o
  if (event === 'add') return { ...o, quantity: Math.min(9, o.quantity + 1) }
  if (event === 'remove') return { ...o, quantity: Math.max(0, o.quantity - 1) }
  if (event === 'send' && o.quantity > 0) return { ...o, status: 'sent' }
  return o
}
export function visualMode(reduced: boolean, webgl: boolean, wide: boolean) {
  return reduced || !webgl ? 'static' : wide ? 'tour' : 'compact'
}
export type Mode = ReturnType<typeof visualMode>
export type Motion = {
  progress: number
  travel: number
  focus: number
  handoff: number
  paused: boolean
  requestFrame?: () => void
}
export const media = '(min-width: 1000px) and (min-aspect-ratio: 6/5) and (min-height: 620px)'
