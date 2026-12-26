// Datos abiertos de cada ficha, en vivo y sin claves:
//   iNaturalist: fotos con licencia libre, cantos y registros por mes.
//   GBIF: ejemplares guardados en museos y herbarios.
//   Wikimedia Commons: completa las fotos cuando faltan.
// Solo se muestran fotos y sonidos CC0, CC BY o CC BY-SA. Si una fuente falla o no tiene datos, su sección no aparece.
(() => {
  const mapa = document.querySelector(".mapa[data-especie]");
  const e = mapa && window.ESPECIES.find((x) => x.carpeta === mapa.dataset.especie);
  if (!e) return;
  const sp = encodeURIComponent(e.cientifico), planta = !["Aves", "Mamíferos", "Anfibios"].includes(e.grupo);
  const INAT = "https://api.inaturalist.org/v2/observations?quality_grade=research&captive=false&taxon_name=" + sp;
  const LIBRE = "cc0,cc-by,cc-by-sa";
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const num = (n) => n.toLocaleString("es-CL");
  const pedir = async (u) => { const r = await fetch(u); if (!r.ok) throw r.status; return r.json(); };
  const nodo = (tag, attrs = {}, ...hijos) => { const n = Object.assign(document.createElement(tag), attrs); n.append(...hijos); return n; };
  const texto = (h) => new DOMParser().parseFromString(h || "", "text/html").body.textContent.replace(/\s+/g, " ").trim();
  const licencia = (c) => (c === "cc0" ? "CC0" : c.toUpperCase().replace("CC-", "CC "));
  const frase = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} y ${l.at(-1)}`);
  const autor = (o) => o.user?.name || o.user?.login || "Autor en iNaturalist";

  // Las secciones van en orden fijo, después del mapa, aunque los datos lleguen desordenados.
  const hueco = (titulo) => { const s = nodo("section", { className: "seccion ancho", hidden: true }, nodo("h2", { textContent: titulo })); return s; };
  const meses = hueco(planta ? "Cuándo florece y da frutos" : "Cuándo la gente lo registra"), canto = hueco("Escucha"), museo = hueco("En museos y herbarios");
  mapa.closest("section").after(meses, canto, museo);

  // Barras por mes. Toca o recorre una barra para leer su número.
  const barras = (titulo, v, color) => {
    const total = v.reduce((a, b) => a + b), max = Math.max(...v), alto = v.map((n) => n >= max * 0.5);
    const ini = alto.findIndex((a, i) => a && !alto[(i + 11) % 12]);
    const top = [...Array(12).keys()].map((i) => (i + Math.max(ini, 0)) % 12).filter((i) => alto[i]);
    const resumen = `${top.length > 6 ? `Hay registros buena parte del año, con más en ${MESES[v.indexOf(max)]}` : `Más registros en ${frase(top.map((i) => MESES[i]))}`}. Son ${num(total)} en total.`;
    const lee = nodo("p", { className: "lectura", textContent: resumen });
    const cols = v.map((n, i) => {
      const b = nodo("i"); b.style.height = `${(n / max) * 100}%`;
      const c = nodo("button", { type: "button", ariaLabel: `${MESES[i]}: ${num(n)} registros` }, nodo("span", {}, b), nodo("small", { textContent: MESES[i][0].toUpperCase() }));
      const di = () => { lee.textContent = `${MESES[i][0].toUpperCase() + MESES[i].slice(1)}: ${num(n)} registros.`; };
      c.onclick = c.onfocus = c.onpointerenter = di;
      return c;
    });
    const g = nodo("div", { className: "meses", onpointerleave: (ev) => { if (ev.pointerType === "mouse") lee.textContent = resumen; } }, ...cols);
    g.style.setProperty("--barra", color);
    return nodo("div", { className: "grafico" }, nodo("h3", { textContent: titulo }), g, lee);
  };
  const cargarMeses = async () => {
    const u = `https://api.inaturalist.org/v1/observations/histogram?place_id=7182&quality_grade=research&captive=false&interval=month_of_year&date_field=observed&taxon_name=${sp}`;
    const serie = async (extra) => { const m = (await pedir(u + extra)).results.month_of_year; return MESES.map((_, i) => m[i + 1] || 0); };
    const partes = planta
      ? [["Con flores", await serie("&term_id=12&term_value_id=13"), "var(--copihue)"], ["Con frutos o semillas", await serie("&term_id=12&term_value_id=14"), "var(--musgo)"]]
      : [["Registros por mes", await serie(""), "var(--cobalto)"]];
    const buenas = partes.filter(([, v]) => v.reduce((a, b) => a + b) >= 20); // con menos, el gráfico engaña
    if (!buenas.length) return;
    meses.append(nodo("div", { className: "graficos" }, ...buenas.map((p) => barras(...p))), nodo("p", { className: "nota", textContent: planta
      ? "Cuenta registros verificados de iNaturalist en Chile en los que alguien marcó flores o frutos. También depende de cuándo sale la gente a mirar."
      : "Cuenta registros verificados de iNaturalist en Chile. Habla tanto del animal como de las personas: en vacaciones hay más gente mirando." }));
    meses.hidden = false;
  };

  const cargarCanto = async () => {
    if (planta) return;
    const campos = "&fields=(uri:!t,place_guess:!t,user:(login:!t,name:!t),sounds:(file_url:!t,license_code:!t))";
    const buscar = (extra) => pedir(`${INAT}&sounds=true&per_page=3&order_by=votes${extra}${campos}`);
    const libres = (d) => d.results.flatMap((o) => { const s = o.sounds.find((x) => x.file_url && LIBRE.split(",").includes(x.license_code)); return s ? [{ o, s }] : []; });
    let l = libres(await buscar(`&place_id=7182&sound_license=${LIBRE}`));
    if (!l.length) l = libres(await buscar(`&sound_license=${LIBRE}`));
    if (l.length) {
      canto.append(nodo("ul", { className: "cantos" }, ...l.map(({ o, s }) => nodo("li", {},
        nodo("audio", { controls: true, preload: "none", src: s.file_url, ariaLabel: `Grabación de ${e.nombre}` }),
        nodo("p", { className: "nota" }, `${o.place_guess || "Lugar sin indicar"}. Grabó `, nodo("a", { href: o.uri, textContent: autor(o) }), `, ${licencia(s.license_code)}.`)))),
      nodo("p", { textContent: "Escúchalo una vez con los ojos cerrados. Después intenta reconocerlo en el campo." }));
    } else if ((await buscar("")).total_results) {
      canto.append(nodo("p", {}, "Hay grabaciones, pero ninguna con licencia libre para ponerla aquí. Puedes oírlas en ",
        nodo("a", { href: `https://www.inaturalist.org/observations?quality_grade=research&sounds&taxon_name=${sp}`, textContent: "iNaturalist" }), "."));
    } else return;
    canto.hidden = false;
  };

  // GBIF guarda la especie con una clave propia. La loica, por ejemplo, está bajo su nombre antiguo.
  const clave = pedir(`https://api.gbif.org/v1/species/match?strict=true&name=${sp}`).then((t) => (t.rank === "SPECIES" ? t.acceptedUsageKey || t.usageKey : 0)).catch(() => 0);

  // Categoría mundial de la Lista Roja de la UICN, junto a la chilena.
  const UICN = { EX: "Extinta", EW: "Extinta en estado silvestre", CR: "En Peligro Crítico", EN: "En Peligro", VU: "Vulnerable", NT: "Casi Amenazado", LC: "Preocupación Menor", DD: "Datos insuficientes", NE: "No evaluada" };
  const cargarMundo = async () => {
    const k = await clave, dl = document.querySelector("[data-datos]");
    const c = k && UICN[(await pedir(`https://api.gbif.org/v1/species/${k}/iucnRedListCategory`)).code];
    if (c && dl) dl.append(nodo("div", {}, nodo("dt", { textContent: "Conservación en el mundo (UICN)" }), nodo("dd", { textContent: c })));
  };
  cargarMundo().catch(() => {});

  const cargarMuseo = async () => {
    const k = await clave;
    if (!k) return;
    const q = `taxon_key=${k}&country=CL&basis_of_record=PRESERVED_SPECIMEN`;
    const d = await pedir(`https://api.gbif.org/v1/occurrence/search?taxonKey=${k}&country=CL&basisOfRecord=PRESERVED_SPECIMEN&limit=0&facet=year&facetLimit=400`);
    if (!d.count) return;
    const a = (d.facets[0]?.counts || []).map((c) => +c.name).filter((y) => y > 1700).sort((x, y) => x - y);
    museo.append(nodo("p", { textContent: `Colecciones de todo el mundo guardan ${num(d.count)} ${d.count === 1 ? "ejemplar" : "ejemplares"} de esta especie recolectados en Chile.${a.length ? ` El más antiguo con fecha es de ${a[0]}.` : ""} Sirven para comparar cómo era y dónde vivía antes.` }),
      nodo("p", { className: "nota" }, "Datos: ", nodo("a", { href: `https://www.gbif.org/occurrence/search?${q}`, textContent: "GBIF" }), ". Las fechas son las que anotó cada colección."));
    museo.hidden = false;
  };

  const sec = document.querySelector(".commons");
  const deInat = async () => (await pedir(`${INAT}&place_id=7182&photo_license=${LIBRE}&per_page=8&order_by=votes&fields=(uri:!t,user:(login:!t,name:!t),photos:(url:!t,license_code:!t))`)).results.flatMap((o) => {
    const p = o.photos.find((x) => LIBRE.split(",").includes(x.license_code));
    return p ? [{ img: p.url.replace("/square.", "/medium."), alt: `${e.nombre} en Chile`, ver: o.uri, credito: `${autor(o)}, ${licencia(p.license_code)}` }] : [];
  });
  const deCommons = async () => {
    const d = await pedir("https://commons.wikimedia.org/w/api.php?" + new URLSearchParams({
      action: "query", format: "json", origin: "*", generator: "categorymembers", gcmtitle: "Category:" + sec.dataset.categoria,
      gcmtype: "file", gcmlimit: "40", prop: "imageinfo", iiprop: "url|mime|extmetadata", iiurlwidth: "500", iiextmetadatafilter: "Artist|LicenseShortName" }));
    return Object.values(d.query?.pages || {})
      .filter((p) => p.imageinfo?.[0]?.mime === "image/jpeg" && !/map|mapa|distribu|herbar|illustration|plate|skull|specimen|MHNT|stamp/i.test(p.title))
      .map((p) => ({ t: p.title.replace(/^File:|\.jpe?g$/gi, ""), ...p.imageinfo[0] })).filter((f) => f.extmetadata?.LicenseShortName && f.thumburl)
      .map((f) => ({ img: f.thumburl, alt: f.t, ver: f.descriptionurl, credito: `${texto(f.extmetadata.Artist?.value).slice(0, 60) || "Autor en Commons"}, ${f.extmetadata.LicenseShortName.value}` }));
  };
  const cargarFotos = async () => {
    if (!sec) return;
    let l = await deInat().catch(() => []);
    // En el degú, Commons tiene sobre todo mascotas: data-categoria vacía deja solo iNaturalist.
    if (l.length < 8 && sec.dataset.categoria) l = l.concat(await deCommons().catch(() => [])).slice(0, 8);
    if (!l.length) return;
    sec.querySelector("ul").append(...l.map((f) => nodo("li", {}, nodo("figure", {},
      nodo("a", { href: f.ver }, nodo("img", { loading: "lazy", width: 500, height: 667, src: f.img, alt: f.alt })),
      nodo("figcaption", {}, nodo("a", { className: "origen", href: f.ver, textContent: f.credito }))))));
    sec.hidden = false;
  };

  // Parques nacionales con registros de la especie (base/parques-datos.js).
  const cargarParques = async () => {
    const s = nodo("script", { src: "../base/parques-datos.js" });
    await new Promise((si, no) => { s.onload = si; s.onerror = no; document.head.append(s); });
    const l = window.PARQUES.filter((p) => p.especies?.includes(e.carpeta));
    if (!l.length) return;
    mapa.after(nodo("p", { className: "en-parques" }, "Parques nacionales con registros: ", ...l.flatMap((p, i) => [i ? (i === l.length - 1 ? " y " : ", ") : "", nodo("a", { href: `../parques/#${p.id}`, textContent: p.nombre })]), "."));
  };

  const fuentes = document.querySelector(".fuentes");
  if (fuentes) {
    const otros = [["Todos los registros en iNaturalist Chile", `https://inaturalist.mma.gob.cl/observations?place_id=7182&taxon_name=${sp}`],
      ["Artículo en Wikipedia", `https://es.wikipedia.org/w/index.php?search=${sp}`]];
    if (planta) otros.push(["Fotos de flora chilena del Jardín Botánico Nacional, Viña del Mar", "https://www.flickr.com/photos/fjbn/albums/"], ["Dónde conseguir plantas nativas", "../comunidad/"]);
    fuentes.append(nodo("h3", { textContent: "Para seguir estudiando" }), nodo("ul", { className: "lista" }, ...otros.map(([t, h]) => nodo("li", {}, nodo("a", { href: h, textContent: t })))));
  }

  new IntersectionObserver((v, o) => {
    if (!v[0].isIntersecting) return;
    o.disconnect();
    [cargarParques, cargarMeses, cargarCanto, cargarMuseo, cargarFotos].forEach((f) => f().catch(() => {}));
  }, { rootMargin: "900px" }).observe(mapa);
})();
