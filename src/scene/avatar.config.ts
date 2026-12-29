import {
  AnimationMixer,
  Bone,
  LoopOnce,
  Mesh,
  Quaternion,
  Euler,
  type Object3D,
  type AnimationClip,
} from 'three'
import type { Motion } from '../state'

export const avatarUrl = '/models/johan.glb'
const controls = {
  head: ['Head', 'mixamorigHead', 'Cabeza'],
  left: ['Eye_L', 'LeftEye', 'mixamorigLeftEye'],
  right: ['Eye_R', 'RightEye', 'mixamorigRightEye'],
}
const clips = {
  intro: ['Intro', 'LookUp'],
  idle: ['Idle', 'Breathing'],
  typing: ['Typing', 'Type'],
  blink: ['Blink', 'EyesClosed'],
  brow: ['BrowRaise', 'RaiseEyebrow'],
}
function resolve<T>(available: Map<string, T>, aliases: string[]) {
  for (const alias of aliases) {
    const found = available.get(alias.toLowerCase())
    if (found) return found
  }
  if (import.meta.env.DEV) console.warn('Control opcional ausente', aliases)
}
export function animator(scene: Object3D, animations: AnimationClip[]) {
  const bones = new Map<string, Bone>()
  const shapes = new Set<string>()
  scene.traverse((o) => {
    if (o instanceof Bone) bones.set(o.name.toLowerCase(), o)
    if (o instanceof Mesh) {
      o.frustumCulled = false
      for (const name of Object.keys(o.morphTargetDictionary ?? {})) shapes.add(name)
    }
  })
  if (import.meta.env.DEV)
    console.debug(
      'Rig JR',
      [...bones.keys()],
      animations.map((a) => a.name),
      [...shapes],
    )
  const actions = new Map(animations.map((a) => [a.name.toLowerCase(), a]))
  const mix = new AnimationMixer(scene)
  function action(names: string[], once = false) {
    const clip = resolve(actions, names)
    if (!clip) return
    const a = mix.clipAction(clip)
    if (once) a.setLoop(LoopOnce, 1)
    return a
  }
  const head = resolve(bones, controls.head),
    eyes = [resolve(bones, controls.left), resolve(bones, controls.right)]
  const idle = action(clips.idle)?.play(),
    typing = action(clips.typing)?.play()
  const intro = action(clips.intro, true),
    blink = action(clips.blink, true),
    brow = action(clips.brow, true)
  if (intro) {
    intro.clampWhenFinished = true
    intro.play()
  }
  const rest = head?.quaternion.clone(),
    pose = rest?.clone()
  const eyeRest = eyes.map((e) => e?.position.clone())
  const turn = new Quaternion(),
    angle = new Euler()
  const monitor = new Quaternion().setFromEuler(new Euler(0.17, 0, 0))
  let elapsed = 0,
    nextBlink = 2.4,
    dx = 0,
    dy = 0,
    hover = false
  return {
    update(dt: number, m: Motion, x: number, y: number, over: boolean, fine: boolean) {
      elapsed += dt
      if (elapsed > nextBlink) {
        blink?.reset().play()
        nextBlink = elapsed + 2.5 + Math.random() * 4
      }
      if (over && !hover && m.focus > 0.85) brow?.reset().play()
      hover = over
      if (head && pose) head.quaternion.copy(pose)
      eyes.forEach((e, i) => {
        if (e && eyeRest[i]) e.position.copy(eyeRest[i])
      })
      if (idle) idle.weight = 1
      mix.update(dt)
      const follow = m.focus * (fine ? 1 : 0) * Math.min(1, elapsed / 1.2)
      const smooth = 1 - Math.exp(-dt * 6)
      dx += (x * follow - dx) * smooth
      dy += (y * follow - dy) * smooth
      if (head && pose) {
        pose.copy(head.quaternion)
        head.quaternion.slerp(monitor, fine ? 1 - m.focus : 1)
        head.quaternion.multiply(turn.setFromEuler(angle.set(dy * 0.14, dx * 0.3, 0, 'YXZ')))
      }
      const gazeX = 0.005 * follow + dx * 0.004
      eyes.forEach((e, i) => {
        if (!e) return
        e.position.x += gazeX
        e.position.y -= dy * 0.003
        e.position.z += (i === 0 ? -0.32 : 0.32) * gazeX
      })
      return typing?.time ?? 0
    },
    dispose() {
      mix.stopAllAction()
      mix.uncacheRoot(scene)
    },
  }
}
