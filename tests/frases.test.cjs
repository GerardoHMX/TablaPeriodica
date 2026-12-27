// Ejecutar con: node --test tests/frases.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const raiz = path.resolve(__dirname, '..');
const contexto = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(raiz, 'constantes.js'), 'utf8') + '\n' + fs.readFileSync(path.join(raiz, 'frasesDatos.js'), 'utf8'), contexto);
const { frases, elementos } = JSON.parse(vm.runInContext('JSON.stringify({frases: FRASES_MNEMOTECNICAS, elementos: elementos.filter(x => x.numeroAtomico)})', contexto));
const porSimbolo = new Map(elementos.map(x => [x.simbolo, x]));
const normalizar = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z\s]/g, '').replace(/\s+/g, ' ').trim();

test('Todas las frases tienen identificador único y una pista por símbolo válido', () => {
    assert.equal(new Set(frases.map(x => x.id)).size, frases.length);
    for (const x of frases) {
        for (const campo of ['id', 'titulo', 'tipo', 'frase', 'nota']) assert.ok(x[campo]?.trim(), `${x.id}: falta ${campo}`);
        assert.ok(x.simbolos.length > 0);
        assert.equal(x.pistas.length, x.simbolos.length, x.id);
        assert.equal(new Set(x.simbolos).size, x.simbolos.length, x.id);
        let desde = 0;
        x.simbolos.forEach((s, i) => {
            assert.ok(porSimbolo.has(s), `${x.id}: símbolo desconocido ${s}`);
            const pista = normalizar(x.pistas[i]);
            assert.ok(pista, `${x.id}: pista vacía para ${s}`);
            const posicion = normalizar(x.frase).indexOf(pista, desde);
            assert.ok(posicion >= 0, `${x.id}: pista ${pista} ausente o fuera de orden`);
            desde = posicion + pista.length;
            if (x.tipo === 'Letras exactas') assert.ok(pista.startsWith(s.toLowerCase()), `${x.id}: ${pista} no empieza por ${s}`);
            if (x.tipo === 'Iniciales de dos palabras') assert.equal(pista.split(' ').map(p=>p[0]).join(''), s.toLowerCase());
        });
        const numeros = x.simbolos.map(s => porSimbolo.get(s).numeroAtomico);
        assert.deepEqual(numeros, [...numeros].sort((a,b)=>a-b), `${x.id}: elementos fuera de orden`);
    }
});

test('El conjunto de frases cubre los 118 elementos', () => {
    const cubiertos = new Set(frases.flatMap(x => x.simbolos));
    assert.equal(cubiertos.size, 118);
    assert.deepEqual(elementos.filter(x=>!cubiertos.has(x.simbolo)).map(x=>x.simbolo), []);
});

test('Las frases de grupos incluyen sus miembros en orden; el grupo de alcalinos excluye H', () => {
    for (const grupo of [1,2,13,14,15,16,17,18]) {
        const esperados = elementos.filter(x=>Number(x.grupo)===grupo && !(grupo===1 && x.simbolo==='H')).sort((a,b)=>a.numeroAtomico-b.numeroAtomico).map(x=>x.simbolo);
        assert.deepEqual(frases.find(x=>x.id===`col${grupo}`).simbolos, esperados);
    }
});

test('Los tramos y las series no mezclan periodos ni omiten elementos intermedios', () => {
    for (const [id, inicio, fin] of [['periodo1',1,2],['periodo2',3,10],['transicion',21,30],['fila5',39,54],['fila6_transicion',72,80],['fila7_transicion',104,112],['lantaniidos',57,71],['actinidos',89,103]]) {
        assert.deepEqual(frases.find(x=>x.id===id).simbolos.map(s=>porSimbolo.get(s).numeroAtomico), Array.from({length:fin-inicio+1},(_,i)=>inicio+i));
    }
});
