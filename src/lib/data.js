export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
export const TIPOS_FECHA = ['Asamblea de circuito','Asamblea regional','Otras campañas','Escuela de precursores','Visita del superintendente','Conmemoración','Otra fecha']
export const TIPOS_ACT = ['Cita','Trámite','Personal','Reunión','Otro']
const ROLES = ['Presidente discurso especial','Presidente conmemoración','Orador discurso especial','Orador conmemoración','Oración del pan','Oración del vino','Pasar el pan','Pasar el vino','Hacer el pan','Conseguir vino','Acomodadores','Mantenimiento','Plataforma y decoración','Sillas','Sonido']
const REUNIONES = ['Reunión de entre semana','Reunión de fin de semana','Reunión con los precursores','Reunión con ancianos y siervos ministeriales']

export const NUEVA = {
  fecha: () => ({ id: uid(), tipo: 'Otra fecha', titulo: '', tema: '', fecha: '' }),
  punto: () => ({ id: uid(), texto: '' }),
  prioritario: () => ({ id: uid(), texto: '', quien: '', hecho: false }),
  reuniones: () => ({ id: uid(), dia: '', hora: '', reunion: '' }),
  lugares: () => ({ id: uid(), dia: '', hora: '', direccion: '', territorio: '' }),
  estudios: () => ({ id: uid(), dia: '', hora: '', publicador: '', lugar: '', publicacion: '' }),
  estimulo: () => ({ id: uid(), dia: '', hora: '', acompanante: '', lugar: '', telefono: '' }),
  almuerzos: () => ({ id: uid(), dia: '', hora: '', anfitrion: '', direccion: '', telefono: '' }),
  rol: () => ({ id: uid(), rol: '', nombre: '', telefono: '' }),
  meta: () => ({ id: uid(), texto: '', fecha: '', cumplida: false }),
  asignacion: () => ({ id: uid(), fecha: '', hora: '', congregacion: '', numero: '', telefono: '', direccion: '' }),
  actividad: () => ({ id: uid(), hora: '', texto: '', tipo: 'Cita', hecho: false }),
}
NUEVA.estudiosEsposa = NUEVA.estudios
const n = (k, f) => Array.from({ length: k }, f)
const trimestre = (nombre) => ({ trimestre: nombre, fecha: '', considerar: n(5, NUEVA.punto), acordados: n(5, NUEVA.punto), prioritarios: n(5, NUEVA.prioritario) })

export function porDefecto() {
  const f = (tipo, titulo = tipo) => ({ id: uid(), tipo, titulo, tema: '', fecha: '' })
  return {
    version: 1,
    settings: { theme: 'system', notifyInApp: true, notifyBrowser: false },
    fechas: [f('Asamblea de circuito'), f('Asamblea de circuito'), f('Asamblea regional'), f('Otras campañas'), f('Escuela de precursores'),
      f('Visita del superintendente', '1 Visita superintendente'), f('Visita del superintendente', '2 Visita superintendente')],
    agenda1: { q1: trimestre('1er trimestre'), q2: trimestre('2do trimestre') },
    agenda2: { q3: trimestre('3er trimestre'), q4: trimestre('4to trimestre') },
    visita: {
      superintendente: '', fecha: '', notas: '',
      reuniones: REUNIONES.map((reunion) => ({ ...NUEVA.reuniones(), reunion })),
      lugares: n(5, NUEVA.lugares), lugaresNota: '',
      estudios: n(5, NUEVA.estudios), estudiosNota: '',
      estudiosEsposa: n(5, NUEVA.estudios), estudiosEsposaNota: '',
      estimulo: n(4, NUEVA.estimulo), almuerzos: n(5, NUEVA.almuerzos), almuerzosNota: '',
    },
    organigrama: { titulo: 'Conmemoración', fecha: '', hora: '', roles: ROLES.map((rol) => ({ ...NUEVA.rol(), rol })) },
    metas: { metas: n(3, NUEVA.meta), asignaciones: n(3, NUEVA.asignacion) },
    dias: {},
  }
}

const esObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
const lista = (v, plantilla) => v.filter(esObj).map((x) => ({ ...merge(plantilla(), x), id: typeof x.id === 'string' && x.id ? x.id : uid() }))
const PLANTILLA = { fechas: 'fecha', considerar: 'punto', acordados: 'punto', prioritarios: 'prioritario', roles: 'rol', metas: 'meta', asignaciones: 'asignacion', actividades: 'actividad' }

function merge(def, val) {
  const out = { ...def }
  if (!esObj(val)) return out
  for (const k of Object.keys(def)) {
    const d = def[k], v = val[k]
    if (Array.isArray(d)) { if (Array.isArray(v)) out[k] = lista(v, NUEVA[PLANTILLA[k] || k]) }
    else if (esObj(d)) out[k] = merge(d, v)
    else if (typeof v === typeof d) out[k] = v
  }
  return out
}

export function normalizar(raw) {
  const out = merge(porDefecto(), raw)
  out.dias = {}
  if (esObj(raw?.dias)) for (const [k, v] of Object.entries(raw.dias))
    if (/^\d{4}-\d{2}-\d{2}$/.test(k) && esObj(v))
      out.dias[k] = { nota: typeof v.nota === 'string' ? v.nota : '', actividades: Array.isArray(v.actividades) ? lista(v.actividades, NUEVA.actividad) : [] }
  return out
}
