# BYTE · sitio web en Angular

## Ejecutar
```bash
npm install
npm start          # http://localhost:4200
npm run build      # salida en dist/byte-web/browser
```
Requiere Node 20.19+ (o 22) y npm.

## Estructura
- `src/app/data/*.json`: contenido extraído del sitio original (páginas, menú, pie, home, prefijos telefónicos). Es la fuente de verdad del contenido.
- `src/app/models.ts` y `content.ts`: tipos y acceso a los datos.
- `src/app/layout/`: cabecera (menú móvil accesible, mega menú, buscador, ES/EN) y pie.
- `src/app/pages/`: `home`, `page` (renderiza cualquier página de solución/industria/legal), `blocks`, `contact-form`, `thanks`.
- `src/app/app.routes.ts`: una ruta por página, con las mismas URL del sitio original.
- `public/assets/`: logos e imágenes originales.

## Formulario de contacto
Valida en el cliente y, si todo es válido, hace el POST nativo al `action` original (`https://www.bytesw.com/gracias/` o `/en/thank-you/`) con los mismos nombres de campo.

`src/index.html` también incluye un formulario estático oculto para que Netlify Forms detecte el formulario. Esto no cambia el destino del POST actual: si se quiere recibir los envíos con Netlify Forms, hay que adaptar la integración del formulario real. Si no se usará Netlify Forms, se puede quitar el formulario estático.

## Publicar
El build genera el sitio estático en `dist/byte-web/browser`. Se incluyen configuraciones para Netlify (`netlify.toml`) y Vercel (`vercel.json`), con fallback a `index.html` para las rutas de Angular.

Antes de reemplazar el sitio en producción:
- Confirmar el destino de los formularios. Actualmente hacen POST a `https://www.bytesw.com/gracias/` y `/en/thank-you/`; esos endpoints deben seguir funcionando o reemplazarse por el receptor del hosting.
- Probar el formulario y revisar el mensaje de confirmación en `/gracias` y `/en/thank-you`.
- Restringir el token público de Mapbox para incluir el dominio de producción.
- Probar en el hosting elegido la navegación directa y recarga de rutas, el formulario y sus páginas de agradecimiento.

## Mapas (Mapbox) en /nosotros
El token público de Mapbox ya está configurado en `src/environments/environment.development.ts` y `src/environments/environment.ts`; Angular usa el primero en desarrollo y el segundo para el build de producción. Al estar en el navegador, debe restringirse por URL en Mapbox (localhost y el dominio de producción). Nunca use un token secreto (`sk.…`).

El CSS y los archivos del worker de Mapbox se configuran desde `angular.json`. Sin token, las tarjetas muestran un enlace «Ver en el mapa» (OpenStreetMap) y la consola avisa.
