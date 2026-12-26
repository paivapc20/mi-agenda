import { useState, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useAgenda } from '../lib/store'
import { eventos, porFecha, proximos } from '../lib/events'
import { MESES, DIAS, INICIALES, hoy, corta, celdas, parse } from '../lib/dates'
import { Page, ExportButton } from '../components/ui'

export default function Calendario() {
  const { data } = useAgenda()
  const nav = useNavigate()
  const h = hoy(), actual = parse(h).getFullYear()
  const [anio, setAnio] = useState(actual)
  const ev = useMemo(() => eventos(data), [data])
  const mapa = useMemo(() => porFecha(ev), [ev])
  const deHoy = mapa[h] || []
  const prox = proximos(ev).slice(0, 4)
  const siguiente = ev.find((e) => e.fecha >= h && !e.hecho)
  const marcados = Object.keys(mapa).filter((f) => f.startsWith(`${anio}-`))
  const mes = parse(h).getMonth()
  const enMes = marcados.filter((f) => +f.slice(5, 7) === mes + 1).length

  const fila = (e, conFecha) => (
    <li key={e.id}>
      <Link to={e.to} className="flex items-start gap-2 rounded-lg p-1.5 hover:bg-accent/10">
        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-accent" />
        <span className="min-w-0 flex-1 break-words">{e.titulo}</span>
        <span className="shrink-0 text-xs text-muted">{[conFecha ? corta(e.fecha) : e.hora, e.seccion].filter(Boolean).join(' · ')}</span>
      </Link>
    </li>
  )

  return (
    <Page id="page-calendario" etiqueta="Calendario" titulo={`Tu año ${anio}`} desc="Los días con actividad se resaltan. Toca un día para abrir su agenda."
      acciones={<>
        <div className="flex items-center rounded-lg border bg-card">
          <button className="icon-btn" aria-label="Año anterior" onClick={() => setAnio(anio - 1)}><ChevronLeft size={16} /></button>
          <span className="w-12 text-center tabular-nums font-semibold">{anio}</span>
          <button className="icon-btn" aria-label="Año siguiente" onClick={() => setAnio(anio + 1)}><ChevronRight size={16} /></button>
        </div>
        <button className="btn btn-primary" onClick={() => { setAnio(actual); nav(`/dia/${h}`) }}>Hoy</button>
        <ExportButton target="page-calendario" nombre={`calendario-${anio}`} />
      </>}>
      <div className="grid gap-4 md:grid-cols-2">
        <section className="surface">
          <div className="flex justify-between gap-2"><h2 className="h2">Hoy</h2><span className="text-xs text-muted">{DIAS[parse(h).getDay()]}, {corta(h)}</span></div>
          {deHoy.length ? <ul>{deHoy.map((e) => fila(e))}</ul> : <>
            <p className="text-muted">No hay actividades marcadas para hoy</p>
            <Link className="add" to={`/dia/${h}`}>Anotar algo para hoy</Link>
          </>}
        </section>
        <section className="surface">
          <h2 className="h2">Próximas fechas</h2>
          {prox.length ? <ul>{prox.map((e) => fila(e, true))}</ul>
            : <p className="text-muted">{ev.length ? 'No hay nada en los próximos 7 días.' : <>Aún no hay fechas registradas. Empieza en <Link to="/fechas" className="text-primary font-semibold">Fechas especiales</Link>.</>}</p>}
        </section>
      </div>
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        {[['Días marcados', marcados.length, `en ${anio}`], ['Este mes', enMes, MESES[mes]], ['Próxima actividad', siguiente ? corta(siguiente.fecha) : '—', siguiente?.titulo || 'Sin pendientes']].map(([t, v, a], i) => (
          <div key={t} className="surface !p-3">
            <p className="label !tracking-wider">{t}</p>
            <p className={`font-serif text-accent ${i === 2 ? 'text-base sm:text-2xl' : 'text-3xl'}`}>{v}</p>
            <p className="truncate text-xs text-muted">{a}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {MESES.map((nombre, m) => {
          const cs = celdas(anio, m), n = cs.filter((c) => c && mapa[c]).length
          return (
            <section key={m} className={`surface !p-3 ${anio === actual && m === mes ? 'ring-2 ring-accent/30' : ''}`}>
              <div className="mb-2 flex items-center justify-between">
                <h2 className="font-serif text-lg capitalize">{nombre}</h2>
                {n > 0 && <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-white">{n} {n === 1 ? 'día' : 'días'}</span>}
              </div>
              <div className="grid grid-cols-7 gap-0.5 text-center">
                {INICIALES.map((d, i) => <span key={i} className="label !tracking-normal">{d}</span>)}
                {cs.map((c, i) => c ? (
                  <Link key={c} to={`/dia/${c}`} aria-label={`${+c.slice(8)} de ${nombre}, ${(mapa[c] || []).length} actividad(es)`}
                    className={`aspect-square rounded-lg flex flex-col items-center justify-center text-xs tabular-nums hover:bg-accent/10 ${mapa[c] ? 'soft text-accent font-bold' : ''} ${c === h ? 'ring-2 ring-accent ring-inset' : ''}`}>
                    {+c.slice(8)}
                    <span className="flex h-1 gap-0.5">{(mapa[c] || []).slice(0, 3).map((e) => <i key={e.id} className="h-1 w-1 rounded-full bg-accent" />)}</span>
                  </Link>
                ) : <span key={i} />)}
              </div>
            </section>
          )
        })}
      </div>
    </Page>
  )
}
