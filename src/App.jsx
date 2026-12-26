import { useEffect, useMemo, useState } from 'react'
import { Routes, Route, NavLink, Link, Navigate, useLocation } from 'react-router-dom'
import { CalendarDays, Sparkles, ClipboardList, ClipboardCheck, Users, Network, Target, Settings, Menu, Bell, X, Sun, Moon, Monitor } from 'lucide-react'
import { useAgenda } from './lib/store'
import { eventos, proximos } from './lib/events'
import { hoy, corta } from './lib/dates'
import { avisarHoy } from './lib/notify'
import Calendario from './pages/Calendario'
import Dia from './pages/Dia'
import Ajustes from './pages/Ajustes'
import { Fechas, Agenda, Visita, Organigrama, Metas } from './pages/Secciones'

const NAV = [
  ['/', 'Calendario', 'Año en curso', CalendarDays],
  ['/fechas', 'Fechas especiales', 'Asambleas y campañas', Sparkles],
  ['/agenda-1', 'Agenda 1', '1er y 2do trimestre', ClipboardList],
  ['/agenda-2', 'Agenda 2', '3er y 4to trimestre', ClipboardCheck],
  ['/visita', 'Visita superintendente', 'Programa de la semana', Users],
  ['/organigrama', 'Organigrama', 'Conmemoración', Network],
  ['/metas', 'Mis metas', 'Metas y discursos', Target],
]

export function ThemeToggle() {
  const { data, update } = useAgenda()
  return (
    <div className="flex gap-1" role="group" aria-label="Modo de color">
      {[['light', 'Claro', Sun], ['dark', 'Oscuro', Moon], ['system', 'Sistema', Monitor]].map(([v, l, I]) => (
        <button key={v} aria-label={l} title={l} aria-pressed={data.settings.theme === v} onClick={() => update((d) => { d.settings.theme = v })}
          className={`icon-btn border ${data.settings.theme === v ? '!bg-primary text-white' : ''}`}><I size={16} /></button>
      ))}
    </div>
  )
}

function useTema(tema) {
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)')
    const aplicar = () => document.documentElement.classList.toggle('dark', tema === 'dark' || (tema === 'system' && mq.matches))
    aplicar(); mq.addEventListener('change', aplicar)
    return () => mq.removeEventListener('change', aplicar)
  }, [tema])
}

function Marca() {
  return (
    <div className="flex items-center gap-3">
      <img src="./favicon.svg" alt="" className="h-10 w-10 rounded-xl border" />
      <div><p className="font-serif text-lg leading-tight">Mi Agenda</p><p className="label !text-[9px]">Organización personal</p></div>
    </div>
  )
}

function Lateral({ cerrar }) {
  const { saveState, perfil } = useAgenda()
  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto p-4">
      <div className="flex items-center justify-between"><Marca />{cerrar && <button className="icon-btn" aria-label="Cerrar menú" onClick={cerrar}><X size={18} /></button>}</div>
      <nav className="space-y-1">
        {NAV.map(([to, t, s, I]) => (
          <NavLink key={to} to={to} end onClick={cerrar} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2 ${isActive ? 'bg-primary text-white' : 'text-muted hover:bg-accent/10'}`}>
            <I size={18} className="shrink-0" /><span className="min-w-0"><span className="block font-semibold leading-tight">{t}</span><span className="text-[11px] opacity-80">{s}</span></span>
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto space-y-3">
        <p className="text-xs text-muted" role="status">{saveState}</p>
        <div className="flex items-center justify-between"><ThemeToggle /><Link to="/ajustes" onClick={cerrar} className="icon-btn" aria-label="Ajustes"><Settings size={18} /></Link></div>
        <Link to="/ajustes" onClick={cerrar} className="surface !p-3 block"><span className="label">Perfil</span><span className="block truncate font-semibold">{perfil.nombre}</span></Link>
      </div>
    </div>
  )
}

function Campana({ ev }) {
  const [abierto, setAbierto] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => setAbierto(false), [pathname])
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && setAbierto(false)
    addEventListener('keydown', esc); return () => removeEventListener('keydown', esc)
  }, [])
  const lista = proximos(ev), h = hoy()
  const grupos = [['Hoy', lista.filter((e) => e.fecha === h)], ['Próximos 7 días', lista.filter((e) => e.fecha > h)]]
  return (
    <div className="relative">
      <button className="icon-btn relative" aria-label={`Avisos: ${lista.length}`} aria-expanded={abierto} onClick={() => setAbierto(!abierto)}>
        <Bell size={18} />
        {lista.length > 0 && <span className="absolute -right-0.5 -top-0.5 rounded-full bg-primary px-1 text-[10px] font-bold text-white">{lista.length > 9 ? '9+' : lista.length}</span>}
      </button>
      {abierto && (
        <div className="surface fixed inset-x-3 top-16 z-30 max-h-[70vh] overflow-y-auto sm:left-auto sm:w-96 lg:right-6">
          {!lista.length && <p className="flex items-center gap-2 text-muted"><CalendarDays size={18} />No hay nada para hoy ni para la semana.</p>}
          {grupos.map(([t, l]) => l.length > 0 && (
            <div key={t} className="mb-2"><p className="label">{t}</p>
              {l.map((e) => (
                <Link key={e.id} to={e.to} onClick={() => setAbierto(false)} className="block rounded-lg p-2 hover:bg-accent/10">
                  <span className="block break-words font-medium">{e.titulo}</span>
                  <span className="text-xs text-muted">{[corta(e.fecha), e.hora, e.seccion].filter(Boolean).join(' · ')}</span>
                </Link>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function App() {
  const { data, clave } = useAgenda()
  const [menu, setMenu] = useState(false)
  const { pathname } = useLocation()
  useTema(data.settings.theme)
  useEffect(() => { scrollTo(0, 0) }, [pathname])
  const ev = useMemo(() => eventos(data), [data])
  useEffect(() => { if (data.settings.notifyBrowser) avisarHoy(ev, clave) }, [clave, data.settings.notifyBrowser]) // eslint-disable-line
  const actual = NAV.find((n) => n[0] === pathname)?.[1] || (pathname === '/ajustes' ? 'Ajustes' : 'Mi día')

  return (
    <div className="min-h-screen lg:pl-72">
      <aside className="fixed inset-y-0 left-0 hidden w-72 border-r bg-card lg:block"><Lateral /></aside>
      {menu && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button className="absolute inset-0 bg-black/50" aria-label="Cerrar menú" onClick={() => setMenu(false)} />
          <aside className="enter absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-card pt-[env(safe-area-inset-top)]"><Lateral cerrar={() => setMenu(false)} /></aside>
        </div>
      )}
      <header className="sticky top-0 z-20 flex items-center gap-2 border-b bg-card/90 px-3 pb-2 pt-[calc(.5rem+env(safe-area-inset-top))] backdrop-blur lg:justify-end lg:border-0 lg:bg-transparent lg:backdrop-blur-none">
        <button className="icon-btn lg:!hidden" aria-label="Abrir menú" onClick={() => setMenu(true)}><Menu size={20} /></button>
        <p className="flex-1 truncate font-serif text-base lg:hidden">{actual}</p>
        {data.settings.notifyInApp && <Campana ev={ev} />}
        <Link to="/ajustes" className="icon-btn lg:!hidden" aria-label="Ajustes"><Settings size={18} /></Link>
      </header>
      <main className="mx-auto max-w-[1152px] px-3 py-4 sm:px-6 pb-24">
        <Routes key={clave}>
          <Route path="/" element={<Calendario />} />
          <Route path="/dia/:fecha" element={<Dia />} />
          <Route path="/fechas" element={<Fechas />} />
          <Route path="/agenda-1" element={<Agenda key="1" num={1} />} />
          <Route path="/agenda-2" element={<Agenda key="2" num={2} />} />
          <Route path="/visita" element={<Visita />} />
          <Route path="/organigrama" element={<Organigrama />} />
          <Route path="/metas" element={<Metas />} />
          <Route path="/ajustes" element={<Ajustes />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}
