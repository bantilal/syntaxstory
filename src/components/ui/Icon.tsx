const P: Record<string, string> = {
  calculator: 'M6 3h12v18H6zM8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01',
  image: 'M4 5h16v14H4zM4 17l5-5 4 4 3-3 4 4M15.5 9h.01', file: 'M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6', text: 'M5 6V4h14v2M12 4v16M9 20h6',
  book: 'M12 6c-2-1.5-5-2-8-1v14c3-1 6-.5 8 1 2-1.5 5-2 8-1V5c-3-1-6-.5-8 1zM12 6v14', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',
  shield: 'M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z', chart: 'M5 20V11M12 20V5M19 20v-6M3 20h18', megaphone: 'M4 10v4h3l9 5V5l-9 5zM19 9a4 4 0 0 1 0 6',
  users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20c0-3.5 2.5-6 6-6s6 2.5 6 6M16 5a3 3 0 0 1 0 6M18 14c2 .8 3 3 3 6', sliders: 'M4 8h10M18 8h2M4 16h4M12 16h8M16 6v4M10 14v4',
  download: 'M12 4v11M7 11l5 5 5-5M5 20h14', upload: 'M12 20V8M7 12l5-5 5 5M5 4h14', layers: 'M12 4l8 4-8 4-8-4zM4 12l8 4 8-4', right: 'M9 6l6 6-6 6', left: 'M15 6l-6 6 6 6', down: 'M6 9l6 6 6-6', up: 'M6 15l6-6 6 6',
  check: 'M5 12l5 5 9-10', x: 'M6 6l12 12M18 6L6 18', plus: 'M12 5v14M5 12h14', menu: 'M4 7h16M4 12h16M4 17h16', copy: 'M9 9h11v11H9zM5 15H4V4h11v1', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  percent: 'M18 6L6 18M7 7h.01M17 17h.01', rupee: 'M12 3v18M16 7c-1-1.5-7-2-7 1.5s7 2.5 7 6-6 3.500-8 1.5', bolt: 'M13 3L5 14h6l-1 7 9-12h-6z', mail: 'M3 6h18v12H3zM3 7l9 7 9-7', folder: 'M3 6h6l2 2h10v11H3z',
  home: 'M4 11l8-7 8 7v9h-5v-6h-6v6H4z', link: 'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1', pen: 'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3', bell: 'M6 16V10a6 6 0 0 1 12 0v6l2 2H4zM10 21h4',
  alert: 'M12 4l9 16H3zM12 10v4M12 17h.01', trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', grip: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01', lock: 'M6 11h12v9H6zM9 11V8a3 3 0 0 1 6 0v3', clock: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4l3 2', filter: 'M4 5h16l-6 8v6l-4-2v-4z',
  moon: 'M20 14.5A8 8 0 0 1 9.500 4 8 8 0 1 0 20 14.500z', sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500L19 19M5 19l1.500-1.500M17.500 6.500L19 5',
  grid: 'M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z', star: 'M12 4l2.500 5 5.500.8-4 4 1 5.500-5-2.600-5 2.600 1-5.500-4-4 5.500-.8z', wifi: 'M3 9a14 14 0 0 1 18 0M6 13a9 9 0 0 1 12 0M9.500 16.500a4 4 0 0 1 5 0M12 20h.01', pin: 'M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h3v3h-3zM20 14v3M14 20h3M20 20h.01M7 7h.01M17 7h.01M7 17h.01', swap: 'M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7', link2: 'M9 15l6-6M10 6l1-1a4 4 0 0 1 6 6l-1 1M14 18l-1 1a4 4 0 0 1-6-6l1-1', phone: 'M6 3h4l2 5-2.500 1.500a11 11 0 0 0 5 5L16 12l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 4 6a2 2 0 0 1 2-3z', share: 'M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8.600 13.500l6.800 4M15.400 6.500l-6.800 4',
};
export default function Icon({ name, size = 18 }: { name: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[name] || P.folder} /></svg>;
}
