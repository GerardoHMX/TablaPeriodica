/* Frases oficiales: se editan aquí y se comparten entre lectura y ordenación.
   Cada símbolo debe tener una pista en la misma posición.
   «Letras e iniciales» combina comienzos de palabras e iniciales de varias palabras.
   Las notas explican las excepciones; las pistas no sustituyen los símbolos químicos. */
const FRASES_MNEMOTECNICAS = [
    // Periodos y tramos de la tabla, en orden de número atómico.
    {
        id: 'periodo1', titulo: 'Periodo 1 · Hidrógeno y helio', tipo: 'Letras exactas',
        frase: '¡Hola, Helena!',
        simbolos: ['H', 'He'],
        pistas: ['Hola', 'Helena'],
        nota: 'H de Hola y He de Helena. Son los dos elementos del primer periodo, en orden.',
    },
    {
        id: 'periodo2', titulo: 'Periodo 2 · Del litio al neón', tipo: 'Letras exactas',
        frase: 'Lina bebe batidos con nata o fruta negra.',
        simbolos: ['Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne'],
        pistas: ['Lina', 'bebe', 'batidos', 'con', 'nata', 'o', 'fruta', 'negra'],
        nota: 'El comienzo de cada palabra coincide con las letras del símbolo. Sigue el segundo periodo de izquierda a derecha. Escribe la primera letra del símbolo en mayúscula y la segunda en minúscula.',
    },
    {
        id: 'transicion', titulo: 'Periodo 4 · Del escandio al zinc', tipo: 'Pistas aproximadas',
        frase: 'Socorro, tío, viene corriendo un monstruo feo con niños cubiertos de zinc.',
        simbolos: ['Sc', 'Ti', 'V', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn'],
        pistas: ['Socorro', 'tío', 'viene', 'corriendo', 'monstruo', 'feo', 'con', 'niños', 'cubiertos', 'zinc'],
        nota: 'Socorro → Sc, corriendo → Cr y monstruo → Mn usan letras internas; zinc recuerda el nombre de Zn. Las demás pistas usan el comienzo de la palabra, ignorando tildes. «Un» y «de» solo unen la frase. Es el tramo 21–30, no una familia completa.',
    },
    {
        id: 'fila5', titulo: 'Periodo 5 · Del itrio al xenón', tipo: 'Letras e iniciales',
        frase: 'Yo, zorro: Nora busca moras; Tomás cocina ruibarbo, Rita hornea pan dulce. Agustín canta despacio; Inés sirve natillas, Sara bebe té e imagina xenón.',
        simbolos: ['Y', 'Zr', 'Nb', 'Mo', 'Tc', 'Ru', 'Rh', 'Pd', 'Ag', 'Cd', 'In', 'Sn', 'Sb', 'Te', 'I', 'Xe'],
        pistas: ['Yo', 'zorro', 'Nora busca', 'moras', 'Tomás cocina', 'ruibarbo', 'Rita hornea', 'pan dulce', 'Agustín', 'canta despacio', 'Inés', 'sirve natillas', 'Sara bebe', 'té', 'imagina', 'xenón'],
        nota: 'Zorro aporta Z y r; las pistas de dos palabras aportan sus iniciales (Nora busca → Nb). Las demás usan el comienzo, ignorando tildes. «E» solo enlaza la frase. Este tramo va del 39 al 54: Rb y Sr lo preceden en el periodo 5; Cs y Ba pertenecen al periodo 6.',
    },
    {
        id: 'fila6_transicion', titulo: 'Periodo 6 · Del hafnio al mercurio', tipo: 'Letras e iniciales',
        frase: 'Hugo fabrica tacos; Walter recoge ostras, Irene patatas, auriculares y helados gigantes.',
        simbolos: ['Hf', 'Ta', 'W', 'Re', 'Os', 'Ir', 'Pt', 'Au', 'Hg'],
        pistas: ['Hugo fabrica', 'tacos', 'Walter', 'recoge', 'ostras', 'Irene', 'patatas', 'auriculares', 'helados gigantes'],
        nota: 'Hugo fabrica → Hf y helados gigantes → Hg usan iniciales; patatas aporta P y t. Las demás pistas usan el comienzo. Walter recuerda W, el símbolo del wolframio; Hg es mercurio. «Y» solo une la frase.',
    },
    {
        id: 'fila7_transicion', titulo: 'Periodo 7 · Del rutherfordio al copernicio', tipo: 'Iniciales de dos palabras',
        frase: 'Rafa festeja; Diego baila, Sara grita, Bruno habla, Hugo salta, Marta toca, David silba, Rosa gira, Carla nada.',
        simbolos: ['Rf', 'Db', 'Sg', 'Bh', 'Hs', 'Mt', 'Ds', 'Rg', 'Cn'],
        pistas: ['Rafa festeja', 'Diego baila', 'Sara grita', 'Bruno habla', 'Hugo salta', 'Marta toca', 'David silba', 'Rosa gira', 'Carla nada'],
        nota: 'Cada pareja de palabras aporta las dos letras del símbolo: Rafa festeja → Rf, Diego baila → Db. Conserva el orden de las acciones.',
    },
    // Grupos, de izquierda a derecha. El hidrógeno se estudia en el periodo 1.
    {
        id: 'col1', titulo: 'Grupo 1 · Metales alcalinos', tipo: 'Letras e iniciales',
        frase: 'Lina nada; Karla roba casas francesas.',
        simbolos: ['Li', 'Na', 'K', 'Rb', 'Cs', 'Fr'],
        pistas: ['Lina', 'nada', 'Karla', 'roba', 'casas', 'francesas'],
        nota: 'Lina → Li, nada → Na, Karla → K y francesas → Fr usan el comienzo. Roba aporta R y b; casas aporta C y s. K es potasio, Rb rubidio y Cs cesio. El hidrógeno está en el grupo 1, pero no es un metal alcalino.',
    },
    {
        id: 'col2', titulo: 'Grupo 2 · Metales alcalinotérreos', tipo: 'Letras e iniciales',
        frase: 'Berta, mi gato canta; Sara ríe, baila rápido.',
        simbolos: ['Be', 'Mg', 'Ca', 'Sr', 'Ba', 'Ra'],
        pistas: ['Berta', 'mi gato', 'canta', 'Sara ríe', 'baila', 'rápido'],
        nota: 'Mi gato → Mg y Sara ríe → Sr usan las iniciales. Las demás pistas usan el comienzo de la palabra, ignorando tildes. Una pista por elemento: Be, Mg, Ca, Sr, Ba, Ra.',
    },
    {
        id: 'col13', titulo: 'Grupo 13 · Familia del boro', tipo: 'Letras e iniciales',
        frase: 'Beto almuerza galletas; Inés trae limones, Nora higos.',
        simbolos: ['B', 'Al', 'Ga', 'In', 'Tl', 'Nh'],
        pistas: ['Beto', 'almuerza', 'galletas', 'Inés', 'trae limones', 'Nora higos'],
        nota: 'Trae limones → Tl y Nora higos → Nh usan iniciales. Las demás pistas usan el comienzo. Tl es talio: no lo confundas con Ti, titanio, ni con Li, litio.',
    },
    {
        id: 'col14', titulo: 'Grupo 14 · Familia del carbono', tipo: 'Letras e iniciales',
        frase: 'Carlos silba; Gerardo sirve natillas, Pablo bebe flan.',
        simbolos: ['C', 'Si', 'Ge', 'Sn', 'Pb', 'Fl'],
        pistas: ['Carlos', 'silba', 'Gerardo', 'sirve natillas', 'Pablo bebe', 'flan'],
        nota: 'Sirve natillas → Sn y Pablo bebe → Pb usan iniciales. Las demás pistas usan el comienzo. C es carbono, Sn estaño y Pb plomo.',
    },
    {
        id: 'col15', titulo: 'Grupo 15 · Familia del nitrógeno', tipo: 'Letras e iniciales',
        frase: 'Nora prepara asado; Sara busca bizcochos, Mario canta.',
        simbolos: ['N', 'P', 'As', 'Sb', 'Bi', 'Mc'],
        pistas: ['Nora', 'prepara', 'asado', 'Sara busca', 'bizcochos', 'Mario canta'],
        nota: 'Sara busca → Sb y Mario canta → Mc usan iniciales. Las demás pistas usan el comienzo. Prepara recuerda P, fósforo; Sb es antimonio.',
    },
    {
        id: 'col16', titulo: 'Grupo 16 · Calcógenos', tipo: 'Letras e iniciales',
        frase: 'Olga sirve semillas, té, pollo y limones verdes.',
        simbolos: ['O', 'S', 'Se', 'Te', 'Po', 'Lv'],
        pistas: ['Olga', 'sirve', 'semillas', 'té', 'pollo', 'limones verdes'],
        nota: 'Limones verdes → Lv usa iniciales. Las demás pistas usan el comienzo, ignorando tildes. Sirve → S recuerda el azufre; semillas → Se recuerda el selenio. «Y» solo une la frase.',
    },
    {
        id: 'col17', titulo: 'Grupo 17 · Halógenos', tipo: 'Letras e iniciales',
        frase: 'Fernando, Clara y Bruno invitan atletas; todos sonríen.',
        simbolos: ['F', 'Cl', 'Br', 'I', 'At', 'Ts'],
        pistas: ['Fernando', 'Clara', 'Bruno', 'invitan', 'atletas', 'todos sonríen'],
        nota: 'Todos sonríen → Ts usa iniciales. Las demás pistas usan el comienzo. «Y» solo enlaza los nombres. I es yodo, At astato y Ts teneso.',
    },
    {
        id: 'col18', titulo: 'Grupo 18 · Gases nobles', tipo: 'Letras e iniciales',
        frase: 'Helena necesita aros; Karla recoge xenón, renos y ogros.',
        simbolos: ['He', 'Ne', 'Ar', 'Kr', 'Xe', 'Rn', 'Og'],
        pistas: ['Helena', 'necesita', 'aros', 'Karla recoge', 'xenón', 'renos', 'ogros'],
        nota: 'Karla recoge → Kr usa iniciales; renos aporta R y n. Las demás pistas usan el comienzo. «Y» solo une la frase. Kr es criptón; K, sin r, es potasio.',
    },
    // Series del bloque f, en orden de número atómico.
    {
        id: 'lantaniidos', titulo: 'Lantánidos · Del lantano al lutecio', tipo: 'Letras e iniciales',
        frase: 'La cebra prepara nidos; Pedro mira, Sara medita, Eugenia guarda dátiles. Teresa baila; Dylan hornea erizos, Tomás mezcla yogur batido luminoso.',
        simbolos: ['La', 'Ce', 'Pr', 'Nd', 'Pm', 'Sm', 'Eu', 'Gd', 'Tb', 'Dy', 'Ho', 'Er', 'Tm', 'Yb', 'Lu'],
        pistas: ['La', 'cebra', 'prepara', 'nidos', 'Pedro mira', 'Sara medita', 'Eugenia', 'guarda dátiles', 'Teresa baila', 'Dylan', 'hornea', 'erizos', 'Tomás mezcla', 'yogur batido', 'luminoso'],
        nota: 'Nidos aporta N y d. Las pistas de dos palabras usan sus iniciales: Pedro mira → Pm, yogur batido → Yb. Las demás usan el comienzo. Puedes estudiar la historia por partes antes de ordenar los 15 elementos.',
    },
    {
        id: 'actinidos', titulo: 'Actínidos · Del actinio al lawrencio', tipo: 'Letras e iniciales',
        frase: 'Actores: Tomás habla, Paula usa nuevos pinceles; puede amar. Carmen mezcla; Beto, karateca, cocina flan. Esther forma mapas; Marta dibuja, Nora lee recetas.',
        simbolos: ['Ac', 'Th', 'Pa', 'U', 'Np', 'Pu', 'Am', 'Cm', 'Bk', 'Cf', 'Es', 'Fm', 'Md', 'No', 'Lr'],
        pistas: ['Actores', 'Tomás habla', 'Paula', 'usa', 'nuevos pinceles', 'puede', 'amar', 'Carmen mezcla', 'Beto, karateca', 'cocina flan', 'Esther', 'forma mapas', 'Marta dibuja', 'Nora', 'lee recetas'],
        nota: 'Las pistas de dos palabras usan sus iniciales: Tomás habla → Th, Beto karateca → Bk, lee recetas → Lr. Las demás usan el comienzo. Sigue las acciones para recordar los 15 elementos.',
    },
];
