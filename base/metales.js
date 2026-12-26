// Ríos y metales: aviso de vigencia y fotos libres de las especies de la cuenca, desde iNaturalist.
(() => {
  const nota = document.getElementById("vigencia"), dias = Math.floor((Date.now() - new Date(nota.dataset.fecha)) / 864e5);
  if (dias > 14) nota.prepend(Object.assign(document.createElement("strong"), { textContent: `Esta parte se revisó hace ${dias} días y puede estar desactualizada. ` }));
  const ESPECIES = [
    ["Carmelita", "Percilia gillissi", "Pez. En Peligro."],
    ["Bagrecito", "Trichomycterus areolatus", "Pez del fondo. Vulnerable."],
    ["Pejerrey chileno", "Basilichthys australis", "Pez. Vulnerable."],
    ["Pocha", "Cheirodon pisciculus", "Pez pequeño. Vulnerable."],
    ["Rana chilena", "Calyptocephalella gayi", "Vive casi toda su vida en el agua."],
    ["Sapito de cuatro ojos", "Pleurodema thaul", "Pone sus huevos en charcos y orillas."],
    ["Garza chica", "Egretta thula", "Come peces e insectos en la orilla."],
    ["Pato jergón", "Anas georgica", "Se alimenta en aguas bajas y orillas."],
    ["Yeco", "Nannopterum brasilianum", "Bucea para pescar."],
    ["Coipo", "Myocastor coypus", "Roedor que come plantas de ribera."],
  ];
  const el = (t, p = {}, ...h) => { const n = Object.assign(document.createElement(t), p); n.append(...h); return n; };
  document.getElementById("cuenca").append(...ESPECIES.map(([n, c, d]) => {
    const li = el("li", {}, el("h3", { textContent: n }), el("p", {}, el("em", { textContent: c })), el("p", { textContent: d }));
    fetch(`https://api.inaturalist.org/v2/observations?taxon_name=${encodeURIComponent(c)}&place_id=7182&quality_grade=research&photo_license=cc0,cc-by,cc-by-sa&per_page=5&order_by=votes&fields=(uri:!t,user:(login:!t,name:!t),photos:(url:!t,license_code:!t))`)
      .then((r) => r.ok ? r.json() : Promise.reject()).then((j) => {
        for (const o of j.results) {
          const f = o.photos.find((x) => ["cc0", "cc-by", "cc-by-sa"].includes(x.license_code));
          if (!f) continue;
          li.prepend(el("figure", {}, el("a", { href: o.uri }, el("img", { loading: "lazy", width: 500, height: 333, alt: n, src: f.url.replace("/square.", "/medium.") })), el("figcaption", { textContent: `${o.user?.name || o.user?.login || "Autor en iNaturalist"}, ${f.license_code === "cc0" ? "CC0" : f.license_code.toUpperCase().replace("CC-", "CC ")}` })));
          break;
        }
      }).catch(() => {});
    return li;
  }));
})();
