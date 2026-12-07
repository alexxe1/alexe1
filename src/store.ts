import { create } from 'zustand';
import type { Tab } from './data/projects';

export type Screen = 'power' | 'boot' | 'menu' | 'projects' | 'about' | 'cv' | 'contact';
export type Lang = 'es' | 'en';
export type ProjView = 'grid' | 'menu' | 'details' | 'filter';

const read = <T,>(key: string, fallback: T): T => {
  try {
    const v = localStorage.getItem(key);
    return v === null ? fallback : (JSON.parse(v) as T);
  } catch {
    return fallback;
  }
};
const write = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* modo privado / storage bloqueado */
  }
};

interface State {
  screen: Screen;
  lang: Lang;
  crt: boolean;
  muted: boolean;
  powering: boolean; // ya se apretó POWER (la PS2 está arrancando)
  focus: number; // proyecto enfocado en la Memory Card
  menuIndex: number;
  projView: ProjView;
  projTab: Tab; // pestaña de la Memory Card (categoría o recientes)
  projStack: string | null; // filtro por lenguaje/tecnología (tiene prioridad sobre la pestaña)
  curtain: boolean; // telón negro que se desvanece al pasar de la intro al menú
  egg: boolean; // en este arranque toca el easter egg (RSOD)
  go: (s: Screen) => void;
  setLang: (l: Lang) => void;
  toggleCrt: () => void;
  toggleMute: () => void;
  setPowering: (v: boolean) => void;
  setFocus: (i: number) => void;
  setMenuIndex: (i: number) => void;
  setProjView: (v: ProjView) => void;
  setProjTab: (t: Tab) => void;
  setProjStack: (s: string | null) => void;
  setCurtain: (v: boolean) => void;
  setEgg: (v: boolean) => void;
}

const browserLang = (): Lang => (navigator.language?.toLowerCase().startsWith('en') ? 'en' : 'es');

export const useStore = create<State>((set, get) => ({
  screen: 'power',
  lang: read<Lang>('alexe1.lang', browserLang()),
  crt: read('alexe1.crt', true),
  muted: read('alexe1.muted', false),
  powering: false,
  focus: 0,
  menuIndex: 0,
  projView: 'grid',
  projTab: 'games',
  projStack: null,
  curtain: false,
  egg: false,
  go: (screen) => set({ screen }),
  setLang: (lang) => {
    write('alexe1.lang', lang);
    set({ lang });
  },
  toggleCrt: () => {
    const crt = !get().crt;
    write('alexe1.crt', crt);
    set({ crt });
  },
  toggleMute: () => {
    const muted = !get().muted;
    write('alexe1.muted', muted);
    set({ muted });
  },
  setPowering: (powering) => set({ powering }),
  setFocus: (focus) => set({ focus }),
  setMenuIndex: (menuIndex) => set({ menuIndex }),
  setProjView: (projView) => set({ projView }),
  setProjTab: (projTab) => set({ projTab, projStack: null, focus: 0 }),
  setProjStack: (projStack) => set({ projStack, focus: 0 }),
  setCurtain: (curtain) => set({ curtain }),
  setEgg: (egg) => set({ egg }),
}));
