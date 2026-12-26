import { useRef, useEffect, useState } from 'react'
import { X, Plus } from 'lucide-react'
import { diaSemana } from '../lib/dates'

/* Enter agrega una fila debajo y enfoca el mismo tipo de campo principal. */
export function useFilas(filas, cambiar, nueva) {
  const cont = useRef(null)
  const [foco, setFoco] = useState(null)
  useEffect(() => {
    if (!foco) return
    cont.current?.querySelector(`[data-row="${foco}"] [data-primero]`)?.focus()
    setFoco(null)
  }, [foco])
  const agregar = (i = filas.length - 1) => {
    const f = nueva()
    cambiar((l) => l.splice(i + 1, 0, f))
    setFoco(f.id)
  }
  return {
    cont, agregar,
    quitar: (i) => cambiar((l) => l.splice(i, 1)),
    poner: (i, k, v) => cambiar((l) => { l[i][k] = v }),
    enter: (i) => (e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); agregar(i) } },
  }
}

export function Quitar({ onClick }) {
  return <button className="icon-btn del no-print" onClick={onClick} aria-label="Quitar"><X size={16} /></button>
}
export function Agregar({ onClick, children }) {
  return <button className="add no-print" onClick={onClick}><Plus size={16} />{children}</button>
}

export function EditableList({ titulo, filas, cambiar, nueva, placeholder }) {
  const t = useFilas(filas, cambiar, nueva)
  return (
    <section ref={t.cont}>
      <h3 className="label mb-1">{titulo}</h3>
      {filas.map((f, i) => (
        <div key={f.id} data-row={f.id} className="group flex items-center gap-1">
          <span className="w-5 shrink-0 text-right text-xs text-muted tabular-nums">{i + 1}.</span>
          <input data-primero className="field" value={f.texto} placeholder={placeholder} aria-label={`${placeholder} ${i + 1}`}
            onChange={(e) => t.poner(i, 'texto', e.target.value)} onKeyDown={t.enter(i)} />
          <Quitar onClick={() => t.quitar(i)} />
        </div>
      ))}
      <Agregar onClick={() => t.agregar()}>Agregar</Agregar>
    </section>
  )
}

export function EditableTable({ columnas, filas, cambiar, nueva, boton = 'Agregar fila' }) {
  const t = useFilas(filas, cambiar, nueva)
  const plantilla = { '--cols': columnas.map((c) => (c.tipo === 'date' ? '9.5rem' : c.tipo === 'time' ? '7rem' : 'minmax(0,1fr)')).join(' ') + ' 2.25rem' }
  return (
    <div ref={t.cont}>
      <div style={plantilla} className="hidden xl:grid grid-cols-[var(--cols)] gap-2 px-2 pb-1">
        {columnas.map((c) => <span key={c.k} className="label">{c.label}</span>)}
      </div>
      <div className="space-y-2 xl:space-y-1">
        {filas.map((f, i) => (
          <div key={f.id} data-row={f.id} style={plantilla} className="group grid grid-cols-2 xl:grid-cols-[var(--cols)] gap-2 items-start rounded-xl border p-2 xl:border-0 xl:p-0">
            {columnas.map((c, n) => (
              <label key={c.k} className={`min-w-0 ${['reunion', 'direccion', 'rol'].includes(c.k) ? 'col-span-2 xl:col-span-1' : ''}`}>
                <span className="label xl:sr-only">{c.label}</span>
                <input {...(n === 0 ? { 'data-primero': true } : {})} type={c.tipo || 'text'} inputMode={c.k === 'telefono' ? 'tel' : undefined}
                  className="field boxed xl:border-transparent" value={f[c.k]} onChange={(e) => t.poner(i, c.k, e.target.value)} onKeyDown={t.enter(i)} />
                {c.tipo === 'date' && <span className="block px-2 text-xs text-accent">{diaSemana(f[c.k])}</span>}
              </label>
            ))}
            <div className="col-span-2 xl:col-span-1 flex justify-end"><Quitar onClick={() => t.quitar(i)} /></div>
          </div>
        ))}
      </div>
      <Agregar onClick={() => t.agregar()}>{boton}</Agregar>
    </div>
  )
}
