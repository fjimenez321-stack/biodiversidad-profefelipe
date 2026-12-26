// Página de parques nacionales: mapa, buscador y fotos en vivo de lo que se ha registrado en cada parque.
(() => {
  const { PARQUES, REGIONES, ESPECIES, VISITA } = window;
  const f = document.getElementById("filtros"), lista = document.getElementById("lista"), atlas = document.getElementById("atlas");
  const plano = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const num = (n) => n.toLocaleString("es-CL");
  const nodo = (tag, attrs = {}, ...hijos) => { const n = Object.assign(document.createElement(tag), attrs); n.append(...hijos); return n; };
  const region = (id) => REGIONES.find((r) => r.id === id).nombre;
  const X = (lon) => (lon + 76) * 0.788 * 20, Y = (lat) => (-lat - 17) * 20;
  const LIBRE = ["cc0", "cc-by", "cc-by-sa"];

  REGIONES.filter((r) => PARQUES.some((p) => p.regiones.includes(r.id))).forEach((r) => f.region.add(new Option(r.nombre, r.id)));
  ESPECIES.filter((e) => PARQUES.some((p) => p.especies?.includes(e.carpeta))).sort((a, b) => a.nombre.localeCompare(b.nombre, "es")).forEach((e) => f.especie.add(new Option(e.nombre, e.carpeta)));
  const pre = new URLSearchParams(location.search);
  ["q", "region", "especie", "visita"].forEach((k) => { if (pre.get(k)) f[k].value = pre.get(k); });

  // Cada círculo mide según la superficie del parque. Los chicos se dibujan encima.
  atlas.innerHTML = `<svg viewBox="0 0 158 786" role="img" aria-label="Mapa de Chile con los parques nacionales. La lista de al lado tiene la misma información.">
    <g>${REGIONES.map((r) => `<path d="${r.d}"/>`).join("")}</g>
    <g class="parque-puntos">${PARQUES.filter((p) => p.lat).sort((a, b) => b.ha - a.ha).map((p) => `<circle data-p="${p.id}" cx="${X(p.lon).toFixed(1)}" cy="${Y(p.lat).toFixed(1)}" r="${Math.max(2.6, Math.sqrt(p.ha) / 95).toFixed(1)}"><title>${p.nombre}</title></circle>`).join("")}</g></svg>
    <p class="nota">Cada círculo es un parque. Mientras más grande, más superficie.</p>`;

  const vivo = async (p, caja) => {
    const base = `place_id=${p.inat}&quality_grade=research&locale=es-CL&preferred_place_id=7182`;
    const pedir = async (u) => { const r = await fetch("https://api.inaturalist.org/v2/observations" + u); if (!r.ok) throw r.status; return r.json(); };
    const nombre = (t) => t.preferred_common_name || t.name;
    const [c, o] = await Promise.all([
      pedir(`/species_counts?${base}&per_page=6&fields=(count:!t,taxon:(name:!t,preferred_common_name:!t))`),
      pedir(`?${base}&photo_license=${LIBRE}&per_page=20&order_by=votes&fields=(uri:!t,user:(login:!t,name:!t),taxon:(name:!t,preferred_common_name:!t),photos:(url:!t,license_code:!t))`)]);
    if (!c.total_results) { caja.replaceChildren(nodo("p", { className: "nota", textContent: "Aún no hay registros verificados aquí. Si vas, los tuyos pueden ser los primeros." })); return; }
    const vistos = new Set(), fotos = [];
    o.results.forEach((x) => {
      const h = x.photos.find((y) => LIBRE.includes(y.license_code));
      if (h && x.taxon && !vistos.has(x.taxon.name) && fotos.length < 6) { vistos.add(x.taxon.name); fotos.push({ x, h }); }
    });
    caja.replaceChildren(
      nodo("p", { textContent: `${c.total_results === 1 ? "1 especie registrada" : `${num(c.total_results)} especies registradas`}. Las más vistas: ${c.results.map((r) => nombre(r.taxon).toLowerCase()).join(", ")}.` }),
      ...(fotos.length ? [nodo("ul", { className: "fotos", tabIndex: 0, ariaLabel: `Fotos tomadas en ${p.nombre}, desliza hacia el lado` }, ...fotos.map(({ x, h }) => nodo("li", {}, nodo("figure", {},
        nodo("a", { href: x.uri }, nodo("img", { loading: "lazy", width: 500, height: 500, src: h.url.replace("/square.", "/medium."), alt: nombre(x.taxon) })),
        nodo("figcaption", {}, nodo("strong", { textContent: nombre(x.taxon) }), nodo("br"), `${x.user?.name || x.user?.login || "Autor en iNaturalist"}, ${h.license_code === "cc0" ? "CC0" : h.license_code.toUpperCase().replace("CC-", "CC ")}`)))))] : []));
  };

  // Cómo visitar cada parque. Los datos están en parques-visita.js, con la fecha en que se revisaron.
  const ESTADO = { entrada: "Con entrada", gratis: "Entrada gratis", registro: "Con registro al llegar", permiso: "Solo con autorización", cerrado: "No recibe visitas", consultar: "Pregunta antes de ir" };
  const visita = (p) => {
    const v = VISITA[p.id], dl = nodo("dl", { className: "visita" });
    const fila = (t, x) => { const l = [].concat(x || []); if (l.length) dl.append(nodo("dt", { textContent: t }), ...l.map((y) => nodo("dd", {}, ...[].concat(y)))); };
    const pesos = (n) => `$${num(n).replace(/^(\d)(\d{3})$/, "$1.$2")}`;
    fila("Horario", v.horario);
    fila("Último ingreso", v.ultimo && v.ultimo[0].toUpperCase() + v.ultimo.slice(1) + ".");
    fila("Costo", v.precio ? `${pesos(v.precio)} por adulto chileno${v.extranjero ? ` y ${pesos(v.extranjero)} por adulto extranjero` : ""}, tarifa ${v.anio || 2026}.${v.anio ? "" : " En 2027 se reajusta."}` : v.estado === "gratis" ? "Sin costo." : v.estado === "entrada" ? "Se paga entrada. Mira el valor vigente en la página de compra." : null);
    fila("Cómo se visita", v.pasos);
    fila("Cómo llegar", v.llegar);
    fila("En locomoción pública", v.bus);
    fila("En auto", v.auto);
    fila("Ten en cuenta", v.ojo);
    if (v.estado === "consultar") fila(v.horario ? "Costo" : "Horario y costo", "Aún no tenemos el dato confirmado. Pregunta en CONAF antes de viajar.");
    const link = [v.pases && [p.id === "rapa-nui" ? "Sitio de entradas de Rapa Nui" : "Comprar entrada en Pases Parques", v.pases], v.pases2, v.conaf ? ["Ficha de CONAF", v.conaf] : ["Parques en el sitio de CONAF", "https://www.conaf.cl/parques-nacionales/nuestros-parques/"]].filter(Boolean);
    return [nodo("h3", { textContent: "Cómo visitarlo" }), dl, nodo("p", { className: "enlaces-visita" }, ...link.map(([t, h]) => nodo("a", { href: h, textContent: t })))];
  };

  const ficha = (p) => {
    const caja = nodo("div", { className: "vivo" });
    const d = nodo("details", { id: p.id, className: "parque" },
      nodo("summary", {}, nodo("strong", { textContent: p.nombre }), nodo("span", { className: "linea datos-fila", textContent: `${p.regiones.map(region).join(" y ")}. ${num(p.ha)} hectáreas. ${ESTADO[VISITA[p.id].estado]}.` })),
      nodo("p", { textContent: p.texto }), ...visita(p), nodo("h3", { textContent: "Qué vive ahí" }));
    if (p.especies?.length) d.append(nodo("p", { className: "enlaces" }, "Con ficha aquí: ", ...p.especies.flatMap((c, i) => [i ? ", " : "", nodo("a", { href: `../${c}/`, textContent: ESPECIES.find((e) => e.carpeta === c).nombre.toLowerCase() })]), "."));
    if (p.inat) {
      const ver = `https://inaturalist.mma.gob.cl/observations?place_id=${p.inat}`;
      d.append(caja, nodo("p", { className: "nota" }, nodo("a", { href: ver, textContent: "Ver todos los registros" }), p.id === "juan-fernandez" ? " (de todo el archipiélago)." : "."));
    } else d.append(nodo("p", { className: "nota", textContent: "iNaturalist todavía no tiene delimitado este parque completo, así que no mostramos sus registros." }));
    d.ontoggle = () => {
      atlas.querySelector(`[data-p="${p.id}"]`)?.classList.toggle("abierto", d.open);
      if (d.open && p.inat && !caja.dataset.listo) {
        caja.dataset.listo = "1"; caja.textContent = "Buscando registros…";
        vivo(p, caja).catch(() => { delete caja.dataset.listo; caja.textContent = "No pudimos cargar los registros. Cierra y abre el parque para probar de nuevo."; });
      }
    };
    return d;
  };
  const fichas = PARQUES.map((p) => ({ p, d: ficha(p), t: plano(`${p.nombre} ${p.texto} ${p.regiones.map(region).join(" ")}`) }));
  lista.append(...fichas.map((x) => x.d));

  const como = (v) => ({ "": true, entrada: v.estado === "entrada", libre: ["gratis", "registro"].includes(v.estado), bus: !!v.bus && !v.bus.startsWith("No hay"), no: ["cerrado", "permiso"].includes(v.estado) })[f.visita.value];
  const filtrar = () => {
    const q = plano(f.q.value.trim());
    let n = 0;
    fichas.forEach(({ p, d, t }) => {
      const si = (!q || t.includes(q)) && (!f.region.value || p.regiones.includes(f.region.value)) && (!f.especie.value || !!p.especies?.includes(f.especie.value)) && como(VISITA[p.id]);
      d.hidden = !si; n += si;
      atlas.querySelector(`[data-p="${p.id}"]`)?.classList.toggle("fuera", !si);
    });
    document.getElementById("cuenta").textContent = n ? `${n} ${n === 1 ? "parque" : "parques"}, de norte a sur` : "Ningún parque coincide. Prueba con menos filtros.";
  };
  f.oninput = filtrar; f.onsubmit = (e) => e.preventDefault();
  const abrir = (id) => { const x = fichas.find((y) => y.p.id === id); if (!x) return; if (x.d.hidden) { f.reset(); filtrar(); } x.d.open = true; x.d.scrollIntoView({ block: "start" }); };
  atlas.onclick = (e) => { const c = e.target.closest("[data-p]"); if (c) abrir(c.dataset.p); };
  onhashchange = () => abrir(location.hash.slice(1));
  filtrar();
  abrir(location.hash.slice(1));
})();
