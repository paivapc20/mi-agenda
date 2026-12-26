import { Capacitor } from '@capacitor/core'
import { Filesystem, Directory } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'

// En Android el WebView no descarga archivos: se guardan en caché y se abre el menú Compartir.
export async function guardarArchivo(blob, nombre) {
  if (Capacitor.isNativePlatform()) {
    const data = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(blob) })
    const { uri } = await Filesystem.writeFile({ path: nombre, data, directory: Directory.Cache })
    try { await Share.share({ title: nombre, files: [uri] }) } catch (e) { if (!/cancel/i.test(e?.message)) throw e }
    return
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob); a.download = nombre; a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}
