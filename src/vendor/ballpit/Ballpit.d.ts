import type { ComponentType } from 'react'

declare const Ballpit: ComponentType<{
  count?: number
  colors?: string[]
  material?: 'satin' | 'matte' | 'gloss' | 'frosted' | 'metal'
  gravity?: number
  drift?: number
  followCursor?: boolean
  grab?: boolean
  clickEffect?: 'burst' | 'none'
  minSize?: number
  maxSize?: number
  friction?: number
  wallBounce?: number
  bounce?: number
  depth?: number
  cursorSize?: number
  lightColor?: string
  lightIntensity?: number
  exposure?: number
  shadows?: number
  intro?: boolean
}>
export default Ballpit
