import { useState, type Dispatch } from 'react'
import { portfolio as info } from './data/portfolio'
import { Icon, Mark } from './Icon'
import type { Order, changeOrder } from './state'
import s from './Projects.module.css'
type Props = { order: Order; send: Dispatch<Parameters<typeof changeOrder>[1]> }
function Burger() {
  return (
    <svg width="56" height="54" aria-hidden="true" viewBox="0 0 60 60">
      <path fill="#df8038" d="M4 40H56Q55 52 46 52H14Q5 52 4 40" />
      <rect x="3" y="31" width="54" height="12" rx="6" fill="#843c27" />
      <path fill="#ffcc51" d="M4 30H55L34 40L25 34H6Z" />
      <path
        stroke="#9fcb6e"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
        d="M5 29Q10 24 17 29T30 29T43 29T55 29"
      />
      <path fill="#ffaf58" d="M4 24Q5 6 30 6T56 24Z" />
      <path
        stroke="#ffe5ab"
        strokeWidth="2.6"
        strokeLinecap="round"
        d="M18 17l2-1m11-5 2 1m9 4 1 1m-14 2 1 1"
      />
    </svg>
  )
}
function Menova({ order: o, send }: Props) {
  const { menova: m } = info,
    draft = o.status === 'draft',
    cooking = o.status === 'cooking'
  return (
    <div className={s.board} id="pedido">
      <div className={s.bar}>
        <strong>menova</strong>
        <span>Demo local</span>
        <button onClick={() => send('reset')}>
          <Icon name="reset" size={16} />
          Reiniciar
        </button>
      </div>
      <div className={s.columns}>
        <div>
          <h3>{m.table}</h3>
          <div className={s.dish}>
            <Burger />
            <div>
              {m.product}
              <small>{m.price}</small>
            </div>
            <div className={s.counter}>
              <button
                aria-label="Quitar producto"
                disabled={!draft || !o.quantity}
                onClick={() => send('remove')}
              >
                <Icon name="minus" size={16} />
              </button>
              <output>{o.quantity}</output>
              <button
                aria-label="Agregar producto"
                disabled={!draft || o.quantity === 9}
                onClick={() => send('add')}
              >
                <Icon name="plus" size={16} />
              </button>
            </div>
          </div>
          <button className={s.send} disabled={!draft || !o.quantity} onClick={() => send('send')}>
            {draft ? 'Enviar pedido' : cooking ? 'En preparación' : 'Pedido enviado'}
          </button>
        </div>
        <div aria-live="polite">
          <h3>Cocina</h3>
          {draft ? (
            <div className={s.empty}>
              <Icon name="cloche" size={42} />
              Esperando pedidos
            </div>
          ) : (
            <>
              <div className={s.ticket}>
                <small>
                  {m.table} · {cooking ? 'En preparación' : 'Nuevo pedido'}
                </small>
                {o.quantity} × {m.product}
              </div>
              <button className={s.send} disabled={cooking} onClick={() => send('prepare')}>
                {cooking ? 'En preparación ✓' : 'En preparación'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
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
export default function Projects(props: Props) {
  const { menova, voice, market, experience, areas, email, whatsapp, cv } = info
  const links = [
    ['GitHub', info.github],
    ['LinkedIn', info.linkedin],
    ['Correo', email && 'mailto:' + email],
    ['WhatsApp', whatsapp],
    ['Hoja de vida', cv],
  ]
  return (
    <div className={s.content}>
      <section className={s.first} id="proyectos" tabIndex={-1} aria-label="Proyectos">
        <div className={s.intro}>
          <div>
            <span className={s.caption}>01 / 03 · {menova.role}</span>
            <h2>{menova.title}</h2>
          </div>
          <div>
            <p>{menova.text}</p>
            <a href={menova.url} target="_blank" rel="noreferrer">
              Visitar Menova <Icon name="out" size={16} />
            </a>
          </div>
        </div>
        <Menova {...props} />
        <Tools tools={menova.tools} />
      </section>
      {[voice, market].map((c, i) => (
        <section className={s.chapter} id={i ? 'mercados' : 'voz'} key={c.title}>
          <div className={s.divider}>
            <Mark />
          </div>
          <div>
            <span className={s.caption}>
              0{i + 2} / 03 · {c.role}
            </span>
            <h2>{c.title}</h2>
            <p>{c.text}</p>
            {!i && voice.showVolume && (
              <p className={s.data}>
                {voice.volume}
                <small>{voice.source}</small>
              </p>
            )}
            <Tools tools={c.tools} />
          </div>
          {i ? <Simulation /> : <Transcript />}
        </section>
      ))}
      <section id="experiencia" className={s.experience} tabIndex={-1}>
        <h2>Experiencia</h2>
        <div id="trayectoria">
          {experience.map((job) => (
            <article key={job.company}>
              <div>
                <h3>{job.company}</h3>
                <small>{job.period}</small>
              </div>
              <p>{job.text}</p>
            </article>
          ))}
        </div>
        <h3>Áreas de trabajo</h3>
        {areas.map(([title, label, id]) => (
          <a href={'#' + id} key={title}>
            <strong>{title}</strong>
            <span>{label}</span>
            <Icon name="out" />
          </a>
        ))}
      </section>
      <footer id="contacto" tabIndex={-1}>
        <h2>
          ¿Qué proceso te gustaría <em>automatizar?</em>
        </h2>
        <div>
          {links
            .filter(([, href]) => href)
            .map(([name, href]) => (
              <a href={href} key={name} target="_blank" rel="noreferrer">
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
    </div>
  )
}
