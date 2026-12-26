# Biodiversidad de Chile con el Profe Felipe

Un sitio de estudio y contemplación de la flora y fauna nativa de Chile, sin fines de lucro. Cada producto lleva un QR a la ficha de su especie.

Es HTML, CSS y JavaScript sin instalación ni compilación.

## Estructura

- `index.html`: portada, un recorrido por ecosistemas
- `materiales/`: sección donde se compra el material de estudio
- `ranita/`, `pudu/`, `condor/`, `belloto/`, `quillay/`, `peumo/`, `patagua/`, `chequen/`, `martin-pescador/`: una carpeta por especie
  - `index.html`: textos y escena
  - `escena.css`: qué se mueve en cada paso
  - `sprites/`: dibujos sueltos (la ranita todavía tiene el suyo dentro de `index.html`)
  - `fotos/`: fotos reales (quillay, patagua y chequén)
- `plantilla/`: ficha vacía para copiar
- `base/`: lista de especies y ecosistemas (`especies.js`), estilo, tipografías y motor de pasos

## Reemplazar un dibujo

1. Exporta tu dibujo en PNG o SVG con **fondo transparente**, recortado al borde y mirando a la **derecha**. En PNG basta con 800 px en el lado mayor.
2. Súbelo a la carpeta `sprites/` de la especie.
3. Si es SVG con el mismo nombre, queda listo. Si es PNG, cambia `.svg` por `.png` en el `index.html` de la especie y en `base/especies.js`.

| Especie | Sprites |
| --- | --- |
| Pudú | `pudu`, `helecho`, `perro` |
| Cóndor | `condor-posado`, `condor-volando` (visto desde arriba, cabeza arriba) |
| Belloto | `fruto`, `brote`, `belloto` |
| Quillay | `flor`, `fruto`, `semilla`, `abeja`, `quillay` |
| Peumo | `hoja-haz`, `hoja-enves`, `frutos`, `peumo`, `peumo-seco` (misma silueta que `peumo`) |
| Martín pescador | `macho`, `hembra`, `picada` (horizontal, el código lo inclina), `pez` (mira a la izquierda) |

## Agregar una especie

1. Copia `plantilla/` con el nombre corto de la especie.
2. Escribe la ficha y agrega sus fuentes.
3. Agrégala en `base/especies.js`, con su ecosistema (`eco`). Para un ecosistema nuevo, súmalo ahí y dale color en `base/estilo.css`.

No cambies el nombre de una carpeta cuyo QR ya esté impreso: el enlace dejaría de funcionar.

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
