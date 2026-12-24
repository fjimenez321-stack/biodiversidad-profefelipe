// Motor común de las animaciones: muestra un paso a la vez y avisa al dibujo con data-paso.
// Lo que se mueve en cada paso está en el escena.css de cada especie.
(() => {
  const escena = document.getElementById("escena");
  const lista = document.getElementById("pasos");
  const atras = document.getElementById("atras");
  const siguiente = document.getElementById("siguiente");
  if (!lista) return;
  const total = lista.children.length;
  let paso = 1;
  function mostrar(n) {
    paso = n;
    if (escena) escena.dataset.paso = n;
    [...lista.children].forEach((li, i) => li.classList.toggle("activo", i + 1 === n));
    atras.disabled = n === 1;
    siguiente.textContent = n === total ? "Ver de nuevo" : "Siguiente";
  }
  lista.classList.add("en-uso");
  lista.setAttribute("aria-live", "polite");
  atras.onclick = () => mostrar(paso - 1);
  siguiente.onclick = () => mostrar(paso === total ? 1 : paso + 1);
  mostrar(1);
})();
