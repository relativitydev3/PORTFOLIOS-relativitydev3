import { useState } from 'react'
import { portfolio as info } from './data/portfolio'
import { Icon, Mark } from './Icon'
import s from './Projects.module.css'
function Tools({ tools }: { tools: string[] }) {
  return (
    <ul className={s.tools}>
      {tools.map((t) => (
        <li key={t}>{t}</li>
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
function Artwork({ pulse }: { pulse: boolean }) {
  return (
    <div className={s.art} data-art="">
      <svg
        preserveAspectRatio="none"
        viewBox="0 0 520 230"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
      >
        {Array.from({ length: 26 }, (_, i) => (
          <path
            key={i}
            opacity={0.18 + i * 0.024}
            strokeWidth={1.25}
            d={
              pulse
                ? `M-5 ${86 + i * 2.5} Q80 128 120 111 T175 110 L200 ${72 + i * 2} L229 ${169 + i}
 L260 ${20 + i * 1.7} L291 ${153 + i * 1.7} L321 ${91 + i * 0.9} Q350 143 400 110 T540 ${109 + i * 2}`
                : `M-10 ${245 - i * 6} C140 ${265 - i * 10} 153 ${-160 + i * 10} 324 ${111 + i * 5} S470 ${50 - i * 7} 560 ${25 + i * 6}`
            }
          />
        ))}
      </svg>
    </div>
  )
}
function Experience() {
  const { experience, voice } = info
  return (
    <section id="experiencia" tabIndex={-1}>
      <h2>Experiencia</h2>
      <div className={s.timeline}>
        <i data-axis="" />
        {experience.map((job, i) => (
          <article className={s.job} key={job.company}>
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

function Freelance() {
  const { market } = info
  return (
    <section id="proyectos" tabIndex={-1}>
      <h2>Proyectos freelance</h2>
      <div className={s.pair}>
        {info.freelance.map((c, i) => (
          <article key={c.title}>
            <Artwork pulse={!i} />
            <span className={s.caption}>
              {c.sector} · {c.year}
            </span>
            <h3>{c.title}</h3>
            <p>{c.text}</p>
            <Tools tools={c.tools} />
            <small>{new URL(c.url).hostname}</small>
            <a href={c.url} target="_blank" rel="noopener noreferrer">
              Visitar {c.title} <Icon name="out" size={17} />
            </a>
            {c.code && (
              <a href={c.code} target="_blank" rel="noopener noreferrer">
                Ver código de {c.title} en GitHub <Icon name="github" size={17} />
              </a>
            )}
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

function Contact() {
  const { email, whatsapp, cv } = info
  const links = [
    ['LinkedIn', info.linkedin],
    ['GitHub', info.github],
    ['Correo', email && 'mailto:' + email],
    ['WhatsApp', whatsapp],
    ['Hoja de vida', cv],
  ]

  return (
    <footer id="contacto" tabIndex={-1}>
      <h2>
        ¿Hablamos de tu proyecto o de una <em>oportunidad laboral?</em>
      </h2>
      <div>
        {links
          .filter(([, href]) => href)
          .map(([name, href]) => (
            <a href={href} key={name} target="_blank" rel="noopener noreferrer">
              {name} <Icon name="out" />
            </a>
          ))}
      </div>
      <div className={s.foot}>
        <Mark />
        {info.fullName}
        <a href="#inicio" aria-label="Volver al inicio">
          <Icon name="up" />
        </a>
      </div>
    </footer>
  )
}

export default function Projects() {
  return (
    <div className={s.content}>
      <Experience />
      <Freelance />
      <Contact />
    </div>
  )
}
