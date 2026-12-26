import { useAgenda } from '../lib/store'
import { NUEVA, TIPOS_FECHA } from '../lib/data'
import { diaSemana } from '../lib/dates'
import { Page, ExportButton } from '../components/ui'
import { EditableList, EditableTable, useFilas, Quitar, Agregar } from '../components/editable'

/* Campo suelto: Enter salta al siguiente campo de la tarjeta. */
function siguiente(e) {
  if (e.key !== 'Enter') return
  e.preventDefault()
  const l = [...e.target.closest('section').querySelectorAll('input, textarea')]
  l[l.indexOf(e.target) + 1]?.focus()
}
function Campo({ label, tipo = 'text', valor, cambiar, area }) {
  return (
    <label className="block min-w-0">
      <span className="label">{label}</span>
      {area ? <textarea className="field boxed !h-24 py-2" value={valor} onChange={(e) => cambiar(e.target.value)} />
        : <input type={tipo} className="field boxed" value={valor} onChange={(e) => cambiar(e.target.value)} onKeyDown={siguiente} />}
      {tipo === 'date' && <span className="block text-xs text-accent">{diaSemana(valor)}</span>}
    </label>
  )
}

export function Fechas() {
  const { data, update } = useAgenda()
  const t = useFilas(data.fechas, (fn) => update((d) => fn(d.fechas)), NUEVA.fecha)
  return (
    <Page id="page-fechas" etiqueta="Sección 2" titulo="Fechas especiales" desc="Cada fecha marcada se resalta en el calendario y aparece en los avisos."
      acciones={<ExportButton target="page-fechas" nombre="fechas-especiales" />}>
      <div ref={t.cont} className="space-y-2">
        {data.fechas.map((f, i) => (
          <div key={f.id} data-row={f.id} className="surface group !p-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-[13rem_1fr_1fr_10rem_auto] xl:items-start">
            <label><span className="label">Tipo</span>
              <select className="field boxed !bg-card" value={f.tipo} onChange={(e) => t.poner(i, 'tipo', e.target.value)}>
                {TIPOS_FECHA.map((x) => <option key={x}>{x}</option>)}
              </select></label>
            {[['titulo', 'Asunto'], ['tema', 'Tema'], ['fecha', 'Fecha']].map(([k, l]) => (
              <label key={k} className="min-w-0"><span className="label">{l}</span>
                <input {...(k === 'titulo' ? { 'data-primero': true } : {})} type={k === 'fecha' ? 'date' : 'text'} className="field boxed" value={f[k]}
                  onChange={(e) => t.poner(i, k, e.target.value)} onKeyDown={t.enter(i)} />
                {k === 'fecha' && <span className="block text-xs text-accent">{diaSemana(f.fecha)}</span>}
              </label>
            ))}
            <button className="no-print self-center justify-self-end text-xs text-muted hover:text-danger sm:col-span-2 xl:col-span-1" onClick={() => t.quitar(i)}>Quitar</button>
          </div>
        ))}
        <Agregar onClick={() => t.agregar()}>Agregar fecha especial</Agregar>
        <p className="text-xs text-muted">Puedes agregar todas las fechas que necesites.</p>
      </div>
    </Page>
  )
}

function Trimestre({ ag, q, num }) {
  const { data, update } = useAgenda()
  const d = data[ag][q], id = `agenda-${num}-${q}`
  const set = (k) => (fn) => update((x) => fn(x[ag][q][k]))
  const t = useFilas(d.prioritarios, set('prioritarios'), NUEVA.prioritario)
  return (
    <section id={id} className="surface space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <span className="rounded-full bg-primary px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">{d.trimestre}</span>
        <Campo label="Fecha" tipo="date" valor={d.fecha} cambiar={(v) => update((x) => { x[ag][q].fecha = v })} />
        <ExportButton target={id} nombre={id} texto="PDF" />
      </div>
      <EditableList titulo="Asuntos a considerar" placeholder="Asunto a considerar" filas={d.considerar} cambiar={set('considerar')} nueva={NUEVA.punto} />
      <EditableList titulo="Asuntos acordados" placeholder="Acuerdo tomado" filas={d.acordados} cambiar={set('acordados')} nueva={NUEVA.punto} />
      <div ref={t.cont}>
        <h3 className="label mb-1">Asuntos prioritarios</h3>
        <div className="hidden lg:grid grid-cols-[1.25rem_1fr_8rem_1.5rem_2.25rem] gap-2 pb-1 2xl:grid">
          {['#', 'Asunto', '¿Quién?', '✓', ''].map((x, i) => <span key={i} className="label !tracking-normal">{x}</span>)}
        </div>
        <div className="space-y-2 lg:space-y-1">
          {d.prioritarios.map((p, i) => (
            <div key={p.id} data-row={p.id} className="group grid grid-cols-[1.25rem_1fr_auto_auto] lg:grid-cols-[1.25rem_1fr_8rem_1.5rem_2.25rem] items-center gap-2 rounded-xl border p-2 lg:border-0 lg:p-0">
              <span className="text-xs text-muted">{i + 1}.</span>
              <input data-primero aria-label="Asunto" placeholder="Asunto prioritario" className={`field boxed col-span-3 lg:col-span-1 ${p.hecho ? 'line-through opacity-50' : ''}`}
                value={p.texto} onChange={(e) => t.poner(i, 'texto', e.target.value)} onKeyDown={t.enter(i)} />
              <input aria-label="¿Quién lo hará?" placeholder="¿Quién lo hará?" className="field boxed col-start-2 lg:col-start-auto" value={p.quien}
                onChange={(e) => t.poner(i, 'quien', e.target.value)} onKeyDown={t.enter(i)} />
              <input type="checkbox" aria-label="Hecho" className="h-5 w-5 accent-[#D25C13]" checked={p.hecho} onChange={(e) => t.poner(i, 'hecho', e.target.checked)} />
              <Quitar onClick={() => t.quitar(i)} />
            </div>
          ))}
        </div>
        <Agregar onClick={() => t.agregar()}>Agregar asunto prioritario</Agregar>
      </div>
    </section>
  )
}

export function Agenda({ num }) {
  const [ag, qs] = num === 1 ? ['agenda1', ['q1', 'q2']] : ['agenda2', ['q3', 'q4']]
  return (
    <Page id={`page-agenda-${num}`} etiqueta={`Sección ${num + 2}`} titulo={`Agenda ${num} · Reunión de ancianos`}
      desc={num === 1 ? 'Primer y segundo trimestre.' : 'Tercer y cuarto trimestre.'} acciones={<ExportButton target={`page-agenda-${num}`} nombre={`agenda-${num}`} />}>
      <div className="grid gap-4 xl:grid-cols-2">{qs.map((q) => <Trimestre key={q} ag={ag} q={q} num={num} />)}</div>
    </Page>
  )
}

const col = (k, label, tipo) => ({ k, label, tipo })
const base = [col('dia', 'Día', 'date'), col('hora', 'Hora', 'time')]
const estudios = [...base, col('publicador', 'Publicador'), col('lugar', 'Lugar'), col('publicacion', 'Publicación')]
const TABLAS = [
  ['reuniones', 'Horario de reuniones durante esta semana de actividad especial', [...base, col('reunion', 'Reunión')]],
  ['lugares', 'Lugares de encuentro para el servicio del campo', [...base, col('direccion', 'Dirección'), col('territorio', 'Territorio')], true],
  ['estudios', 'Programa de estudios bíblicos y revisitas con el superintendente', estudios, true],
  ['estudiosEsposa', 'Programa de estudios bíblicos y revisitas con la esposa del superintendente', estudios, true],
  ['estimulo', 'Visitas de estímulo', [...base, col('acompanante', 'Acompañante'), col('lugar', 'Lugar'), col('telefono', 'Teléfono')]],
  ['almuerzos', 'Arreglo de almuerzos', [...base, col('anfitrion', 'Anfitrión'), col('direccion', 'Dirección'), col('telefono', 'Teléfono')], true],
]

export function Visita() {
  const { data, update } = useAgenda()
  const v = data.visita
  const set = (k) => (val) => update((d) => { d.visita[k] = val })
  return (
    <Page id="page-visita" etiqueta="Sección 5" titulo="Visita del superintendente" desc="Programa de la semana de actividad especial."
      acciones={<ExportButton target="page-visita" nombre="visita-superintendente" />}>
      <section className="surface grid gap-3 sm:grid-cols-2">
        <h2 className="h2 sm:col-span-2 !mb-0">Datos de la visita</h2>
        <Campo label="Superintendente de circuito" valor={v.superintendente} cambiar={set('superintendente')} />
        <Campo label="Fecha de la visita" tipo="date" valor={v.fecha} cambiar={set('fecha')} />
        <div className="sm:col-span-2"><Campo label="Notas generales" area valor={v.notas} cambiar={set('notas')} /></div>
      </section>
      {TABLAS.map(([k, titulo, columnas, nota]) => (
        <section key={k} className="surface">
          <h2 className="h2">{titulo}</h2>
          <EditableTable columnas={columnas} filas={v[k]} cambiar={(fn) => update((d) => fn(d.visita[k]))} nueva={NUEVA[k]} />
          {nota && <div className="mt-3"><Campo label="Nota" area valor={v[`${k}Nota`]} cambiar={set(`${k}Nota`)} /></div>}
        </section>
      ))}
    </Page>
  )
}

export function Organigrama() {
  const { data, update } = useAgenda()
  const o = data.organigrama
  const set = (k) => (val) => update((d) => { d.organigrama[k] = val })
  return (
    <Page id="page-organigrama" etiqueta="Sección 6" titulo="Organigrama de la conmemoración" desc="Quién hace qué, con su teléfono a mano. La fecha se resalta en el calendario."
      acciones={<ExportButton target="page-organigrama" nombre={`organigrama${o.fecha ? '-' + o.fecha : ''}`} />}>
      <section className="surface grid gap-3 sm:grid-cols-3">
        <h2 className="h2 sm:col-span-3 !mb-0">Datos del evento</h2>
        <Campo label="Título" valor={o.titulo} cambiar={set('titulo')} />
        <Campo label="Fecha" tipo="date" valor={o.fecha} cambiar={set('fecha')} />
        <Campo label="Hora" tipo="time" valor={o.hora} cambiar={set('hora')} />
      </section>
      <section className="surface">
        <h2 className="h2">Asignaciones</h2>
        <EditableTable columnas={[col('rol', 'Asignación'), col('nombre', 'Nombre'), col('telefono', 'Teléfono')]} filas={o.roles}
          cambiar={(fn) => update((d) => fn(d.organigrama.roles))} nueva={NUEVA.rol} boton="Agregar asignación" />
      </section>
    </Page>
  )
}

export function Metas() {
  const { data, update } = useAgenda()
  const m = data.metas
  const t = useFilas(m.metas, (fn) => update((d) => fn(d.metas.metas)), NUEVA.meta)
  return (
    <Page id="page-metas" etiqueta="Sección 7" titulo="Mis metas y responsabilidades" desc="Lo que quieres lograr y los discursos por delante. Las fechas aparecen en el calendario."
      acciones={<ExportButton target="page-metas" nombre="mis-metas" />}>
      <section className="surface" ref={t.cont}>
        <h2 className="h2">Mis metas</h2>
        <div className="space-y-2 md:space-y-1">
          {m.metas.map((x, i) => (
            <div key={x.id} data-row={x.id} className="grid grid-cols-[auto_1fr] md:grid-cols-[auto_1fr_10rem_auto] items-center gap-2 rounded-xl border p-2 md:border-0 md:p-0">
              <input type="checkbox" aria-label="Cumplida" className="h-5 w-5 accent-[#D25C13]" checked={x.cumplida} onChange={(e) => t.poner(i, 'cumplida', e.target.checked)} />
              <input data-primero placeholder="Escribe tu meta" aria-label="Meta" className={`field boxed ${x.cumplida ? 'line-through opacity-50' : ''}`}
                value={x.texto} onChange={(e) => t.poner(i, 'texto', e.target.value)} onKeyDown={t.enter(i)} />
              <input type="date" aria-label="Fecha" className="field boxed col-start-2 md:col-start-auto" value={x.fecha} onChange={(e) => t.poner(i, 'fecha', e.target.value)} />
              <button className="no-print col-start-2 md:col-start-auto justify-self-end text-xs text-muted hover:text-danger" onClick={() => t.quitar(i)}>Quitar</button>
            </div>
          ))}
        </div>
        <Agregar onClick={() => t.agregar()}>Agregar meta</Agregar>
      </section>
      <section className="surface">
        <h2 className="h2">Asignaciones para pronunciar discursos públicos</h2>
        <EditableTable columnas={[col('fecha', 'Fecha', 'date'), col('hora', 'Hora', 'time'), col('congregacion', 'Congregación'), col('numero', 'Núm. disc.'), col('telefono', 'Teléfono'), col('direccion', 'Dirección')]}
          filas={m.asignaciones} cambiar={(fn) => update((d) => fn(d.metas.asignaciones))} nueva={NUEVA.asignacion} boton="Agregar asignación" />
      </section>
    </Page>
  )
}
