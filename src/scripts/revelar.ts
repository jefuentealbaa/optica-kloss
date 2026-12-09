// Apariciones al bajar por la página.
// - Títulos de sección: suben palabra por palabra desde detrás de una línea invisible.
// - Bloques: suben, se enfocan y aparecen, en cascada cuando son hermanos.
// Sin JS o con movimiento reducido todo queda visible desde el inicio.

const BLOQUES = [
  '.revela',
  '.lead',
  '.labs__cabeza p',
  '.armazones__cabeza p',
  '.carta',
  '.precio',
  '.examen__texto .boton',
  '.sim__tabs',
  '.sim__desc',
  '.sim__escena',
  '.cristales__lista > li',
  '.lupa',
  '.labs__marquesina',
  '.suc__paneles > .panel',
  '.faq__lista details',
  '.pie__cierre .boton',
  '.pie__grilla > *',
].join(',');

const TITULOS = 'main section:not(.hero) h2, .armazones__cabeza h3, .pie__frase';

// Envuelve cada palabra en <span class="palabra"><span>…</span></span>, respetando <em> y otras etiquetas
function partirPalabras(el: Element, contador = { n: 0 }) {
  for (const nodo of [...el.childNodes]) {
    if (nodo.nodeType === Node.TEXT_NODE) {
      const partes = (nodo.textContent ?? '').split(/(\s+)/);
      const frag = document.createDocumentFragment();
      for (const parte of partes) {
        if (!parte) continue;
        if (/^\s+$/.test(parte)) {
          frag.append(parte);
          continue;
        }
        const caja = document.createElement('span');
        caja.className = 'palabra';
        const dentro = document.createElement('span');
        dentro.textContent = parte;
        dentro.style.setProperty('--p', String(contador.n++));
        caja.append(dentro);
        frag.append(caja);
      }
      nodo.replaceWith(frag);
    } else if (nodo.nodeType === Node.ELEMENT_NODE) {
      partirPalabras(nodo as Element, contador);
    }
  }
}

const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (quieto || !('IntersectionObserver' in window)) {
  document.querySelectorAll('.revela').forEach((el) => el.classList.add('visible'));
} else {
  const io = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          io.unobserve(e.target);
        }
      }
    },
    { rootMargin: '0px 0px -12% 0px' },
  );

  const fuera = (el: Element) => el.closest('.hero, dialog, header, .menu, .movil');

  document.querySelectorAll(TITULOS).forEach((t) => {
    if (fuera(t)) return;
    partirPalabras(t);
    t.classList.add('titulo-revela');
    io.observe(t);
  });

  // Orden en cascada: posición entre los hermanos que también aparecen
  const orden = new Map<Element, number>();
  document.querySelectorAll(BLOQUES).forEach((el) => {
    if (fuera(el)) return;
    el.classList.add('revela');
    const padre = el.parentElement!;
    const n = orden.get(padre) ?? 0;
    orden.set(padre, n + 1);
    (el as HTMLElement).style.setProperty('--orden', String(Math.min(n, 6)));
    io.observe(el);
  });
}
