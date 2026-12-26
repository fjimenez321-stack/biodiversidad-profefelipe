// Material de estudio. Usa el mismo sistema de tetazas: el catálogo sale de Drive
// y los pedidos llegan a la misma Google Sheet, por el mismo Apps Script (Codigo.gs).
// Aquí solo se muestran los productos de la subcarpeta CATEGORIA.
const API = "https://script.google.com/macros/s/AKfycbzlWvNRs6P_1Llsm8oJjM2mhw5kcSz_6oi7u9O2vXgKZz3JBAkLAJrxFGQxh_kMSW7nmg/exec";
const CATEGORIA = "Biodiversidad";
const WHATSAPP = "56966038152";
const RETIRO = "Retiro en Recreo, Viña del Mar";
const ENVIO = "Envío por pagar";
const ESTACIONES = ["Puerto", "Bellavista", "Francia", "Barón", "Portales", "Recreo", "Miramar", "Viña del Mar", "Hospital", "Chorrillos", "El Salto", "Valencia", "Quilpué", "El Sol", "El Belloto", "Las Américas", "La Concepción", "Villa Alemana", "Sargento Aldea", "Peñablanca", "Limache"];

const $ = (s) => document.querySelector(s);
const pesos = (n) => "$" + Math.round(n).toLocaleString("es-CL");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const limpio = (t) => String(t || "").replace(/\*+/g, "").trim();
const wsp = (t) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t)}`;
const guardado = {
  leer() { try { return JSON.parse(localStorage.getItem("bio_pedido")) || []; } catch { return []; } },
  poner(v) { try { localStorage.setItem("bio_pedido", JSON.stringify(v)); } catch {} },
};

let productos = [], horarios = [], zonas = [], minCasa = 0, minimo = 1, abonoPct = 50;
let pedido = guardado.leer();   // [{ id, qty }]
let ficha = null;               // identifica el envío, para que un reintento no duplique el pedido

const prod = (id) => productos.find((p) => p.id === id);
const unidades = () => pedido.reduce((s, l) => s + l.qty, 0);
const total = () => pedido.reduce((s, l) => s + l.qty * prod(l.id).price, 0);
const abono = (t) => Math.ceil((t * abonoPct) / 100 / 100) * 100;

async function cargar() {
  let d;
  try {
    d = await (await fetch(API + "?action=catalog")).json();
    if (!d.ok) throw new Error(d.error);
  } catch {
    $("#estado").innerHTML = `No pudimos cargar el material. Revisa tu conexión y recarga la página, o <a href="${wsp("Hola, quiero preguntar por el material de biodiversidad.")}">escribe por WhatsApp</a>.`;
    return;
  }
  const igual = (c) => String(c || "").toLowerCase() === CATEGORIA.toLowerCase();
  productos = (d.products || []).filter((p) => igual(p.category));
  horarios = d.slots || [];
  zonas = d.homeZones || [];
  minCasa = d.homeMin || 0;
  abonoPct = d.depositPct ?? 50;
  minimo = d.studyCategory ? 1 : d.minUnits || 1;   // el script nuevo permite pedir una sola unidad
  pedido = pedido.filter((l) => prod(l.id));
  if (!productos.length) {
    $("#estado").innerHTML = `Todavía no hay material disponible: lo estamos preparando. Si te interesa alguna especie, <a href="${wsp("Hola, me interesa el material de biodiversidad. ")}">escribe por WhatsApp</a>.`;
    return;
  }
  $("#estado").hidden = true;
  $("#productos").innerHTML = productos.map((p) => `
    <li><img src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy" referrerpolicy="no-referrer">
      <h2>${esc(p.name)}</h2>
      <p class="precio">${pesos(p.price)}</p>
      ${p.desc ? `<p>${esc(limpio(p.desc))}</p>` : ""}
      <button class="boton" data-sumar="${esc(p.id)}">Agregar al pedido</button></li>`).join("");
  boton();
}

function boton() {
  guardado.poner(pedido);
  const n = unidades();
  $("#verPedido").hidden = !n;
  $("#verPedido").textContent = `Ver pedido (${n})`;
}

$("#productos").onclick = (e) => {
  const b = e.target.closest("[data-sumar]");
  if (!b) return;
  const l = pedido.find((x) => x.id === b.dataset.sumar);
  if (l) l.qty++; else pedido.push({ id: b.dataset.sumar, qty: 1 });
  boton();
  b.textContent = "Agregado";
  setTimeout(() => { b.textContent = "Agregar al pedido"; }, 1200);
};
$("#verPedido").onclick = () => { verPedido(); $("#pedido").showModal(); };
$("#cerrar").onclick = () => $("#pedido").close();

function verPedido() {
  $("#pedidoTitulo").textContent = "Tu pedido";
  if (!pedido.length) { $("#pedidoCuerpo").innerHTML = "<p>Tu pedido está vacío. Cierra esta ventana y elige el material.</p>"; return; }
  const faltan = minimo - unidades();
  $("#pedidoCuerpo").innerHTML = pedido.map((l, i) => {
    const p = prod(l.id);
    return `<div class="linea"><strong>${esc(p.name)}</strong><span>${pesos(p.price * l.qty)}</span>
      <div class="cantidad"><button data-n="${i}" data-d="-1" aria-label="Quitar una unidad de ${esc(p.name)}">−</button><span>${l.qty}</span><button data-n="${i}" data-d="1" aria-label="Sumar una unidad de ${esc(p.name)}">+</button></div>
      <button class="quitar" data-fuera="${i}">Quitar</button></div>`;
  }).join("") + `<div class="total"><span>Total</span><span>${pesos(total())}</span></div>
    ${faltan > 0 ? `<p class="nota">El pedido mínimo es de ${minimo} unidades. Agrega ${faltan} más.</p>` : '<button class="boton" id="seguir">Continuar</button>'}`;
  if (faltan <= 0) $("#seguir").onclick = verDatos;
}
$("#pedidoCuerpo").addEventListener("click", (e) => {
  const c = e.target.closest("[data-n]"), f = e.target.closest("[data-fuera]");
  if (!c && !f) return;
  if (c) { const l = pedido[+c.dataset.n]; l.qty = Math.max(1, l.qty + +c.dataset.d); }
  if (f) pedido.splice(+f.dataset.fuera, 1);
  boton(); verPedido();
});

const libres = (est) => {
  const propios = horarios.some((s) => s.station === est);
  return horarios.filter((s) => s.available && s.station === (propios ? est : "Todas"));
};

function verDatos() {
  const t = total(), casa = zonas.length && t >= minCasa;
  $("#pedidoTitulo").textContent = "Tus datos";
  $("#pedidoCuerpo").innerHTML = `<form id="datos" novalidate>
    <label>Nombre<input name="name" maxlength="80" autocomplete="name"></label>
    <label>Teléfono con WhatsApp<input name="phone" type="tel" maxlength="30" autocomplete="tel" placeholder="+56 9 1234 5678"></label>
    <label>¿Dónde lo recibes?<select name="delivery"><option value="">Elige una opción</option>
      <option>${RETIRO}</option><option value="${ENVIO}">Envío por pagar a otra ciudad</option>
      ${casa ? `<optgroup label="Despacho a domicilio">${zonas.map((z) => `<option value="Domicilio ${esc(z.name)}">${esc(z.name)} (+${pesos(z.fee)})</option>`).join("")}</optgroup>` : ""}
      <optgroup label="Entrega en estación">${ESTACIONES.map((s) => `<option value="Estación ${s}">Estación ${s}</option>`).join("")}</optgroup></select></label>
    <label id="cHora" hidden>Horario de entrega<select name="slot"></select></label>
    <label id="cDir" hidden><span></span><input name="address" maxlength="60" autocomplete="off"></label>
    <p class="nota" id="ayuda"></p>
    <label>Comentarios (opcional)<textarea name="notes" rows="2" maxlength="500"></textarea></label>
    <input class="trampa" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
    <div class="total"><span>Total</span><span id="tFinal"></span></div>
    <p class="nota" id="tAbono"></p>
    <p class="nota">Usamos tu nombre, teléfono y dirección solo para coordinar este pedido.</p>
    <p class="error" id="error" role="alert"></p>
    <button class="boton" id="enviar">Confirmar pedido</button>
    <button class="cerrar" type="button" id="volver">Volver al pedido</button></form>`;
  const f = $("#datos");
  const cambia = () => {
    const v = f.delivery.value, z = zonas.find((x) => "Domicilio " + x.name === v), est = v.startsWith("Estación ");
    const h = est ? libres(v.slice(9)) : [];
    $("#cHora").hidden = !h.length;
    f.slot.innerHTML = '<option value="">Elige un horario</option>' + h.map((s) => `<option value="${esc([s.station, s.day, s.from].join("|"))}">${esc(s.day)}, ${esc(s.from)} a ${esc(s.to)}</option>`).join("");
    $("#cDir").hidden = !z && v !== ENVIO;
    $("#cDir span").textContent = v === ENVIO ? "Ciudad o comuna de destino" : "Dirección";
    $("#ayuda").textContent = v === RETIRO ? "Coordinamos el horario por WhatsApp." : v === ENVIO ? "Coordinamos la agencia por WhatsApp. Pagas el envío al recibir." : est && !h.length ? "No quedan horarios libres en esta estación. Elige otra o el retiro en Recreo." : "";
    const g = t + (z ? z.fee : 0);
    $("#tFinal").textContent = pesos(g);
    $("#tAbono").textContent = `Para partir se abona el ${abonoPct}% (${pesos(abono(g))}). ${v === ENVIO ? "El resto se paga antes de despachar." : "El resto lo pagas al recibir."}`;
  };
  f.delivery.onchange = cambia; cambia();
  $("#volver").onclick = verPedido;
  f.onsubmit = (e) => { e.preventDefault(); enviar(f); };
}

async function enviar(f) {
  const d = Object.fromEntries(new FormData(f)), falla = (m) => { $("#error").textContent = m; };
  falla("");
  if (!d.name.trim() || d.phone.replace(/\D/g, "").length < 8 || !d.delivery) return falla("Completa tu nombre, un teléfono válido y dónde lo recibes.");
  if (d.delivery.startsWith("Estación ") && !d.slot) return falla("Elige un horario de entrega disponible.");
  const dir = (d.address || "").trim();
  if (d.delivery.startsWith("Domicilio ") && dir.length < 5) return falla("Escribe la dirección de despacho.");
  if (d.delivery === ENVIO) {
    if (dir.length < 3) return falla("Escribe la ciudad o comuna de destino.");
    d.delivery = `${ENVIO} a ${dir}`;
  }
  ficha = ficha || (crypto.randomUUID ? crypto.randomUUID() : "bio-" + Date.now() + "-" + Math.random().toString(36).slice(2));
  d.notes = ("Biodiversidad. " + (d.notes || "")).trim();
  const b = $("#enviar");
  b.disabled = true; b.textContent = "Enviando…";
  try {
    const r = await (await fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ ...d, clientId: ficha, items: pedido.map((l) => ({ id: l.id, qty: l.qty, variant: "clasico" })), photos: [] }) })).json();
    if (!r.ok) throw new Error(r.error || "error desconocido");
    pedido = []; ficha = null; boton();
    $("#pedidoTitulo").textContent = "Pedido recibido";
    $("#pedidoCuerpo").innerHTML = `<p>Tu número de pedido es <strong>${esc(r.id)}</strong>.</p>
      <p style="margin:1rem 0">Total ${pesos(r.total)}. Para partir se abonan ${pesos(r.deposit)}. Escribe por WhatsApp y te enviamos los datos para transferir.</p>
      <a class="boton" target="_blank" rel="noopener" href="${wsp(`Hola, hice el pedido ${r.id} de material de biodiversidad (total ${pesos(r.total)}). ¿Me envías los datos para el abono de ${pesos(r.deposit)}?`)}">Escribir por WhatsApp</a>`;
  } catch (e) {
    falla(`No pudimos registrar el pedido: ${e.message}. Inténtalo otra vez.`);
    b.disabled = false; b.textContent = "Confirmar pedido";
  }
}
cargar();
