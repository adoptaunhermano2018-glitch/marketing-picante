# Marketing Picante

Sitio estático sin paso de compilación. Netlify publica la raíz del repositorio.

## Publicar
1. Sube esta carpeta a un repositorio de GitHub.
2. En Netlify: Add new site → Import from Git → elige el repo. Build command vacío, publish directory `.`
3. Cada commit en `main` se publica solo en 1-2 minutos.

## Editar contenido (solo archivos en `/content`)
- `biblioteca.json`: piezas por pilar (pilar, titulo, resumen, evidencia, accion; los debates llevan `opciones`).
- `plan.json`: días del plan.
- `herramientas.json`: preguntas, pesos y resultados de los diagnósticos.
- `ganchos.json`: plantillas del generador.
Cuida que el JSON sea válido (comas y comillas).

## Formulario de contacto
Netlify Forms lo detecta solo. Los mensajes aparecen en Netlify → Forms.

## Función opcional
`netlify/functions/votar.mjs` queda lista para conteo global de votos; para usarla, haz que el voto en `app.js` llame a `/.netlify/functions/votar`.
