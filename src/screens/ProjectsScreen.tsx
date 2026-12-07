import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Minus, Plus, Save, X } from 'lucide-react';
import { STACK_FILTERS, TABS, projectsFor, type Project, type Status, type Tab } from '../data/projects';
import { useStore } from '../store';
import { useT, type Key } from '../i18n';
import { sfx } from '../lib/audio';
import { useInput } from '../lib/input';
import { HintBar } from '../components/HintBar';
import { TopBar } from '../components/Chrome';
import { Glyph } from '../components/Glyphs';
import { GRID_COLS } from '../three/MemoryCardScene';

const STATUS_KEY: Record<Status, Key> = { live: 'status.live', wip: 'status.wip', offline: 'status.offline', academic: 'status.academic' };
const STATUS_COLOR: Record<Status, string> = { live: '#5fe3a0', wip: '#ffd75a', offline: '#ff9a6b', academic: '#9ec3ff' };

const open = (url: string) => window.open(url, '_blank', 'noopener,noreferrer');

export function ProjectsScreen() {
  const t = useT();
  const focus = useStore((s) => s.focus);
  const lang = useStore((s) => s.lang);
  const view = useStore((s) => s.projView);
  const setFocus = useStore((s) => s.setFocus);
  const setView = useStore((s) => s.setProjView);
  const go = useStore((s) => s.go);
  const tab = useStore((s) => s.projTab);
  const setTab = useStore((s) => s.setProjTab);
  const stack = useStore((s) => s.projStack);
  const setStack = useStore((s) => s.setProjStack);
  const list = projectsFor(tab, stack);
  const n = list.length;
  const p = list[Math.min(focus, n - 1)];

  const switchTab = (dir: 1 | -1) => {
    const s = useStore.getState();
    const i = TABS.indexOf(s.projTab);
    // Con un filtro activo, L1/R1 primero lo quita y vuelve a la pestaña en la que estaba
    setTab(s.projStack ? s.projTab : TABS[(i + dir + TABS.length) % TABS.length]);
    sfx.move();
  };
  const openFilter = () => { sfx.confirm(); setView('filter'); };

  useEffect(() => {
    setView('grid');
    return () => {
      setView('grid');
      document.body.style.cursor = '';
    };
  }, [setView]);

  useInput((a) => {
    if (useStore.getState().projView !== 'grid') return;
    const f = useStore.getState().focus;
    let next = f;
    if (a === 'prev' || a === 'next') return switchTab(a === 'next' ? 1 : -1);
    if (a === 'filter') return openFilter();
    if (a === 'left') next = Math.max(0, f - 1);
    else if (a === 'right') next = Math.min(n - 1, f + 1);
    else if (a === 'up' && f - GRID_COLS >= 0) next = f - GRID_COLS;
    else if (a === 'down' && f + GRID_COLS < n) next = f + GRID_COLS;
    else if (a === 'confirm') {
      sfx.confirm();
      setView('menu');
      return;
    } else if (a === 'back') {
      sfx.back();
      if (useStore.getState().projStack) return setStack(null); // ○ quita el filtro antes de salir
      go('menu');
      return;
    }
    if (next !== f) {
      setFocus(next);
      sfx.move();
    }
  });

  const date = p.date || t('proj.noDate');
  return (
    <div className="screen-in absolute inset-0 ps-ui">
      <TopBar icon={<Save style={{ width: '2.1rem', height: '2.1rem' }} strokeWidth={1.5} />} title={t('proj.header')} sub={t('proj.slot')} />
      <Tabs
        tab={tab}
        stack={stack}
        onPick={(x) => { if (x !== tab || stack) { setTab(x); sfx.move(); } }}
        onStep={switchTab}
        onFilter={openFilter}
        onClear={() => { setStack(null); sfx.back(); }}
      />

      {/* Panel de información del archivo enfocado */}
      <div className="absolute bottom-[3.6rem] left-[2.2rem] right-[2.2rem]">
        <div key={p.id} className="screen-in ps-panel flex gap-[1.6rem] px-[1.5rem] py-[1rem]">
          <div className="min-w-0 flex-1">
            <div className="truncate text-[1.7rem] font-semibold leading-tight">{p.title}</div>
            <div className="mt-[0.3rem] line-clamp-2 text-[1.08rem] leading-snug text-sky-50/90">{p.short[lang]}</div>
            <div className="mt-[0.55rem] flex flex-wrap items-center gap-[0.4rem] text-[0.88rem]">
              {p.tags.map((tag) => (
                <span key={tag} className="ps-chip">{tag}</span>
              ))}
            </div>
          </div>
          <div className="w-[12rem] shrink-0 space-y-[0.3rem] border-l border-sky-200/25 pl-[1.4rem] text-[1.05rem]">
            <Row k={t('proj.saved')} v={date} />
            <Row k={t('proj.size')} v={`${p.sizeKB} KB`} />
            <div className="flex items-center gap-[0.45rem] pt-[0.2rem] text-[0.95rem]">
              <span className="inline-block h-[0.6rem] w-[0.6rem] rounded-full" style={{ background: STATUS_COLOR[p.status], boxShadow: `0 0 0.6rem ${STATUS_COLOR[p.status]}` }} />
              {t(STATUS_KEY[p.status])}
            </div>
          </div>
        </div>
      </div>

      {view === 'menu' && (
        // Oscurece todo menos el ícono elegido (un "foco" sobre su posición) y cierra el menú al tocar afuera
        <div
          className="fade-in pointer-events-auto absolute inset-0"
          style={{ background: 'radial-gradient(circle var(--spot-r, 7rem) at var(--spot-x, 50%) var(--spot-y, 40%), transparent 55%, rgba(2, 4, 16, 0.82) 100%)' }}
          onClick={() => { sfx.back(); setView('grid'); }}
        />
      )}
      {view === 'menu' && <ContextMenu project={p} index={focus} />}
      {view === 'filter' && <FilterPanel />}
      {view === 'details' && <Details project={p} />}

      <HintBar
        hints={
          view === 'details'
            ? [{ glyph: 'dpad', label: t('hint.shot') }, { glyph: 'circle', label: t('hint.back'), action: 'back' }]
            : view === 'grid'
              ? [{ glyph: 'dpad', label: t('hint.move') }, { glyph: 'cross', label: t('hint.select'), action: 'confirm' }, { glyph: 'triangle', label: t('hint.filter'), action: 'filter' }, { glyph: 'circle', label: t('hint.back'), action: 'back' }]
              : [{ glyph: 'dpad', label: t('hint.move') }, { glyph: 'cross', label: t('hint.select'), action: 'confirm' }, { glyph: 'circle', label: t('hint.back'), action: 'back' }]
        }
      />
    </div>
  );
}

const TAB_KEY: Record<Tab, Key> = { games: 'tab.games', apps: 'tab.apps', web: 'tab.web', recent: 'tab.recent' };

/** Pestañas de categoría, con L1/R1 como en el control (Q/E en el teclado), y el botón del filtro por stack (△ / F). */
function Tabs({ tab, stack, onPick, onStep, onFilter, onClear }: { tab: Tab; stack: string | null; onPick: (t: Tab) => void; onStep: (d: 1 | -1) => void; onFilter: () => void; onClear: () => void }) {
  const t = useT();
  const view = useStore((s) => s.projView);
  const locked = view !== 'grid';
  const btn = 'rounded-[0.3rem] border border-sky-200/40 px-[0.45rem] text-[0.8rem] font-semibold leading-[1.35rem] text-sky-100/80 transition hover:bg-sky-300/20';
  return (
    <div className={`absolute left-1/2 top-[5.3rem] flex -translate-x-1/2 items-center gap-[0.6rem] transition-opacity ${locked ? 'pointer-events-none opacity-40' : 'pointer-events-auto'}`}>
      <button className={btn} onClick={() => onStep(-1)} title="Q">L1</button>
      <div className="flex gap-[0.25rem] rounded-full border border-sky-200/25 bg-[rgba(8,14,48,0.55)] p-[0.2rem]">
        {TABS.map((x) => (
          <button
            key={x}
            onClick={() => onPick(x)}
            className={`whitespace-nowrap rounded-full px-[0.95rem] py-[0.2rem] text-[1rem] transition ${x === tab && !stack ? 'ps-row-sel font-semibold text-white' : 'text-sky-100/70 hover:text-white'}`}
          >
            {t(TAB_KEY[x])}
            <span className="ml-[0.4rem] text-[0.8rem] tabular-nums opacity-60">{projectsFor(x).length}</span>
          </button>
        ))}
      </div>
      <button className={btn} onClick={() => onStep(1)} title="E">R1</button>
      {stack ? (
        <div className="ml-[0.4rem] flex items-center rounded-full border border-violet-200/50 bg-violet-400/25 text-[1rem]">
          <button onClick={onFilter} className="whitespace-nowrap py-[0.2rem] pl-[0.9rem] pr-[0.4rem] font-semibold text-white" title="F">{stack}</button>
          <button onClick={onClear} className="rounded-full p-[0.35rem] text-white/80 hover:bg-white/15 hover:text-white" aria-label={t('filter.all')}><X style={{ width: '1rem', height: '1rem' }} /></button>
        </div>
      ) : (
        <button onClick={onFilter} title="F" className="ml-[0.4rem] flex items-center gap-[0.4rem] whitespace-nowrap rounded-full border border-sky-200/25 bg-[rgba(8,14,48,0.55)] py-[0.2rem] pl-[0.35rem] pr-[0.9rem] text-[1rem] text-sky-100/80 transition hover:text-white">
          <Glyph name="triangle" size="1.25rem" />
          {t('filter.button')}
        </button>
      )}
    </div>
  );
}

/* ------------------------- Filtro por lenguaje / tecnología ------------------------- */
const FILTER_COLS = 4;
function FilterPanel() {
  const t = useT();
  const setView = useStore((s) => s.setProjView);
  const setStack = useStore((s) => s.setProjStack);
  const current = useStore((s) => s.projStack);
  const items = useMemo(() => [{ id: null as string | null, kind: 'all' as const, count: 0 }, ...STACK_FILTERS], []);
  const [sel, setSel] = useState(() => Math.max(0, items.findIndex((x) => x.id === current)));

  const close = () => { sfx.back(); setView('grid'); };
  const pick = (i: number) => {
    sfx.confirm();
    setStack(items[i].id);
    setView('grid');
  };
  useInput((a) => {
    const n = items.length;
    if (a === 'left') setSel((s) => Math.max(0, s - 1));
    else if (a === 'right') setSel((s) => Math.min(n - 1, s + 1));
    else if (a === 'up') setSel((s) => (s - FILTER_COLS >= 0 ? s - FILTER_COLS : s));
    else if (a === 'down') setSel((s) => (s + FILTER_COLS < n ? s + FILTER_COLS : s));
    else if (a === 'confirm') return pick(sel);
    else if (a === 'back' || a === 'filter') return close();
    else return;
    sfx.move();
  });

  const tone = { all: 'text-sky-50', lang: 'text-sky-100', tech: 'text-violet-100' };
  const dot = { all: 'transparent', lang: '#6fb6ff', tech: '#b49bff' };
  return (
    <>
      <div className="fade-in pointer-events-auto absolute inset-0 bg-[rgba(2,4,16,0.78)]" onClick={close} />
      <div className="pointer-events-none absolute inset-x-0 top-[8.4rem] flex justify-center">
        <div className="screen-in ps-panel-dark pointer-events-auto w-[44rem] px-[1.3rem] pb-[1.2rem] pt-[0.9rem]">
          <div className="flex items-center justify-between border-b border-sky-200/20 pb-[0.55rem]">
            <span className="text-[1.15rem] font-semibold text-sky-100">{t('filter.title')}</span>
            <span className="flex gap-[1rem] text-[0.9rem] text-sky-100/70">
              <span className="flex items-center gap-[0.35rem]"><i className="inline-block h-[0.55rem] w-[0.55rem] rounded-full" style={{ background: dot.lang }} />{t('filter.langs')}</span>
              <span className="flex items-center gap-[0.35rem]"><i className="inline-block h-[0.55rem] w-[0.55rem] rounded-full" style={{ background: dot.tech }} />{t('filter.tech')}</span>
            </span>
          </div>
          <div className="mt-[0.8rem] grid gap-[0.45rem]" style={{ gridTemplateColumns: `repeat(${FILTER_COLS}, minmax(0, 1fr))` }}>
            {items.map((it, i) => (
              <button
                key={it.id ?? 'all'}
                onMouseEnter={() => setSel(i)}
                onClick={() => pick(i)}
                className={`flex items-center justify-between gap-[0.5rem] rounded-[0.4rem] border px-[0.75rem] py-[0.45rem] text-left text-[1.05rem] transition ${sel === i ? 'ps-row-sel border-transparent' : 'border-sky-200/15 bg-white/[0.03]'} ${tone[it.kind]}`}
              >
                <span className="flex min-w-0 items-center gap-[0.45rem]">
                  {it.kind !== 'all' && <i className="inline-block h-[0.5rem] w-[0.5rem] shrink-0 rounded-full" style={{ background: dot[it.kind] }} />}
                  <span className={`truncate ${it.id === current ? 'font-semibold underline underline-offset-4' : ''}`}>{it.id ?? t('filter.all')}</span>
                </span>
                {it.kind !== 'all' && <span className="text-[0.82rem] tabular-nums opacity-60">{it.count}</span>}
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

const Row = ({ k, v }: { k: string; v: string }) => (
  <div className="flex justify-between gap-[0.8rem]">
    <span className="text-sky-100/65">{k}</span>
    <span className="tabular-nums">{v}</span>
  </div>
);

/* ------------------------- Submenú clásico de PS2 adaptado ------------------------- */
function ContextMenu({ project, index }: { project: Project; index: number }) {
  const t = useT();
  const setView = useStore((s) => s.setProjView);
  const [sel, setSel] = useState(0);
  const [msg, setMsg] = useState('');

  const items = useMemo(
    () => [
      { key: 'proj.demo' as Key, url: project.demo?.url, run: () => project.demo && open(project.demo.url) },
      { key: 'proj.source' as Key, url: project.repo, run: () => project.repo && open(project.repo) },
      { key: 'proj.details' as Key, url: 'x', run: () => setView('details') },
      { key: 'proj.back' as Key, url: 'x', run: () => setView('grid') },
    ],
    [project, setView],
  );

  useInput((a) => {
    if (a === 'up') { setSel((s) => (s + items.length - 1) % items.length); sfx.move(); }
    else if (a === 'down') { setSel((s) => (s + 1) % items.length); sfx.move(); }
    else if (a === 'back') { sfx.back(); setView('grid'); }
    else if (a === 'confirm') {
      const it = items[sel];
      if (!it.url) return sfx.error();
      it.key === 'proj.back' ? sfx.back() : sfx.confirm();
      if (it.key === 'proj.demo' || it.key === 'proj.source') setMsg(t('proj.opening'));
      it.run();
    }
  });

  const left = index % GRID_COLS >= 3; // para no tapar el ícono enfocado
  return (
    <div className={`screen-in pointer-events-auto absolute top-[24%] w-[19.5rem] ${left ? 'left-[2.6rem]' : 'right-[2.6rem]'}`}>
      <div className="ps-panel-dark overflow-hidden py-[0.4rem]">
        <div className="truncate border-b border-sky-200/20 px-[1.1rem] pb-[0.5rem] pt-[0.3rem] text-[1.05rem] font-semibold text-sky-100">{project.title}</div>
        {items.map((it, i) => (
          <button
            key={it.key}
            onMouseEnter={() => setSel(i)}
            onClick={() => {
              setSel(i);
              if (!it.url) return sfx.error();
              it.key === 'proj.back' ? sfx.back() : sfx.confirm();
              it.run();
            }}
            className={`flex w-full items-center justify-between px-[1.1rem] py-[0.55rem] text-left text-[1.2rem] transition ${sel === i ? 'ps-row-sel' : ''} ${it.url ? '' : 'opacity-40'}`}
          >
            <span>{t(it.key)}</span>
            {!it.url ? <span className="text-[0.8rem]">{t('proj.unavailable')}</span> : (it.key === 'proj.demo' || it.key === 'proj.source') && <ExternalLink style={{ width: '1rem', height: '1rem' }} className="opacity-70" />}
          </button>
        ))}
      </div>
      {msg && <div className="mt-[0.5rem] text-center text-[0.9rem] text-sky-100/70">{msg}</div>}
    </div>
  );
}

/* ------------------------- Detalles técnicos ------------------------- */
function Details({ project }: { project: Project }) {
  const t = useT();
  const lang = useStore((s) => s.lang);
  const setView = useStore((s) => s.setProjView);
  const [shot, setShot] = useState(0);
  const [link, setLink] = useState(0);
  const [zoom, setZoom] = useState(false);
  const shots = project.shots ?? [];

  const links = useMemo(() => {
    const arr: { label: string; url: string }[] = [];
    if (project.demo) arr.push({ label: t('detail.demo'), url: project.demo.url });
    if (project.repo) arr.push({ label: t('detail.repo'), url: project.repo });
    project.links?.forEach((l) => { if (!arr.some((a) => a.url === l.url)) arr.push(l); });
    return arr;
  }, [project, t]);

  useInput((a) => {
    if (zoom) { if (a === 'back' || a === 'confirm') { sfx.back(); setZoom(false); return; } }
    if (a === 'back') { sfx.back(); setView('menu'); }
    else if (a === 'left' && shots.length) { setShot((s) => (s + shots.length - 1) % shots.length); sfx.move(); }
    else if (a === 'right' && shots.length) { setShot((s) => (s + 1) % shots.length); sfx.move(); }
    else if (a === 'up' && links.length) { setLink((s) => (s + links.length - 1) % links.length); sfx.move(); }
    else if (a === 'down' && links.length) { setLink((s) => (s + 1) % links.length); sfx.move(); }
    else if (a === 'confirm' && links[link]) { sfx.confirm(); open(links[link].url); }
  });

  return (
    <div className="screen-in pointer-events-auto absolute bottom-[3.6rem] left-[2.2rem] right-[2.2rem] top-[5.6rem]">
      <div className="ps-panel-dark relative flex h-full gap-[1.4rem] p-[1.2rem]">
        {shots.length > 0 && (
          <div className="relative w-[26rem] shrink-0">
            <div className="relative h-full overflow-hidden rounded-[0.5rem] border border-sky-200/30 bg-black">
              <img key={shots[shot]} src={shots[shot]} alt={`${project.title} ${shot + 1}`} className="screen-in h-full w-full cursor-zoom-in object-cover" style={{ objectPosition: project.shotPos }} draggable={false} onClick={() => { setZoom(true); sfx.confirm(); }} />
              <button onClick={() => { setShot((s) => (s + shots.length - 1) % shots.length); sfx.move(); }} className="absolute left-[0.4rem] top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-[0.2rem] hover:bg-black/80" aria-label="Previous"><ChevronLeft style={{ width: '1.6rem', height: '1.6rem' }} /></button>
              <button onClick={() => { setShot((s) => (s + 1) % shots.length); sfx.move(); }} className="absolute right-[0.4rem] top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-[0.2rem] hover:bg-black/80" aria-label="Next"><ChevronRight style={{ width: '1.6rem', height: '1.6rem' }} /></button>
              <div className="absolute bottom-[0.4rem] right-[0.6rem] rounded bg-black/55 px-[0.5rem] text-[0.85rem] tabular-nums">{shot + 1} / {shots.length}</div>
            </div>
          </div>
        )}
        {zoom && shots[shot] && <ZoomView src={shots[shot]} alt={`${project.title} ${shot + 1}`} onClose={() => { setZoom(false); sfx.back(); }} />}
        <div className="flex min-w-0 flex-1 flex-col gap-[0.8rem] overflow-y-auto pr-[0.4rem] text-[1.08rem]">
          <div className="text-[1.6rem] font-semibold leading-tight">{project.title}</div>
          <p className="leading-snug text-sky-50/90">{project.long[lang]}</p>
          <Block label={t('detail.stack')}><div className="flex flex-wrap gap-[0.4rem]">{project.tags.map((x) => <span key={x} className="ps-chip text-[0.9rem]">{x}</span>)}</div></Block>
          {project.platforms && <Block label={t('detail.platforms')}><span>{project.platforms.join(' · ')}</span></Block>}
          <Block label={t('detail.status')}><span style={{ color: STATUS_COLOR[project.status] }}>{t(STATUS_KEY[project.status])}</span></Block>
          <Block label={t('detail.links')}>
            {links.length === 0 && <span className="text-sky-100/60">{t('detail.none')}</span>}
            <div className="flex flex-col gap-[0.2rem]">
              {links.map((l, i) => (
                <button key={l.url} onMouseEnter={() => setLink(i)} onClick={() => { sfx.confirm(); open(l.url); }} className={`flex items-center justify-between rounded px-[0.6rem] py-[0.25rem] text-left transition ${link === i ? 'ps-row-sel' : ''}`}>
                  <span>{l.label}</span>
                  <span className="ml-[1rem] truncate text-[0.85rem] text-sky-100/55">{l.url.replace(/^https?:\/\//, '')}</span>
                </button>
              ))}
            </div>
          </Block>
        </div>
      </div>
    </div>
  );
}

/**
 * Captura ampliada con zoom: rueda del mouse (hacia el cursor), arrastrar para mover, doble clic para
 * acercar / volver, ↑ ↓ con teclado o control. La imagen se dibuja con su tamaño real en píxeles
 * (no con transform: scale) para que el navegador la muestre nítida a cualquier zoom.
 */
const MAX_NATIVE = 2; // hasta 2 píxeles de pantalla por píxel de la imagen
function ZoomView({ src, alt, onClose }: { src: string; alt: string; onClose: () => void }) {
  const t = useT();
  const box = useRef<HTMLDivElement>(null);
  const [nat, setNat] = useState<{ w: number; h: number } | null>(null);
  const [boxSize, setBoxSize] = useState({ w: 1, h: 1 });
  const [v, setV] = useState({ s: 1, x: 0, y: 0 }); // s = escala relativa a "entra entero"; x, y = esquina sup. izq.
  const drag = useRef<{ px: number; py: number; x: number; y: number; moved: boolean } | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBoxSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const fit = nat ? Math.min(boxSize.w / nat.w, boxSize.h / nat.h) : 1;
  const maxS = nat ? Math.max(1, MAX_NATIVE / fit) : 1;
  const W = (nat?.w ?? 0) * fit, H = (nat?.h ?? 0) * fit;

  // Si la imagen es más chica que el visor, se centra; si es más grande, no deja ver bordes vacíos
  const clamp = useCallback((s: number, x: number, y: number) => {
    const w = W * s, h = H * s;
    const cx = w <= boxSize.w ? (boxSize.w - w) / 2 : Math.min(0, Math.max(boxSize.w - w, x));
    const cy = h <= boxSize.h ? (boxSize.h - h) / 2 : Math.min(0, Math.max(boxSize.h - h, y));
    return { s, x: cx, y: cy };
  }, [W, H, boxSize]);

  useEffect(() => setV((o) => clamp(o.s, o.x, o.y)), [clamp]);

  const zoomAt = useCallback((factor: number, px?: number, py?: number) => {
    setV((o) => {
      const s = Math.min(maxS, Math.max(1, o.s * factor));
      const ax = px ?? boxSize.w / 2, ay = py ?? boxSize.h / 2;
      const ux = (ax - o.x) / o.s, uy = (ay - o.y) / o.s; // punto de la imagen bajo el cursor
      return clamp(s, ax - ux * s, ay - uy * s);
    });
  }, [maxS, boxSize, clamp]);

  // rueda: listener nativo no pasivo para poder evitar el scroll de la página
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoomAt(Math.exp(-e.deltaY * 0.0018), e.clientX - r.left, e.clientY - r.top);
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoomAt]);

  useInput((a) => {
    if (a === 'back' || a === 'confirm') onClose();
    else if (a === 'up') zoomAt(1.4);
    else if (a === 'down') zoomAt(1 / 1.4);
  });

  const local = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };

  return (
    <div className="fade-in absolute inset-0 z-10 flex flex-col rounded-[0.6rem] bg-[rgba(2,4,16,0.94)] p-[0.8rem]">
      <div
        ref={box}
        className={`relative flex-1 touch-none overflow-hidden rounded-[0.4rem] ${v.s > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'}`}
        onPointerDown={(e) => {
          (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
          drag.current = { px: e.clientX, py: e.clientY, x: v.x, y: v.y, moved: false };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const dx = e.clientX - d.px, dy = e.clientY - d.py;
          if (Math.abs(dx) + Math.abs(dy) > 3) d.moved = true;
          if (d.moved) setV((o) => clamp(o.s, d.x + dx, d.y + dy));
        }}
        onPointerUp={() => { drag.current = null; }}
        onDoubleClick={(e) => {
          const [px, py] = local(e as unknown as React.PointerEvent);
          if (v.s > 1.05) setV(clamp(1, 0, 0));
          else zoomAt(Math.min(maxS, 2.5), px, py);
        }}
      >
        <img
          src={src}
          alt={alt}
          draggable={false}
          onLoad={(e) => setNat({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
          className="absolute max-w-none select-none rounded-[0.3rem]"
          style={nat ? { left: v.x, top: v.y, width: W * v.s, height: H * v.s } : { opacity: 0 }}
        />
      </div>
      <div className="mt-[0.6rem] flex items-center justify-between gap-[1rem] text-[0.9rem] text-sky-100/70">
        <span>{t('zoom.help')}</span>
        <div className="flex items-center gap-[0.4rem]">
          <button onClick={() => zoomAt(1 / 1.4)} className="rounded-full border border-sky-200/30 p-[0.25rem] hover:bg-white/10" aria-label="Zoom out"><Minus style={{ width: '1rem', height: '1rem' }} /></button>
          <span className="w-[3.4rem] text-center tabular-nums">{Math.round(fit * v.s * 100)}%</span>
          <button onClick={() => zoomAt(1.4)} className="rounded-full border border-sky-200/30 p-[0.25rem] hover:bg-white/10" aria-label="Zoom in"><Plus style={{ width: '1rem', height: '1rem' }} /></button>
          <button onClick={onClose} className="ml-[0.6rem] rounded-full border border-sky-200/30 p-[0.25rem] hover:bg-white/10" aria-label={t('hint.back')}><X style={{ width: '1rem', height: '1rem' }} /></button>
        </div>
      </div>
    </div>
  );
}

const Block = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div>
    <div className="mb-[0.25rem] text-[0.82rem] uppercase tracking-[0.18em] text-sky-200/60">{label}</div>
    {children}
  </div>
);
