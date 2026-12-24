document.querySelectorAll("#tonos button").forEach((b) => {
  b.onclick = () => {
    document.querySelectorAll("#tonos button").forEach((o) => o.setAttribute("aria-pressed", o === b));
    const raiz = document.documentElement.style;
    raiz.setProperty("--piel", b.style.getPropertyValue("--tono"));
    raiz.setProperty("--piel-osc", b.dataset.osc);
  };
});
