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
│   ├── perfil-400.webp / .jpg  # Foto de perfil optimizada (2x de 200 px)
│   └── og-image.jpg            # Vista previa para redes (1200×630)
├── scripts/
│   └── script.js               # Copiar contacto, compartir CV, guardar PDF, año
├── styles/
│   ├── palette.css             # Tokens de diseño (colores, radios, transiciones)
│   └── components/
│       ├── layout.css          # Reset, tipografía, layout general
│       ├── buttons.css         # Botones, chips
│       ├── cards.css           # Tarjetas de contenido y contacto
│       └── print.css           # Estilos para imprimir / guardar como PDF
└── CNAME
```

Las hojas de estilo se enlazan por separado desde `index.html` (en lugar de
`@import`) para que el navegador las descargue en paralelo. `print.css` se
carga con `media="print"`, así no bloquea el render en pantalla.

## Seguridad

GitHub Pages no permite configurar cabeceras HTTP, por lo que la política
CSP y la `referrer` policy se declaran con `<meta>` en el `<head>`. La CSP
solo permite recursos del propio dominio, así que no se deben agregar
estilos ni scripts en línea. Recuerda renovar la fecha `Expires` de
`security.txt` cada año.

## Tecnologías

- HTML5 semántico
- CSS modular con variables (custom properties)
- JavaScript vanilla (Clipboard API, Web Share API)

## Despliegue

El sitio se publica mediante GitHub Pages desde la rama principal
(dominio configurado en `CNAME`).
