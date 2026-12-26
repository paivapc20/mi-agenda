import { useRef, useState } from 'react'
import { useAgenda } from '../lib/store'
import { useUI, Page } from '../components/ui'
import { guardarArchivo } from '../lib/files'
import { pedirPermiso } from '../lib/notify'
import { hoy } from '../lib/dates'
import { ThemeToggle } from '../App'

function Interruptor({ texto, ayuda, on, cambiar }) {
  return (
    <label className="flex items-center justify-between gap-3 py-2">
      <span><span className="block font-medium">{texto}</span><span className="text-xs text-muted">{ayuda}</span></span>
      <input type="checkbox" role="switch" className="h-5 w-5 shrink-0 accent-[#D25C13]" checked={on} onChange={(e) => cambiar(e.target.checked)} />
    </label>
  )
}

export default function Ajustes() {
  const { data, update, replaceData, resetData, saveState, perfiles, perfil, cambiarPerfil, crearPerfil, renombrarPerfil } = useAgenda()
  const { toast, confirmar } = useUI()
  const archivo = useRef(null)
  const [nuevo, setNuevo] = useState('')
  const json = JSON.stringify(data, null, 2)
  const kb = (new Blob([json]).size / 1024).toFixed(1)

  const exportar = async () => {
    try { await guardarArchivo(new Blob([json], { type: 'application/json' }), `mi-agenda-respaldo-${hoy()}.json`); toast('Respaldo exportado') }
    catch { toast('No se pudo exportar el respaldo', true) }
  }
  const importar = async (e) => {
    const f = e.target.files[0]; e.target.value = ''
    if (!f) return
    try {
      const obj = JSON.parse(await f.text())
      if (!obj || typeof obj !== 'object' || Array.isArray(obj) || obj.version !== 1) throw new Error()
      confirmar({ titulo: '¿Importar respaldo?', texto: 'Reemplazará todos los datos de este perfil.', ok: 'Importar', accion: () => { replaceData(obj); toast('Respaldo importado') } })
    } catch { toast('El archivo no es un respaldo válido', true) }
  }
  const notificaciones = async (on) => {
    if (on) {
      const r = await pedirPermiso()
      if (r !== 'ok') return toast(r === 'sin-soporte' ? 'Este navegador no admite notificaciones' : 'Permiso de notificaciones denegado', true)
    }
    update((d) => { d.settings.notifyBrowser = on })
  }
  const crear = (e) => { e.preventDefault(); if (nuevo.trim()) { crearPerfil(nuevo.trim()); setNuevo(''); toast('Perfil creado') } }

  return (
    <Page id="page-ajustes" etiqueta="Ajustes" titulo="Preferencias y respaldo" desc="Apariencia, recordatorios, copias de seguridad y perfiles.">
      <div className="grid gap-4 xl:grid-cols-2">
        <section className="surface"><h2 className="h2">Apariencia</h2><ThemeToggle /><p className="mt-3 text-xs text-muted">{saveState}</p></section>
        <section className="surface"><h2 className="h2">Recordatorios</h2>
          <Interruptor texto="Avisos dentro de la app" ayuda="Campana con lo de hoy y los próximos siete días" on={data.settings.notifyInApp} cambiar={(v) => update((d) => { d.settings.notifyInApp = v })} />
          <Interruptor texto="Notificaciones del navegador" ayuda="Aviso al abrir la app si hay actividades hoy" on={data.settings.notifyBrowser} cambiar={notificaciones} />
        </section>
        <section className="surface"><h2 className="h2">Copia de seguridad</h2>
          <p className="mb-3 text-muted">El respaldo actual pesa {kb} KB.</p>
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-primary" onClick={exportar}>Exportar</button>
            <button className="btn" onClick={() => archivo.current.click()}>Importar</button>
            <button className="btn text-danger" onClick={() => confirmar({ titulo: '¿Restablecer la agenda?', texto: 'Se borrará todo lo anotado en este perfil. Exporta un respaldo antes si lo necesitas.', ok: 'Restablecer', accion: () => { resetData(); toast('Agenda restablecida') } })}>Restablecer</button>
          </div>
          <input ref={archivo} type="file" accept=".json,application/json" hidden onChange={importar} />
        </section>
        <section className="surface"><h2 className="h2">Perfiles</h2>
          <label className="label">Perfil activo
            <select className="field boxed !bg-card normal-case tracking-normal text-fg" value={perfil.id} onChange={(e) => cambiarPerfil(e.target.value)}>
              {perfiles.lista.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
            </select></label>
          <label className="label mt-2 block">Nombre
            <input className="field boxed normal-case tracking-normal text-fg" value={perfil.nombre} onChange={(e) => renombrarPerfil(e.target.value)} /></label>
          <form onSubmit={crear} className="mt-3 flex gap-2">
            <input className="field boxed" placeholder="Nuevo perfil" aria-label="Nuevo perfil" value={nuevo} onChange={(e) => setNuevo(e.target.value)} />
            <button className="btn">Crear</button>
          </form>
          <p className="mt-3 text-xs text-muted">La agenda vive en este dispositivo. Para pasarla a otro, exporta e importa. Los perfiles separan datos, pero no tienen contraseña.</p>
        </section>
      </div>
    </Page>
  )
}
