# CV — Alejandro Martínez

Sitio de una sola página con el currículum profesional de Alejandro Martínez.

## Estructura

```
cv/
├── index.html                  # Documento HTML completo (head + body)
├── 404.html                    # Página de error para GitHub Pages
├── robots.txt / sitemap.xml    # SEO
├── .well-known/security.txt    # Contacto para reportar vulnerabilidades (RFC 9116)
├── .nojekyll                   # Evita que Jekyll ignore .well-known/
├── img/
│   ├── perfil-200/400.webp     # Foto de perfil (srcset 1x/2x)
│   ├── perfil-400.jpg          # Respaldo para navegadores sin WebP
│   ├── logo-84.webp / .png     # Logo del encabezado (2x de 42 px)
│   └── og-image.jpg            # Vista previa para redes (1200×630)
├── scripts/
│   └── script.js               # Anti-iframe, copiar contacto, compartir, PDF, año
├── styles/
│   ├── main.css                # Todos los estilos de pantalla (tokens → layout → componentes)
│   └── components/
│       └── print.css           # Estilos para imprimir / guardar como PDF
├── .github/workflows/          # CI de calidad (ver abajo)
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
- **Rama `main` protegida** contra force-push y borrado.

Recuerda renovar la fecha `Expires` de `security.txt` cada año.

## Integración continua

`.github/workflows/calidad.yml` corre en cada push, en cada pull request y
cada lunes:

- **html-validate** — HTML válido y accesible (`.htmlvalidate.json`).
- **lychee** — enlaces rotos (LinkedIn se excluye porque bloquea bots).
- **Lighthouse** — accesibilidad, buenas prácticas y SEO ≥ 90; rendimiento
  ≥ 90 como aviso (`lighthouserc.json`). Corre 3 veces y usa una lentitud de
  CPU de 2× porque los servidores de GitHub ya son más lentos de lo que
  Lighthouse asume.

Las acciones están fijadas por SHA para evitar ataques a la cadena de
suministro. El workflow no despliega nada: GitHub Pages sigue publicando
desde `main`.

Para validar el HTML en local:

```bash
npx html-validate index.html 404.html
```

## Tecnologías

- HTML5 semántico
- CSS modular con variables (custom properties)
- JavaScript vanilla (Clipboard API, Web Share API)

## Despliegue

El sitio se publica mediante GitHub Pages desde la rama principal
(dominio configurado en `CNAME`).
