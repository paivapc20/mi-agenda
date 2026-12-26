import { valida, sumar, hoy } from './dates'

export function eventos(d) {
  const out = []
  const add = (id, fecha, titulo, seccion, to, extra = {}) =>
    valida(fecha) && out.push({ id, fecha, titulo, seccion, to, hora: '', detalle: '', hecho: false, ...extra })
  d.fechas.forEach((f) => add(f.id, f.fecha, f.titulo || f.tipo, 'Fechas especiales', '/fechas', { detalle: f.tema }))
  for (const [ag, ruta] of [['agenda1', '/agenda-1'], ['agenda2', '/agenda-2']])
    for (const [k, q] of Object.entries(d[ag])) add(ag + k, q.fecha, `Reunión de ancianos · ${q.trimestre}`, 'Agenda', ruta)
  const v = d.visita
  add('visita', v.fecha, 'Visita del superintendente de circuito', 'Visita', '/visita', { detalle: v.superintendente })
  const tablas = { reuniones: ['Reunión de la visita', 'reunion'], lugares: ['Servicio del campo', 'direccion'], estudios: ['Estudio con el superintendente', 'publicador'],
    estudiosEsposa: ['Estudio con la esposa del superintendente', 'publicador'], estimulo: ['Visita de estímulo', 'acompanante'], almuerzos: ['Arreglo de almuerzo', 'anfitrion'] }
  for (const [k, [titulo, det]] of Object.entries(tablas))
    v[k].forEach((r) => add(r.id, r.dia, titulo, 'Visita', '/visita', { hora: r.hora, detalle: r[det] }))
  const o = d.organigrama
  add('organigrama', o.fecha, o.titulo || 'Conmemoración', 'Organigrama', '/organigrama', { hora: o.hora })
  d.metas.asignaciones.forEach((a) => add(a.id, a.fecha, `Discurso público${a.congregacion ? ' · ' + a.congregacion : ''}`, 'Discursos', '/metas', { hora: a.hora }))
  d.metas.metas.forEach((m) => add(m.id, m.fecha, m.texto || 'Meta personal', 'Mis metas', '/metas', { hecho: m.cumplida }))
  for (const [fecha, dia] of Object.entries(d.dias))
    dia.actividades.filter((a) => a.texto.trim()).forEach((a) =>
      add(a.id, fecha, a.texto, a.tipo, `/dia/${fecha}`, { hora: a.hora, detalle: dia.nota, hecho: a.hecho, propio: true }))
  return out.sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora))
}
export const porFecha = (ev) => ev.reduce((m, e) => ((m[e.fecha] ||= []).push(e), m), {})
export const proximos = (ev, dias = 7) => { const a = hoy(), b = sumar(a, dias); return ev.filter((e) => e.fecha >= a && e.fecha <= b) }
