// "Más fotos": trae fotos de la categoría de la especie en Wikimedia Commons,
// siempre con autor y licencia. Si no hay fotos, la sección no aparece.
(() => {
  const sec = document.querySelector(".commons");
  if (!sec) return;
  const texto = (h) => { const d = new DOMParser().parseFromString(h || "", "text/html"); return d.body.textContent.replace(/\s+/g, " ").trim(); };
  const url = "https://commons.wikimedia.org/w/api.php?" + new URLSearchParams({
    action: "query", format: "json", origin: "*", generator: "categorymembers", gcmtitle: "Category:" + sec.dataset.categoria,
    gcmtype: "file", gcmlimit: "40", prop: "imageinfo", iiprop: "url|mime|extmetadata", iiurlwidth: "500",
    iiextmetadatafilter: "Artist|LicenseShortName|LicenseUrl",
  });
  const cargar = async () => {
    try {
      const d = await (await fetch(url)).json();
      const fotos = Object.values(d.query?.pages || {})
        .filter((p) => p.imageinfo?.[0]?.mime === "image/jpeg" && !/map|mapa|distribu|herbar|illustration|plate|skull|specimen|MHNT|stamp/i.test(p.title))
        .map((p) => ({ t: p.title.replace(/^File:|\.jpe?g$/gi, ""), ...p.imageinfo[0] }))
        .filter((f) => f.extmetadata?.LicenseShortName && f.thumburl).slice(0, 8);
      if (!fotos.length) return;
      const ul = sec.querySelector("ul");
      fotos.forEach((f) => {
        const m = f.extmetadata, li = document.createElement("li");
        li.innerHTML = '<figure><a><img loading="lazy" width="500" height="667"></a><figcaption><a class="origen"></a></figcaption></figure>';
        li.querySelectorAll("a").forEach((a) => { a.href = f.descriptionurl; });
        const img = li.querySelector("img");
        img.src = f.thumburl; img.alt = f.t;
        li.querySelector(".origen").textContent = `${texto(m.Artist?.value).slice(0, 60) || "Autor en Commons"}, ${m.LicenseShortName.value}`;
        ul.append(li);
      });
      sec.hidden = false;
    } catch { /* sin conexión: la sección queda oculta */ }
  };
  if ("requestIdleCallback" in window) requestIdleCallback(cargar, { timeout: 4000 }); else setTimeout(cargar, 1500);
})();
