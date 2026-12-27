/* Práctica con las frases oficiales definidas en frasesDatos.js. */
(() => {
    const dialogo = document.querySelector('#aprendizaje');
    const panel = document.querySelector('#flashcards');
    const escapar = (texto) => String(texto).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const porSimbolo = new Map(elementos.filter((x) => x.numeroAtomico).map((x) => [x.simbolo, x]));
    const opciones = FRASES_MNEMOTECNICAS;
    let seleccion = opciones[0].id;
    let etapa = 'leer';
    const actual = () => opciones.find((x) => x.id === seleccion);

    function pintar() {
        const x = actual();
        const frase = x.frase;
        panel.innerHTML = `
            <h2 tabindex="-1">Frases para recordar</h2>
            <div class="aprendizaje__opciones">
                <label>Secuencia<select id="fraseSecuencia">${opciones.map((op) => `<option value="${op.id}" ${op.id === seleccion ? 'selected' : ''}>${escapar(op.titulo)}</option>`).join('')}</select></label>
            </div>
            <div class="frases__pasos" role="group" aria-label="Forma de practicar">
                ${[['leer', '1. Leer'], ['completar', '2. Completar'], ['recordar', '3. Recordar']].map(([id, nombre]) => `<button type="button" class="enlace-cruzado" data-frase-etapa="${id}" aria-pressed="${etapa === id}">${nombre}</button>`).join('')}
            </div>
            <p class="etiqueta">${escapar(x.tipo)}</p>
            <blockquote class="frases__cita">${escapar(frase)}</blockquote>
            ${etapa === 'leer' ? lectura(x) : ejercicio(x)}`;
        panel.querySelector('h2').focus();
    }

    function lectura(x) {
        return `<p class="aprendizaje__nota">${escapar(x.nota)}</p>
            <ol class="frases__secuencia">${x.simbolos.map((simbolo, i) => {
                const elemento = porSimbolo.get(simbolo);
                return `<li><span class="frases__pista">${escapar(x.pistas[i])}</span><strong>${escapar(simbolo)}</strong><span>${escapar(elemento.elemento)}</span></li>`;
            }).join('')}</ol>`;
    }

    function ejercicio(x) {
        return `<p>${etapa === 'completar' ? 'Completa los símbolos que faltan siguiendo el orden de la frase.' : 'Reconstruye toda la secuencia con ayuda de la frase.'} Cuida las mayúsculas y minúsculas.</p>
            <form id="fraseEjercicio">
                <ol class="frases__secuencia">${x.simbolos.map((simbolo, i) => `<li>${etapa === 'completar' && i % 2 === 0
                    ? `<span class="frases__pista">Posición ${i + 1}</span><strong>${escapar(simbolo)}</strong>`
                    : `<label for="simbolo-${i}">Posición ${i + 1}</label><input id="simbolo-${i}" data-posicion="${i}" type="text" maxlength="3" autocomplete="off" autocapitalize="off" spellcheck="false" required>`}</li>`).join('')}</ol>
                <div class="flashcard__acciones">
                    <button type="submit" class="enlace-cruzado">Comprobar respuestas</button>
                    <button type="button" class="enlace-cruzado" data-frase-solucion>Ver solución</button>
                </div>
                <div id="fraseResultado" role="status" aria-live="polite"></div>
            </form>`;
    }

    function comprobar(revelar = false) {
        const x = actual();
        const campos = [...panel.querySelectorAll('[data-posicion]')];
        let aciertos = 0;
        const respuestas = campos.map((campo) => {
            const i = Number(campo.dataset.posicion);
            const simbolo = x.simbolos[i];
            const bien = campo.value.trim() === simbolo;
            if (bien) aciertos++;
            if (!revelar) campo.setAttribute('aria-invalid', String(!bien));
            return `<li>Posición ${i + 1}: <strong>${escapar(simbolo)}</strong> · ${escapar(porSimbolo.get(simbolo).elemento)}${revelar ? '' : bien ? ' — Correcto' : ` — Tu respuesta: ${escapar(campo.value.trim() || 'sin responder')}`}</li>`;
        });
        panel.querySelector('#fraseResultado').innerHTML = `<h3>${revelar ? 'Solución de los huecos' : `${aciertos} de ${campos.length} respuestas correctas`}</h3><ul>${respuestas.join('')}</ul><p>Puedes corregir tus respuestas o volver a «Leer» para repasar las asociaciones.</p>`;
    }

    panel.addEventListener('change', (e) => {
        if (e.target.id !== 'fraseSecuencia') return;
        seleccion = e.target.value;
        etapa = 'leer';
        pintar();
    });
    panel.addEventListener('click', (e) => {
        const paso = e.target.closest('[data-frase-etapa]');
        if (paso && !paso.disabled) {
            etapa = paso.dataset.fraseEtapa;
            pintar();
        }
        if (e.target.closest('[data-frase-solucion]')) comprobar(true);
    });
    panel.addEventListener('submit', (e) => {
        if (e.target.id === 'fraseEjercicio') {
            e.preventDefault();
            comprobar();
        }
    });
    document.querySelector('#btnFrases').addEventListener('click', () => {
        etapa = 'leer';
        dialogo.showModal();
        pintar();
    });
})();
