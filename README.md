# Biodiversidad de Chile con el Profe Felipe

Sitio con fichas animadas de flora y fauna nativa. Cada producto lleva un QR a la ficha de su especie.

Es HTML, CSS y JavaScript sin instalación ni compilación.

## Estructura

- `index.html`: portada, la repisa de tazones
- `ranita/`: ficha de la ranita de Darwin, con su animación en `escena.css` y `escena.js`
- `plantilla/`: ficha vacía para copiar
- `base/especies.js`: lista de especies
- `base/arte/`: dibujos de los tazones
- `base/estilo.css`: estilo común

## Agregar una especie

1. Copia `plantilla/` con el nombre corto de la especie, por ejemplo `pudu/`.
2. Escribe la ficha y agrega sus fuentes.
3. En `base/especies.js`, cambia `lista: false` a `lista: true` (o agrega la especie).

No cambies el nombre de una carpeta cuyo QR ya esté impreso: el enlace dejaría de funcionar.

## Archivos de impresión

No los subas aquí. El repositorio es público y cualquiera podría descargarlos.

## Derechos

Las tipografías Sansita y Alegreya Sans usan la licencia SIL Open Font (ver `base/fuentes/`). Los textos y dibujos no tienen licencia de reutilización por ahora.
