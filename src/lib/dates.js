export const MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre']
export const DIAS = ['domingo','lunes','martes','miércoles','jueves','viernes','sábado']
export const INICIALES = ['L','M','M','J','V','S','D']
const p = (n) => String(n).padStart(2, '0')
export const iso = (d) => `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
export const parse = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12) }
export const valida = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && iso(parse(s)) === s
export const hoy = () => iso(new Date())
export const sumar = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d) }
export const diaSemana = (s) => valida(s) ? DIAS[parse(s).getDay()] : ''
export const larga = (s) => { const d = parse(s); return `${DIAS[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}` }
export const corta = (s) => { const d = parse(s); return `${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)} ${d.getFullYear()}` }
export const celdas = (y, m) => [
  ...Array((new Date(y, m, 1).getDay() + 6) % 7).fill(null),
  ...Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => iso(new Date(y, m, i + 1, 12))),
]
