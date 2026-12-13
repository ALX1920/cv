# CV — Alejandro Martínez

Sitio de una sola página con el currículum profesional de Alejandro Martínez.

## Estructura

```
cv/
├── index.html                  # Documento HTML completo (head + body)
├── 404.html                    # Página de error para GitHub Pages
├── robots.txt / sitemap.xml    # SEO
├── .well-known/security.txt    # Contacto para reportar vulnerabilidades (RFC 9116)
├── img/
│   ├── perfil-200/400.webp     # Foto de perfil (srcset 1x/2x)
│   ├── perfil-400.jpg          # Respaldo para navegadores sin WebP
│   ├── logo-84.webp / .png     # Logo del encabezado (2x de 42 px)
│   └── og-image.jpg            # Vista previa para redes (1200×630)
├── scripts/
│   └── script.js               # Anti-iframe, copiar contacto, compartir, PDF, año (sin globales)
├── styles/
│   ├── main.css                # Todos los estilos de pantalla (tokens → layout → componentes)
│   └── components/
│       └── print.css           # Estilos para imprimir / guardar como PDF
├── .github/
│   ├── workflows/calidad.yml   # Revisiones y despliegue (ver abajo)
│   └── dependabot.yml          # Actualiza las acciones fijadas por SHA
└── CNAME
```

Los estilos de pantalla viven en un solo archivo (`main.css`, dividido en
secciones) para que solo haya una petición que bloquee el render.
`print.css` se carga con `media="print"`, así no bloquea la pantalla.

## Seguridad

GitHub Pages no permite configurar cabeceras HTTP, por lo que la política
CSP y la `referrer` policy se declaran con `<meta>` en el `<head>`. La CSP
solo permite recursos del propio dominio, así que no se deben agregar
estilos ni scripts en línea. Además:

- **Trusted Types** (`require-trusted-types-for 'script'`): el JS no puede
  usar `innerHTML` ni APIs similares; usa siempre `textContent` y
  `createElement`.
- **Anti-clickjacking**: como `frame-ancestors` no funciona desde `<meta>`,
  `script.js` oculta el contenido si la página se carga dentro de un iframe.
  Limitación conocida: un iframe con `sandbox` sin `allow-scripts` impide que
  el script corra. La solución completa requiere cabeceras HTTP reales
  (por ejemplo, Cloudflare Pages). El riesgo es bajo porque la página no
  tiene acciones sensibles.
- **CSP con `default-src 'none'`**: solo se permite lo que el sitio usa
  (scripts, estilos, imágenes y manifest del propio dominio).
  `connect-src 'self'` se mantiene porque Lighthouse descarga `robots.txt`
  desde la página; sin él, la auditoría de SEO falla aunque el archivo exista.
- **Rama `main` protegida** contra force-push y borrado.

Recuerda renovar la fecha `Expires` de `security.txt` cada año.

## Integración continua y despliegue

`.github/workflows/calidad.yml` corre en cada push, en cada pull request y
cada lunes:

- **html-validate** (versión fija) — HTML válido y accesible (`.htmlvalidate.json`).
- **Guardia de CSP** — falla si alguien agrega `style=""`, `onclick=""`,
  `<style>` o `<script>` en línea, que la CSP bloquearía.
- **URLs propias** — comprueba que `og:image`, el sitemap y `security.txt`
  apunten a archivos que existen.
- **lychee** — enlaces rotos (LinkedIn se excluye porque bloquea bots).
- **Lighthouse** — accesibilidad, buenas prácticas y SEO ≥ 90; rendimiento
  ≥ 90 como aviso (`lighthouserc.json`). Corre 3 veces y usa una lentitud de
  CPU de 2× porque los servidores de GitHub ya son más lentos de lo que
  Lighthouse asume.
- **Despliegue** — solo en push a `main` y solo si todo lo anterior pasa.
  Publica en GitHub Pages una carpeta `_site` con los archivos del sitio
  (sin README ni configuración) y pone en el sitemap la fecha real del
  último commit.

Las acciones están fijadas por SHA para evitar ataques a la cadena de
suministro, y Dependabot abre un PR semanal para actualizarlas.

> GitHub Pages debe estar configurado con **Source: GitHub Actions**
> (Settings → Pages). El dominio personalizado se configura ahí mismo; el
> archivo `CNAME` se conserva solo como referencia.

Para validar el HTML en local:

```bash
npx html-validate@9.7.2 index.html 404.html
```

## Tecnologías

- HTML5 semántico
- CSS modular con variables (custom properties)
- JavaScript vanilla (Clipboard API, Web Share API)

## Despliegue

El sitio se publica mediante GitHub Pages desde la rama principal
(dominio configurado en `CNAME`).
