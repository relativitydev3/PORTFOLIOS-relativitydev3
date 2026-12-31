export function visualMode(reduced: boolean, webgl: boolean, wide: boolean, roomForTour: boolean) {
  if (reduced || !webgl) return 'static'
  if (!wide) return 'compact'
  return roomForTour ? 'tour' : 'flow'
}
export type Mode = ReturnType<typeof visualMode>
export type Motion = {
  progress: number
  travel: number
  readonly focus: number
  paused: boolean
  requestFrame?: () => void
}
export const desktop = '(min-width: 1000px) and (min-aspect-ratio: 6/5)'
export const tourMedia = desktop + ' and (min-height: 560px)'
export const mobileMedia = '(max-width: 700px), (max-width: 999px) and (pointer: coarse)'
