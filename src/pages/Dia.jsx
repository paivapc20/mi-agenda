import { Link, useParams, useNavigate, Navigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useAgenda } from '../lib/store'
import { eventos } from '../lib/events'
import { NUEVA, TIPOS_ACT } from '../lib/data'
import { hoy, sumar, larga, valida } from '../lib/dates'
import { Page, ExportButton } from '../components/ui'
import { useFilas, Quitar, Agregar } from '../components/editable'

export default function Dia() {
  const { fecha } = useParams()
  return valida(fecha) ? <Contenido key={fecha} fecha={fecha} /> : <Navigate to="/" replace />
}

function Contenido({ fecha }) {
  const { data, update } = useAgenda()
  const nav = useNavigate()
  const dia = data.dias[fecha] || { nota: '', actividades: [] }
  const enDia = (d) => (d.dias[fecha] ||= { nota: '', actividades: [] })
  const t = useFilas(dia.actividades, (fn) => update((d) => fn(enDia(d).actividades)), NUEVA.actividad)
  const otros = eventos(data).filter((e) => e.fecha === fecha && !e.propio)
  const n = dia.actividades.filter((a) => a.texto.trim()).length

  return (
    <Page id="page-dia" etiqueta={fecha === hoy() ? 'Hoy' : 'Mi día'} titulo={larga(fecha)} desc="Presiona Enter para agregar la siguiente línea."
      acciones={<>
        <button className="icon-btn border bg-card" aria-label="Día anterior" onClick={() => nav(`/dia/${sumar(fecha, -1)}`)}><ChevronLeft size={16} /></button>
        <button className="btn" onClick={() => nav(`/dia/${hoy()}`)}>Hoy</button>
        <button className="icon-btn border bg-card" aria-label="Día siguiente" onClick={() => nav(`/dia/${sumar(fecha, 1)}`)}><ChevronRight size={16} /></button>
        <Link className="btn" to="/">Calendario</Link>
        <ExportButton target="page-dia" nombre={`mi-dia-${fecha}`} />
      </>}>
      <section className="surface" ref={t.cont}>
        <h2 className="h2">Citas y pendientes <span className="text-sm text-muted">({n})</span></h2>
        {!dia.actividades.length && <p className="text-muted">Este día está libre. Agrega tu primera cita o trámite.</p>}
        <div className="space-y-2 lg:space-y-1">
          {dia.actividades.map((a, i) => (
            <div key={a.id} data-row={a.id} className="group grid grid-cols-[1fr_1fr_auto_auto] items-center gap-2 rounded-xl border p-2 lg:grid-cols-[7rem_1fr_8rem_auto_auto] lg:border-0 lg:p-0">
              <input type="time" aria-label="Hora" className="field boxed" value={a.hora} onChange={(e) => t.poner(i, 'hora', e.target.value)} />
              <input data-primero aria-label="Actividad" placeholder="¿Qué no quieres olvidar?" value={a.texto}
                className={`field boxed order-last col-span-4 lg:order-none lg:col-span-1 ${a.hecho ? 'line-through opacity-50' : ''}`}
                onChange={(e) => t.poner(i, 'texto', e.target.value)} onKeyDown={t.enter(i)} />
              <select aria-label="Tipo" className="field boxed !bg-card" value={a.tipo} onChange={(e) => t.poner(i, 'tipo', e.target.value)}>
                {TIPOS_ACT.map((x) => <option key={x}>{x}</option>)}
              </select>
              <input type="checkbox" aria-label="Completado" className="h-5 w-5 accent-[#D25C13]" checked={a.hecho} onChange={(e) => t.poner(i, 'hecho', e.target.checked)} />
              <Quitar onClick={() => t.quitar(i)} />
            </div>
          ))}
        </div>
        <Agregar onClick={() => t.agregar()}>Agregar cita o trámite</Agregar>
      </section>
      <section className="surface">
        <h2 className="h2">En la agenda de este día</h2>
        {otros.length ? otros.map((e) => (
          <Link key={e.id} to={e.to} className="flex flex-wrap justify-between gap-x-3 rounded-lg p-2 hover:bg-accent/10">
            <span className="min-w-0 break-words">{e.titulo}{e.detalle && <span className="text-muted"> — {e.detalle}</span>}</span>
            <span className="text-xs text-muted">{e.hora && `${e.hora} · `}{e.seccion}</span>
          </Link>
        )) : <p className="text-muted">No hay eventos de otras secciones.</p>}
      </section>
      <section className="surface">
        <h2 className="h2">Nota del día</h2>
        <textarea aria-label="Nota del día" className="field boxed !h-40 py-2" placeholder="Detalles, direcciones o recordatorios…" value={dia.nota}
          onChange={(e) => update((d) => { enDia(d).nota = e.target.value })} />
      </section>
    </Page>
  )
}
