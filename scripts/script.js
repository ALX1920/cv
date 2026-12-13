/* ============================================================
   SCRIPT.JS — Mejoras progresivas del CV
   La página funciona completa sin JavaScript; esto solo añade:
     0. Protección contra clickjacking
     1. Copiar correo / teléfono
     2. Compartir el CV
     3. Guardar como PDF
     4. Año actual en el footer
   Todo vive dentro de una función para no crear variables globales.
   Por la CSP con Trusted Types, nunca usar innerHTML: solo
   textContent, createElement y similares.
============================================================ */
(() => {
    'use strict';

    /* ========================================================
       0. PROTECCIÓN CONTRA CLICKJACKING
       GitHub Pages no permite enviar X-Frame-Options ni la
       directiva CSP frame-ancestors (no funciona desde <meta>).
       Si la página se carga dentro de un iframe, se reemplaza el
       contenido por un enlace para abrir el CV en su propia pestaña.
       Limitación conocida: un iframe con sandbox sin allow-scripts
       impide que este código corra; eso solo se resuelve con
       cabeceras HTTP reales.
    ======================================================== */
    let framed;
    try {
        framed = window.self !== window.top;
    } catch {
        framed = true; // Acceder a window.top puede lanzar error si es de otro origen
    }

    if (framed) {
        const link = document.createElement('a');
        link.href = window.location.href;
        link.target = '_top';
        link.rel = 'noopener';
        link.className = 'btn btn--primary';
        link.textContent = 'Abrir el CV de Alejandro Martínez en una pestaña nueva';

        const wrapper = document.createElement('main');
        wrapper.className = 'container section not-found';
        wrapper.append(link);

        document.body.replaceChildren(wrapper);
        return; // No hay nada más que inicializar
    }

    /* ========================================================
       UTILIDADES
    ======================================================== */
    const FEEDBACK_MS = 1500;
    const statusEl = document.getElementById('status');

    /** Anuncia un mensaje a lectores de pantalla (región role="status"). */
    function announce(message) {
        if (!statusEl) return;
        statusEl.textContent = '';
        // Retraso de un frame para que el lector detecte el cambio aunque el texto se repita
        requestAnimationFrame(() => {
            statusEl.textContent = message;
        });
    }

    /**
     * Cambia temporalmente el texto de un botón y lo restaura después.
     * `state` ('success' | 'error') se refleja en data-state para el CSS.
     * El texto original se guarda una sola vez, así los clics repetidos
     * no pueden "atrapar" el mensaje temporal como si fuera el original.
     */
    function flashLabel(btn, message, state) {
        if (!btn.dataset.label) btn.dataset.label = btn.textContent.trim();

        clearTimeout(Number(btn.dataset.timer));
        btn.textContent = message;
        btn.dataset.state = state;

        btn.dataset.timer = String(
            setTimeout(() => {
                btn.textContent = btn.dataset.label;
                delete btn.dataset.state;
                delete btn.dataset.timer;
            }, FEEDBACK_MS)
        );
    }

    /** Respaldo con execCommand para navegadores sin Clipboard API o sin permiso. */
    function legacyCopy(text) {
        const previousFocus = document.activeElement;
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.setAttribute('aria-hidden', 'true');
        area.style.position = 'fixed';
        area.style.top = '0';
        area.style.opacity = '0';
        area.style.fontSize = '16px'; // Evita el zoom automático de iOS
        document.body.append(area);

        area.select();
        area.setSelectionRange(0, text.length); // iOS no selecciona solo con select()
        let ok = false;
        try {
            ok = document.execCommand('copy');
        } finally {
            area.remove();
            // Devuelve el foco al botón para no perder la posición del teclado
            if (previousFocus instanceof HTMLElement) previousFocus.focus();
        }
        if (!ok) throw new Error('execCommand("copy") falló');
    }

    async function copyText(text) {
        if (navigator.clipboard && window.isSecureContext) {
            try {
                await navigator.clipboard.writeText(text);
                return;
            } catch (err) {
                // Permiso denegado o pestaña sin foco: se intenta el método antiguo
                console.warn('Clipboard API rechazó la copia, usando respaldo:', err);
            }
        }
        legacyCopy(text);
    }

    /* ========================================================
       1. COPIAR DATOS DE CONTACTO AL PORTAPAPELES
    ======================================================== */
    document.querySelectorAll('[data-copy]').forEach((btn) => {
        btn.addEventListener('click', async () => {
            const value = btn.dataset.copy;

            try {
                await copyText(value);
                flashLabel(btn, 'Copiado ✓', 'success');
                announce(`${value} copiado al portapapeles`);
            } catch (err) {
                console.warn('No se pudo copiar:', err);
                flashLabel(btn, 'No se pudo copiar', 'error');
                announce(`No se pudo copiar. Cópialo manualmente: ${value}`);
            }
        });
    });

    /* ========================================================
       2. COMPARTIR CV (Web Share API con respaldo a portapapeles)
    ======================================================== */
    const shareBtn = document.getElementById('shareBtn');

    if (shareBtn) {
        shareBtn.addEventListener('click', async () => {
            const url = document.querySelector('link[rel="canonical"]')?.href || window.location.href;
            const shareData = {
                title: 'CV de Alejandro Martínez',
                text: 'Te comparto el CV de Alejandro Martínez.',
                url
            };

            if (navigator.share && (!navigator.canShare || navigator.canShare(shareData))) {
                try {
                    await navigator.share(shareData);
                    return;
                } catch (err) {
                    // El usuario canceló el diálogo: no es un error y no hay que hacer nada
                    if (err.name === 'AbortError') return;
                    // Cualquier otro error (p. ej. NotAllowedError): se copia el enlace
                    console.warn('Web Share falló, copiando el enlace:', err);
                }
            }

            try {
                await copyText(url);
                flashLabel(shareBtn, 'Enlace copiado ✓', 'success');
                announce('Enlace del CV copiado al portapapeles');
            } catch {
                flashLabel(shareBtn, 'No se pudo copiar', 'error');
                announce(`Copia este enlace para compartirlo: ${url}`);
            }
        });
    }

    /* ========================================================
       3. GUARDAR COMO PDF (diálogo de impresión del navegador)
    ======================================================== */
    document.getElementById('printBtn')?.addEventListener('click', () => window.print());

    /* ========================================================
       4. AÑO ACTUAL EN EL FOOTER
    ======================================================== */
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
