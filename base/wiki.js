// Buscador de la wiki (especies/) y mapa por región (mapa/).
(() => {
  const { ESPECIES, ECOSISTEMAS, REGIONES } = window;
  const plano = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const eco = (id) => ECOSISTEMAS.find((e) => e.id === id).nombre;
  const fila = (e) => `<li><a href="../${e.carpeta}/"><img src="../${e.arte}" alt="" loading="lazy">
    <span><strong>${e.nombre}</strong> <em>${e.cientifico}</em><span class="linea">${e.resumen}</span><span class="linea datos-fila">${e.grupo}. ${eco(e.eco)}. ${e.estado}.</span></span></a></li>`;
  const cuantas = (n) => (n === 1 ? "1 especie" : `${n} especies`);

  const f = document.getElementById("filtros");
  if (f) {
    const opcion = (s, pares) => pares.forEach(([v, t]) => s.add(new Option(t, v)));
    opcion(f.grupo, [...new Set(ESPECIES.map((e) => e.grupo))].sort((a, b) => a.localeCompare(b, "es")).map((g) => [g, g]));
    opcion(f.eco, ECOSISTEMAS.map((e) => [e.id, e.nombre]));
    opcion(f.region, REGIONES.map((r) => [r.id, r.nombre]));
    const p = new URLSearchParams(location.search);
    ["q", "grupo", "eco", "region"].forEach((k) => { if (p.get(k)) f[k].value = p.get(k); });
    const orden = [...ESPECIES].sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    const mostrar = () => {
      const q = plano(f.q.value.trim());
      const l = orden.filter((e) => (!q || plano(`${e.nombre} ${e.cientifico} ${e.familia} ${e.resumen}`).includes(q))
        && (!f.grupo.value || e.grupo === f.grupo.value) && (!f.eco.value || e.eco === f.eco.value)
        && (!f.region.value || e.regiones.includes(f.region.value)) && (!f.endemica.checked || e.endemica)
        && (!f.riesgo.checked || /Amenazad|Vulnerable|Peligro/.test(e.estado)));
      document.getElementById("cuenta").textContent = l.length ? cuantas(l.length) : "Ninguna especie coincide. Prueba con menos filtros.";
      document.getElementById("indice").innerHTML = l.map(fila).join("");
    };
    f.oninput = mostrar;
    f.onsubmit = (e) => e.preventDefault();
    mostrar();
  }

  const atlas = document.getElementById("atlas");
  if (atlas) {
    const sel = document.getElementById("region");
    REGIONES.forEach((r) => sel.add(new Option(r.nombre, r.id)));
    atlas.innerHTML = `<svg viewBox="0 0 158 786" role="img" aria-label="Mapa de Chile por regiones">${REGIONES.map((r) => `<path data-r="${r.id}" d="${r.d}"><title>${r.nombre}</title></path>`).join("")}</svg>`;
    const elegir = (id) => {
      sel.value = id;
      atlas.querySelectorAll("path").forEach((p) => p.classList.toggle("si", p.dataset.r === id));
      const l = ESPECIES.filter((e) => e.regiones.includes(id)).sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
      document.getElementById("nombreRegion").textContent = REGIONES.find((r) => r.id === id).nombre;
      document.getElementById("cuentaRegion").textContent = `${cuantas(l.length)} de este sitio ${l.length === 1 ? "vive" : "viven"} aquí.`;
      document.getElementById("indiceRegion").innerHTML = l.map(fila).join("");
      history.replaceState(null, "", "#" + id);
    };
    sel.onchange = () => elegir(sel.value);
    atlas.onclick = (e) => { const p = e.target.closest("path"); if (p) elegir(p.dataset.r); };
    const h = location.hash.slice(1);
    elegir(REGIONES.some((r) => r.id === h) ? h : "05");
  }
})();
