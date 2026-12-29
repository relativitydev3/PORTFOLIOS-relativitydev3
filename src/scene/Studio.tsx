import { useEffect, useMemo } from 'react'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {
  SphereGeometry,
  Color,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  type Texture,
} from 'three'
import { useFrame } from '@react-three/fiber'
import { contact, night, paint, drawScreen } from './materials'
import type { Order } from '../state'
import type { RefObject } from 'react'

export const display = { x: 0, y: 1.054, z: 0.755, w: 0.685, h: 0.3425 }
type Triple = [number, number, number]
function Box({
  at,
  size,
  color,
  r = 0.007,
  yaw = 0,
}: {
  at: Triple
  size: Triple
  color: string
  r?: number
  yaw?: number
}) {
  const geometry = useMemo(() => new RoundedBoxGeometry(...size, 2, r), [size, r])
  return (
    <mesh position={at} geometry={geometry} rotation-y={yaw}>
      <meshStandardMaterial color={color} roughness={0.65} />
    </mesh>
  )
}
function Shadow({ at, w, h, map }: { at: Triple; w: number; h: number; map: Texture }) {
  return (
    <mesh position={at} rotation-x={-Math.PI / 2}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={map} transparent depthWrite={false} />
    </mesh>
  )
}
const keys = Array.from({ length: 6 }, (_, j) =>
  Array.from({ length: 19 }, (_, i) => ({ x: (i - 9) * 0.023, z: 0.394 + (j - 2.5) * 0.024, i, j })),
).flat()
function Keyboard({ clock }: { clock: RefObject<number> }) {
  const inst = useMemo(() => {
    const mesh = new InstancedMesh(
      new RoundedBoxGeometry(0.0205, 0.015, 0.0205, 1, 0.002),
      new MeshStandardMaterial({ roughness: 0.55 }),
      keys.length,
    )
    keys.forEach(({ i, j }, k) =>
      mesh.setColorAt(
        k,
        new Color(
          (i === 18 && j === 5) || (i === 0 && j === 0)
            ? '#769edd'
            : j === 5 || i === 18 || !i
              ? '#55627c'
              : '#222941',
        ),
      ),
    )
    return mesh
  }, [])
  const matrix = useMemo(() => new Matrix4(), [])
  useFrame(() => {
    const beat = clock.current / 0.2
    const step = Math.floor(beat)
    const target = [1, 2, 3, 1, 4, 2, 0, 3, 2, 1, 3, 2][step % 12]
    keys.forEach(({ x, z }, k) => {
      const active =
        Math.abs(x - (step % 2 ? 1 : -1) * (0.051 + target * 0.018)) < 0.012 &&
        Math.abs(z - (target === 4 ? 0.43 : target === 0 ? 0.37 : 0.45)) < 0.012
      inst.setMatrixAt(
        k,
        matrix.makeTranslation(x, 0.775 - (active ? 0.004 * Math.sin(Math.PI * beat) : 0), z),
      )
    })
    inst.instanceMatrix.needsUpdate = true
  })
  useEffect(
    () => () => {
      inst.geometry.dispose()
      ;(inst.material as MeshStandardMaterial).dispose()
      inst.dispose()
    },
    [inst],
  )
  return (
    <>
      <Box at={[0, 0.759, 0.394]} size={[0.454, 0.017, 0.156]} color="#1c2233" />
      <mesh position={[0, 0.77, 0.394]}>
        <boxGeometry args={[0.442, 0.004, 0.148]} />
        <meshBasicMaterial color="#a1c6ff" />
      </mesh>
      <primitive object={inst} />
    </>
  )
}
function Plant() {
  const leaves = useMemo(() => {
    const g = new Group()
    const geometry = new SphereGeometry(1, 9, 9).scale(0.018, 0.11, 0.006)
    const material = new MeshStandardMaterial({ color: '#276358' })
    for (let i = 0; i < 24; i++) {
      const leaf = new Mesh(geometry, material)
      leaf.rotation.set(Math.sin(i * 7) * 0.8, i * 2.4, Math.sin(i * 9) * 0.6)
      leaf.position.set(0, 0.083, 0).applyEuler(leaf.rotation)
      g.add(leaf)
    }
    return g
  }, [])
  return (
    <group position={[-0.526, 0.875, 0.693]}>
      <primitive object={leaves} />
      <mesh position-y={-0.065}>
        <cylinderGeometry args={[0.079, 0.055, 0.134, 32]} />
        <meshStandardMaterial color="#3a4561" />
      </mesh>
    </group>
  )
}
export function Studio({
  order,
  clock,
  screen,
}: {
  order: Order
  clock: RefObject<number>
  screen: RefObject<Mesh | null>
}) {
  const city = useMemo(night, []),
    shadow = useMemo(contact, [])
  const map = useMemo(() => paint(1024, 512, () => {}), [])
  useEffect(() => {
    const board = document.getElementById('pedido')
    if (!board) return
    const rasterize = () => drawScreen(map, board)
    const observer = new ResizeObserver(rasterize)
    observer.observe(board)
    rasterize()
    return () => observer.disconnect()
  }, [order, map])
  useEffect(() => () => map.dispose(), [map])
  useEffect(
    () => () => {
      city.dispose()
      shadow.dispose()
    },
    [city, shadow],
  )
  const { x, y, z, w, h } = display
  return (
    <>
      <hemisphereLight args={['#aec2fc', '#9075a3', 0.93]} />
      <directionalLight position={[1, 3, 3]} color="#ffdec5" intensity={1.13} />
      <pointLight position={[-0.18, 1.3, 0.54]} color="#8bbfff" intensity={0.51} distance={1.45} />
      <pointLight position={[0.54, 1.46, 0.27]} color="#ffc998" intensity={0.47} distance={1.1} />
      <pointLight position={[-0.11, 1.52, -0.43]} color="#7665ff" intensity={1.48} distance={1.18} />
      <directionalLight position={[-3, 1, -2]} color="#5789ff" intensity={2.3} />
      <pointLight position={[-0.39, 1.13, 1.37]} color="#7964fe" intensity={0.55} distance={2} />
      <mesh position={[-2.9, 1.33, -2.25]} rotation-y={0.9}>
        <planeGeometry args={[9, 4.5]} />
        <meshBasicMaterial map={city} toneMapped={false} />
      </mesh>
      <Box at={[-2.42, 1.4, 2]} size={[0.1, 3, 4.8]} color="#101421" />
      <Box at={[0, 1.4, 2.45]} size={[5, 3, 0.1]} color="#0d1220" />
      <Box at={[0, -0.033, 0]} size={[10, 0.06, 10]} color="#141826" />
      <Shadow map={shadow} at={[0, 0.001, 0]} w={1.05} h={1.05} />
      <group name="Silla">
        <Box at={[0, 0.407, 0]} size={[0.545, 0.099, 0.477]} color="#161b26" r={0.045} />
        <Box at={[0, 0.834, -0.199]} size={[0.508, 0.845, 0.108]} color="#151827" r={0.053} />
        <Box at={[0, 1.167, -0.196]} size={[0.404, 0.231, 0.125]} color="#212536" r={0.059} />
        <mesh position={[0, 0.205, 0]}>
          <cylinderGeometry args={[0.035, 0.045, 0.32]} />
          <meshStandardMaterial color="#181b26" />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => (
          <group key={i} rotation-y={i * 1.257}>
            <Box at={[0.14, 0.07, 0]} size={[0.32, 0.031, 0.044]} color="#191c27" />
            <Box at={[0.28, 0.034, 0]} size={[0.05, 0.066, 0.056]} r={0.023} color="#10131b" />
          </group>
        ))}
        {[-1, 1].map((s) => (
          <group key={s}>
            <Box at={[s * 0.278, 0.568, 0]} size={[0.041, 0.345, 0.052]} color="#121726" />
            <Box at={[s * 0.278, 0.723, 0.031]} size={[0.084, 0.043, 0.269]} r={0.021} color="#171a26" />
            <Box at={[s * 0.235, 0.882, -0.144]} size={[0.062, 0.62, 0.092]} r={0.031} color="#242938" />
          </group>
        ))}
      </group>
      <group name="Escritorio">
        <Box at={[0, 0.724, 0.625]} size={[1.99, 0.05, 0.89]} color="#171b29" r={0.009} />
        {[-1, 1].map((s) => (
          <Box key={s} at={[s * 0.891, 0.349, 0.626]} size={[0.075, 0.712, 0.659]} color="#171b29" />
        ))}
        <Box at={[0, 0.751, 0.414]} size={[1.026, 0.005, 0.421]} color="#181b29" r={0.002} />
        <Shadow map={shadow} at={[0, 0.754, 0.39]} w={0.79} h={0.31} />
        {[-1, 1].map((s) => (
          <Shadow key={s} map={shadow} at={[s * 0.178, 0.756, 0.295]} w={0.344} h={0.242} />
        ))}
        <Keyboard clock={clock} />
        <mesh position={[0.323, 0.76, 0.385]} scale={[0.04, 0.028, 0.063]}>
          <sphereGeometry args={[1, 32, 24]} />
          <meshStandardMaterial color="#32384c" />
        </mesh>
        <Shadow map={shadow} at={[0.323, 0.755, 0.385]} w={0.17} h={0.22} />
        <Plant />
        <group position={[0.495, 0.75, 0.59]}>
          <Shadow map={shadow} at={[0, 0.001, 0]} w={0.21} h={0.19} />
          <mesh position-y={0.065}>
            <cylinderGeometry args={[0.054, 0.049, 0.128, 44]} />
            <meshStandardMaterial color="#25293a" />
          </mesh>
          <mesh position-y={0.13} rotation-x={Math.PI / 2}>
            <torusGeometry args={[0.052, 0.003, 10, 40]} />
            <meshStandardMaterial color="#737885" />
          </mesh>
          <mesh position-y={0.13} rotation-x={-Math.PI / 2}>
            <circleGeometry args={[0.05, 40]} />
            <meshStandardMaterial color="#140f14" />
          </mesh>
          <mesh position={[0.055, 0.069, 0]}>
            <torusGeometry args={[0.035, 0.008, 9, 28]} />
            <meshStandardMaterial color="#242a3c" />
          </mesh>
        </group>
      </group>
      <pointLight position={[0.23, 0.95, 0.47]} color="#84bdff" intensity={0.08} distance={0.64} />
      <group name="Monitor" position={[x, y, z]}>
        <Box at={[0, 0, 0.02]} size={[w + 0.023, h + 0.026, 0.037]} color="#232a3e" r={0.012} />
        <mesh position={[w * 0.5 + 0.011, 0.002, 0.02]}>
          <boxGeometry args={[0.002, h - 0.006, 0.006]} />
          <meshBasicMaterial color="#6285b2" />
        </mesh>
        <Box at={[0, 0, 0.041]} size={[w * 0.74, h * 0.72, 0.027]} color="#1c2030" r={0.013} />
        <Box at={[0, -0.139, 0.071]} size={[0.074, 0.3, 0.036]} color="#242b40" />
        <Box at={[0, -0.294, 0.021]} size={[0.281, 0.019, 0.208]} color="#181d2b" />
        <Shadow map={shadow} at={[0, -0.304, 0.034]} w={0.46} h={0.35} />
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.146, 0.016, 0.055]} rotation-z={s * 0.34}>
            <boxGeometry args={[0.14, 0.002, 0.003]} />
            <meshBasicMaterial color="#7195fc" />
          </mesh>
        ))}
        <mesh ref={screen} rotation-y={Math.PI}>
          <planeGeometry args={[w, h]} />
          <meshBasicMaterial map={map} toneMapped={false} />
        </mesh>
      </group>
    </>
  )
}
