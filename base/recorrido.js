// Portada: dibuja un paisaje por ecosistema en #recorrido.
// Fichas: muestra las especies vecinas en <ul class="vecinas" data-actual="pudu">.
(() => {
  const { ESPECIES, ECOSISTEMAS } = window;
  const item = (e, raiz) =>
    `<li><a href="${raiz}${e.carpeta}/"><img src="${raiz}${e.arte}" alt="" loading="lazy"><span>${e.nombre}</span></a></li>`;

  const recorrido = document.getElementById("recorrido");
  if (recorrido) {
    recorrido.innerHTML = ECOSISTEMAS.map((eco) => `
      <section class="paisaje ${eco.id}" aria-labelledby="t-${eco.id}">
        <svg class="loma" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 100V60Q180 0 400 46T760 40T1000 20V100Z"/></svg>
        <div class="ancho">
          <h2 id="t-${eco.id}">${eco.nombre}</h2>
          <p>${eco.texto}</p>
          <ul class="habitantes">${ESPECIES.filter((e) => e.eco === eco.id).map((e) => item(e, "")).join("")}</ul>
        </div>
      </section>`).join("");
  }

  document.querySelectorAll(".habitantes[data-eco]").forEach((ul) => {
    ul.innerHTML = ESPECIES.filter((e) => e.eco === ul.dataset.eco).map((e) => item(e, "../")).join("");
  });

  const vecinas = document.querySelector(".vecinas");
  if (vecinas) {
    const i = ESPECIES.findIndex((e) => e.carpeta === vecinas.dataset.actual);
    const eco = i < 0 ? "" : ESPECIES[i].eco;
    const orden = [...ESPECIES.slice(i + 1), ...ESPECIES.slice(0, Math.max(i, 0))];
    vecinas.innerHTML = [...orden.filter((e) => e.eco === eco), ...orden.filter((e) => e.eco !== eco)]
      .slice(0, 4).map((e) => item(e, "../")).join("");
  }
})();
