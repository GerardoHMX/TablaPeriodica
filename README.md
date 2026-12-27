# TablaPeriodica
La tabla periódica de los elementos

🔗 **Ver la página publicada:** [https://gerardohmx.github.io/TablaPeriodica/](https://gerardohmx.github.io/TablaPeriodica/)

Tabla periódica interactiva con estilo e-learning: propiedades, historia y usos de cada elemento, una versión con alimentos, modo claro/oscuro y opción para instalarla como app.

## Frases de aprendizaje

Las frases oficiales se editan en `frasesDatos.js`. El mismo catálogo se utiliza en «Frases para recordar» y «Ordenar la frase»; los visitantes no pueden añadir ni editar frases.

Cada entrada tiene un `id` único, `titulo`, `tipo`, `frase`, `simbolos`, `pistas` y `nota`. Debe haber una pista por símbolo, en el mismo orden, y las pistas deben aparecer en la frase. Las notas explican si se usan comienzos de palabras, letras internas o iniciales.

El catálogo contiene 16 secuencias que, en conjunto, cubren los 118 elementos. Está ordenado por periodos y tramos, grupos y series del bloque f. Algunas secuencias se solapan para permitir distintas formas de repaso.

Tras editarlo, ejecuta `node --test tests/frases.test.cjs` para comprobar la cobertura, las pistas y el orden. Al publicar cambios, aumenta `VERSION` en `sw.js` para actualizar la copia sin conexión.
