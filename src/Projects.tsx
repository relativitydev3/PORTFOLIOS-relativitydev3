import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Boundary } from './Boundary'
import { portfolio as info, type FreelanceProject, type ProjectLinks } from './data/portfolio'
import { CvDownload } from './CvDownload'
import { Icon, Mark } from './Icon'
import s from './Projects.module.css'

// Simple Icons 16.42.0 (CC0). Solo se incluyen los SVG usados en los proyectos.
const logos = import.meta.glob<string>('./assets/tech/*.svg', { eager: true, import: 'default' })
function toolLogo(tool: string) {
  const slug = tool === 'HTML' ? 'html5' : tool.toLowerCase().replaceAll('.', 'dot').replaceAll(' ', '')
  return logos[`./assets/tech/${slug}.svg`]
}

function Tools({ tools, icons = false }: { tools: string[]; icons?: boolean }) {
  return (
    <ul className={s.tools}>
      {tools.map((t) => (
        <li key={t}>
          {icons && <img src={toolLogo(t)} alt="" width="15" height="15" />}
          {t}
        </li>
      ))}
    </ul>
  )
}
function Transcript() {
  const [parsed, setParsed] = useState(false)
  const v = info.voice
  return (
    <div className={s.example}>
      <span className={s.caption}>Conversación ficticia</span>
      <div className={s.wave} aria-hidden="true">
        {Array.from({ length: 66 }, (_, i) => (
          <i key={i} style={{ height: 6 + Math.abs(Math.sin(i * 0.45) * Math.cos(i * 18)) * 43 }} />
        ))}
      </div>
      <div aria-live="polite">
        {parsed ? (
          <dl>
            {v.record.map(([k, val]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{val}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <>
            <p>
              <small>Agente</small>
              {v.question}
            </p>
            <p>
              <small>Conductor</small>
              {v.answer}
            </p>
          </>
        )}
      </div>
      <button onClick={() => setParsed(!parsed)}>
        {parsed ? 'Ver transcripción' : 'Convertir en registro'}
        <Icon name={parsed ? 'reset' : 'arrow'} size={18} />
      </button>
    </div>
  )
}
function Simulation() {
  const [step, advance] = useState(0)
  const { series, threshold } = info.market
  const end = series.length - 2
  const value = series[end],
    next = series[end + 1]
  const high = value > threshold
  const points = series
    .slice(0, step === 2 ? end + 2 : end + 1)
    .map((v, i) => [12 + 27 * i, 167 - (v - 92) * 8])
  return (
    <div className={s.example}>
      <span className={s.caption}>Datos ficticios · Sin dinero real</span>
      <svg
        className={s.chart}
        viewBox="0 0 380 185"
        role="img"
        aria-label="Cotizaciones de ejemplo en unidades ficticias"
      >
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={'M10 ' + (24 + i * 36) + 'H370'} stroke="#283246" />
        ))}
        {step > 0 && (
          <path
            d={'M10 ' + (167 - (threshold - 92) * 8) + 'H370'}
            stroke="#ffbd87"
            strokeDasharray="6 6"
          />
        )}
        <polyline
          points={points.join(' ')}
          fill="none"
          stroke="#8ec5ff"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        {points.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i === points.length - 1 ? 5 : 2} fill="#f4f2eb" />
        ))}
      </svg>
      <p aria-live="polite">
        <small>{['01 / Cotización', '02 / Señal', '03 / Evaluación'][step]}</small>
        {step === 0
          ? 'El último precio es ' + value + '. El umbral de la simulación es ' + threshold + '.'
          : step === 1
            ? high
              ? 'Señal de subida al superar ' + threshold + '.'
              : 'No se superó el umbral.'
            : 'El precio pasó de ' +
              value +
              ' a ' +
              next +
              '. ' +
              (high && next <= value ? 'La subida prevista no se confirmó.' : 'Fin de la simulación.')}
      </p>
      <button onClick={() => advance((step + 1) % 3)}>
        {['Generar señal', 'Evaluar señal', 'Reiniciar'][step]}
        <Icon name={step === 2 ? 'reset' : 'arrow'} size={18} />
      </button>
    </div>
  )
}
function ProjectPreview({ project }: { project: FreelanceProject }) {
  const src = '/projects/' + project.preview
  return (
    <div
      className={s.preview}
      data-preview={project.preview}
      onPointerMove={(event) => {
        if (event.pointerType !== 'mouse') return
        const area = event.currentTarget
        const bounds = area.getBoundingClientRect()
        const x = (event.clientX - bounds.left) / bounds.width - 0.5
        const y = (event.clientY - bounds.top) / bounds.height - 0.5
        area.style.setProperty('--turn', x * 10 + 'deg')
        area.style.setProperty('--tilt', y * -10 + 'deg')
      }}
      onPointerLeave={(event) => {
        event.currentTarget.style.removeProperty('--turn')
        event.currentTarget.style.removeProperty('--tilt')
      }}
    >
      <div className={s.devices} data-devices="">
        <div className={s.desktop}>
          <div className={s.browserBar} aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <img
            src={src + '.webp'}
            alt={`Portada de ${project.title} en escritorio`}
            width="1280"
            height="780"
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className={s.phone}>
          <img
            src={src + '-mobile.webp'}
            alt={`Versión móvil de ${project.title}`}
            width="390"
            height="844"
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>
    </div>
  )
}
function Experience() {
  const { experience, voice } = info
  return (
    <section id="experiencia" tabIndex={-1}>
      <h2>Experiencia</h2>
      <div className={s.timeline} data-timeline="">
        <i data-axis="" aria-hidden="true" />
        {experience.map((job, i) => (
          <article className={s.job} key={job.company}>
            <i className={s.marker} data-marker="" aria-hidden="true" />
            <aside>
              {job.period}
              {!i && voice.showVolume && (
                <>
                  <strong>{voice.volume}</strong>
                  <small>{voice.source}</small>
                </>
              )}
            </aside>
            <div>
              <div data-job="">
                <h3>{job.company}</h3>
                <b>{job.role}</b>
              </div>
              <div data-body="">
                {job.text.map((t) => (
                  <p key={t}>{t}</p>
                ))}
                {!i && (
                  <details>
                    <summary>Ver cómo se registra una llamada</summary>
                    <Transcript />
                  </details>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

function ProjectActions({ project }: { project: ProjectLinks }) {
  const { title, url, code, codePublic = true } = project
  return (
    <div className={s.projectLinks}>
      <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`Visitar proyecto ${title}`}>
        Visitar proyecto <Icon name="out" size={16} />
      </a>
      <a
        href={code}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={codePublic ? `Ver código de ${title} en GitHub` : `GitHub de ${title} sin acceso público`}
      >
        <Icon name="github" size={18} />
        {codePublic ? 'GitHub' : 'GitHub (sin acceso público)'}
      </a>
    </div>
  )
}

function Freelance() {
  const { market } = info
  return (
    <section id="proyectos" tabIndex={-1}>
      <h2>Proyectos freelance</h2>
      <div className={s.pair}>
        {info.freelance.map((project, index) => (
          <article key={project.title} className={s.card} data-project="">
            <ProjectPreview project={project} />
            <div className={s.cardBody}>
              <div data-project-copy="">
                <span className={s.caption}>
                  <span className={s.number}>{String(index + 1).padStart(2, '0')}</span>
                  {project.sector}
                  {project.year && ` · ${project.year}`}
                </span>
                <h3>{project.title}</h3>
              </div>
              <p data-project-copy="">{project.text}</p>
              <Tools tools={project.tools} icons />
              <ProjectActions project={project} />
            </div>
          </article>
        ))}
      </div>
      <article className={s.market}>
        <span className={s.caption}>{market.role}</span>
        <h3>{market.title}</h3>
        <p>{market.text}</p>
        <Tools tools={market.tools} />
        <details>
          <summary>Explorar simulación</summary>
          <Simulation />
        </details>
      </article>
    </section>
  )
}

// React Bits Ballpit, inspirado en Kevin Levron. Licencia en vendor/ballpit.
const Ballpit = lazy(() => import('./vendor/ballpit/Ballpit.jsx'))

function ContactAnimation() {
  const area = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNear(true)
        observer.disconnect()
      }
    }, { rootMargin: '250px' })
    observer.observe(area.current!)
    return () => observer.disconnect()
  }, [])

  if (failed) return null
  return (
    <div ref={area} className={s.ballpit} data-contact-ballpit="" aria-hidden="true">
      {near && (
        <Boundary fail={() => setFailed(true)}>
          <Suspense fallback={null}>
            <Ballpit
              count={200}
              colors={['#18181b', '#ff5b2e']}
              material="gloss"
              gravity={0}
              drift={0.4}
              followCursor
              grab
              clickEffect="burst"
              minSize={0.5}
              maxSize={1}
              friction={0.9975}
              wallBounce={0.95}
              bounce={0.85}
              depth={2}
              cursorSize={1}
              lightColor="#ffffff"
              lightIntensity={1}
              exposure={1}
              shadows={0.6}
              intro
            />
          </Suspense>
        </Boundary>
      )}
    </div>
  )
}

function Contact({ animate }: { animate: boolean }) {
  const { email, phone } = info
  return (
    <footer id="contacto" tabIndex={-1}>
      <h2>
        ¿Hablamos de tu proyecto o de una <em>oportunidad laboral?</em>
      </h2>
      <div className={s.contact}>
        <a href={`mailto:${email}`}>
          <Icon name="mail" /> {email}
        </a>
        <a href={`tel:${phone.replaceAll(' ', '')}`}>
          <Icon name="phone" /> {phone}
        </a>
        <CvDownload />
      </div>
      {animate && <ContactAnimation />}
      <div className={s.foot}>
        <Mark />
        {info.fullName}
        <nav aria-label="Perfiles profesionales">
          <a href={info.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn <Icon name="out" size={16} />
          </a>
          <a href={info.github} target="_blank" rel="noopener noreferrer">
            GitHub <Icon name="out" size={16} />
          </a>
        </nav>
        <a href="#inicio" aria-label="Volver al inicio">
          <Icon name="up" />
        </a>
      </div>
    </footer>
  )
}

export default function Projects({ animateContact }: { animateContact: boolean }) {
  return (
    <div className={s.content}>
      <Experience />
      <Freelance />
      <Contact animate={animateContact} />
    </div>
  )
}
