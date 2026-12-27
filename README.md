# Biodiversidad de Chile con el Profe Felipe

Un sitio de estudio y contemplación de la flora y fauna nativa de Chile, sin fines de lucro. Cada producto lleva un QR a la ficha de su especie.

Es HTML, CSS y JavaScript sin instalación ni compilación.

## Estructura

- `index.html`: portada, un recorrido por ecosistemas
- `especies/`: wiki con buscador y filtros
- `mapa/`: especies por región
- `ecosistemas/`: qué define a cada ecosistema
- `materiales/`: sección donde se compra el material de estudio
- Una carpeta por especie: `index.html` (textos), `sprites/` (dibujos) y, en algunas, `escena.css` (animación) o `fotos/`
- `plantilla/`: ficha vacía para copiar
- `base/especies.js`: **la base de datos**. Portada, wiki, mapa y fichas salen de aquí
- `base/`: también estilo, tipografías, regiones y código común
- `IDENTIDAD.md`: colores, letras, dibujos y tono

## Reemplazar un dibujo

1. Exporta tu dibujo en PNG o WebP con **fondo transparente**, recortado al borde y mirando a la **derecha**. Basta con 560 px en el lado mayor.
2. Súbelo a la carpeta `sprites/` de la especie. La ranita está en `base/arte/`.
3. Si es WebP con el mismo nombre, queda listo. Si es PNG, cambia `.webp` por `.png` en el `index.html` de la especie y en `base/especies.js`.

Los dibujos actuales se hicieron en `taller/`: SVG sencillos que un programa en Python «esculpe» con luz, sombra y textura. El sitio no usa esa carpeta para funcionar.

| Especie | Sprites |
| --- | --- |
| Pudú | `pudu`, `helecho`, `perro` |
| Cóndor | `condor-posado`, `condor-volando` (visto desde arriba, cabeza arriba) |
| Belloto | `fruto`, `brote`, `belloto` |
| Quillay | `flor`, `fruto`, `semilla`, `abeja`, `quillay` |
| Peumo | `hoja-haz`, `hoja-enves`, `frutos`, `peumo`, `peumo-seco` (misma silueta que `peumo`) |
| Martín pescador | `macho`, `hembra`, `picada` (horizontal, el código lo inclina), `pez` (mira a la izquierda) |

## Agregar una especie

1. Copia `plantilla/` con el nombre corto de la especie y cambia `CARPETA` por ese nombre.
2. Escribe la ficha y agrega sus fuentes.
3. Agrega una línea en `base/especies.js`. Con eso aparece en la portada, la wiki y el mapa.

No cambies el nombre de una carpeta cuyo QR ya esté impreso: el enlace dejaría de funcionar.

## Datos y fotos de otras fuentes

- **iNaturalist**: mapa, gráficos de flores, frutos o registros por mes, cantos y fotos. Todo se pide en vivo a su API, solo registros verificados. De fotos y sonidos se muestran únicamente los CC0, CC BY y CC BY-SA: los no comerciales quedan fuera porque el sitio tiene una sección de venta.
- **GBIF**: cuántos ejemplares chilenos guardan los museos y herbarios, y de qué año es el más antiguo. También da la categoría mundial de la UICN que sale en «En breve». GBIF avisa que su API `species` v1 quedó obsoleta y la reemplaza `taxon` v2: si estas secciones desaparecen, hay que migrar `base/fuentes-abiertas.js`.
- **Ministerio del Medio Ambiente**: la categoría chilena va a mano en `base/especies.js`, desde la [nómina oficial](https://clasificacionespecies.mma.gob.cl/). No tiene API, solo un Excel.
- **Cómo visitar cada parque**: `base/parques-visita.js` (horario, costo, accesos, transporte y enlaces oficiales). Es una foto de CONAF y Pases Parques del 26 de diciembre de 2026: las tarifas cambian en enero, así que hay que revisarla al menos una vez al año. Lo que no se encontró en fuente oficial se deja fuera.
- **Ríos y metales**: `metales/index.html` y `base/metales.js`. Estudios de SciELO y PNAS leídos en resumen o extracto. El bloque «Qué pasa hoy en el Mapocho» lleva fecha: al actualizarlo, cambia también `data-fecha`. Pasados 14 días sin revisar, la página lo avisa sola.
- **Parques nacionales**: `base/parques-datos.js`. Superficies desde el listado de la Biblioteca del Congreso (marzo de 2026); las descripciones cortas son redacción propia y conviene revisarlas. La lista de especies por parque se sacó de iNaturalist el 26 de diciembre de 2026.
- **Viveros y comunidades**: `base/comunidad-datos.js`, una línea por vivero o grupo, con el año del dato. Solo enlaces públicos: sin teléfonos, direcciones ni nombres de personas. Conviene revisarlo una vez al año.
- **datos.gob.cl**: tiene API (CKAN), pero poca biodiversidad y casi todo antiguo. Revisa la licencia de cada conjunto: algunos no permiten uso comercial.
- **Wikimedia Commons**: completa «Más fotos» cuando iNaturalist tiene menos de ocho, con autor y licencia. No están copiadas en este repositorio. Si `data-categoria` va vacía, no se usa (así está el degú, porque ahí casi todas son mascotas). Para imprimir una foto, revisa su licencia.
- **Jardín Botánico Nacional (Flickr)**: solo enlazado. La foto que revisamos es CC BY-NC (no comercial); para mostrarlas aquí, pide permiso al Jardín.
- **Regiones**: Biblioteca del Congreso Nacional, vía `react-chile-map` (MIT).

## Material de estudio

Usa el sistema de `tetazas`: el catálogo sale de Drive y los pedidos llegan a la misma Google Sheet.

1. En la carpeta **Catálogo tazas** de Drive, crea la subcarpeta **Biodiversidad**.
2. Sube cada producto igual que en tetazas: `Pack ranita_18990.jpg`, o una carpeta con varias fotos y un texto de descripción.
3. Aparece aquí en unos 10 minutos. También se verá en tetazas, como una categoría más.

El `Codigo.gs` de tetazas exige 2 unidades y anota todo como tazón. La versión adaptada quita esas dos reglas para la carpeta Biodiversidad.

Los datos bancarios no están en este repositorio: se envían por WhatsApp después del pedido.

## Archivos de impresión

No los subas aquí. El repositorio es público y cualquiera podría descargarlos.

## Derechos

Las fotos de `quillay/fotos/`, `patagua/fotos/` y `chequen/fotos/` son de Juan Eduardo Siebold Carvallo (Viernes por el Bosque Nativo) y se usan con autorización. No se pueden reutilizar sin permiso del autor.

Las tipografías Sansita y Alegreya Sans usan la licencia SIL Open Font (ver `base/fuentes/`). Los textos y dibujos no tienen licencia de reutilización por ahora.
