# Mi Agenda

Agenda personal en español: PWA (funciona sin internet) y app Android (Capacitor).

## Subir a GitHub y publicar la web
1. Crea un repositorio y sube **el contenido** de esta carpeta a la rama `main`, incluida la carpeta oculta `.github`. Con Git:
   `git init -b main && git add . && git commit -m "Mi Agenda" && git remote add origin URL_DE_TU_REPO && git push -u origin main`
2. En el repositorio: Settings → Pages → Source → **GitHub Actions**.
3. En la pestaña Actions, ejecuta "Publicar PWA en GitHub Pages" si no se inició solo.
4. Abre la dirección publicada y elige "Instalar app" o "Añadir a pantalla de inicio".

## Android
- **Sin Android Studio:** Actions → "Compilar APK" → descarga el archivo `mi-agenda-apk` (APK de prueba).
- **Con Android Studio:** instala Node 22 o superior, ejecuta `npm install` y `npm run android`, y abre la carpeta `android`.

El APK de prueba sirve para instalarlo tú. Para Google Play hace falta firmarlo (Build → Generate Signed Bundle).
Cada compilación de prueba en GitHub usa una firma distinta: exporta un respaldo antes de desinstalar para actualizar.

## Desarrollo
`npm install`, luego `npm run dev`.

## Diferencias con el documento original
- React + Vite en lugar de TanStack Start y Cloudflare, para que funcione en GitHub Pages y dentro de Android.
- Perfiles locales sin contraseña en lugar de cuentas (correo, Google, código y segundo factor requieren un servidor).
- Componentes propios con Tailwind en lugar de shadcn/ui.
- Las rutas usan `#` (por ejemplo `#/fechas`).
