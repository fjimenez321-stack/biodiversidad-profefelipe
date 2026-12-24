const pasos = [
  ["Huevos en el musgo", "La hembra deja los huevos en un rincón húmedo del bosque y se va. El macho queda cerca."],
  ["El papá se los traga", "Cuando las larvas empiezan a moverse dentro del huevo, el macho los toma con la boca. No se los come: van a su saco vocal, la bolsa que usa para cantar."],
  ["Crecen en su garganta", "Ahí dentro nacen los renacuajos. El saco los protege y produce una sustancia que los alimenta."],
  ["Salen convertidas en ranitas", "Cuando terminan su metamorfosis, el papá abre la boca y salen saltando, listas para vivir en el bosque."],
];
const escena = document.getElementById("escena");
const relato = document.getElementById("relato");
const atras = document.getElementById("atras");
const siguiente = document.getElementById("siguiente");
let paso = 1;

function mostrar(n) {
  paso = n;
  escena.dataset.paso = n;
  const [titulo, texto] = pasos[n - 1];
  relato.querySelector("h2").textContent = `${n}. ${titulo}`;
  relato.querySelector("p").textContent = texto;
  atras.disabled = n === 1;
  siguiente.textContent = n === pasos.length ? "Ver de nuevo" : "Siguiente";
}
atras.onclick = () => mostrar(paso - 1);
siguiente.onclick = () => mostrar(paso === pasos.length ? 1 : paso + 1);

document.querySelectorAll("#tonos button").forEach((b) => {
  b.onclick = () => {
    document.querySelectorAll("#tonos button").forEach((o) => o.setAttribute("aria-pressed", o === b));
    const raiz = document.documentElement.style;
    raiz.setProperty("--piel", b.style.getPropertyValue("--tono"));
    raiz.setProperty("--piel-osc", b.dataset.osc);
  };
});
