import { Boundary } from '../Boundary'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import { CatmullRomCurve3, MathUtils, Mesh, PerspectiveCamera, Vector3 } from 'three'
import { clone } from 'three/examples/jsm/utils/SkeletonUtils.js'
import { Suspense, useEffect, useMemo, useRef, useState, useEffectEvent, type RefObject } from 'react'
import { animator, avatarUrl } from './avatar.config'
import { display, Studio } from './Studio'
import { drawStack, monitorTexture } from './monitor'
import type { Motion } from '../state'

export type SceneProps = {
  motion: RefObject<Motion>
  paused: boolean
  active: boolean
  compact: boolean
  tour: boolean
  onLoad: (percent: number) => void
  onFailure: () => void
}
const v = (x: number, y: number, z: number) => new Vector3(x, y, z)
const cameraPath = new CatmullRomCurve3([
  v(1.313, 1.334, 1.25),
  v(1.63, 1.33, 0.83),
  v(1.57, 1.44, 0.19),
  v(1.25, 1.51, -0.52),
  v(0.79, 1.55, -0.81),
  v(0.564, 1.539, -0.68),
  v(0.364, 1.348, -0.26),
  v(0.235, 1.19, 0.11),
  v(0.084, 1.09, 0.168),
  v(0.007, 1.056, 0.254),
  v(0, display.y, 0.27),
])
const gazePath = new CatmullRomCurve3([
  v(0, 1.096, 0),
  v(0, 1.048, 0),
  v(0, 1.04, 0.15),
  v(0, 1.04, 0.29),
  v(0, 1.025, 0.31),
  v(0.033, 1.009, 0.426),
  v(0.036, 1.026, 0.535),
  v(0.035, 1.047, 0.71),
  v(0.014, display.y, display.z),
  v(0.002, display.y, display.z),
  v(0, display.y, display.z),
])
function World({ motion, onLoad, onFailure, compact, tour, url }: SceneProps & { url: string }) {
  const { scene, animations } = useGLTF(url, false, false)
  const contextLost = useEffectEvent(onFailure)
  const avatar = useMemo(() => clone(scene), [scene])
  const { gl, size, invalidate } = useThree()
  const mobile = tour && compact
  const map = useMemo(() => monitorTexture(tour && !mobile), [tour, mobile])
  const screen = useRef({ width: 0, center: 0, introBottom: 0 })
  useEffect(() => () => map.dispose(), [map])
  useEffect(() => {
    if (!tour) return
    const stack = document.querySelector<HTMLElement>('#inicio #stack')!
    const studio = document.getElementById('studio')!
    const intro = document.querySelector<HTMLElement>('[data-intro]')!
    const measure = () => {
      const rect = stack.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      screen.current = {
        width: mobile ? Math.min(rect.width, rect.height * 2) : rect.width,
        center: rect.top - studio.getBoundingClientRect().top + rect.height / 2,
        introBottom: mobile ? intro.offsetTop + intro.offsetHeight : 0,
      }
      if (!mobile) drawStack(map, stack)
      invalidate()
    }
    const observer = new ResizeObserver(measure)
    observer.observe(stack)
    observer.observe(studio)
    if (mobile) observer.observe(intro)
    else stack.addEventListener('stackpaint', measure)
    measure()
    return () => {
      observer.disconnect()
      stack.removeEventListener('stackpaint', measure)
    }
  }, [tour, mobile, map, invalidate])
  const clock = useRef(0)
  const rig = useRef<ReturnType<typeof animator> | null>(null)
  const pointer = useRef({ x: 0, y: 0, over: false })
  useEffect(() => {
    const object = avatar
    let frame = 0,
      done = false
    const notify = () => {
      if (done) return
      done = true
      frame = requestAnimationFrame(() => onLoad(100))
    }
    const meshes: Mesh[] = []
    object.traverse((child) => {
      if (child instanceof Mesh) {
        meshes.push(child)
        child.onAfterRender = notify
      }
    })
    return () => {
      cancelAnimationFrame(frame)
      meshes.forEach((mesh) => (mesh.onAfterRender = () => {}))
    }
  }, [avatar, onLoad])
  const fine = useMemo(() => matchMedia('(pointer:fine)'), [])
  const look = useMemo(() => v(0, 0, 0), [])

  useEffect(() => {
    rig.current = animator(avatar, animations)
    onLoad(80)
    function move(e: PointerEvent) {
      const x = e.clientX / window.innerWidth,
        y = e.clientY / window.innerHeight
      pointer.current = {
        x: (x - 0.66) * 1.36,
        y: (y - 0.4) * 1.7,
        over: Math.hypot((x - 0.73) * 1.5, y - 0.29) < 0.17,
      }
    }
    function leave() {
      pointer.current = { x: 0, y: 0, over: false }
    }
    const canvas = gl.domElement
    window.addEventListener('pointermove', move)
    document.documentElement.addEventListener('pointerleave', leave)
    canvas.addEventListener('webglcontextlost', contextLost)
    const state = motion.current
    state.requestFrame = invalidate
    return () => {
      rig.current?.dispose()
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
      canvas.removeEventListener('webglcontextlost', contextLost)
      delete state.requestFrame
    }
  }, [avatar, animations, gl, onLoad, invalidate, motion])
  useFrame(({ camera: cam }, delta) => {
    const camera = cam as PerspectiveCamera
    if (!rig.current) return

    const m = motion.current,
      dt = m.paused ? 0 : Math.min(0.05, delta)
    const { x, y, over } = pointer.current
    if (!m.paused) clock.current = rig.current.update(dt, m, x, y, over, fine.matches && !compact)
    const { width: w, height: h } = size
    const t = m.travel
    cameraPath.getPoint(t, camera.position)
    gazePath.getPoint(t, look)
    const a = w / h
    const scale = compact ? Math.max(0.95, 0.902 / a) : MathUtils.clamp(1.5 / a, 1, 1.19)
    camera.fov = MathUtils.lerp(
      35.7 * scale,
      compact ? 39 * Math.max(1, 1.22 / a) : 39,
      Math.min(1, t * 2),
    )
    const align = compact ? MathUtils.smoothstep(t, 0.5, 0.83) : MathUtils.smoothstep(t, 0.7, 0.96)
    const width = tour ? screen.current.width : Math.min(w * 0.94, h * 1.65)
    let offsetX = compact ? 0.105 : 0.243
    let offsetY = tour ? -align * (screen.current.center - h / 2) : 0
    if (mobile) {
      // Mantener el encuadre horizontal al pasar del retrato al plano sobre el hombro.
      const intro = screen.current.introBottom
      const landscape = h < 540 && w > h
      const turn = MathUtils.smoothstep(t, 0, 0.42)
      const room = landscape ? h : Math.max(h * 0.28, h - intro)
      const span = MathUtils.lerp(Math.min(w, room * 1.1), Math.min(w, h * 1.55), turn)
      const fov = MathUtils.lerp(32, 49, turn)
      camera.fov = MathUtils.radToDeg(2 * Math.atan(Math.tan(MathUtils.degToRad(fov / 2)) * h / span))
      offsetX = landscape ? 0.24 : 0.08
      const start = landscape ? h * 0.56 : (intro + h) / 2
      offsetY = h / 2 - MathUtils.lerp(start, screen.current.center, turn)
    }
    if (width && align) {
      const distance = display.z - cameraPath.points.at(-1)!.z
      const targetFov = MathUtils.radToDeg(2 * Math.atan((display.w * h) / (2 * distance * width)))
      camera.fov = MathUtils.lerp(camera.fov, targetFov, align)
    }
    camera.lookAt(look)
    camera.setViewOffset(
      w,
      h,
      -offsetX * w * (1 - MathUtils.smoothstep(t, 0, 0.41)),
      offsetY,
      w,
      h,
    )
  })
  return (
    <>
      <primitive object={avatar} dispose={null} />
      <Studio clock={clock} map={map} />
    </>
  )
}
export default function Scene(props: SceneProps) {
  const [url, setUrl] = useState('')
  const loaded = useEffectEvent(props.onLoad)
  const failure = useEffectEvent(props.onFailure)
  useEffect(() => {
    const cancel = new AbortController()
    let local = ''
    async function download() {
      if (cancel.signal.aborted) return
      try {
        const response = await fetch(avatarUrl, { signal: cancel.signal })
        if (!response.ok) throw Error(String(response.status))
        const model = await response.blob()
        if ((await model.slice(0, 4).text()) !== 'glTF') throw Error('GLB inválido')
        if (cancel.signal.aborted) return
        local = URL.createObjectURL(model)
        loaded(55)
        setUrl(local)
      } catch {
        if (!cancel.signal.aborted) failure()
      }
    }
    queueMicrotask(download)
    return () => {
      cancel.abort()
      if (local) {
        useGLTF.clear(local)
        URL.revokeObjectURL(local)
      }
    }
  }, [])
  if (!url) return null
  return (
    <Canvas
      camera={{ near: 0.015, far: 20, fov: 30 }}
      dpr={props.compact ? 1 : [1, 1.5]}
      gl={{ alpha: false, antialias: true, powerPreference: 'high-performance' }}
      frameloop={props.active ? (props.paused ? 'demand' : 'always') : 'never'}
    >
      <color attach="background" args={['#090b10']} />
      <Boundary fail={props.onFailure}>
        <Suspense fallback={null}>
          <World {...props} url={url} />
        </Suspense>
      </Boundary>
    </Canvas>
  )
}
