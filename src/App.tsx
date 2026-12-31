import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { portfolio as p } from './data/portfolio'
import { desktop, mobileMedia, tourMedia, visualMode, type Motion } from './state'
import { Boundary } from './Boundary'
import { CvDownload } from './CvDownload'
import { Mark, Icon } from './Icon'
import Projects from './Projects'
import s from './App.module.css'

gsap.registerPlugin(ScrollTrigger, useGSAP)
const Scene = lazy(() => import('./scene/Scene'))
const reduce = '(prefers-reduced-motion: reduce)'
// El trazo del monitor, el eje y cada punto se encuentran a la misma altura.
const drawAt = '79%'
const visibleAt = '62%'

function animateExperience(timeline: HTMLElement) {
  gsap.from(timeline.querySelector('[data-axis]'), {
    scaleY: 0,
    transformOrigin: 'top',
    ease: 'none',
    scrollTrigger: {
      trigger: timeline,
      start: `top ${drawAt}`,
      end: `bottom ${drawAt}`,
      scrub: true,
    },
  })

  timeline.querySelectorAll('article').forEach((job) => {
    const marker = job.querySelector('[data-marker]')!
    const enter = { opacity: 0, scale: 0.94, y: 20, transformOrigin: 'left top', ease: 'power2.out' }
    gsap
      .timeline({
        scrollTrigger: {
          trigger: marker,
          start: `center ${drawAt}`,
          end: `center ${visibleAt}`,
          scrub: true,
        },
      })
      .fromTo(
        marker,
        { scale: 0, opacity: 0 },
        {
          scale: 1.35,
          opacity: 1,
          boxShadow: '0 0 0 5px #8ec5ff30, 0 0 18px #8ec5ffcc',
          duration: 0.3,
          ease: 'power2.out',
        },
      )
      .to(marker, { scale: 1, boxShadow: '0 0 0 0px #8ec5ff00, 0 0 8px #8ec5ff55', duration: 0.7 })
      .from(job.querySelectorAll('aside, [data-job]'), { ...enter, duration: 1 }, 0)

    job.querySelectorAll('[data-body] > *').forEach((block) => {
      gsap.from(block, {
        ...enter,
        scale: 0.975,
        scrollTrigger: {
          trigger: block,
          start: `top ${drawAt}`,
          end: `top ${visibleAt}`,
          scrub: true,
        },
      })
    })
  })
}

let hasWebGL: boolean | undefined
function initialMode() {
  const reduced = matchMedia(reduce).matches
  if (!reduced && hasWebGL === undefined) {
    const ctx = document.createElement('canvas').getContext('webgl2')
    hasWebGL = !!ctx
    ctx?.getExtension('WEBGL_lose_context')?.loseContext()
  }
  const mode = visualMode(reduced, !!hasWebGL, matchMedia(desktop).matches, matchMedia(tourMedia).matches)
  return mode === 'compact' && matchMedia(mobileMedia).matches ? 'mobile' : mode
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
      <i className={s.progress} />
      <a className={s.logo} href="#inicio" aria-label="Johan Rojas · Inicio">
        <Mark />
      </a>
      <button
        className={s.menu}
        ref={menu}
        aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
        onClick={() => toggle(!open)}
        aria-controls="links"
        aria-expanded={open}
      >
        <Icon name={open ? 'close' : 'menu'} size={25} />
      </button>
      <nav className={open ? s.open : ''} id="links" aria-label="Principal">
        <a ref={firstLink} href="#stack">
          Stack
        </a>
        <a href="#experiencia">Experiencia</a>
        <a href="#proyectos">Freelance</a>
      </nav>
      <div className={s.social}>
        <a href="#contacto">
          Hablemos <Icon name="out" size={16} />
        </a>
        <CvDownload />
      </div>
    </header>
  )
}
function Languages() {
  return (
    <div className={s.languages}>
      <strong>Lenguajes</strong>
      {p.languages}
    </div>
  )
}
function Stack() {
  const pages = [
    p.stack,
    p.extra.slice(0, 5).map(([name, tools]) => [name, tools, '']),
    p.extra.slice(5).map(([name, tools]) => [name, tools, '']),
  ]
  return (
    <section id="stack" className={s.stack} tabIndex={-1}>
      <h2>Mi stack</h2>
      <Languages />
      <div className={s.pages}>
        {pages.map((rows, page) => (
          <div key={page} className={s.page} data-page={page}>
            {rows.map(([name, tools, example]) => (
              <article key={name}>
                <strong>{name}</strong>
                <div>
                  <b>{tools}</b>
                  {example && <p>{example}</p>}
                </div>
              </article>
            ))}
          </div>
        ))}
      </div>
      <span className={s.pageCount} data-count="" aria-hidden="true">1 / {pages.length}</span>
    </section>
  )
}
function paintPages(stack: HTMLElement, progress: number) {
  const pages = Array.from(stack.querySelectorAll<HTMLElement>('[data-page]'))
  const count = stack.querySelector<HTMLElement>('[data-count]')!
  const position = Math.max(0, Math.min(pages.length - 0.0001, progress * pages.length))
  const current = Math.floor(position)
  const fraction = position - current
  const fade = current === 0 ? 1 : Math.min(1, fraction / 0.18)
  const out = current === pages.length - 1 ? 1 : Math.min(1, (1 - fraction) / 0.18)
  const opacity = Math.min(fade, out)
  const label = `${current + 1} / ${pages.length}`
  if (count.textContent === label && pages[current].style.opacity === String(opacity)) return
  pages.forEach((page, i) => {
    page.style.opacity = i === current ? String(opacity) : '0'
    page.style.transform = i === current ? `translateY(${(1 - opacity) * 8}px)` : ''
    page.setAttribute('aria-hidden', String(i !== current))
  })
  count.textContent = label
  stack.dispatchEvent(new Event('stackpaint'))
}
function resetPages(stack: HTMLElement) {
  stack.querySelectorAll<HTMLElement>('[data-page]').forEach((page) => {
    page.style.opacity = ''
    page.style.transform = ''
    page.removeAttribute('aria-hidden')
  })
  const count = stack.querySelector<HTMLElement>('[data-count]')!
  count.textContent = `1 / ${stack.querySelectorAll('[data-page]').length}`
}
export default function App() {
  const root = useRef<HTMLDivElement>(null),
    story = useRef<HTMLElement>(null),
    stageRef = useRef<HTMLDivElement>(null)
  const smooth = useRef<Lenis | null>(null)
  const motion = useRef<Motion>({
    progress: 0,
    travel: 0,
    paused: false,
    get focus() {
      return Math.max(0, 1 - this.progress / 0.23)
    },
  })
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
  const mobile = mode === 'mobile',
    tour = mode === 'tour' || mobile,
    live = mode !== 'static',
    ready = percent === 100
  const anchor = useCallback((id: string) => {
    const el = document.getElementById(id)
    if (!el) return
    const track = el.closest<HTMLElement>('[data-stack-track]')
    const target =
      id === 'stack' && story.current?.contains(el)
        ? Math.floor((story.current.offsetHeight - (mobile ? stageRef.current!.offsetHeight : innerHeight)) * 0.54)
        : track?.classList.contains(s.paged)
          ? track
          : el
    if (smooth.current) smooth.current.scrollTo(target, { immediate: true, force: true })
    else if (typeof target === 'number') window.scrollTo({ top: target, behavior: 'instant' })
    else target.scrollIntoView({ behavior: 'instant' })
    ScrollTrigger.update()
    lastJump.current = { id, y: window.scrollY }
    el.focus({ preventScroll: true })
  }, [mobile])
  useEffect(() => {
    const queries = [desktop, tourMedia, mobileMedia, reduce].map((query) => matchMedia(query))
    function update() {
      if (!failed.current) switchMode(initialMode())
    }
    queries.forEach((query) => query.addEventListener('change', update))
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
    let lastDistance = 0
    let lastY = 0
    function position() {
      // Al girar el teléfono, conservar el plano o la pestaña que estaba a la vista.
      const distance = mobile ? story.current!.offsetHeight - stageRef.current!.offsetHeight : 0
      if (lastDistance && lastDistance !== distance && lastY > 0 && lastY < lastDistance) {
        window.scrollTo({ top: distance * lastY / lastDistance, behavior: 'instant' })
      }
      lastDistance = distance
      const y = window.scrollY
      lastY = y
      scroll(y > (tour && !mobile ? window.innerHeight * 0.68 : 50))
      const rect = document.getElementById('studio')!.getBoundingClientRect()
      const world = document.getElementById('world')!
      const showing = rect.bottom > 0 && rect.top < innerHeight && (!mobile || y < distance * 0.54)
      world.style.visibility = showing ? 'visible' : 'hidden'
      world.style.height = rect.height + 'px'
      world.style.transform = 'translateY(' + rect.top + 'px)'
      world.style.opacity = String(tour ? Math.max(0, Math.min(1, (rect.bottom / innerHeight) * 2)) : 1)
      setActive(!document.hidden && showing)
      if (motion.current.paused && showing) motion.current.requestFrame?.()
      const max = document.documentElement.scrollHeight - innerHeight
      root.current?.style.setProperty('--read', String(y / Math.max(1, max)))
      let current = tour && y > innerHeight * 0.34 ? 'stack' : 'inicio'
      for (const id of ['stack', 'experiencia', 'proyectos', 'contacto']) {
        if (id === 'stack' && tour) continue
        if (document.getElementById(id)!.getBoundingClientRect().top < innerHeight * 0.35) current = id
      }
      if (y >= max - 2) current = 'contacto'
      root.current?.querySelectorAll('header a').forEach((a) => {
        if (a.getAttribute('href') === '#' + current) a.setAttribute('aria-current', 'location')
        else a.removeAttribute('aria-current')
      })
    }
    position()
    const observer = new ResizeObserver(position)
    observer.observe(document.body)
    window.addEventListener('scroll', position, { passive: true })
    window.addEventListener('resize', position)
    document.addEventListener('visibilitychange', position)
    document.addEventListener('click', jump)
    window.addEventListener('popstate', back)
    return () => {
      observer.disconnect()
      queries.forEach((query) => query.removeEventListener('change', update))
      window.removeEventListener('scroll', position)
      window.removeEventListener('resize', position)
      document.removeEventListener('visibilitychange', position)
      document.removeEventListener('click', jump)
      window.removeEventListener('popstate', back)
    }
  }, [tour, mobile, anchor, switchMode])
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
      const stack = document.getElementById('stack')!
      const timeline = parent.querySelector<HTMLElement>('[data-timeline]')!
      Object.assign(m, { progress: 0, travel: 0 })
      const mm = gsap.matchMedia()
      if (tour)
        mm.add(mobile ? mobileMedia : tourMedia, () => {
          const stage = stageRef.current!
          const lenis = mobile ? null : new Lenis({ autoRaf: false, anchors: false })
          smooth.current = lenis
          const tick = (seconds: number) => lenis?.raf(seconds * 1000)
          const sync = () => ScrollTrigger.update()
          lenis?.on('scroll', sync)
          if (lenis) gsap.ticker.add(tick)
          const copy = parent.querySelector<HTMLElement>('.' + s.copy)!
          const controls = parent.querySelector<HTMLElement>('.' + s.bottom)!
          let lastPosition = -1
          const paint = () => {
            const p = m.progress
            if (m.paused) m.requestFrame?.()
            parent.style.setProperty('--exit', String(Math.min(1, p / 0.14)))
            parent.style.setProperty('--veil', String(Math.max(0, 1 - p / (mobile ? 0.16 : 0.34))))
            if (mobile) {
              const open = Math.max(0, Math.min(1, (p - 0.42) / 0.12))
              parent.style.setProperty('--open', String(open * open * (3 - 2 * open)))
            }
            copy.inert = controls.inert = p > 0.14
            stack.inert = p < 0.51
            const position = Math.max(0, Math.min(1, (p - 0.55) / 0.43))
            if (position === lastPosition) return
            lastPosition = position
            paintPages(stack, position)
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
                end: mobile ? () => '+=' + (trigger.offsetHeight - stage.offsetHeight) : 'bottom bottom',
                scrub: true,
                invalidateOnRefresh: true,
              },
            })
            .to(m, { progress: 1, duration: 1 }, 0)
            .to(m, { travel: 1, duration: mobile ? 0.39 : 0.48 }, 0.025)
            // Al llegar de frente, el HTML interactivo ocupa la pantalla del monitor.
            .fromTo(
              stack,
              { autoAlpha: 0 },
              { autoAlpha: 1, duration: mobile ? 0.018 : 0.035 },
              mobile ? 0.42 : 0.505,
            )
          const line = trigger.querySelector('svg.' + s.bridge + ' path')!
          const axis = parent.querySelector<HTMLElement>('[data-axis]')!
          const connect = () => {
            const end = axis.getBoundingClientRect()
            const x = stack.getBoundingClientRect().right
            const y = stack.offsetTop + stack.offsetHeight - (mobile ? stage.offsetHeight + 14 : innerHeight) - 1
            const stop = end.top - trigger.getBoundingClientRect().bottom
            const radius = mobile ? 14 : 25
            const turnY = stop - radius
            line.setAttribute(
              'd',
              `M ${x - 1} ${y} V ${turnY - 35}
              Q ${x} ${turnY} ${x - 35} ${turnY} H ${end.left + 1 + radius}
              Q ${end.left + 1} ${turnY} ${end.left + 1} ${stop}`,
            )
          }
          connect()
          gsap.fromTo(
            line,
            { attr: { 'stroke-dashoffset': 1 } },
            {
              attr: { 'stroke-dashoffset': 0 },
              ease: 'none',
              scrollTrigger: {
                trigger: '#experiencia',
                start: mobile ? () => 'top ' + stage.offsetHeight + 'px' : 'top bottom',
                endTrigger: timeline,
                end: `top ${drawAt}`,
                scrub: true,
                onRefresh: connect,
              },
            },
          )
          return () => {
            gsap.ticker.remove(tick)
            lenis?.off('scroll', sync)
            lenis?.destroy()
            smooth.current = null
            copy.inert = controls.inert = stack.inert = false
            resetPages(stack)
            parent.style.removeProperty('--exit')
            parent.style.removeProperty('--veil')
            parent.style.removeProperty('--open')
          }
        })
      if (!tour && live)
        mm.add('(min-height: 620px) and (prefers-reduced-motion: no-preference)', () => {
          const track = document.querySelector<HTMLElement>('[data-stack-track]')!
          track.classList.add(s.paged)
          const trigger = ScrollTrigger.create({
            trigger: track,
            start: 'top 80px',
            end: 'bottom bottom',
            onUpdate: (self) => paintPages(stack, self.progress),
          })
          paintPages(stack, trigger.progress)
          return () => {
            trigger.kill()
            track.classList.remove(s.paged)
            resetPages(stack)
          }
        })
      if (live)
        mm.add('(prefers-reduced-motion:no-preference)', () => {
          if (mode === 'compact') {
            gsap.to(m, {
              travel: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: '#studio',
                start: 'clamp(top 46%)',
                end: 'top 10%',
                scrub: true,
                invalidateOnRefresh: true,
              },
              onUpdate: () => {
                if (m.paused) m.requestFrame?.()
              },
            })
          }
          const reveal = (selector: string, y: number, start: string) => {
            parent.querySelectorAll(selector).forEach((el) =>
              gsap.from(el, {
                y,
                opacity: 0,
                ease: 'none',
                scrollTrigger: {
                  trigger: el,
                  start,
                  end: 'top 87%',
                  scrub: true,
                  invalidateOnRefresh: true,
                },
              }),
            )
          }
          if (!tour) reveal('#stack article', 12, 'top 99%')
          animateExperience(timeline)
          reveal('#proyectos h2', 16, 'top 99%')
          parent.querySelectorAll<HTMLElement>('[data-project]').forEach((card, i) => {
            const rightColumn = i % 2 === 1 && matchMedia('(min-width: 781px)').matches
            gsap
              .timeline({
                defaults: { ease: 'power2.out' },
                scrollTrigger: {
                  trigger: card,
                  start: rightColumn ? 'top 95%' : 'top bottom',
                  end: 'top 55%',
                  scrub: true,
                },
              })
              .from(card, { y: 44, opacity: 0, duration: 0.6 }, 0)
              .from(card.querySelector('[data-devices]'), { scale: 0.89, duration: 1 }, 0)
              .from(
                card.querySelectorAll('[data-project-copy]'),
                { y: 16, opacity: 0, stagger: 0.14, duration: 0.56 },
                0.3,
              )
          })
        })
      let mounted = true
      const refresh = () => {
        if (mounted) ScrollTrigger.refresh()
      }
      document.fonts.ready.then(refresh)
      const timelineResize = new ResizeObserver(refresh)
      timelineResize.observe(timeline)
      parent.addEventListener('toggle', refresh, true)
      window.addEventListener('orientationchange', refresh)
      return () => {
        parent.removeEventListener('toggle', refresh, true)
        mounted = false
        timelineResize.disconnect()
        window.removeEventListener('orientationchange', refresh)
        mm.revert()
      }
    },
    { scope: root, dependencies: [mode], revertOnUpdate: true },
  )
  useLayoutEffect(() => {
    if (location.hash === '#sobre-mi') history.replaceState(null, '', '#inicio')
    if (location.hash) anchor(location.hash.slice(1))
  }, [anchor])
  useLayoutEffect(() => {
    if (resumeAt.current) {
      anchor(resumeAt.current)
      resumeAt.current = ''
    }
  }, [mode, anchor])
  useEffect(() => {
    if (ready) ScrollTrigger.refresh()
  }, [ready])
  return (
    <div ref={root} className={s.app + ' ' + (mobile ? s.mobile : tour ? s.tour : '')}>
      <a className={s.skip} href="#stack">
        Saltar al contenido
      </a>
      <Navigation scrolled={scrolled} />
      <main>
        <div id="world" className={s.scene}>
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
                    compact={mode === 'compact' || mobile}
                    tour={tour}
                    active={active}
                    motion={motion}
                    onLoad={onLoad}
                    onFailure={fail}
                  />
                </Suspense>
              </Boundary>
            </div>
          )}
        </div>
        <section id="inicio" tabIndex={-1} className={s.story} ref={story}>
          <div className={s.stage} ref={stageRef}>
            <div id="studio" className={s.slot} />
            <div className={s.grid}>
              <div className={s.copy} data-intro="">
                <div className={s.location}>
                  <Icon name="pin" size={17} />
                  {p.city}
                </div>
                <h1>
                  {p.name}
                  <span>.</span>
                </h1>
                <div className={s.role}>{p.role}</div>
                <p>{p.intro}</p>
                <Languages />
                <div className={s.actions}>
                  <a href="#stack">
                    Ver mi stack <Icon name="down" size={19} />
                  </a>
                  <a href="#experiencia">
                    Experiencia <Icon name="out" size={18} />
                  </a>
                </div>
              </div>
              {tour && <Stack />}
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
          {tour && (
            <svg aria-hidden="true" className={s.bridge}>
              <path pathLength="1" />
            </svg>
          )}
        </section>
        {!tour && <div data-stack-track=""><Stack /></div>}
        <Projects animateContact={live && !paused} />
      </main>
    </div>
  )
}
