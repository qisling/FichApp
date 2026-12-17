# FichApp

App Android para llenar la **Ficha Informativa de Concurrencia** y la **Ficha de Diligencias y Resultados**
y exportarlas a **Word** (la plantilla original rellenada, formato idéntico) y **PDF**.

## Cómo obtener el APK (gratis, con GitHub Actions)
1. Crea un repositorio nuevo en GitHub (por ejemplo `FichApp`).
2. Sube TODO el contenido de esta carpeta (incluida la carpeta oculta `.github`).
3. Ve a la pestaña **Actions**: se compila solo (unos 4–6 minutos).
4. Cuando termine, en **Releases** aparece `FichApp.apk`: descárgalo desde el teléfono e instálalo
   (Android pedirá permitir "instalar apps de origen desconocido").

Cada vez que subas cambios se genera una versión nueva que se instala encima sin perder las fichas
(el APK siempre se firma con la misma llave `app/fichapp.keystore`; no la borres).

## Dónde quedan los archivos
`Descargas/FichApp/` en el teléfono. Después de exportar aparecen los botones **Abrir** y **Compartir** (WhatsApp, correo, Drive…).

## Plantillas
Las fichas se generan desde tus Word originales, guardados dentro de `app/src/main/assets/js/templates.js`.
Las fichas llenadas se guardan solo en el teléfono (Ajustes → Respaldar para sacar copia).
