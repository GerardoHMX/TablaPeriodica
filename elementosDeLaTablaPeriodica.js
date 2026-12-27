/* =========================================================
   Tabla Periódica interactiva
   Datos: `elementos` (constantes.js) y `elementosComoAlimentos`
   (coincidenciaAlimentos.js). Sin dependencias externas.
   ========================================================= */

const $ = (sel, raiz = document) => raiz.querySelector(sel);

const modal = $("#detail");
const cuerpoModal = $("#elementDetail");
const contenido = $("#contenido");
const leyenda = $("#leyenda");
const buscador = $("#buscar");
const conteo = $("#conteo");

const estado = {
    modo: "elementos",
    filtro: null,
    busqueda: "",
    actual: null,
};

/* ---------- Utilidades ---------- */

const normalizar = (texto) =>
    String(texto ?? "")
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .toLowerCase()
        .trim();

const slug = (texto) => normalizar(texto).replace(/\s+/g, "-");

const vacio = (v) => v === undefined || v === null || v === "";

const valor = (v, unidad = "") => (vacio(v) ? "—" : `${v}${unidad ? " " + unidad : ""}`);

const icono = (id) => `<svg class="icono" aria-hidden="true"><use href="#i-${id}"/></svg>`;

const lista = (texto) =>
    String(texto ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

/* ---------- Configuración de cada modo ---------- */

const CATEGORIAS_ELEMENTOS = [
    ["metal-alcalino", "Metales alcalinos"],
    ["metal-alcalinoterreo", "Alcalinotérreos"],
    ["metal-de-transicion", "Metales de transición"],
    ["otros-metales", "Otros metales"],
    ["metaloides", "Metaloides"],
    ["no-metal", "No metales"],
    ["halogeno", "Halógenos"],
    ["gas-noble", "Gases nobles"],
    ["lantanido", "Lantánidos"],
    ["actinidio", "Actínidos"],
    ["elemento-desconocido", "Propiedades desconocidas"],
];

const categoriaElemento = (tipo) => {
    const s = slug(tipo);
    if (s.startsWith("lantanido")) return "lantanido";
    if (s.startsWith("actinidio")) return "actinidio";
    return s;
};

const MODOS = {
    elementos: {
        datos: () => elementos,
        categoria: (x) => (x.tipo ? categoriaElemento(x.tipo) : null),
        categorias: () => CATEGORIAS_ELEMENTOS,
        nombre: (x) => x.elemento,
        dato: (x) => `${x.pesoAtomico} u`,
        etiqueta: "118 elementos",
        titulo: "Tabla periódica de los elementos",
        descripcion:
            "Pasa el cursor o toca cualquier elemento para descubrir sus propiedades, su historia y sus usos. Los colores agrupan a las familias químicas: tócalos para filtrar.",
        placeholder: "Busca por nombre, símbolo o número…",
        guia: ["Número atómico", "Símbolo químico", "Nombre", "Masa atómica (u)"],
        tarjetas: [
            ["flechas", "Grupos (columnas)", "Los 18 grupos reúnen elementos con el mismo número de electrones externos, por eso reaccionan de forma parecida."],
            ["capas", "Periodos (filas)", "El número de periodo indica cuántas capas de electrones tiene el átomo. Bajando una fila, el átomo crece."],
            ["info", "Familias por color", "Cada color es una familia química. Toca una etiqueta de la leyenda para resaltar sólo esa familia."],
        ],
    },
    alimentos: {
        datos: () => elementosComoAlimentos,
        categoria: (x) => (x.grupoNutricional ? slug(x.grupoNutricional) : x.id ? "neutra" : null),
        categorias: () => {
            const vistos = new Map();
            elementosComoAlimentos.forEach((x) => {
                if (x.grupoNutricional) vistos.set(slug(x.grupoNutricional), x.grupoNutricional);
            });
            return [...vistos.entries()].sort((a, b) => a[1].localeCompare(b[1], "es"));
        },
        nombre: (x) => x.nombreAlimento,
        dato: (x) => `${x.calorias} kcal`,
        etiqueta: "Aprende jugando",
        titulo: "La tabla periódica de los alimentos",
        descripcion:
            "Cada símbolo químico coincide con un alimento cuyo nombre empieza igual. Una manera divertida de memorizar los elementos… y de conocer lo que comes.",
        placeholder: "Busca un alimento o un elemento…",
        guia: ["Número atómico", "Símbolo químico", "Alimento", "Calorías"],
        tarjetas: [
            ["atomo", "Símbolo = alimento", "El nombre (o las iniciales) de cada alimento coincide con el símbolo del elemento: H de Harina, He de Helado…"],
            ["manzana", "Grupos nutricionales", "Frutas, verduras, cereales, lácteos, carnes y más: cada grupo tiene su propio color para distinguirlo de un vistazo."],
            ["corazon", "Ficha nutricional", "Toca un alimento para ver calorías, macronutrientes, vitaminas, minerales, beneficios y riesgos."],
        ],
    },
};

const config = () => MODOS[estado.modo];

/** Emoji que representa a un alimento (o, si falta, a su grupo nutricional) */
const emojiAlimento = (x) => emojisAlimentos[x.simbolo] ?? emojisGrupoNutricional[x.grupoNutricional] ?? "🍽️";

/** Elementos reales (con número atómico) ordenados, para navegar con anterior/siguiente */
const ordenados = () =>
    config()
        .datos()
        .filter((x) => x.numeroAtomico)
        .sort((a, b) => a.numeroAtomico - b.numeroAtomico);

/* ---------- Tabla ---------- */

const FILA_DE_PERIODO = { 1: 2, 2: 3, 3: 4, 4: 5, 5: 6, 6: 7, 7: 8, 9: 10, 10: 11 };
const ETIQUETA_PERIODO = { 9: "*", 10: "**" };

function contenidoCelda(x) {
    const c = config();
    const emoji = estado.modo === "alimentos" ? `<span class="celda__emoji" aria-hidden="true">${emojiAlimento(x)}</span>` : "";
    return `
        ${emoji}
        <span class="celda__num">${x.numeroAtomico}</span>
        <span class="celda__simbolo">${x.simbolo}</span>
        <span class="celda__nombre">${c.nombre(x)}</span>
        <span class="celda__dato">${c.dato(x)}</span>`;
}

function crearTabla() {
    const c = config();
    const partes = ['<span class="encabezado" style="grid-row:1;grid-column:1"></span>'];

    for (let g = 1; g <= 18; g++) {
        partes.push(`<span class="encabezado encabezado--grupo" style="grid-row:1;grid-column:${g + 1}">${g}</span>`);
    }

    let n = 0;
    Object.entries(FILA_DE_PERIODO).forEach(([periodo, fila]) => {
        periodo = Number(periodo);
        partes.push(
            `<span class="encabezado" style="grid-row:${fila};grid-column:1">${ETIQUETA_PERIODO[periodo] ?? periodo}</span>`
        );

        c.datos()
            .filter((x) => x.periodo === periodo)
            .forEach((x, col) => {
                const pos = `grid-row:${fila};grid-column:${col + 2};--i:${n++}`;
                const cat = c.categoria(x);

                if (x.id !== undefined) {
                    const catSerie = x.id === "*" ? "lantanido" : "actinidio";
                    partes.push(`
                        <button type="button" class="celda celda--serie cat-${cat}" style="${pos}" data-serie="${catSerie}"
                            aria-label="Elementos ${x.elementos}, ver ${catSerie === "lantanido" ? "lantánidos" : "actínidos"}">
                            <span class="celda__num">${x.id}</span>
                            <span class="celda__simbolo">${x.elementos}</span>
                            <span class="celda__dato">${catSerie === "lantanido" ? "Lantánidos" : "Actínidos"}</span>
                        </button>`);
                } else if (x.numeroAtomico) {
                    partes.push(`
                        <button type="button" class="celda cat-${cat}" style="${pos}" data-num="${x.numeroAtomico}" data-cat="${cat}"
                            aria-label="${c.nombre(x)}, ${x.simbolo}, número atómico ${x.numeroAtomico}">
                            ${contenidoCelda(x)}
                        </button>`);
                }
            });
    });

    partes.push('<div class="separador" style="grid-row:9"></div>');
    partes.push(`<div id="vistaPrevia" class="vista-previa" aria-hidden="true"></div>`);

    contenido.innerHTML = partes.join("");
    pintarVistaPrevia(null);
    aplicarFiltros();
}

/* Panel que explica cómo leer una casilla o resume el elemento señalado */
function pintarVistaPrevia(x) {
    const panel = $("#vistaPrevia");
    if (!panel) return;
    const c = config();
    const ejemplo = x ?? c.datos().find((e) => e.numeroAtomico === 26) ?? ordenados()[0];
    const cat = c.categoria(ejemplo);

    let guia;
    if (!x) {
        guia = `<strong>¿Cómo leer una casilla?</strong>
            ${c.guia.map((t) => `<span class="guia-linea">${t}</span>`).join("")}`;
    } else if (estado.modo === "elementos") {
        guia = `<strong>${x.elemento}</strong>
            <span class="guia-linea">${(CATEGORIAS_ELEMENTOS.find(([k]) => k === cat) || [, x.tipo])[1]}</span>
            <span class="guia-linea">Fase: ${valor(x.faseATemperaturayPresionEstandar)}</span>
            <span class="guia-linea">Configuración: ${valor(x.configuracionElectronica)}</span>
            <span class="vista-previa__extra">Haz clic para ver todo sobre el ${x.elemento.toLowerCase()}.</span>`;
    } else {
        guia = `<strong>${emojiAlimento(x)} ${x.nombreAlimento}</strong>
            <span class="guia-linea">${x.grupoNutricional}</span>
            <span class="guia-linea">${x.calorias} kcal · ${x.proteinas} g proteína</span>
            <span class="guia-linea">Elemento: ${x.elemento}</span>
            <span class="vista-previa__extra">Haz clic para ver su ficha nutricional.</span>`;
    }

    panel.innerHTML = `
        <div class="vista-previa__casilla ${x ? "cat-" + cat : ""}">${contenidoCelda(ejemplo)}</div>
        <div class="vista-previa__guia">${guia}</div>`;
}

/* ---------- Leyenda, búsqueda y filtros ---------- */

function crearLeyenda() {
    leyenda.innerHTML = config()
        .categorias()
        .map(
            ([clave, nombre], i) => `
            <button type="button" class="chip cat-${clave}" data-cat="${clave}" aria-pressed="false" style="animation-delay:${i * 25}ms">
                <span class="chip__punto"></span>${nombre}
            </button>`
        )
        .join("");
}

/* Relevancia de un resultado: 0 = no coincide; mayor = mejor coincidencia */
function relevancia(x, q) {
    if (!q) return 1;
    const simbolo = normalizar(x.simbolo);
    const nombres = [x.elemento, x.nombreAlimento].filter(Boolean).map(normalizar);
    if (simbolo === q || String(x.numeroAtomico) === q) return 5;
    if (nombres.some((n) => n === q)) return 4;
    if (nombres.some((n) => n.startsWith(q))) return 3;
    if (simbolo.startsWith(q)) return 2;
    const textos = [...nombres, x.grupoNutricional, x.tipo].filter(Boolean).map(normalizar);
    return textos.some((t) => t.includes(q)) ? 1 : 0;
}

const coincide = (x, q) => relevancia(x, q) > 0;

function aplicarFiltros() {
    const q = normalizar(estado.busqueda);
    const datos = config().datos();
    let total = 0;

    contenido.querySelectorAll(".celda").forEach((celda) => {
        if (celda.dataset.serie) {
            const apagada = q || (estado.filtro && estado.filtro !== celda.dataset.serie);
            celda.classList.toggle("is-tenue", Boolean(apagada));
            return;
        }
        const x = datos.find((e) => e.numeroAtomico === Number(celda.dataset.num));
        const visible = (!estado.filtro || celda.dataset.cat === estado.filtro) && coincide(x, q);
        celda.classList.toggle("is-tenue", !visible);
        celda.classList.toggle("is-resaltada", visible && Boolean(q || estado.filtro));
        if (visible) total++;
    });

    conteo.textContent = q || estado.filtro ? `${total} ${total === 1 ? "resultado" : "resultados"}` : "";

    leyenda.classList.toggle("hay-filtro", Boolean(estado.filtro));
    leyenda.querySelectorAll(".chip").forEach((chip) => {
        const activo = chip.dataset.cat === estado.filtro;
        chip.classList.toggle("is-activo", activo);
        chip.setAttribute("aria-pressed", activo);
    });
}

function alternarFiltro(cat) {
    estado.filtro = estado.filtro === cat ? null : cat;
    aplicarFiltros();
}

/* ---------- Modo (elementos / alimentos) ---------- */

function cambiarModo(modo, { guardar = true } = {}) {
    if (!MODOS[modo]) return;
    estado.modo = modo;
    estado.filtro = null;
    if (guardar) localStorage.setItem("modo", modo);

    const c = config();
    $("#introEtiqueta").textContent = c.etiqueta;
    $("#titulo").textContent = c.titulo;
    $("#introDescripcion").textContent = c.descripcion;
    buscador.placeholder = c.placeholder;
    document.title = `${c.titulo} · Tabla Periódica`;

    document.querySelectorAll(".selector__op").forEach((b) => {
        const activo = b.dataset.modo === modo;
        b.classList.toggle("is-activo", activo);
        b.setAttribute("aria-selected", activo);
    });

    $("#comoFunciona").innerHTML = c.tarjetas
        .map(
            ([ic, titulo, texto], i) => `
            <article class="tarjeta" style="animation-delay:${i * 80}ms">
                <span class="tarjeta__icono">${icono(ic)}</span>
                <h3>${titulo}</h3>
                <p>${texto}</p>
            </article>`
        )
        .join("");

    crearLeyenda();
    crearTabla();
}

/* ---------- Detalle ---------- */

/* Modelo de Bohr: capas de electrones girando alrededor del núcleo */
function modeloBohr(x) {
    const capas = lista(x.electronesPorNivel).map(Number).filter((n) => n > 0);
    if (!capas.length) return "";
    const minR = 26;
    const maxR = 70;
    const paso = capas.length > 1 ? (maxR - minR) / (capas.length - 1) : 0;

    const orbitas = capas
        .map((cantidad, k) => {
            const r = capas.length > 1 ? minR + k * paso : 44;
            const puntos = Array.from({ length: cantidad }, (_, j) => {
                const a = (2 * Math.PI * j) / cantidad;
                return `<circle class="bohr__electron" cx="${(75 + r * Math.cos(a)).toFixed(2)}" cy="${(75 + r * Math.sin(a)).toFixed(2)}" r="2.3"/>`;
            }).join("");
            return `<circle class="bohr__orbita" cx="75" cy="75" r="${r}"/>
                <g class="bohr__giro" style="animation-duration:${14 + k * 7}s">${puntos}</g>`;
        })
        .join("");

    return `
        <svg class="bohr" viewBox="0 0 150 150" role="img" aria-label="Modelo atómico: ${capas.join(", ")} electrones por capa">
            ${orbitas}
            <circle class="bohr__nucleo" cx="75" cy="75" r="15"/>
            <text class="bohr__texto" x="75" y="75">${x.simbolo}</text>
        </svg>`;
}

const propiedades = (filas) =>
    `<dl class="propiedades">${filas
        .map(([t, v]) => `<div class="propiedad"><dt>${t}</dt><dd>${v}</dd></div>`)
        .join("")}</dl>`;

const bloque = (ic, titulo, html, extra = "") =>
    `<section class="bloque ${extra}"><h3 class="bloque__titulo">${icono(ic)}${titulo}</h3>${html}</section>`;

function cabecera(x, titulo, subtitulo, categoria, catTexto, lateral = "") {
    return `
        <header class="detalle-cabecera cat-${categoria}">
            <div class="ficha">${contenidoCelda(x)}</div>
            <div class="detalle-titulo">
                <h2 id="detalleTitulo">${titulo}</h2>
                <p>${subtitulo}</p>
                <span class="pildora">${catTexto}</span>
            </div>
            ${lateral}
        </header>`;
}

function botonesAccion(x, otroModo, texto, { conCompartir = true } = {}) {
    const compartir = conCompartir
        ? `<button type="button" class="enlace-cruzado" data-compartir-detalle>
                ${icono("compartir")} Compartir
            </button>`
        : "";
    return `
        <div class="etiquetas">
            <button type="button" class="enlace-cruzado" data-cruzar="${otroModo}" data-num="${x.numeroAtomico}">
                ${icono(otroModo === "alimentos" ? "manzana" : "atomo")} ${texto}
            </button>
            ${compartir}
        </div>`;
}

function detalleElemento(x) {
    const alimento = elementosComoAlimentos.find((a) => a.numeroAtomico === x.numeroAtomico);
    const cat = categoriaElemento(x.tipo);
    const nombreCat = (CATEGORIAS_ELEMENTOS.find(([k]) => k === cat) || [, x.tipo])[1];
    const oxidacion = vacio(x.estadosDeOxidacion) ? x["estadoDeOxidación"] : x.estadosDeOxidacion;

    return `
        ${cabecera(x, x.elemento, `Elemento número ${x.numeroAtomico} · Grupo ${valor(x.grupo)} · Periodo ${x.periodo > 7 ? x.periodo - 3 : x.periodo}`, cat, nombreCat, modeloBohr(x))}
        <div class="secciones">
            ${bloque("libro", "Breve descripción", `<p>${valor(x.breveDescripcion)}</p>`)}
            <div class="rejilla-2">
                ${bloque("reloj", "Historia", `<p>${valor(x.historia)}</p>`)}
                ${bloque("matraz", "Usos", `<p>${valor(x.usos)}</p>`)}
            </div>
            ${bloque("termometro", "Propiedades físicas", propiedades([
                ["Fase (condiciones estándar)", valor(x.faseATemperaturayPresionEstandar)],
                ["Masa atómica", valor(x.pesoAtomico, "u")],
                ["Punto de fusión", valor(x.puntoDeFusion, "°C")],
                ["Punto de ebullición", valor(x.puntoDeEbullicion, "°C")],
                ["Estructura cristalina", valor(x.estructuraCristalina)],
            ]))}
            ${bloque("capas", "Estructura atómica", propiedades([
                ["Configuración electrónica", valor(x.configuracionElectronica)],
                ["Electrones por nivel", valor(x.electronesPorNivel)],
                ["Radio atómico", valor(x.radioAtomico, "pm")],
                ["Radio covalente", valor(x.radioCovalente, "pm")],
                ["Radio de Van der Waals", valor(x.radioDeVanDerWaals, "pm")],
                ["Radio iónico", valor(x.radioIonico)],
            ]))}
            ${bloque("rayo", "Propiedades químicas", propiedades([
                ["Electronegatividad (Pauling)", valor(vacio(x.electronegatividadDePauling) ? x.electronegatividad : x.electronegatividadDePauling)],
                ["Energía de ionización", valor(x.energiaDeIonizacion, "kJ/mol")],
                ["Afinidad electrónica", valor(x.afinidadElectronica, "kJ/mol")],
                ["Estados de oxidación", valor(oxidacion)],
                ["Valencia", valor(x.valencia)],
            ]))}
            ${alimento ? botonesAccion(x, "alimentos", `Ver como alimento: ${alimento.nombreAlimento}`, { conCompartir: false }) : ""}
        </div>`;
}

/* Ilustración del alimento: emoji grande sobre un "plato" con el color de su grupo */
function ilustracionAlimento(x) {
    return `
        <figure class="plato" role="img" aria-label="Ilustración: ${x.nombreAlimento}">
            <span class="plato__brillo plato__brillo--1"></span>
            <span class="plato__brillo plato__brillo--2"></span>
            <span class="plato__emoji">${emojiAlimento(x)}</span>
        </figure>`;
}

function detalleAlimento(x) {
    const cat = slug(x.grupoNutricional);
    const macros = [
        ["proteinas", "Proteínas", Number(x.proteinas) || 0],
        ["grasas", "Grasas", Number(x.grasas) || 0],
        ["carbohidratos", "Carbohidratos", Number(x.carbohidratos) || 0],
        ["fibra", "Fibra", Number(x.fibra) || 0],
    ];
    const suma = macros.reduce((t, m) => t + m[2], 0) || 1;
    const chips = (texto) =>
        lista(texto).length ? `<div class="etiquetas">${lista(texto).map((t) => `<span class="pildora">${t}</span>`).join("")}</div>` : "<p>—</p>";

    return `
        ${cabecera(x, x.nombreAlimento, `${vacio(x.descripcion) ? "" : x.descripcion + " · "}Representa al ${x.elemento.toLowerCase()} (${x.simbolo})`, cat, `${emojisGrupoNutricional[x.grupoNutricional] ?? ""} ${x.grupoNutricional}`, ilustracionAlimento(x))}
        <div class="secciones">
            <div class="estadisticas">
                <div class="estadistica"><div class="estadistica__valor">${valor(x.calorias)}</div><div class="estadistica__etiqueta">kcal</div></div>
                ${macros.map(([, n, v]) => `<div class="estadistica"><div class="estadistica__valor">${v} g</div><div class="estadistica__etiqueta">${n}</div></div>`).join("")}
            </div>
            ${bloque("capas", "Composición de macronutrientes", `<div class="barras">${macros
                .map(([clave, n, v]) => `
                    <div class="nutri-${clave}">
                        <div class="barra-nutri__cab"><span>${n}</span><span>${Math.round((v / suma) * 100)} %</span></div>
                        <div class="barra-nutri__pista"><div class="barra-nutri__relleno" style="--v:${(v / suma) * 100}%"></div></div>
                    </div>`)
                .join("")}</div>`)}
            ${bloque("libro", "Valor nutricional", `<p>${valor(x.valorNutricional)}</p>`)}
            <div class="rejilla-2">
                ${bloque("corazon", "Beneficios", `<p>${valor(x.beneficios)}</p>`, "bloque--bueno")}
                ${bloque("alerta", "Riesgos", `<p>${valor(x.riesgos)}</p>`, "bloque--riesgo")}
            </div>
            <div class="rejilla-2">
                ${bloque("fuego", "Vitaminas", chips(x.vitaminas))}
                ${bloque("matraz", "Minerales", chips(x.minerales))}
            </div>
            ${botonesAccion(x, "elementos", `Ver el elemento: ${x.elemento}`)}
        </div>`;
}

function mostrarDetalle(numeroAtomico) {
    const x = ordenados().find((e) => e.numeroAtomico === Number(numeroAtomico));
    if (!x) return;
    estado.actual = x.numeroAtomico;

    cuerpoModal.innerHTML = estado.modo === "elementos" ? detalleElemento(x) : detalleAlimento(x);
    cuerpoModal.scrollTop = 0;

    const orden = ordenados();
    const i = orden.indexOf(x);
    modal.querySelector('[data-nav="-1"]').disabled = i === 0;
    modal.querySelector('[data-nav="1"]').disabled = i === orden.length - 1;

    history.replaceState(null, "", `#/${estado.modo}/${x.simbolo}`);
    if (!modal.open) modal.showModal();
}

function navegar(delta) {
    const orden = ordenados();
    const i = orden.findIndex((e) => e.numeroAtomico === estado.actual);
    const siguiente = orden[i + delta];
    if (siguiente) mostrarDetalle(siguiente.numeroAtomico);
}

function cerrarDetalle() {
    if (modal.open) modal.close();
}

modal.addEventListener("close", () => {
    estado.actual = null;
    history.replaceState(null, "", location.pathname + location.search);
});

/* ---------- Compartir ---------- */

function aviso(texto) {
    const t = $("#aviso");
    t.textContent = texto;
    t.classList.add("is-visible");
    clearTimeout(aviso.temporizador);
    aviso.temporizador = setTimeout(() => t.classList.remove("is-visible"), 2600);
}

async function compartir({ title, text, url }) {
    if (navigator.share) {
        try {
            await navigator.share({ title, text, url });
        } catch (e) {
            /* El usuario canceló: no hacemos nada */
        }
        return;
    }
    try {
        await navigator.clipboard.writeText(url);
        aviso("Enlace copiado al portapapeles");
    } catch (e) {
        prompt("Copia este enlace:", url);
    }
}

function compartirSitio() {
    compartir({
        title: "Tabla Periódica interactiva",
        text: "Aprende la tabla periódica de forma visual: propiedades, historia, usos ¡y su versión con alimentos!",
        url: location.origin + location.pathname,
    });
}

function compartirDetalle() {
    const x = ordenados().find((e) => e.numeroAtomico === estado.actual);
    if (!x) return;
    const nombre = config().nombre(x);
    compartir({
        title: `${nombre} (${x.simbolo}) · Tabla Periódica`,
        text:
            estado.modo === "elementos"
                ? `Descubre el ${x.elemento.toLowerCase()}: número atómico ${x.numeroAtomico}.`
                : `${nombre} representa al ${x.elemento.toLowerCase()} (${x.simbolo}) en la tabla periódica de los alimentos.`,
        url: location.href,
    });
}

/* ---------- Instalar como app (PWA) ---------- */

let eventoInstalar = null;
const btnInstalar = $("#btnInstalar");
const esIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const instalada = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

if (esIOS && !instalada()) btnInstalar.hidden = false;

window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    eventoInstalar = e;
    btnInstalar.hidden = false;
});

window.addEventListener("appinstalled", () => {
    btnInstalar.hidden = true;
    eventoInstalar = null;
    aviso("¡Listo! La app quedó instalada");
});

btnInstalar.addEventListener("click", async () => {
    if (eventoInstalar) {
        eventoInstalar.prompt();
        await eventoInstalar.userChoice;
        eventoInstalar = null;
        btnInstalar.hidden = true;
    } else if (esIOS) {
        aviso("En Safari toca Compartir y luego «Agregar a inicio»");
    }
});

if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
}

/* ---------- Tema claro / oscuro ---------- */

function aplicarTema(tema) {
    document.documentElement.dataset.tema = tema;
    $('meta[name="theme-color"]').setAttribute("content", tema === "oscuro" ? "#0d0f17" : "#4f46e5");
}

$("#btnTema").addEventListener("click", () => {
    const tema = document.documentElement.dataset.tema === "oscuro" ? "claro" : "oscuro";
    localStorage.setItem("tema", tema);
    aplicarTema(tema);
});

/* ---------- Tooltips (botones con data-tip) ---------- */

const tooltip = $("#tooltip");
let tooltipTimer;

function mostrarTooltip(boton) {
    clearTimeout(tooltipTimer);
    tooltipTimer = setTimeout(() => {
        tooltip.innerHTML = `<strong>${boton.dataset.tip}</strong>${boton.dataset.tipDesc ? `<span>${boton.dataset.tipDesc}</span>` : ""}`;
        const r = boton.getBoundingClientRect();
        const ancho = tooltip.offsetWidth;
        // Alineado a la derecha del botón, sin salirse de la pantalla
        const izquierda = Math.max(8, Math.min(r.right - ancho, innerWidth - ancho - 8));
        tooltip.style.left = `${izquierda}px`;
        tooltip.style.top = `${r.bottom + 10}px`;
        tooltip.classList.add("is-visible");
    }, 250);
}

function ocultarTooltip() {
    clearTimeout(tooltipTimer);
    tooltip.classList.remove("is-visible");
}

document.querySelectorAll("[data-tip]").forEach((boton) => {
    boton.addEventListener("mouseenter", () => matchMedia("(hover: hover)").matches && mostrarTooltip(boton));
    boton.addEventListener("focus", () => boton.matches(":focus-visible") && mostrarTooltip(boton));
    ["mouseleave", "blur", "click"].forEach((ev) => boton.addEventListener(ev, ocultarTooltip));
});

/* ---------- Eventos ---------- */

contenido.addEventListener("click", (e) => {
    const celda = e.target.closest(".celda");
    if (!celda) return;
    if (celda.dataset.serie) {
        // En la tabla de alimentos no existen esas categorías: lleva a la de elementos
        if (estado.modo !== "elementos") cambiarModo("elementos");
        alternarFiltro(celda.dataset.serie);
    }
    else mostrarDetalle(celda.dataset.num);
});

const alSeñalar = (e) => {
    const celda = e.target.closest(".celda[data-num]");
    if (!celda) return;
    pintarVistaPrevia(config().datos().find((x) => x.numeroAtomico === Number(celda.dataset.num)));
};
contenido.addEventListener("mouseover", alSeñalar);
contenido.addEventListener("focusin", alSeñalar);
contenido.addEventListener("mouseleave", () => pintarVistaPrevia(null));

leyenda.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (chip) alternarFiltro(chip.dataset.cat);
});

buscador.addEventListener("input", () => {
    estado.busqueda = buscador.value;
    aplicarFiltros();
});

buscador.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    const q = normalizar(estado.busqueda);
    if (!q) return;
    const mejor = ordenados()
        .filter((x) => !estado.filtro || config().categoria(x) === estado.filtro)
        .map((x) => [x, relevancia(x, q)])
        .filter(([, r]) => r > 0)
        .sort((a, b) => b[1] - a[1] || a[0].numeroAtomico - b[0].numeroAtomico)[0];
    if (mejor) mostrarDetalle(mejor[0].numeroAtomico);
});

document.querySelectorAll(".selector__op").forEach((b) => b.addEventListener("click", () => cambiarModo(b.dataset.modo)));

$("#btnCompartir").addEventListener("click", compartirSitio);

modal.querySelector(".close").addEventListener("click", cerrarDetalle);
modal.querySelectorAll("[data-nav]").forEach((b) => b.addEventListener("click", () => navegar(Number(b.dataset.nav))));

// Clic en el fondo oscuro cierra el detalle
modal.addEventListener("click", (e) => {
    if (e.target === modal) cerrarDetalle();
});

cuerpoModal.addEventListener("click", (e) => {
    const cruzar = e.target.closest("[data-cruzar]");
    if (cruzar) {
        const num = cruzar.dataset.num;
        cambiarModo(cruzar.dataset.cruzar);
        mostrarDetalle(num);
        return;
    }
    if (e.target.closest("[data-compartir-detalle]")) compartirDetalle();
});

document.addEventListener("keydown", (e) => {
    if (document.querySelector("#aprendizaje")?.open) return;
    if (modal.open && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
        navegar(e.key === "ArrowRight" ? 1 : -1);
        e.preventDefault();
    } else if (!modal.open && e.key === "/" && document.activeElement !== buscador) {
        buscador.focus();
        e.preventDefault();
    }
});

/* Enlaces directos: #/elementos/Fe  ·  #/alimentos/He */
function abrirDesdeEnlace() {
    const [, modo, simbolo] = decodeURIComponent(location.hash).split("/");
    if (!MODOS[modo]) return;
    if (modo !== estado.modo) cambiarModo(modo);
    const x = simbolo && ordenados().find((e) => normalizar(e.simbolo) === normalizar(simbolo));
    if (x) mostrarDetalle(x.numeroAtomico);
}

window.addEventListener("hashchange", abrirDesdeEnlace);

document.addEventListener("DOMContentLoaded", () => {
    const modoGuardado = localStorage.getItem("modo");
    cambiarModo(MODOS[modoGuardado] ? modoGuardado : "elementos", { guardar: false });
    abrirDesdeEnlace();
});
