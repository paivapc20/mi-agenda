import { guardarArchivo } from './files'

export async function exportarPdf(id, nombre) {
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import('html2canvas'), import('jspdf')])
  const nodo = document.getElementById(id), root = document.documentElement
  const oscuro = root.classList.contains('dark')
  root.classList.remove('dark'); root.classList.add('exporting')
  try {
    await document.fonts.ready
    await new Promise((r) => setTimeout(r, 150))
    const escala = nodo.scrollHeight > 4000 ? 1.4 : 2
    const lienzo = await html2canvas(nodo, {
      scale: escala, backgroundColor: '#ffffff', windowWidth: Math.max(root.clientWidth, 800),
      // html2canvas recorta el texto de los campos: se sustituyen por texto plano en la copia.
      onclone: (doc) => doc.getElementById(id).querySelectorAll('input:not([type=checkbox]), select, textarea').forEach((el) => {
        const div = doc.createElement('div')
        let v = el.value
        if (el.type === 'date' && v) v = v.split('-').reverse().join('/')
        div.textContent = v || '\u00a0'
        div.className = el.className
        div.style.cssText = 'height:auto;min-height:36px;white-space:pre-wrap;overflow-wrap:anywhere;padding:8px;line-height:20px'
        el.replaceWith(div)
      }),
    })
    const pdf = new jsPDF({ unit: 'pt', format: 'a4' })
    const m = 24, w = pdf.internal.pageSize.getWidth() - m * 2, h = pdf.internal.pageSize.getHeight() - m * 2
    const alto = Math.floor((h * lienzo.width) / w)
    for (let y = 0; y < lienzo.height; y += alto) {
      const parte = document.createElement('canvas')
      parte.width = lienzo.width; parte.height = Math.min(alto, lienzo.height - y)
      const c = parte.getContext('2d')
      c.fillStyle = '#fff'; c.fillRect(0, 0, parte.width, parte.height); c.drawImage(lienzo, 0, -y)
      if (y) pdf.addPage()
      pdf.addImage(parte.toDataURL('image/jpeg', 0.92), 'JPEG', m, m, w, (parte.height * w) / parte.width)
    }
    await guardarArchivo(pdf.output('blob'), nombre)
  } finally {
    root.classList.remove('exporting'); if (oscuro) root.classList.add('dark')
  }
}
