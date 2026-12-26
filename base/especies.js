// Lista única de especies y ecosistemas. La usan la portada y el final de cada ficha.
// arte: dibujo de la especie, .svg o .png con fondo transparente.
window.ECOSISTEMAS = [
  { id: "cordillera", nombre: "Cordillera", texto: "Roca, viento y mucho cielo. Aquí se aprende a esperar." },
  { id: "esclerofilo", nombre: "Bosque esclerófilo", texto: "Hojas duras para veranos largos y secos. En las quebradas, donde queda agua, el bosque cambia." },
  { id: "sur", nombre: "Bosques y ríos del sur", texto: "Musgo, sombra y agua que corre. Casi todo aquí se esconde." },
];
window.ESPECIES = [
  { carpeta: "condor",          nombre: "Cóndor andino",     eco: "cordillera",  arte: "condor/sprites/condor-volando.svg" },
  { carpeta: "quillay",         nombre: "Quillay",           eco: "esclerofilo", arte: "quillay/sprites/quillay.svg" },
  { carpeta: "peumo",           nombre: "Peumo",             eco: "esclerofilo", arte: "peumo/sprites/peumo.svg" },
  { carpeta: "belloto",         nombre: "Belloto del norte", eco: "esclerofilo", arte: "belloto/sprites/belloto.svg" },
  { carpeta: "patagua",         nombre: "Patagua",           eco: "esclerofilo", arte: "patagua/sprites/patagua.svg" },
  { carpeta: "chequen",         nombre: "Chequén",           eco: "esclerofilo", arte: "chequen/sprites/chequen.svg" },
  { carpeta: "pudu",            nombre: "Pudú",              eco: "sur",         arte: "pudu/sprites/pudu.svg" },
  { carpeta: "ranita",          nombre: "Ranita de Darwin",  eco: "sur",         arte: "base/arte/ranita.svg" },
  { carpeta: "martin-pescador", nombre: "Martín pescador",   eco: "sur",         arte: "martin-pescador/sprites/macho.svg" },
];
