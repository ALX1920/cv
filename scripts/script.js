/* ============================================================
   0. PROTECCIÓN CONTRA CLICKJACKING
   GitHub Pages no permite enviar X-Frame-Options ni la directiva
   CSP frame-ancestors (no funciona desde <meta>). Si la página se
   carga dentro de un iframe de otro sitio, se oculta el contenido
   y solo se muestra un enlace para abrir el CV en su propia pestaña.
============================================================ */
(function preventFraming() {
    let framed;
    try {
        framed = window.self !== window.top;
    } catch {
        framed = true; // Acceder a window.top puede lanzar error si es de otro origen
    }
    if (!framed) return;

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
})();

/* ============================================================
   UTILIDADES
============================================================ */
const FEEDBACK_MS = 1500;
const statusEl = document.getElementById('status');

/** Anuncia un mensaje a lectores de pantalla (región role="status"). */
function announce(message) {
    if (!statusEl) return;
    statusEl.textContent = '';
    // Pequeño retraso para que el lector detecte el cambio aunque el texto se repita
    requestAnimationFrame(() => (statusEl.textContent = message));
}

/**
 * Cambia temporalmente el texto de un botón y lo restaura después.
 * Guarda el texto original una sola vez, así los clics repetidos
 * no pueden "atrapar" el mensaje temporal como si fuera el original.
 */
function flashLabel(btn, message) {
    if (!btn.dataset.label) btn.dataset.label = btn.textContent.trim();

    clearTimeout(Number(btn.dataset.timer));
    btn.textContent = message;
    btn.dataset.copied = 'true';

    btn.dataset.timer = String(
        setTimeout(() => {
            btn.textContent = btn.dataset.label;
            delete btn.dataset.copied;
            delete btn.dataset.timer;
        }, FEEDBACK_MS)
    );
}

async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return;
    }
    // Respaldo para navegadores sin Clipboard API
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    if (!ok) throw new Error('execCommand("copy") falló');
}

/* ============================================================
   1. COPIAR DATOS DE CONTACTO AL PORTAPAPELES
============================================================ */
document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
        const value = btn.dataset.copy;

        try {
            await copyText(value);
            flashLabel(btn, 'Copiado ✓');
            announce(`${value} copiado al portapapeles`);
        } catch (err) {
            console.warn('No se pudo copiar automáticamente:', err);
            flashLabel(btn, 'No se pudo copiar');
            announce(`No se pudo copiar. Cópialo manualmente: ${value}`);
        }
    });
});

/* ============================================================
   2. COMPARTIR CV (Web Share API con respaldo a portapapeles)
============================================================ */
const shareBtn = document.getElementById('shareBtn');

if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
        const shareData = {
            title: 'CV de Alejandro Martínez',
            text: 'Te comparto el CV de Alejandro Martínez.',
            url: document.querySelector('link[rel="canonical"]')?.href || window.location.href
        };

        if (navigator.share) {
            try {
                await navigator.share(shareData);
            } catch (err) {
                // El usuario canceló el diálogo de compartir; no es un error real
                if (err.name !== 'AbortError') console.warn(err);
            }
            return;
        }

        try {
            await copyText(shareData.url);
            flashLabel(shareBtn, 'Enlace copiado ✓');
            announce('Enlace del CV copiado al portapapeles');
        } catch {
            flashLabel(shareBtn, 'No se pudo copiar');
            announce(`Copia este enlace para compartirlo: ${shareData.url}`);
        }
    });
}

/* ============================================================
   3. GUARDAR COMO PDF (diálogo de impresión del navegador)
============================================================ */
const printBtn = document.getElementById('printBtn');
if (printBtn) {
    printBtn.addEventListener('click', () => window.print());
}

/* ============================================================
   4. AÑO ACTUAL EN EL FOOTER
============================================================ */
const yearEl = document.getElementById('year');
if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
}
