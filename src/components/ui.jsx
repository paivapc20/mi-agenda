import { createContext, useContext, useState, useEffect, useRef } from 'react'
import { Download, Loader2 } from 'lucide-react'
import { exportarPdf } from '../lib/pdf'

const Ctx = createContext(null)
export const useUI = () => useContext(Ctx)

export function UIProvider({ children }) {
  const [msg, setMsg] = useState(null)
  const [dlg, setDlg] = useState(null)
  const ref = useRef(null)
  useEffect(() => { if (msg) { const t = setTimeout(() => setMsg(null), 3500); return () => clearTimeout(t) } }, [msg])
  useEffect(() => { if (dlg) ref.current.showModal() }, [dlg])
  return (
    <Ctx.Provider value={{ toast: (texto, error) => setMsg({ texto, error }), confirmar: setDlg }}>
      {children}
      <div aria-live="polite" className="fixed inset-x-4 bottom-4 z-50 flex justify-center pointer-events-none">
        {msg && <div className={`enter rounded-xl px-4 py-3 text-white shadow-lg ${msg.error ? 'bg-danger' : 'bg-[#2E2E2E]'}`}>{msg.texto}</div>}
      </div>
      {dlg && (
        <dialog ref={ref} onClose={() => setDlg(null)} className="surface text-fg w-[min(92vw,26rem)] backdrop:bg-black/50">
          <h2 className="h2">{dlg.titulo}</h2>
          <p className="text-muted">{dlg.texto}</p>
          <div className="mt-5 flex justify-end gap-2">
            <button className="btn" onClick={() => ref.current.close()}>Cancelar</button>
            <button className="btn btn-primary" onClick={() => { dlg.accion(); ref.current.close() }}>{dlg.ok}</button>
          </div>
        </dialog>
      )}
    </Ctx.Provider>
  )
}

export function ExportButton({ target, nombre, texto = 'Exportar PDF' }) {
  const [busy, setBusy] = useState(false)
  const { toast } = useUI()
  const go = async () => {
    setBusy(true)
    try { await exportarPdf(target, `${nombre}.pdf`); toast('PDF generado') }
    catch (e) { console.error(e); toast('No se pudo generar el PDF. Inténtalo de nuevo.', true) }
    setBusy(false)
  }
  return (
    <button className="btn no-print" onClick={go} disabled={busy}>
      {busy ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />} {texto}
    </button>
  )
}

export function Page({ id, etiqueta, titulo, desc, acciones, children }) {
  useEffect(() => { document.title = `${id === 'page-dia' ? 'Mi día' : titulo.startsWith('Tu año') ? 'Calendario' : titulo} · Mi Agenda` }, [id, titulo])
  return (
    <div id={id} className="enter space-y-4 p-1">
      <header className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <p className="label !text-primary">{etiqueta}</p>
          <h1 className="font-serif text-[26px] lg:text-4xl tracking-tight leading-tight">{titulo}</h1>
          <p className="mt-1 max-w-xl text-muted">{desc}</p>
        </div>
        {acciones && <div className="no-print flex flex-wrap items-center gap-2">{acciones}</div>}
      </header>
      {children}
    </div>
  )
}
