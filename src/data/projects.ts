import type { Lang } from '../store';

export type IconId = 'krypto' | 'tnp' | 'noisepad' | 'waka' | 'assetly' | 'bda' | 'elifest' | 'life' | 'maze' | 'chip8' | 'cbit' | 'tintarella' | 'magos';
export type Status = 'live' | 'wip' | 'offline' | 'academic';
export type Category = 'games' | 'apps' | 'web';
/** Pestañas de la Memory Card: una por categoría + "Recientes". */
export type Tab = Category | 'recent';
type L = Record<Lang, string>;

export interface Project {
  id: string;
  title: string;
  icon: IconId;
  category: Category;
  /** Fecha de "guardado". Vacío => se muestra ----/--/-- (completalo cuando quieras). */
  date: string;
  /** Tamaño decorativo en KB, como en una Memory Card real. */
  sizeKB: number;
  status: Status;
  /** Lenguajes (según GitHub): los usa el filtro por stack. */
  langs: string[];
  tags: string[];
  platforms?: string[];
  short: L;
  long: L;
  /** Si no hay `demo`, la opción "Ver Demo" queda deshabilitada. */
  demo?: { url: string };
  /** Si no hay `repo`, "Código Fuente (GitHub)" queda deshabilitado. */
  repo?: string;
  links?: { label: string; url: string }[];
  /** Capturas (en /public/img). */
  shots?: string[];
  /** Encuadre de las capturas en la ficha (CSS object-position). Por defecto, centradas. */
  shotPos?: string;
}

export const GITHUB_USER = 'alexxe1';

/**
 * El orden del arreglo es el orden de importancia: así se muestran dentro de cada categoría.
 * Cada categoría entra en 2 filas (máx. 10 proyectos).
 */
export const projects: Project[] = [
  /* ------------------------------ Juegos ------------------------------ */
  {
    id: 'krypto',
    title: 'Krypto',
    icon: 'krypto',
    category: 'games',
    date: '2022/09/17', // fecha de vigencia de la política de privacidad
    sizeKB: 512,
    status: 'live',
    langs: ['C#'],
    tags: ['C#', 'Unity', 'AdMob'],
    platforms: ['Windows', 'macOS', 'Linux', 'Android'],
    short: {
      es: 'Juego de lógica: combiná tus 4 cartas con +, −, × y ÷ para llegar al resultado.',
      en: 'Logic game: combine your 4 cards with +, −, × and ÷ to reach the target number.',
    },
    long: {
      es: 'Juego de lógica basado en combinatoria de cartas y operaciones matemáticas. Publicado en cuatro plataformas, con controles táctiles para Android.',
      en: 'Logic game built around card combinatorics and math operations. Published on four platforms, with touch controls for Android.',
    },
    demo: { url: 'https://alexe1.itch.io/krypto' },
    links: [
      { label: 'Google Play', url: 'https://play.google.com/store/apps/details?id=com.alexe1dev.Krypto&hl=es_AR&gl=US' },
      { label: 'itch.io', url: 'https://alexe1.itch.io/krypto' },
      { label: 'Privacy Policy', url: './krypto/privacy/' },
    ],
    shots: [0, 1, 2, 3, 4, 5, 6].map((i) => `./img/krypto-${i}.webp`),
  },
  {
    id: 'tnp',
    title: 'The Noris Project',
    icon: 'tnp',
    category: 'games',
    date: '2024/01/18',
    sizeKB: 1024,
    status: 'live',
    langs: ['C#'],
    tags: ['C#', 'Unity'],
    platforms: ['Windows', 'macOS', 'Linux'],
    short: {
      es: 'Survival/horror: vigilá las cámaras, escondete bajo el escritorio y sobreviví.',
      en: 'Survival/horror: watch the cameras, hide under your desk and survive.',
    },
    long: {
      es: 'Survival/horror con cámaras de seguridad como mecánica central, IA de enemigos y gestión de recursos. Completá tus tareas y escondete bajo el escritorio para sobrevivir.',
      en: 'Survival/horror game built around security cameras, enemy AI and resource management. Finish your tasks and hide under your desk to survive.',
    },
    demo: { url: 'https://alexe1.itch.io/the-noris-project' },
    links: [
      { label: 'itch.io', url: 'https://alexe1.itch.io/the-noris-project' },
      { label: 'GameJolt', url: 'https://gamejolt.com/games/thenorisproject/787238' },
    ],
    shots: [0, 1, 2, 3, 4].map((i) => `./img/tnp-${i}.webp`),
  },
  {
    id: 'waka',
    title: 'Waka Waka Reloaded',
    icon: 'waka',
    category: 'games',
    date: '2026/10',
    sizeKB: 896,
    status: 'live',
    langs: ['TypeScript', 'JavaScript'],
    tags: ['TypeScript', 'JavaScript', 'CSS', 'Cloudflare Workers'],
    platforms: ['Web'],
    short: {
      es: 'Restauración de un juego Flash de 2010 con cliente web y backend propios.',
      en: 'Restoration of a 2010 Flash game with a custom web client and backend.',
    },
    long: {
      es: 'Ingeniería inversa de un juego Flash de 2010: el cliente web se reestructuró para hablar con una API propia en Cloudflare Workers + D1. Publicado; el servidor es privado.',
      en: 'Reverse engineering of a 2010 Flash game: the web client was restructured to talk to a custom API on Cloudflare Workers + D1. Published; the server is private.',
    },
    demo: { url: 'https://waka-waka.alexe1.workers.dev/' },
  },
  {
    id: 'magos',
    title: 'TP · Magos y Mortífagos',
    icon: 'magos',
    category: 'games',
    date: '2026/06/28',
    sizeKB: 320,
    status: 'academic',
    langs: ['Java'],
    tags: ['Java', 'JUnit', 'UNLaM', 'Paradigmas de Programación'],
    short: {
      es: 'Simulación de batallas entre magos y mortífagos en Java, con tests en JUnit.',
      en: 'Battle simulation between wizards and Death Eaters in Java, tested with JUnit.',
    },
    long: {
      es: 'TP en equipo de Paradigmas de Programación (UNLaM, 2026): batallones de magos y mortífagos se enfrentan por rondas con hechizos y objetos mágicos. Aplica Factory, Strategy y Template Method, con tests en JUnit.',
      en: 'Team coursework for Programming Paradigms (UNLaM, 2026): wizard and Death Eater battalions fight in rounds with spells and magic items. Applies Factory, Strategy and Template Method, tested with JUnit.',
    },
    repo: `https://github.com/${GITHUB_USER}/tp-magos-y-mortifagos`,
    shots: ['./img/magos-0.webp'], // diagrama de clases final
  },
  {
    id: 'maze',
    title: 'TP · Laberintos y Fantasmas',
    icon: 'maze',
    category: 'games',
    date: '2025 · 2C',
    sizeKB: 256,
    status: 'academic',
    langs: ['C'],
    tags: ['C', 'UNLaM', 'Algoritmos y Estructuras de Datos'],
    short: {
      es: 'Trabajo práctico de Algoritmos y Estructuras de Datos (2.º cuatrimestre 2025).',
      en: 'Algorithms and Data Structures coursework (second semester 2025).',
    },
    long: {
      es: 'Trabajo práctico de Algoritmos y Estructuras de Datos, 2.º cuatrimestre de 2025 (UNLaM): laberintos y fantasmas.',
      en: 'Algorithms and Data Structures coursework, second semester of 2025 (UNLaM): mazes and ghosts.',
    },
    repo: `https://github.com/${GITHUB_USER}/TP-Laberintos-y-Fantasmas`,
  },
  {
    id: 'life',
    title: 'TP · Juego de la Vida',
    icon: 'life',
    category: 'games',
    date: '2025 · 1C',
    sizeKB: 192,
    status: 'academic',
    langs: ['C'],
    tags: ['C', 'UNLaM', 'Tópicos de Programación'],
    short: {
      es: 'Trabajo práctico de Tópicos de Programación (1.º cuatrimestre 2025).',
      en: 'Programming Topics coursework (first semester 2025).',
    },
    long: {
      es: 'Trabajo práctico de Tópicos de Programación, 1.º cuatrimestre de 2025 (UNLaM): el autómata celular de Conway.',
      en: 'Programming Topics coursework, first semester of 2025 (UNLaM): Conway’s cellular automaton.',
    },
    repo: `https://github.com/${GITHUB_USER}/TP-JuegoDeLaVida`,
  },

  /* ------------------------------ Aplicaciones ------------------------------ */
  {
    id: 'cbit',
    title: 'cbit',
    icon: 'cbit',
    category: 'apps',
    date: '2026/12',
    sizeKB: 704,
    status: 'live',
    langs: ['Rust', 'TypeScript'],
    tags: ['Rust', 'Tauri', 'Svelte', 'TypeScript'],
    platforms: ['Windows', 'Linux', 'macOS'],
    short: {
      es: 'IDE de escritorio liviano para aprender C y C++. Para estudiantes y docentes.',
      en: 'Lightweight desktop IDE for learning C and C++. For students and teachers.',
    },
    long: {
      es: 'IDE de escritorio libre para aprender C y C++. Compila carpetas sin configurar nada, muestra los errores de gcc junto a la línea y corre el programa en una terminal integrada. En Windows trae GCC y clangd incluidos.',
      en: 'Free desktop IDE for learning C and C++. It builds plain folders with no setup, shows gcc errors next to the line and runs programs in a built-in terminal. On Windows it ships with GCC and clangd.',
    },
    repo: `https://github.com/${GITHUB_USER}/cbit`,
    links: [
      { label: 'Website', url: 'https://cbit-ide.vercel.app/' },
      { label: 'Releases', url: `https://github.com/${GITHUB_USER}/cbit/releases` },
    ],
    shots: [0, 1, 2, 3, 4].map((i) => `./img/cbit-${i}.webp`),
    shotPos: '20% 50%', // el código está a la izquierda (después de la barra lateral)
  },
  {
    id: 'tintarella',
    title: 'Tintarella',
    icon: 'tintarella',
    category: 'apps',
    date: '2026/12',
    sizeKB: 576,
    status: 'live',
    langs: ['C++'],
    tags: ['C++20', 'Qt 6', 'CMake'],
    platforms: ['Linux', 'Windows', 'macOS'],
    short: {
      es: 'Cuaderno raster para tabletas gráficas: lienzo infinito, capas y presión del lápiz.',
      en: 'Raster notebook for graphics tablets: infinite canvas, layers and pen pressure.',
    },
    long: {
      es: 'Cuaderno para tomar apuntes con tableta gráfica. Pincel con presión y suavizado, formas, relleno, selección con lazo, capas y exportación a PNG y PDF.',
      en: 'A notebook for taking notes with a graphics tablet. Pressure-sensitive brush with smoothing, shapes, fill, lasso selection, layers and PNG and PDF export.',
    },
    repo: `https://github.com/${GITHUB_USER}/tintarella`,
    links: [{ label: 'Releases', url: `https://github.com/${GITHUB_USER}/tintarella/releases` }],
    shots: [0, 1, 2, 3].map((i) => `./img/tintarella-${i}.webp`),
  },
  {
    id: 'chip8',
    title: 'CHIP-8',
    icon: 'chip8',
    category: 'apps',
    date: '2026/11',
    sizeKB: 288,
    status: 'live',
    langs: ['C'],
    tags: ['C11', 'SDL2', 'Make'],
    short: {
      es: 'Intérprete/emulador de CHIP-8 en C puro: gráficos, entrada y audio con SDL2.',
      en: 'CHIP-8 interpreter/emulator in pure C: graphics, input and audio with SDL2.',
    },
    long: {
      es: 'Intérprete de CHIP-8 en C11 que implementa los 35 opcodes originales, con pantalla de 64×32, teclado hexadecimal y zumbador de onda cuadrada sobre SDL2.',
      en: 'CHIP-8 interpreter in C11 implementing all 35 original opcodes, with a 64×32 display, hex keypad and square-wave buzzer on SDL2.',
    },
    repo: `https://github.com/${GITHUB_USER}/Chip-8`,
  },
  {
    id: 'noisepad',
    title: 'Noisepad',
    icon: 'noisepad',
    category: 'apps',
    date: '2025/07/25',
    sizeKB: 768,
    status: 'live',
    langs: ['C#'],
    tags: ['C#', 'Avalonia', 'Audio en tiempo real'],
    platforms: ['Windows'],
    short: {
      es: 'Soundpad open-source: pitch, grabación de voz y reversa en tiempo real.',
      en: 'Open-source soundpad: real-time pitch shifting, voice recording and reverse.',
    },
    long: {
      es: 'Soundboard open-source con procesamiento de audio en tiempo real y baja latencia: pitch, grabación de voz y reversa. Para streamers, músicos y trabajo remoto.',
      en: 'Open-source soundboard with low-latency real-time audio processing: pitch shifting, voice recording and reverse. For streamers, musicians and remote work.',
    },
    repo: `https://github.com/${GITHUB_USER}/Noisepad`,
  },

  /* ------------------------------ Web y datos ------------------------------ */
  {
    id: 'elifest',
    title: 'elifest22',
    icon: 'elifest',
    category: 'web',
    date: '2026/11',
    sizeKB: 448,
    status: 'live',
    langs: ['JavaScript'],
    tags: ['JavaScript', 'HTML', 'CSS', 'Template público'],
    platforms: ['Mobile', 'TV'],
    short: {
      es: 'Sistema digital para un cumpleaños: fichas, torneos, apuestas, QRs y foto-retos.',
      en: 'Digital system for a birthday party: chips, tournaments, bets, QR hunt and photo challenges.',
    },
    long: {
      es: 'Sistema para mi cumpleaños 22: fichas, ranking en vivo, torneos, apuestas, búsqueda del tesoro con QRs y foto-retos, desde los celulares y una TV. Template público.',
      en: 'System for my 22nd birthday: chips, live ranking, tournaments, bets, a QR treasure hunt and photo challenges, played from phones and a TV. Public template.',
    },
    repo: `https://github.com/${GITHUB_USER}/elifest22`,
  },
  {
    id: 'assetly',
    title: 'Assetly',
    icon: 'assetly',
    category: 'web',
    date: '2026/07',
    sizeKB: 640,
    status: 'offline',
    langs: ['TypeScript'],
    tags: ['TypeScript', 'Supabase'],
    platforms: ['Web'],
    short: {
      es: 'Biblioteca web de assets para videojuegos: sprites, modelos 3D, audio, fuentes, shaders…',
      en: 'Web library of game assets: sprites, 3D models, audio, fonts, shaders…',
    },
    long: {
      es: 'Biblioteca web para explorar, descargar y subir assets de videojuegos. La demo depende de Supabase y está fuera de servicio; el código completo está en GitHub.',
      en: 'Web library to browse, download and upload game assets. The demo depends on Supabase and is offline; the full code is on GitHub.',
    },
    repo: `https://github.com/${GITHUB_USER}/Assetly`,
  },
  {
    id: 'bda',
    title: 'BDA · Sistema Mundial de Fútbol',
    icon: 'bda',
    category: 'web',
    date: '2026',
    sizeKB: 384,
    status: 'live',
    langs: ['SQL'],
    tags: ['SQL Server', 'T-SQL'],
    short: {
      es: 'TP de Bases de Datos Aplicadas: gestión del Mundial de Fútbol en SQL Server.',
      en: 'Applied Databases coursework: a World Cup management system in SQL Server.',
    },
    long: {
      es: 'Trabajo práctico de Bases de Datos Aplicadas: sistema de gestión del Mundial de Fútbol en SQL Server y T-SQL. Repositorio del equipo.',
      en: 'Applied Databases coursework: a World Cup management system in SQL Server and T-SQL. Team repository.',
    },
    repo: 'https://github.com/yamilscc/bda-sistema-mundial-futbol',
  },
];

export const TABS: Tab[] = ['games', 'apps', 'web', 'recent'];
export const MAX_PER_TAB = 10; // 2 filas de 5

/** Clave ordenable a partir de `date` ('2026/12', '2025 · 2C', '2026'…). Sin fecha => 0. */
function dateKey(date: string): number {
  const m = date.match(/(\d{4})(?:\/(\d{1,2}))?(?:\/(\d{1,2}))?/);
  if (!m) return 0;
  const sem = date.match(/(\d)C/); // cuatrimestre: 1C ≈ marzo, 2C ≈ agosto
  const month = m[2] ? +m[2] : sem ? (sem[1] === '1' ? 3 : 8) : 6;
  return +m[1] * 10000 + month * 100 + (m[3] ? +m[3] : 0);
}

/* ------------------------------ Filtro por stack ------------------------------ */
export interface StackFilter { id: string; kind: 'lang' | 'tech' }
const LANGS = ['C', 'C++', 'C#', 'Rust', 'TypeScript', 'JavaScript', 'SQL'];
const TECH = ['Unity', 'Qt', 'Tauri', 'Svelte', 'SDL2', 'Avalonia', 'JUnit', 'Cloudflare Workers', 'Supabase'];

export function matchesStack(p: Project, id: string): boolean {
  if (LANGS.includes(id)) return p.langs.includes(id);
  const k = id.toLowerCase();
  return p.tags.some((t) => t.toLowerCase().startsWith(k)); // 'Qt' encuentra 'Qt 6'
}

/** Opciones del filtro (sólo las que tienen algún proyecto), con su cantidad. */
export const STACK_FILTERS: (StackFilter & { count: number })[] = [
  ...LANGS.map((id) => ({ id, kind: 'lang' as const })),
  ...TECH.map((id) => ({ id, kind: 'tech' as const })),
]
  .map((f) => ({ ...f, count: projects.filter((p) => matchesStack(p, f.id)).length }))
  .filter((f) => f.count > 0);

const cache = new Map<string, Project[]>();
/**
 * Proyectos visibles, en orden. Con `stack`, todos los que usan esa tecnología (sin importar la pestaña).
 * "Recientes" = los últimos por fecha (los que no tienen fecha quedan afuera).
 */
export function projectsFor(tab: Tab, stack: string | null = null): Project[] {
  const key = stack ? `stack:${stack}` : tab;
  let list = cache.get(key);
  if (!list) {
    list = stack
      ? projects.filter((p) => matchesStack(p, stack))
      : tab === 'recent'
        ? projects.filter((p) => dateKey(p.date) > 0).sort((a, b) => dateKey(b.date) - dateKey(a.date))
        : projects.filter((p) => p.category === tab);
    list = list.slice(0, MAX_PER_TAB);
    cache.set(key, list);
  }
  return list;
}
