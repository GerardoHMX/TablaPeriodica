/* Juegos de aprendizaje con botones: utilizables con ratón, tacto y teclado. */
(() => {
    const dialogo = document.querySelector('#aprendizaje');
    const panel = document.querySelector('#flashcards');
    const escapar = (texto) => String(texto).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const datos = elementos.filter((x) => x.numeroAtomico);
    const porSimbolo = new Map(datos.map((x) => [x.simbolo, x]));
    let juego = '';
    let cantidad = 4;
    let parejas = [];
    let simbolos = [];
    let resueltas = new Set();
    let nombreElegido = null;
    let simboloElegido = null;
    let intentos = 0;
    let secuenciaId = FRASES_MNEMOTECNICAS[0].id;
    let formato = 'simbolos';
    let disponibles = [];
    let orden = [];
    let completado = false;

    function mezclar(lista) {
        const copia = [...lista];
        for (let i = copia.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copia[i], copia[j]] = [copia[j], copia[i]];
        }
        // Evita presentar accidentalmente la secuencia completa ya resuelta.
        if (copia.length > 1 && copia.every((x, i) => x === lista[i])) copia.push(copia.shift());
        return copia;
    }

    function pintar(html, foco = 'h2') {
        panel.innerHTML = html;
        panel.querySelector(foco)?.focus();
    }

    function mensaje(texto) {
        panel.querySelector('#juegoEstado').textContent = texto;
    }

    function configurarParejas() {
        juego = 'parejas';
        pintar(`<h2 tabindex="-1">Emparejar nombres y símbolos</h2>
            <p>Selecciona un nombre y su símbolo, en el orden que prefieras. Las parejas correctas quedarán marcadas.</p>
            <div class="aprendizaje__opciones"><label>Tamaño de la ronda
                <select id="parejasCantidad">${[4, 6, 8].map((n) => `<option value="${n}" ${cantidad === n ? 'selected' : ''}>${n} parejas</option>`).join('')}</select>
            </label></div>
            <p class="aprendizaje__nota">Sin cronómetro. Puedes volver a intentarlo cuando te equivoques.</p>
            <button type="button" class="enlace-cruzado aprender__boton" data-juego="empezar-parejas">Empezar a emparejar →</button>`);
    }

    function iniciarParejas() {
        parejas = mezclar(datos).slice(0, cantidad);
        simbolos = mezclar(parejas);
        resueltas = new Set();
        nombreElegido = null;
        simboloElegido = null;
        intentos = 0;
        pintarParejas();
    }

    function botonPareja(x, lado) {
        const resuelta = resueltas.has(x.numeroAtomico);
        const seleccionado = (lado === 'nombre' ? nombreElegido : simboloElegido) === x.numeroAtomico;
        return `<button type="button" class="juego__pieza ${resuelta ? 'juego__pieza--resuelta' : ''}" data-pareja="${lado}" data-numero="${x.numeroAtomico}" aria-pressed="${seleccionado}" ${resuelta ? 'disabled' : ''}>${escapar(lado === 'nombre' ? x.elemento : x.simbolo)}${resuelta ? ' ✓' : ''}</button>`;
    }

    function pintarParejas(foco = 'h2') {
        const fin = resueltas.size === parejas.length;
        pintar(`<h2 tabindex="-1">${fin ? '¡Todas las parejas encontradas!' : 'Une cada nombre con su símbolo'}</h2>
            <p>${resueltas.size} de ${parejas.length} parejas · ${intentos} intentos</p>
            <div class="juego__parejas">
                <section aria-label="Nombres"><h3>Nombres</h3>${parejas.map((x) => botonPareja(x, 'nombre')).join('')}</section>
                <section aria-label="Símbolos"><h3>Símbolos</h3>${simbolos.map((x) => botonPareja(x, 'simbolo')).join('')}</section>
            </div>
            <p id="juegoEstado" class="juego__estado" role="status" aria-live="polite"></p>
            <div class="flashcard__acciones">
                ${fin ? `<button type="button" class="enlace-cruzado" data-juego="otra-ronda">Otra ronda</button>${cantidad < 8 ? `<button type="button" class="enlace-cruzado" data-juego="subir-nivel">Probar con ${cantidad + 2} parejas →</button>` : ''}` : ''}
                <button type="button" class="enlace-cruzado" data-juego="configurar-parejas">Elegir dificultad</button>
            </div>`, foco);
    }

    function elegirPareja(boton) {
        const numero = Number(boton.dataset.numero);
        if (resueltas.has(numero) || !parejas.some((x) => x.numeroAtomico === numero)) return;
        const lado = boton.dataset.pareja;
        if (lado === 'nombre') nombreElegido = nombreElegido === numero ? null : numero;
        else simboloElegido = simboloElegido === numero ? null : numero;
        let aviso = lado === 'nombre' ? 'Selecciona el símbolo que corresponde.' : 'Selecciona el nombre que corresponde.';
        let foco = `[data-pareja="${lado}"][data-numero="${numero}"]`;
        if (nombreElegido !== null && simboloElegido !== null) {
            intentos++;
            const nombre = parejas.find((x) => x.numeroAtomico === nombreElegido);
            const simbolo = parejas.find((x) => x.numeroAtomico === simboloElegido);
            if (nombreElegido === simboloElegido) {
                resueltas.add(numero);
                aviso = `¡Correcto! ${nombre.elemento} se escribe ${nombre.simbolo}.`;
                foco = resueltas.size === parejas.length ? 'h2' : '[data-pareja="nombre"]:not(:disabled)';
            } else {
                aviso = `${nombre.elemento} y ${simbolo.simbolo} no son pareja. Inténtalo otra vez.`;
            }
            nombreElegido = null;
            simboloElegido = null;
        }
        pintarParejas(foco);
        mensaje(aviso);
    }

    const secuencia = () => FRASES_MNEMOTECNICAS.find((x) => x.id === secuenciaId);
    const etiqueta = (s) => formato === 'nombres' ? porSimbolo.get(s).elemento : s;

    function configurarOrden() {
        juego = 'orden';
        pintar(`<h2 tabindex="-1">Ordenar la frase</h2>
            <p>Lee la historia y selecciona las tarjetas en el orden que te ayuda a recordar. Puedes empezar por símbolos y después probar con nombres.</p>
            <div class="aprendizaje__opciones">
                <label>Frase<select id="ordenSecuencia">${FRASES_MNEMOTECNICAS.map((x) => `<option value="${x.id}" ${x.id === secuenciaId ? 'selected' : ''}>${escapar(x.titulo)}</option>`).join('')}</select></label>
                <label>Tarjetas<select id="ordenFormato"><option value="simbolos" ${formato === 'simbolos' ? 'selected' : ''}>Símbolos</option><option value="nombres" ${formato === 'nombres' ? 'selected' : ''}>Nombres de los elementos</option></select></label>
            </div>
            <button type="button" class="enlace-cruzado aprender__boton" data-juego="empezar-orden">Empezar a ordenar →</button>`);
    }

    function iniciarOrden() {
        orden = [];
        disponibles = mezclar(secuencia().simbolos);
        completado = false;
        pintarOrden();
    }

    function pintarOrden(foco = 'h2') {
        const x = secuencia();
        pintar(`<h2 tabindex="-1">${completado ? '¡Secuencia completada!' : 'Ordena las tarjetas siguiendo la frase'}</h2>
            <p class="etiqueta">${escapar(x.tipo)} · ${formato === 'nombres' ? 'Nombres' : 'Símbolos'}</p>
            <blockquote class="frases__cita">${escapar(x.frase)}</blockquote>
            <p class="aprendizaje__nota">${escapar(x.nota)}</p>
            <h3>Tu secuencia · ${orden.length} de ${x.simbolos.length}</h3>
            <p>Selecciona una tarjeta disponible para añadirla al final. Para corregir, pulsa una tarjeta de tu secuencia y vuelve a colocarla.</p>
            <ol class="juego__orden" aria-label="Tu secuencia">${x.simbolos.map((_, i) => `<li>${orden[i]
                ? `<button type="button" class="juego__pieza" data-quitar="${i}" aria-label="Quitar ${escapar(etiqueta(orden[i]))} de la posición ${i + 1}" ${completado ? 'disabled' : ''}><small>${i + 1}</small>${escapar(etiqueta(orden[i]))}</button>`
                : `<span class="juego__hueco" aria-label="Posición ${i + 1} vacía">${i + 1} · …</span>`}</li>`).join('')}</ol>
            <h3>Tarjetas disponibles</h3>
            <div class="juego__banco">${disponibles.map((s) => `<button type="button" class="juego__pieza" data-orden-simbolo="${s}" ${orden.includes(s) || completado ? 'disabled' : ''}>${escapar(etiqueta(s))}</button>`).join('')}</div>
            <p id="juegoEstado" class="juego__estado" role="status" aria-live="polite"></p>
            <div class="flashcard__acciones">
                ${!completado ? `<button type="button" class="enlace-cruzado" data-juego="comprobar-orden" ${orden.length !== x.simbolos.length ? 'disabled' : ''}>Comprobar orden</button>
                    <button type="button" class="enlace-cruzado" data-juego="solucion-orden">Ver solución</button>` : formato === 'simbolos' ? '<button type="button" class="enlace-cruzado" data-juego="orden-nombres">Ahora con nombres →</button>' : ''}
                <button type="button" class="enlace-cruzado" data-juego="reiniciar-orden">Volver a intentarlo</button>
                <button type="button" class="enlace-cruzado" data-juego="configurar-orden">Elegir otra práctica</button>
            </div>
            <div id="ordenSolucion"></div>`, foco);
    }

    function comprobarOrden() {
        const esperado = secuencia().simbolos;
        if (orden.length !== esperado.length) return;
        const errores = esperado.flatMap((s, i) => s === orden[i] ? [] : [i + 1]);
        if (errores.length) {
            mensaje(`Tienes ${esperado.length - errores.length} de ${esperado.length} posiciones correctas. Revisa las posiciones ${errores.join(', ')}. Puedes retirar tarjetas y colocarlas de nuevo.`);
        } else {
            completado = true;
            pintarOrden();
            mensaje('¡Correcto! Has reconstruido toda la secuencia.');
        }
    }

    panel.addEventListener('click', (e) => {
        const pareja = e.target.closest('[data-pareja]');
        if (juego === 'parejas' && pareja && !pareja.disabled) elegirPareja(pareja);
        const agregar = e.target.closest('[data-orden-simbolo]');
        if (juego === 'orden' && agregar && !agregar.disabled && !completado) {
            const s = agregar.dataset.ordenSimbolo;
            if (!disponibles.includes(s) || orden.includes(s)) return;
            orden.push(s);
            pintarOrden(orden.length === disponibles.length ? '[data-juego="comprobar-orden"]' : '[data-orden-simbolo]:not(:disabled)');
            mensaje(`${etiqueta(s)} añadido en la posición ${orden.length}.`);
        }
        const quitar = e.target.closest('[data-quitar]');
        if (juego === 'orden' && quitar && !quitar.disabled && !completado) {
            const [s] = orden.splice(Number(quitar.dataset.quitar), 1);
            pintarOrden(`[data-orden-simbolo="${s}"]`);
            mensaje(`${etiqueta(s)} vuelve a estar disponible.`);
        }
        const accion = e.target.closest('[data-juego]');
        if (!accion || accion.disabled) return;
        switch (accion.dataset.juego) {
            case 'empezar-parejas':
                cantidad = Number(panel.querySelector('#parejasCantidad').value);
                iniciarParejas(); break;
            case 'configurar-parejas': configurarParejas(); break;
            case 'otra-ronda': iniciarParejas(); break;
            case 'subir-nivel': cantidad = Math.min(8, cantidad + 2); iniciarParejas(); break;
            case 'configurar-orden': configurarOrden(); break;
            case 'empezar-orden':
                secuenciaId = panel.querySelector('#ordenSecuencia').value;
                formato = panel.querySelector('#ordenFormato').value;
                iniciarOrden(); break;
            case 'reiniciar-orden': iniciarOrden(); break;
            case 'comprobar-orden': comprobarOrden(); break;
            case 'orden-nombres': formato = 'nombres'; iniciarOrden(); break;
            case 'solucion-orden':
                panel.querySelector('#ordenSolucion').innerHTML = `<h3>Solución</h3><ol class="frases__secuencia">${secuencia().simbolos.map((s, i) => `<li><span>${escapar(secuencia().pistas[i])}</span><strong>${s}</strong><span>${escapar(porSimbolo.get(s).elemento)}</span></li>`).join('')}</ol>`;
                mensaje('Solución disponible debajo de los botones. Pulsa «Volver a intentarlo» para ocultarla y empezar de nuevo.');
                break;
        }
    });
    document.querySelector('#btnEmparejar').addEventListener('click', () => {
        dialogo.showModal();
        configurarParejas();
    });
    document.querySelector('#btnOrdenar').addEventListener('click', () => {
        dialogo.showModal();
        configurarOrden();
    });
})();
