import { Capacitor } from '@capacitor/core'
import { LocalNotifications } from '@capacitor/local-notifications'
import { hoy } from './dates'

const nativo = () => Capacitor.isNativePlatform()

export async function pedirPermiso() {
  if (nativo()) return (await LocalNotifications.requestPermissions()).display === 'granted' ? 'ok' : 'denegado'
  if (!('Notification' in window)) return 'sin-soporte'
  return (await Notification.requestPermission()) === 'granted' ? 'ok' : 'denegado'
}

export async function avisarHoy(evs, clave) {
  const marca = `${clave}:aviso`, fecha = hoy()
  const lista = evs.filter((e) => e.fecha === fecha && !e.hecho)
  if (!lista.length || localStorage.getItem(marca) === fecha) return
  const body = lista.map((e) => `${e.hora ? e.hora + ' · ' : ''}${e.titulo}`).join('\n')
  try {
    if (nativo()) {
      if ((await LocalNotifications.checkPermissions()).display !== 'granted') return
      await LocalNotifications.schedule({ notifications: [{ id: 1, title: 'Hoy en Mi Agenda', body, largeBody: body }] })
    } else {
      if (!('Notification' in window) || Notification.permission !== 'granted') return
      const reg = await navigator.serviceWorker?.getRegistration()
      if (reg) await reg.showNotification('Hoy en Mi Agenda', { body, icon: 'icon-192.png' })
      else new Notification('Hoy en Mi Agenda', { body })
    }
    localStorage.setItem(marca, fecha)
  } catch { /* el dispositivo no permite avisos */ }
}
