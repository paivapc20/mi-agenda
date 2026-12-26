import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react'
import { porDefecto, normalizar, uid } from './data'

const Ctx = createContext(null)
export const useAgenda = () => useContext(Ctx)
const PERFILES = 'mi-agenda:perfiles'
const leer = (k) => { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }

export function leerPerfiles() {
  const p = leer(PERFILES)
  return p?.lista?.length ? p : { activo: 'local', lista: [{ id: 'local', nombre: 'Mi perfil' }] }
}

export function AgendaProvider({ children }) {
  const [perfiles, setPerfiles] = useState(leerPerfiles)
  const clave = `mi-agenda:v1:${perfiles.activo}`
  const [estado, setEstado] = useState(() => ({ clave, data: normalizar(leer(clave)) }))
  const [saveState, setSaveState] = useState('Guardado en el dispositivo')
  const ref = useRef(estado), timer = useRef(null), sucio = useRef(false)

  const escribir = useCallback(() => {
    clearTimeout(timer.current)
    if (!sucio.current) return
    try { localStorage.setItem(ref.current.clave, JSON.stringify(ref.current.data)); sucio.current = false; setSaveState('Guardado en el dispositivo') }
    catch { setSaveState('Sin espacio para guardar') }
  }, [])
  const poner = useCallback((next) => {
    ref.current = next; sucio.current = true; setEstado(next); setSaveState('Guardando…')
    clearTimeout(timer.current); timer.current = setTimeout(escribir, 350)
  }, [escribir])

  useEffect(() => {
    const oculto = () => document.visibilityState === 'hidden' && escribir()
    window.addEventListener('pagehide', escribir); document.addEventListener('visibilitychange', oculto)
    return () => { window.removeEventListener('pagehide', escribir); document.removeEventListener('visibilitychange', oculto) }
  }, [escribir])

  const update = (mutar) => { const data = structuredClone(ref.current.data); mutar(data); poner({ ...ref.current, data }) }
  const replaceData = (raw) => poner({ ...ref.current, data: normalizar(raw) })
  const resetData = () => poner({ ...ref.current, data: porDefecto() })

  const guardarPerfiles = (p) => { setPerfiles(p); try { localStorage.setItem(PERFILES, JSON.stringify(p)) } catch { setSaveState('Sin espacio para guardar') } }
  const cambiarPerfil = (id, lista = perfiles.lista) => {
    escribir()
    const k = `mi-agenda:v1:${id}`
    const next = { clave: k, data: normalizar(leer(k)) }
    ref.current = next; setEstado(next); guardarPerfiles({ activo: id, lista })
  }
  const crearPerfil = (nombre) => { const id = uid(); cambiarPerfil(id, [...perfiles.lista, { id, nombre }]) }
  const renombrarPerfil = (nombre) => guardarPerfiles({ ...perfiles, lista: perfiles.lista.map((p) => (p.id === perfiles.activo ? { ...p, nombre } : p)) })
  const perfil = perfiles.lista.find((p) => p.id === perfiles.activo) || perfiles.lista[0]

  return <Ctx.Provider value={{ data: estado.data, clave: estado.clave, update, replaceData, resetData, saveState, perfiles, perfil, cambiarPerfil, crearPerfil, renombrarPerfil }}>{children}</Ctx.Provider>
}
