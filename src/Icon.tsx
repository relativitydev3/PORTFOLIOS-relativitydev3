const icons = {
  down: 'M12 4v16m-7-7 7 7 7-7',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4',
  mail: 'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2M3 6l9 7 9-7',
  phone: 'M5 3h4l2 5-3 3q2 4 5 5l3-3 5 2v4q0 2-2 2C11 21 3 13 3 5q0-2 2-2z',
  up: 'M12 20V4m-7 7 7-7 7 7',
  out: 'M5 19 19 5M6 5h13v13',
  arrow: 'M3 12h18m-7-7 7 7-7 7',
  pin: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  pause: 'M8 5v14M16 5v14',
  play: 'M6 4l13 8-13 8z',
  scroll: 'M5 9a7 7 0 0 1 14 0v6a7 7 0 1 1-14 0zM12 7v4',
  menu: 'M3 8h18M3 16h18',
  close: 'M5 5l14 14M19 5 5 19',
  linkedin:
    'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2M7.5 11v6m0-10v.25M11.5 17v-6m0 3q0-3 3-3t3 3v3',
  github:
    'M9 21v-2.3C5 20 5 17 3.5 16.5M15 22v-3.3a3 3 0 0 0-.9-2.4c3-.4 6.4-1.5 6.4-6.8a5 5 0 0 0-1.4-3.6c.3-.9.3-2.3-.1-3.4-1.3 0-2.9.9-3.8 1.5a13 13 0 0 0-6.4 0C7.9 3.4 6.3 2.5 5 2.5c-.4 1.1-.4 2.5-.1 3.4a5 5 0 0 0-1.4 3.6c0 5.3 3.4 6.4 6.4 6.8a3 3 0 0 0-.9 2.4V22',
  reset: 'M3 11a9 9 0 1 1 2 7M3 4v7h7',
}
export function Icon({ name, size = 20 }: { name: keyof typeof icons; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={name === 'pause' ? 2.6 : 1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={icons[name]} />
    </svg>
  )
}
export function Mark() {
  return (
    <svg viewBox="0 0 56 42" aria-hidden="true" fill="none" strokeWidth="5.8" strokeLinejoin="round">
      <path stroke="currentColor" d="M4 26Q4 35 13 35Q20 35 22 27L28 7H14" />
      <path stroke="var(--blue)" d="M29 38L38 7H45C55 7 52 23 42 23H37L48 37" />
    </svg>
  )
}
