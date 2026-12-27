/* Práctica independiente: reutiliza los datos y componentes de la tabla. */
(() => {
    const dialogo = document.querySelector('#aprendizaje');
    const panel = document.querySelector('#flashcards');
    const escapar = (texto) => String(texto).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const temas = { simbolos: 'Símbolos', nombres: 'Nombres', familias: 'Familias', oxidacion: 'Números de oxidación' };
    let tema = 'simbolos';
    let familia = '';
    let pendientes = [];
    let falladas = [];
    let total = 0;
    let recordadas = 0;
    let revelada = false;
    let esRepaso = false;

    function pintar(html, foco) {
        panel.innerHTML = html;
        panel.querySelector(foco)?.focus();
    }

    function configurar() {
        pintar(`
            <p class="etiqueta">Flashcards · A tu ritmo</p>
            <h2 tabindex="-1">¿Qué quieres practicar?</h2>
            <p>Piensa la respuesta, voltea la tarjeta y comprueba si la recordabas.</p>
            <div class="aprendizaje__opciones">
                <label>Contenido<select id="flashTema">${Object.entries(temas).map(([id, nombre]) => `<option value="${id}" ${tema === id ? 'selected' : ''}>${nombre}</option>`).join('')}</select></label>
                <label>Elementos<select id="flashFamilia"><option value="">Todas las familias</option>${CATEGORIAS_ELEMENTOS.filter(([id]) => elementos.some((x) => x.numeroAtomico && categoriaElemento(x.tipo) === id)).map(([id, nombre]) => `<option value="${id}" ${familia === id ? 'selected' : ''}>${nombre}</option>`).join('')}</select></label>
            </div>
            <p class="aprendizaje__nota">Hasta 10 tarjetas por ronda. Al terminar podrás repasar las que te hayan costado. Los resultados duran esta sesión.</p>
            <p class="aprendizaje__nota">Los números de oxidación se muestran según las fichas actuales del proyecto.</p>
            <button type="button" class="enlace-cruzado" data-flash="empezar">Empezar práctica →</button>
        `, 'h2');
    }

    function contenido(x) {
        const nombreFamilia = CATEGORIAS_ELEMENTOS.find(([id]) => id === categoriaElemento(x.tipo))?.[1] || x.tipo;
        const oxidacion = vacio(x.estadosDeOxidacion) ? x['estadoDeOxidación'] : x.estadosDeOxidacion;
        switch (tema) {
            case 'nombres': return [`¿Qué elemento tiene el símbolo ${x.simbolo}?`, x.elemento, `${x.elemento} ↔ ${x.simbolo} · Número atómico ${x.numeroAtomico}`];
            case 'familias': return [`¿A qué familia pertenece ${x.elemento} (${x.simbolo})?`, nombreFamilia, `Busca ${x.simbolo} en la tabla y relaciona su color con la familia ${nombreFamilia}.`];
            case 'oxidacion': return [`¿Qué números de oxidación aparecen en la ficha de ${x.elemento} (${x.simbolo})?`, String(oxidacion).replace(/\*/g, ''), 'Datos de la ficha del elemento. Repite la relación entre el símbolo y sus números de oxidación.'];
            default: return [`¿Cuál es el símbolo de ${x.elemento}?`, x.simbolo, `${x.simbolo} ↔ ${x.elemento} · Recuerda: la primera letra es mayúscula y la segunda, si existe, minúscula.`];
        }
    }

    function empezar() {
        tema = panel.querySelector('#flashTema').value;
        familia = panel.querySelector('#flashFamilia').value;
        const candidatos = elementos.filter((x) => x.numeroAtomico && (!familia || categoriaElemento(x.tipo) === familia) && (tema !== 'oxidacion' || !vacio(vacio(x.estadosDeOxidacion) ? x['estadoDeOxidación'] : x.estadosDeOxidacion)));
        for (let i = candidatos.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [candidatos[i], candidatos[j]] = [candidatos[j], candidatos[i]];
        }
        pendientes = candidatos.slice(0, 10);
        esRepaso = false;
        iniciarRonda();
    }

    function iniciarRonda() {
        total = pendientes.length;
        recordadas = 0;
        falladas = [];
        tarjeta();
    }

    function tarjeta() {
        revelada = false;
        if (!pendientes.length) return resumen();
        const [pregunta] = contenido(pendientes[0]);
        pintar(`
            <div class="aprendizaje__progreso"><span>${esRepaso ? 'Repaso' : escapar(temas[tema])}</span><span>Tarjeta ${total - pendientes.length + 1} de ${total}</span></div>
            <progress max="${total}" value="${total - pendientes.length}" aria-label="Tarjetas completadas"></progress>
            <article class="flashcard">
                <span class="etiqueta">Piensa la respuesta</span>
                <h2 tabindex="-1">${escapar(pregunta)}</h2>
                <p>Sin prisa. Intenta recordarlo antes de darle la vuelta.</p>
                <button type="button" class="enlace-cruzado" data-flash="voltear">Mostrar respuesta ↻</button>
            </article>
            <button type="button" class="enlace-cruzado" data-flash="configurar">Elegir otra práctica</button>
        `, '.flashcard h2');
    }

    function voltear() {
        if (revelada || !pendientes.length) return;
        revelada = true;
        const [pregunta, respuesta, ayuda] = contenido(pendientes[0]);
        const card = panel.querySelector('.flashcard');
        card.innerHTML = `<span class="etiqueta">Comprueba tu respuesta</span>
            <p>${escapar(pregunta)}</p>
            <h2 class="flashcard__respuesta" tabindex="-1">${escapar(respuesta)}</h2>
            <p>${escapar(ayuda)}</p>
            <div class="flashcard__acciones">
                <button type="button" class="enlace-cruzado" data-flash="repasar">Necesito repasarlo</button>
                <button type="button" class="enlace-cruzado" data-flash="recordado">Lo recordé ✓</button>
            </div>`;
        card.querySelector('h2').focus();
    }

    function resumen() {
        pintar(`<p class="etiqueta">${total ? 'Ronda terminada' : 'Sin tarjetas disponibles'}</p>
            <h2 tabindex="-1">${total ? `Has recordado ${recordadas} de ${total}` : 'Prueba otra selección'}</h2>
            <p>${falladas.length ? `Tienes ${falladas.length} tarjetas para repasar. Puedes intentarlas otra vez a tu ritmo.` : total ? '¡Buen trabajo! Puedes practicar con una nueva selección.' : 'No hay datos para esta combinación.'}</p>
            <div class="flashcard__acciones">
                ${falladas.length ? '<button type="button" class="enlace-cruzado" data-flash="repetir">Repasar pendientes</button>' : ''}
                <button type="button" class="enlace-cruzado" data-flash="configurar">Elegir otra práctica</button>
                <button type="button" class="enlace-cruzado" data-flash="cerrar">Volver a la tabla</button>
            </div>`, 'h2');
    }

    panel.addEventListener('click', (e) => {
        const accion = e.target.closest('[data-flash]')?.dataset.flash;
        if (accion === 'empezar') empezar();
        if (accion === 'configurar') configurar();
        if (accion === 'voltear') voltear();
        if (accion === 'cerrar') dialogo.close();
        if ((accion === 'recordado' || accion === 'repasar') && revelada) {
            const actual = pendientes.shift();
            if (accion === 'repasar') falladas.push(actual);
            else recordadas++;
            tarjeta();
        }
        if (accion === 'repetir' && falladas.length) {
            pendientes = [...falladas];
            esRepaso = true;
            iniciarRonda();
        }
    });
    document.querySelector('#btnAprender').addEventListener('click', () => {
        dialogo.showModal();
        configurar();
    });
    document.querySelector('#cerrarAprendizaje').addEventListener('click', () => dialogo.close());
    dialogo.addEventListener('click', (e) => { if (e.target === dialogo) dialogo.close(); });
})();
