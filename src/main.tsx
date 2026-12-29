import {
  lazy,
  StrictMode,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
} from 'react'
import { createRoot } from 'react-dom/client'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { portfolio as p } from './data/portfolio'
import { changeOrder, initialOrder, media, visualMode, type Motion } from './state'
import { Boundary } from './Boundary'
import { Mark, Icon } from './Icon'
import Projects from './Projects'
import s from './App.module.css'

gsap.registerPlugin(ScrollTrigger, useGSAP)
const Scene = lazy(() => import('./scene/Scene'))
const reduce = '(prefers-reduced-motion: reduce)'
let hasWebGL: boolean | undefined
function initialMode() {
  const reduced = matchMedia(reduce).matches
  if (!reduced && hasWebGL === undefined) {
    const ctx = document.createElement('canvas').getContext('webgl2')
    hasWebGL = !!ctx
    ctx?.getExtension('WEBGL_lose_context')?.loseContext()
  }
  return visualMode(reduced, !!hasWebGL, matchMedia(media).matches)
}
function Navigation({ scrolled }: { scrolled: boolean }) {
  const [open, toggle] = useState(false)
  const menu = useRef<HTMLButtonElement>(null)
  const firstLink = useRef<HTMLAnchorElement>(null)
  useLayoutEffect(() => {
    if (open) firstLink.current?.focus()
  }, [open])
  useEffect(() => {
    function close(e: KeyboardEvent) {
      if (open && e.key === 'Escape') {
        toggle(false)
        menu.current?.focus()
      }
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [open])
  return (
    <header
      className={s.header + ' ' + (scrolled ? s.scrolled : '')}
      onClick={(e) => {
        if ((e.target as Element).closest('a')) toggle(false)
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) toggle(false)
      }}
    >
      <a className={s.logo} href="#inicio" aria-label="Johan Rojas · Inicio">
        <Mark />
      </a>
      <nav className={open ? s.open : ''} id="links" aria-label="Principal">
        <a ref={firstLink} href="#proyectos">
          Proyectos
        </a>
        <a href="#experiencia">Experiencia</a>
        <a href="#contacto">Contacto</a>
      </nav>
      <div className={s.social}>
        <a href={p.github} aria-label="GitHub" rel="noreferrer" target="_blank">
          <Icon name="github" size={22} />
        </a>
        <a href={p.linkedin} aria-label="LinkedIn" rel="noreferrer" target="_blank">
          <Icon name="linkedin" size={23} />
        </a>
        <button
          ref={menu}
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          onClick={() => toggle(!open)}
          aria-controls="links"
          aria-expanded={open}
        >
          <Icon name={open ? 'close' : 'menu'} size={25} />
        </button>
      </div>
    </header>
  )
}
function App() {
  const root = useRef<HTMLDivElement>(null),
    story = useRef<HTMLElement>(null)
  const smooth = useRef<Lenis | null>(null)
  const motion = useRef<Motion>({ progress: 0, travel: 0, focus: 1, handoff: 0, paused: false })
  const [order, send] = useReducer(changeOrder, initialOrder)
  const [mode, setMode] = useState(initialMode),
    [percent, load] = useState(0),
    [paused, pause] = useState(false)
  const [active, setActive] = useState(true),
    [scrolled, scroll] = useState(false)
  const failed = useRef(false)
  const resumeAt = useRef('')
  const lastJump = useRef({ id: '', y: 0 })
  const switchMode = useCallback(
    (next: typeof mode) => {
      if (next === mode) return
      const current = location.hash.slice(1)
      const target = document.getElementById(current)
      if (
        target &&
        (Math.abs(target.getBoundingClientRect().top) < 100 ||
          (current === lastJump.current.id && Math.abs(window.scrollY - lastJump.current.y) < 5))
      )
        resumeAt.current = current
      if (next !== 'static' && mode === 'static') load(0)
      setMode(next)
    },
    [mode],
  )
  const fail = useCallback(() => {
    failed.current = true
    switchMode('static')
  }, [switchMode])
  const onLoad = useCallback((n: number) => load((old) => Math.max(old, n)), [])
  const tour = mode === 'tour',
    live = mode !== 'static',
    ready = percent === 100
  const anchor = useCallback((id: string) => {
    const el = document.getElementById(id)
    if (!el) return
    if (smooth.current) {
      const target = id === 'proyectos' && story.current ? story.current.offsetHeight - innerHeight : el
      smooth.current.scrollTo(target, { immediate: true, force: true })
    } else el.scrollIntoView({ behavior: 'instant' })
    ScrollTrigger.update()
    lastJump.current = { id, y: window.scrollY }
    el.focus({ preventScroll: true })
  }, [])
  useLayoutEffect(() => {
    const id = location.hash.slice(1)
    if (id) anchor(id)
  }, [anchor])
  useEffect(() => {
    const m = matchMedia(media),
      reduced = matchMedia(reduce)
    function update() {
      if (!failed.current) switchMode(initialMode())
    }
    m.addEventListener('change', update)
    reduced.addEventListener('change', update)
    function jump(e: MouseEvent) {
      const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]')
      if (!a || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return
      e.preventDefault()
      const id = a.hash.slice(1)
      if (location.hash !== a.hash) history.pushState(null, '', a.hash)
      anchor(id)
    }
    function back() {
      anchor(location.hash.slice(1) || 'inicio')
    }
    function position() {
      const y = window.scrollY
      scroll(y > (tour ? window.innerHeight * 0.68 : 50))
      setActive(
        !document.hidden && y < (story.current?.offsetHeight ?? 0) - (tour ? window.innerHeight + 1 : 0),
      )
    }
    position()
    window.addEventListener('scroll', position, { passive: true })
    window.addEventListener('resize', position)
    document.addEventListener('visibilitychange', position)
    document.addEventListener('click', jump)
    window.addEventListener('popstate', back)
    return () => {
      m.removeEventListener('change', update)
      reduced.removeEventListener('change', update)
      window.removeEventListener('scroll', position)
      window.removeEventListener('resize', position)
      document.removeEventListener('visibilitychange', position)
      document.removeEventListener('click', jump)
      window.removeEventListener('popstate', back)
    }
  }, [tour, anchor, switchMode])
  useEffect(() => {
    if (!live || ready || !active) return
    const timeout = setTimeout(fail, 5000)
    return () => clearTimeout(timeout)
  }, [live, ready, active, fail])
  useGSAP(
    () => {
      const parent = root.current!,
        trigger = story.current!,
        m = motion.current
      const project = document.getElementById('proyectos')!
      Object.assign(m, { progress: 0, travel: 0, focus: 1, handoff: 0 })
      const mm = gsap.matchMedia()
      if (tour)
        mm.add(media, () => {
          const lenis = new Lenis({ autoRaf: false, anchors: true })
          smooth.current = lenis
          const tick = (seconds: number) => lenis.raf(seconds * 1000)
          const sync = () => ScrollTrigger.update()
          lenis.on('scroll', sync)
          gsap.ticker.add(tick)
          const copy = parent.querySelector<HTMLElement>('.' + s.copy)!
          const controls = parent.querySelector<HTMLElement>('.' + s.bottom)!
          const paint = () => {
            const p = m.progress
            if (m.paused) m.requestFrame?.()
            parent.style.setProperty('--exit', String(Math.min(1, p / 0.18)))
            parent.style.setProperty(
              '--phrase',
              String(Math.max(0, Math.min(1, (p - 0.13) / 0.06, (0.37 - p) / 0.1))),
            )
            parent.style.setProperty('--veil', String(Math.max(0, 1 - p / 0.42)))
            parent.style.setProperty('--mix', String(m.handoff))
            copy.inert = controls.inert = p > 0.18
            project.inert = p < 0.972
            project.style.transform = p > 0.77 && p < 1 ? `translateY(${(p - 1) * 180}svh)` : ''
          }
          paint()
          gsap
            .timeline({
              defaults: { ease: 'none' },
              onUpdate: paint,
              scrollTrigger: {
                onRefresh: paint,
                trigger,
                start: 'top top',
                end: 'bottom bottom',
                scrub: true,
                invalidateOnRefresh: true,
              },
            })
            .to(m, { progress: 1, duration: 1 }, 0)
            .to(m, { focus: 0, duration: 0.23 }, 0)
            .to(m, { travel: 1, duration: 0.875 }, 0.04)
            .to(m, { handoff: 1, duration: 0.1 }, 0.9)
          return () => {
            gsap.ticker.remove(tick)
            lenis.off('scroll', sync)
            lenis.destroy()
            smooth.current = null
            copy.inert = controls.inert = project.inert = false
            project.style.transform = ''
            for (const name of ['--mix', '--exit', '--phrase', '--veil'])
              parent.style.removeProperty(name)
            document.getElementById('pedido')?.style.removeProperty('clip-path')
          }
        })
      let mounted = true
      const refresh = () => {
        if (mounted) ScrollTrigger.refresh()
      }
      document.fonts.ready.then(refresh)
      window.addEventListener('orientationchange', refresh)
      return () => {
        mounted = false
        window.removeEventListener('orientationchange', refresh)
        mm.revert()
      }
    },
    { scope: root, dependencies: [tour], revertOnUpdate: true },
  )
  useLayoutEffect(() => {
    if (resumeAt.current) {
      anchor(resumeAt.current)
      resumeAt.current = ''
    }
  }, [mode, anchor])
  return (
    <div ref={root} className={s.app + ' ' + (tour ? s.tour : '')}>
      <a className={s.skip} href="#proyectos">
        Saltar al contenido
      </a>
      <Navigation scrolled={scrolled} />
      <main>
        <section id="inicio" tabIndex={-1} className={s.story} ref={story}>
          <div className={s.stage}>
            <div className={s.scene}>
              <img
                fetchPriority="high"
                onLoad={() => onLoad(25)}
                alt="Desarrollador trabajando frente al monitor en un estudio nocturno"
                src="/studio.webp"
                onError={(e) => {
                  if (!e.currentTarget.src.endsWith('.svg')) e.currentTarget.src = '/studio.svg'
                }}
              />
              {live && (
                <div className={s.live} aria-hidden="true" style={{ opacity: ready ? 1 : 0 }}>
                  <Boundary fail={fail}>
                    <Suspense fallback={null}>
                      <Scene
                        paused={paused}
                        compact={!tour}
                        active={active}
                        motion={motion}
                        order={order}
                        onLoad={onLoad}
                        onFailure={fail}
                      />
                    </Suspense>
                  </Boundary>
                </div>
              )}
            </div>
            <div className={s.grid}>
              <div className={s.copy}>
                <div className={s.location}>
                  <Icon name="pin" size={17} />
                  {p.city}
                </div>
                <h1>{p.name}</h1>
                <div className={s.role}>{p.role}</div>
                <p>{p.intro}.</p>
                <div className={s.actions}>
                  <a href="#proyectos">
                    Ver proyectos <Icon name="down" size={19} />
                  </a>
                  <a href="#contacto">
                    Hablemos <Icon name="out" size={18} />
                  </a>
                </div>
              </div>
              {tour && (
                <p aria-hidden="true" className={s.phrase}>
                  {p.bridge}
                </p>
              )}
            </div>
            <div className={s.bottom}>
              {live && ready && (
                <span aria-hidden="true" className={s.done}>
                  LOADING 100%
                </span>
              )}
              <span className={s.guide}>
                <Icon name="scroll" size={22} />
                Desliza para explorar
              </span>
              {live &&
                (!ready ? (
                  <button className={s.load} onClick={fail}>
                    <span aria-live="polite">LOADING {percent}%</span> Saltar intro
                  </button>
                ) : (
                  <button
                    className={s.pause}
                    aria-label={paused ? 'Reanudar movimiento' : 'Pausar movimiento'}
                    title={paused ? 'Reanudar movimiento' : 'Pausar movimiento'}
                    onClick={() => {
                      motion.current.paused = !paused
                      pause(!paused)
                    }}
                  >
                    <Icon name={paused ? 'play' : 'pause'} size={17} />
                  </button>
                ))}
            </div>
          </div>
        </section>
        <Projects order={order} send={send} />
      </main>
    </div>
  )
}
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
