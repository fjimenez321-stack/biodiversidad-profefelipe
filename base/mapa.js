// Fichas: completa "En breve" y dibuja el mapa de distribución.
// Verde: regiones según las fuentes de la ficha. Puntos: registros verificados de iNaturalist, en vivo.
(() => {
  const { ESPECIES, REGIONES, ECOSISTEMAS } = window;
  const X = (lon) => (lon + 76) * 0.788 * 20, Y = (lat) => (-lat - 17) * 20;
  const de = (c) => ESPECIES.find((e) => e.carpeta === c);
  const num = (n) => n.toLocaleString("es-CL");

  document.querySelectorAll("[data-datos]").forEach((dl) => {
    const e = de(dl.dataset.datos);
    if (!e) return;
    const eco = ECOSISTEMAS.find((x) => x.id === e.eco);
    dl.innerHTML = [["Grupo", e.grupo], ["Familia", e.familia], ["Ecosistema", `<a href="../ecosistemas/#${eco.id}">${eco.nombre}</a>`],
      ["Origen", e.endemica ? "Endémica: solo vive en Chile" : "Nativa de Chile y otros países"], ["Conservación en Chile", e.estado]]
      .map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join("");
  });

  document.querySelectorAll(".mapa").forEach((caja) => {
    const e = de(caja.dataset.especie);
    if (!e) return;
    const vive = REGIONES.filter((r) => e.regiones.includes(r.id)).map((r) => r.nombre);
    const rango = vive.length === 16 ? "todo Chile continental" : `${vive[0]} a ${vive.at(-1)}`;
    const ver = `https://inaturalist.mma.gob.cl/observations?place_id=7182&quality_grade=research&taxon_name=${encodeURIComponent(e.cientifico)}`;
    caja.innerHTML = `
      <svg viewBox="0 0 158 786" role="img" aria-label="Mapa de Chile. ${e.nombre}: ${rango}.">
        <g>${REGIONES.map((r) => `<path d="${r.d}"${e.regiones.includes(r.id) ? ' class="si"' : ""}/>`).join("")}</g><g class="puntos"></g></svg>
      <div><p><span class="clave zona"></span>Regiones donde vive, según las fuentes de esta ficha: ${rango}.</p>
        <p><span class="clave punto"></span><span class="registros">Buscando registros…</span></p>
        <p class="nota">Que no haya puntos en un lugar no prueba que la especie falte. Quizás nadie la ha registrado ahí todavía.</p>
        <p class="nota">Registros: <a href="${ver}">iNaturalist</a>. Regiones: Biblioteca del Congreso Nacional, mapa referencial.</p></div>`;
    const texto = caja.querySelector(".registros");
    const cargar = async () => {
      try {
        const url = `https://api.inaturalist.org/v2/observations?taxon_name=${encodeURIComponent(e.cientifico)}&place_id=7182&quality_grade=research&captive=false&per_page=200&fields=(geojson:(coordinates:!t),obscured:!t)`;
        const d = await (await fetch(url)).json();
        const pts = d.results.filter((o) => o.geojson);
        caja.querySelector(".puntos").innerHTML = pts.map((o) => {
          const [lon, lat] = o.geojson.coordinates;
          return lon < -77 ? "" : `<circle cx="${X(lon).toFixed(1)}" cy="${Y(lat).toFixed(1)}" r="2.6"/>`;
        }).join("");
        const corridos = pts.filter((o) => o.obscured).length;
        texto.textContent = !d.total_results ? "Todavía no hay registros verificados en iNaturalist."
          : `${num(d.total_results)} registros verificados por la comunidad de iNaturalist${d.total_results > pts.length ? `. Aquí ves los ${pts.length} más recientes` : ""}.`
            + (corridos > pts.length / 2 ? " Su ubicación está corrida a propósito para proteger a la especie." : "");
      } catch {
        texto.innerHTML = `No pudimos cargar los registros. Puedes verlos en <a href="${ver}">iNaturalist Chile</a>.`;
      }
    };
    new IntersectionObserver((v, o) => { if (v[0].isIntersecting) { o.disconnect(); cargar(); } }, { rootMargin: "300px" }).observe(caja);
  });
})();
