export const portfolio = {
  name: 'Johan Rojas',
  fullName: 'Johan Andrés Rojas Naranjo',
  role: 'Soy desarrollador full stack',
  city: 'Medellín, Colombia',
  intro: 'Desde 2022 desarrollo software para logística.',
  languages: 'TypeScript · Python · PHP · JavaScript · SQL',
  stack: [
    [
      'Frontend',
      'React, Next.js y Tailwind CSS',
      'Construí el menú móvil y el panel del restaurante en Menova.',
    ],
    [
      'Backend',
      'Node.js, NestJS, FastAPI y Yii2',
      'Desarrollé APIs para pedidos y análisis de mercados, y módulos contables en PHP.',
    ],
    [
      'Datos',
      'PostgreSQL, MySQL y Redis',
      'Guardé pedidos en PostgreSQL y reportes de conductores en MySQL.',
    ],
    [
      'IA y voz',
      'OpenAI, Twilio y WebSockets',
      'Convertí las respuestas de una llamada en datos que el equipo de logística puede consultar.',
    ],
    [
      'Infraestructura',
      'Docker, GitHub Actions y Vercel',
      'Preparé entornos, automaticé pruebas y desplegué aplicaciones.',
    ],
  ],
  extra: [
    ['Backend', 'Fastify, Laravel, Socket.IO y Prisma'],
    ['Móvil', 'Flutter'],
    ['Infraestructura', 'Git, Linux, AWS y Azure'],
    ['Calidad y entrega', 'Vitest y CI/CD'],
  ],
  freelance: [
    {
      title: 'ASISTMED',
      sector: 'Salud a domicilio',
      year: 2026,
      text: 'Desarrollé un sitio donde las familias pueden consultar servicios de enfermería a domicilio, revisar la cobertura y solicitar atención.',
      tools: ['React', 'Node.js'],
      url: 'https://asistmedmedicinaasistida.com/',
      code: 'https://github.com/relativitydev3/ASISTMED',
    },
    {
      title: 'Kannabyte',
      sector: 'Sitio corporativo',
      year: 2026,
      text: 'Construí la web corporativa de Kannabyte para explicar las etapas de producción de cannabis medicinal en Colombia.',
      tools: ['React'],
      url: 'https://kannabyte.com/',
    },
  ],
  github: 'https://github.com/relativitydev3',
  linkedin: 'https://www.linkedin.com/in/johandev3/',
  email: '',
  whatsapp: '',
  cv: '',
  menova: {
    title: 'Menova',
    url: 'https://menova-frontend.vercel.app/',
    description: 'una plataforma de pedidos por QR para restaurantes',
  },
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
    text: 'Desarrollé un panel para comparar las señales de varios agentes con cotizaciones reales en un entorno de simulación. Implementé los servicios en Python y FastAPI, y el panel en React y TypeScript.',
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
        'El equipo de logística necesitaba saber cómo iba cada viaje. Desarrollé un agente que llama a los conductores, pregunta por su ubicación y registra las novedades en MySQL. Conecté Twilio con OpenAI mediante WebSockets y construí el backend con TypeScript, Node.js y Fastify.',
        'En un equipo de tres desarrolladores migré módulos logísticos y contables de Yii 1 a Yii 2. El sistema se integra con Siigo, HGI y el RNDC. También automaticé tareas operativas con Python.',
      ],
    },
    {
      company: 'Cargranel',
      role: 'Prácticas en desarrollo de software',
      period: 'Febrero – julio de 2022',
      text: [
        'Desarrollé módulos para rastrear pagos y gestionar importaciones y exportaciones con PHP, Yii2 y JavaScript.',
      ],
    },
  ],
}
