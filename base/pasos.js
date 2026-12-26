// Motor común de las escenas: muestra un paso a la vez y avisa al dibujo con data-paso.
// Lo que se mueve en cada paso está en el escena.css de cada especie.
// "Contemplar" deja solo la imagen, a pantalla completa, y avanza sin apuro.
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
  const avanzar = () => mostrar(paso === total ? 1 : paso + 1);
  lista.classList.add("en-uso");
  lista.setAttribute("aria-live", "polite");
  atras.onclick = () => mostrar(paso - 1);
  siguiente.onclick = avanzar;
  mostrar(1);

  if (!escena || !window.HTMLDialogElement) return;
  const abrir = document.createElement("button");
  abrir.className = "contemplar";
  abrir.textContent = "Contemplar en silencio";
  siguiente.parentElement.after(abrir);
  const sala = document.createElement("dialog");
  sala.className = "sala";
  sala.setAttribute("aria-label", "Contemplar a pantalla completa");
  sala.innerHTML = '<button class="salir">Salir</button>';
  document.body.append(sala);
  const lugar = document.createComment("escena");
  let reloj;
  abrir.onclick = () => {
    escena.before(lugar);
    sala.prepend(escena);
    sala.showModal();
    mostrar(1);
    reloj = setInterval(avanzar, 8000);
  };
  sala.querySelector(".salir").onclick = () => sala.close();
  sala.onclose = () => { clearInterval(reloj); lugar.replaceWith(escena); abrir.focus(); };
})();
