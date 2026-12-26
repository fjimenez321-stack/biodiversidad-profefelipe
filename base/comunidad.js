// Buscador de viveros y comunidades.
(() => {
  const f = document.getElementById("filtros"), cajas = { vivero: "viveros", grupo: "grupos", red: "redes" };
  const plano = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const nodo = (tag, attrs = {}, ...hijos) => { const n = Object.assign(document.createElement(tag), attrs); n.append(...hijos); return n; };
  const filas = window.COMUNIDAD.map((c) => {
    const li = nodo("li", {}, nodo("h3", { textContent: c.nombre }), nodo("p", { className: "datos-fila", textContent: `${c.lugar}. Dato de ${c.dato}.` }), nodo("p", { textContent: c.texto }),
      nodo("p", { className: "enlaces" }, ...c.enlaces.map(([t, h]) => nodo("a", { href: h, textContent: t }))));
    document.getElementById(cajas[c.tipo]).append(li);
    return { c, li, t: plano(`${c.nombre} ${c.lugar} ${c.texto}`) };
  });
  const filtrar = () => {
    const q = plano(f.q.value.trim());
    let n = 0;
    filas.forEach(({ c, li, t }) => { const si = (!q || t.includes(q)) && (!f.zona.value || c.zona === f.zona.value); li.hidden = !si; n += si; });
    Object.values(cajas).forEach((id) => { const u = document.getElementById(id); u.closest("section").hidden = !u.querySelector("li:not([hidden])"); });
    document.getElementById("cuenta").textContent = n ? `${n} ${n === 1 ? "resultado" : "resultados"}` : "Nada coincide todavía. Prueba con otra zona o con menos palabras.";
  };
  f.oninput = filtrar; f.onsubmit = (e) => e.preventDefault();
  filtrar();
})();
