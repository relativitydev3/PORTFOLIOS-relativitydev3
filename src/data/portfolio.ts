export type ProjectLinks = {
  title: string
  url: string
  code: string
  codePublic?: boolean
}

export type FreelanceProject = ProjectLinks & {
  sector: string
  year?: number
  art: 'pulse' | 'leaf' | 'bridge' | 'rings' | 'flow' | 'film' | 'menu'
  text: string
  tools: string[]
}

export const portfolio = {
  name: 'Johan Rojas',
  fullName: 'Johan Andrés Rojas Naranjo',
  role: 'Soy desarrollador full stack',
  city: 'Medellín, Colombia',
  intro: 'Me formé en el SENA y desarrollo aplicaciones web desde 2022. Me especializo en automatizar tareas con IA.',
  languages: 'TypeScript · Python · PHP · JavaScript · SQL',
  stack: [
    [
      'Frontend',
      'React, Next.js, Tailwind CSS y HTML/CSS',
      'Construí un menú para celulares y un panel para gestionar pedidos.',
    ],
    [
      'Backend',
      'Node.js, NestJS, Fastify, FastAPI, Yii2, Laravel y Express',
      'Desarrollé APIs para pedidos y análisis de mercados, y módulos contables en PHP.',
    ],
    [
      'Datos',
      'SQL, PostgreSQL, MySQL, Redis y Prisma',
      'Guardé pedidos en PostgreSQL y reportes de conductores en MySQL.',
    ],
    [
      'IA y voz',
      'OpenAI, Twilio, WebSockets y Socket.IO',
      'Automaticé el seguimiento de viajes con un agente que llama a los conductores.',
    ],
    [
      'Infraestructura',
      'Docker, Git, GitHub Actions, Linux y Vercel',
      'Preparé entornos, automaticé pruebas y desplegué aplicaciones.',
    ],
  ],
  extra: [
    ['Animación web', 'GSAP, Anime.js y Three.js'],
    ['Móvil', 'Flutter'],
    ['Backend y API', 'PHP, Yii 1, EJS y API REST'],
    ['Datos', 'Migraciones de bases de datos'],
    ['IA y voz', 'OpenAI Responses API, síntesis de voz, JSON Schema, Twilio Programmable Voice, TwiML, Media Streams, WebRTC, WebSockets y webhooks'],
    ['Infraestructura', 'AWS, Azure y Docker Compose'],
    ['Control de versiones', 'GitHub'],
    ['Calidad y entrega', 'Vitest, pruebas unitarias y de integración, revisión de código y CI/CD'],
    ['Arquitectura', 'SOLID, microservicios y arquitectura hexagonal'],
    ['Seguridad', 'JWT, control de acceso por roles (RBAC), Zod, Helmet, TLS, cookies HttpOnly y firmas HMAC-SHA-256'],
  ],
  freelance: [
    {
      title: 'American Labor Advantage',
      art: 'bridge',
      sector: 'Reclutamiento',
      text: 'Creé dos recorridos en el sitio de la agencia, uno para empresas que buscan personal y otro para quienes quieren postularse a un empleo.',
      tools: ['React', 'TypeScript', 'Three.js', 'GSAP'],
      url: 'https://americanlaboradvantage.vercel.app/',
      code: 'https://github.com/relativitydev3/americanlaboradvantage',
    },
    {
      title: 'Kannabyte',
      art: 'leaf',
      sector: 'Sitio corporativo',
      year: 2026,
      text: 'Construí la web corporativa de Kannabyte para explicar las etapas de producción de cannabis medicinal en Colombia.',
      tools: ['React', 'TypeScript', 'GSAP'],
      url: 'https://kannabyte.vercel.app/',
      code: 'https://github.com/relativitydev3/KANNABYTE',
    },
    {
      title: 'Menova',
      art: 'menu',
      sector: 'Producto propio · Fundador y desarrollador',
      year: 2026,
      text: 'Construí el menú digital, el panel del restaurante y la API que los conecta. Cuando alguien hace un pedido o llama al mesero desde la mesa, el equipo recibe el aviso en tiempo real.',
      tools: ['Next.js', 'TypeScript', 'NestJS', 'PostgreSQL', 'Prisma', 'Socket.IO'],
      url: 'https://menova-frontend.vercel.app/',
      code: 'https://github.com/relativitydev3/Menova',
      codePublic: false,
    },
    {
      title: 'ASISTMED',
      art: 'pulse',
      sector: 'Salud a domicilio',
      year: 2026,
      text: 'Desarrollé un sitio donde las familias pueden consultar servicios de enfermería a domicilio, revisar la cobertura y solicitar atención.',
      tools: ['Node.js', 'Express', 'EJS'],
      url: 'https://asistmedmedicinaasistida.com/',
      code: 'https://github.com/relativitydev3/ASISTMED',
    },
    {
      title: 'Oasis Piercing',
      art: 'rings',
      sector: 'Comercio electrónico',
      text: 'Desarrollé una tienda de joyería corporal donde puedes filtrar piezas por categoría, armar el carrito y enviar el pedido por WhatsApp.',
      tools: ['Node.js', 'Express', 'PostgreSQL', 'EJS'],
      url: 'https://oasispiercing.com/',
      code: 'https://github.com/relativitydev3/OasisPiercing',
    },
    {
      title: 'SiteFlowCol',
      art: 'flow',
      sector: 'Servicios web',
      text: 'Construí un sitio en tres idiomas para que los clientes comparen planes de diseño, alojamiento y mantenimiento web y soliciten una cotización.',
      tools: ['HTML', 'CSS', 'JavaScript', 'GSAP'],
      url: 'https://siteflowcol.com/',
      code: 'https://github.com/relativitydev3/SiteFlowCol',
    },
    {
      title: 'Maria Camila Alzate',
      art: 'film',
      sector: 'Portafolio audiovisual',
      text: 'Creé un portafolio para que la productora presente una selección de sus videos y los visitantes puedan explorar su archivo de trabajos.',
      tools: ['Next.js', 'TypeScript', 'Tailwind CSS', 'GSAP'],
      url: 'https://portafolio-kamila.vercel.app/',
      code: 'https://github.com/relativitydev3/portafolio-kamila',
    },
  ] satisfies FreelanceProject[],
  github: 'https://github.com/relativitydev3',
  linkedin: 'https://www.linkedin.com/in/johandev3/',
  email: 'relativitydev3@gmail.com',
  phone: '+57 323 942 8161',
  cv: '/Johan-Rojas-CV.pdf',
  voice: {
    showVolume: true,
    volume: 'Más de 200 llamadas diarias en producción',
    source: 'Dato histórico de mi hoja de vida',
    question: '¿Por dónde vas y cómo va el viaje?',
    answer: 'Acabo de pasar por Guarne. Hay obras en la vía, voy unos veinte minutos tarde.',
    record: [
      ['Ubicación', 'Guarne'],
      ['Novedad', 'Obras en la vía'],
      ['Retraso', '20 min'],
    ],
  },
  market: {
    title: 'Análisis de mercados con IA',
    role: 'Proyecto para cliente · Simulación',
    text: 'Desarrollé una aplicación para comparar las señales de agentes de IA con cotizaciones reales en una simulación. Integré los precios por WebSockets, creé los servicios con Python y FastAPI y construí el panel con React y TypeScript.',
    tools: ['Python', 'FastAPI', 'React', 'Redis', 'PostgreSQL', 'WebSockets'],
    series: [94, 97, 96, 98, 97, 100, 99, 102, 101, 104, 103, 106, 109, 107],
    threshold: 108,
  },
  experience: [
    {
      company: 'Go Solutions',
      role: 'Desarrollador full stack',
      period: 'Septiembre de 2022 – actualidad',
      text: [
        'Desarrollé un agente de voz que llama a los conductores y registra en MySQL su ubicación y las novedades del viaje. Conecté Twilio con OpenAI por WebSockets y construí el backend con TypeScript, Node.js y Fastify.',
        'Con otros dos desarrolladores migré módulos logísticos y contables de Yii 1 a Yii 2. Más de 15 empresas usan el sistema, que se integra con Siigo, HGI y el RNDC. También automaticé tareas operativas con Python.',
      ],
    },
    {
      company: 'Cargranel',
      role: 'Prácticas en desarrollo de software',
      period: 'Febrero – julio de 2022',
      text: [
        'Desarrollé módulos para rastrear pagos y gestionar importaciones y exportaciones con PHP, Yii2 y JavaScript. También configuré servidores Linux, Windows Server y TrueNAS.',
      ],
    },
  ],
}
