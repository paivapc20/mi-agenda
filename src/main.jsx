import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import { Capacitor } from '@capacitor/core'
import { App as NativeApp } from '@capacitor/app'
import '@fontsource-variable/inter'
import '@fontsource-variable/fraunces'
import './index.css'
import App from './App'
import { AgendaProvider } from './lib/store'
import { UIProvider } from './components/ui'

createRoot(document.getElementById('root')).render(
  <HashRouter><AgendaProvider><UIProvider><App /></UIProvider></AgendaProvider></HashRouter>,
)
if (Capacitor.isNativePlatform()) {
  NativeApp.addListener('backButton', ({ canGoBack }) => (canGoBack ? history.back() : NativeApp.exitApp()))
} else if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js')
}
