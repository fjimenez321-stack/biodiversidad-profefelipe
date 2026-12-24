// Dibuja la repisa de tazones. Uso: <ul class="repisa" data-raiz="../" data-actual="ranita"></ul>
document.querySelectorAll(".repisa").forEach((ul) => {
  const raiz = ul.dataset.raiz || "";
  ul.innerHTML = window.ESPECIES.filter((e) => e.carpeta !== ul.dataset.actual).map((e) => {
    const tazon = `<svg viewBox="0 0 220 190" aria-hidden="true">
      <path d="M168 62c44-8 48 72-4 74" fill="none" stroke="#f4f8f8" stroke-width="15"/>
      <path d="M168 62c44-8 48 72-4 74" fill="none" stroke="#1d3c8b" stroke-width="3" transform="translate(7 0)"/>
      <path d="M26 28h146l-5 148q-1 14-15 14H46q-14 0-15-14z" fill="#f4f8f8"/>
      <path d="M150 28h22l-5 148q-1 14-15 14h-14q12-2 12-14z" fill="#d5e3e6"/>
      <rect x="20" y="20" width="158" height="12" rx="6" fill="#1d3c8b"/>
      <image href="${raiz}base/arte/${e.arte}" x="42" y="48" width="112" height="126"/></svg>`;
    const dentro = `${tazon}<span class="tabla"></span><span class="nombre">${e.nombre}${e.lista ? "" : "<small>En preparación</small>"}</span>`;
    return e.lista
      ? `<li><a class="puesto" href="${raiz}${e.carpeta}/">${dentro}</a></li>`
      : `<li class="pendiente"><span class="puesto">${dentro}</span></li>`;
  }).join("");
});
