/* =====================================================
   MANUAL DO MAESTRO VALENTIM — LIVRO ANTIGO
   Imagem do livro = apenas fundo. Todo o conteúdo é HTML.
   ===================================================== */


/* -----------------------------------------------------
   FIGURAS MUSICAIS EM SVG (escaláveis, nunca borram)
   ----------------------------------------------------- */

function svgFigura(tipo) {

    const cabecaVazia  = `<ellipse cx="14" cy="34" rx="9" ry="6.5" transform="rotate(-20 14 34)" fill="none" stroke="#3d2a16" stroke-width="2.6"/>`;
    const cabecaCheia  = `<ellipse cx="14" cy="34" rx="9" ry="6.5" transform="rotate(-20 14 34)" fill="#3d2a16"/>`;
    const haste        = `<line x1="22.4" y1="31" x2="22.4" y2="5" stroke="#3d2a16" stroke-width="2.6" stroke-linecap="round"/>`;

    const bandeira = (y) => `<path d="M22.4 ${y} c8 4 10 9 6 15 c4 -8 -1 -11 -6 -13z" fill="#3d2a16"/>`;

    const conteudo = {
        semibreve:    `<ellipse cx="18" cy="34" rx="11" ry="7" fill="none" stroke="#3d2a16" stroke-width="3"/>
                       <ellipse cx="18" cy="34" rx="5" ry="5.5" transform="rotate(-20 18 34)" fill="#3d2a16"/>`,
        minima:       cabecaVazia + haste,
        seminima:     cabecaCheia + haste,
        colcheia:     cabecaCheia + haste + bandeira(6),
        semicolcheia: cabecaCheia + haste + bandeira(6) + bandeira(13),
        fusa:         cabecaCheia + haste + bandeira(6) + bandeira(13) + bandeira(20),
        semifusa:     cabecaCheia + haste + bandeira(4) + bandeira(11) + bandeira(18) + bandeira(25)
    };

    return `<svg class="fig-svg" viewBox="0 0 36 44" width="100%" height="100%" aria-hidden="true">${conteudo[tipo] || ""}</svg>`;
}

function svgPausa(tipo) {

    const linha = `<line x1="4" y1="22" x2="32" y2="22" stroke="#c3a068" stroke-width="1.4"/>`;

    const conteudo = {
        semibreve: linha + `<rect x="13" y="15" width="12" height="7" fill="#3d2a16"/>`,
        minima:    linha + `<rect x="13" y="22" width="12" height="7" fill="#3d2a16"/>`,
        seminima:  `<path d="M14 8 q8 6 3 11 q-6 5 2 10 q-7 -2 -4 4 q-6 -4 0 -10 q6 -5 -1 -15z" fill="#3d2a16"/>`,
        colcheia:  `<path d="M22 10 l-7 24" stroke="#3d2a16" stroke-width="2.4" stroke-linecap="round"/>
                    <circle cx="22" cy="11" r="3.4" fill="#3d2a16"/>`,
        semicolcheia: `<path d="M24 8 l-9 28" stroke="#3d2a16" stroke-width="2.4" stroke-linecap="round"/>
                    <circle cx="24" cy="9" r="3.2" fill="#3d2a16"/>
                    <circle cx="20" cy="21" r="3.2" fill="#3d2a16"/>`
    };

    return `<svg class="fig-svg" viewBox="0 0 36 44" width="100%" height="100%" aria-hidden="true">${conteudo[tipo] || ""}</svg>`;
}
function dica(texto) {
    return `
        <div class="manual-dica">

            <!-- RETRATO DO MAESTRO -->
            <div class="livro-dica-retrato">
                <div class="moldura-maestro">
                    <img
                        src="img/icone-tutorial.png"
                        alt="Maestro Valentim"
                    >
                </div>
            </div>

            <!-- TEXTO DA DICA -->
            <div class="livro-dica-conteudo">
                <h4>Dica do Maestro Valentim</h4>
                <p>${texto}</p>
            </div>

        </div>
    `;
}

/* -----------------------------------------------------
   PÁGINAS (cada item = uma dupla de páginas)
   ----------------------------------------------------- */
/* =====================================================
   MANUAL DO MAESTRO VALENTIM
   Conteúdo resumido e focado na mecânica do jogo
   ===================================================== */

const paginas = [
    {
        titulo: "Bem-vindo",
        conteudo: `
            <div class="manual-pagina">

               

                <h2>Início ao mundo da música</h2>

            

                <p>
                    Neste jogo, você aprenderá a reconhecer
                    padrões rítmicos e identificar fórmulas
                    de compasso por meio da observação das
                    partituras e da escuta musical.
                </p>

                <div class="manual-conceito">
                    <h3>O que você vai aprender?</h3>
                    <ul>
                        <li>.Identificar a pulsação e o ritmo;</li>
                        <li>.Conhecer as figuras e pausas musicais;</li>
                        <li>.Compreender a organização dos compassos;</li>
                        <li>.Reconhecer fórmulas de compasso.</li>
                    </ul>
                </div>

                ${dica("Prepare seus ouvidos e observe atentamente as partituras. Vamos começar!")}
            </div>
        `
    },

    {
        titulo: "Pulsação e Ritmo",
        conteudo: `
            <div class="manual-pagina">

               

             

                <h3>O que é pulsação?</h3>

                <p>
                    A pulsação é uma sequência regular de
                    batidas que serve como referência para
                    organizar os acontecimentos musicais.
                </p>

                <h3>O que é ritmo?</h3>

                <p>
                    O ritmo é formado pela organização das
                    durações dos sons e dos silêncios ao
                    longo do tempo.
                </p>

                <h3>Como eles se relacionam?</h3>

                <p>
                    A pulsação estabelece uma referência
                    temporal, enquanto o ritmo organiza
                    os sons e silêncios em relação a ela.
                </p>

                <div class="manual-conceito">
                    <h3>Na prática</h3>
                    <p>
                        Imagine bater palmas regularmente.
                        Essa sequência representa a pulsação.
                        Ao variar os momentos em que você
                        bate as palmas, cria diferentes ritmos.
                    </p>
                </div>

                ${dica("Tente acompanhar a pulsação da música enquanto observa a partitura.")}
            </div>
        `
    },

   {
    titulo: "Figuras Musicais",
    conteudo: `
        <div class="manual-pagina">

           

            <h2>Figuras Musicais</h2>

            <p>
                As figuras musicais representam a duração
                dos sons. Cada figura possui um valor
                proporcional às demais.
            </p>

            <div class="manual-tabela">
                <table>
                    <thead>
                        <tr>
                            <th>Figura</th>
                            <th>Símbolo</th>
                            <th>Duração</th>
                        </tr>
                    </thead>

                    <tbody>
                        <tr>
                            <td>Semibreve</td>
                            <td><span class="figura-musical">𝅝</span></td>
                            <td>4 tempos</td>
                        </tr>

                        <tr>
                            <td>Mínima</td>
                            <td><span class="figura-musical">𝅗𝅥</span></td>
                            <td>2 tempos</td>
                        </tr>

                        <tr>
                            <td>Semínima</td>
                            <td><span class="figura-musical">♩</span></td>
                            <td>1 tempo</td>
                        </tr>

                        <tr>
                            <td>Colcheia</td>
                            <td><span class="figura-musical">♪</span></td>
                            <td>1/2 tempo</td>
                        </tr>

                        <tr>
                            <td>Semicolcheia</td>
                            <td><span class="figura-musical">𝅘𝅥𝅯</span></td>
                            <td>1/4 de tempo</td>
                        </tr>

                        <tr>
                            <td>Fusa</td>
                            <td><span class="figura-musical">𝅘𝅥𝅰</span></td>
                            <td>1/8 de tempo</td>
                        </tr>

                        <tr>
                            <td>Semifusa</td>
                            <td><span class="figura-musical">𝅘𝅥𝅱</span></td>
                            <td>1/16 de tempo</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div class="manual-conceito">
                <h3>Como funcionam as durações?</h3>

                <p>
                    Cada figura possui metade da duração
                    da figura anterior.
                </p>

                <p>
                    Por exemplo, uma semínima equivale
                    a duas colcheias ou quatro
                    semicolcheias.
                </p>
            </div>

            ${dica("Observe as figuras e suas durações. Cada uma representa um intervalo de tempo diferente na música.")}
        </div>
    `
},

    {
    titulo: "Equivalência das Figuras",
    conteudo: `
        <div class="manual-pagina">

         

            <h2>Equivalência das Figuras</h2>

            <p>
                As figuras musicais possuem diferentes
                durações, mas podem representar o mesmo
                intervalo de tempo quando combinadas.
            </p>

            <p>
                Isso acontece porque cada figura pode
                ser substituída por duas figuras de
                duração imediatamente menor, sem
                alterar a duração total.
            </p>

            <div class="manual-conceito">
                <h3>Conheça as equivalências</h3>

                <p>
                    Observe na tabela quantas figuras
                    menores são necessárias para
                    representar a duração de uma figura
                    maior.
                </p>

                <div class="manual-tabela">
                    <table>
                        <thead>
                            <tr>
                                <th>Figura</th>
                                <th>Equivalência</th>
                            </tr>
                        </thead>

                        <tbody>
                            <tr>
                                <td>1 semibreve</td>
                                <td>2 mínimas</td>
                            </tr>
                            <tr>
                                <td>1 semibreve</td>
                                <td>4 semínimas</td>
                            </tr>
                            <tr>
                                <td>1 semibreve</td>
                                <td>8 colcheias</td>
                            </tr>
                            <tr>
                                <td>1 semibreve</td>
                                <td>16 semicolcheias</td>
                            </tr>
                            <tr>
                                <td>1 semibreve</td>
                                <td>32 fusas</td>
                            </tr>
                            <tr>
                                <td>1 semibreve</td>
                                <td>64 semifusas</td>
                            </tr>
                            <tr>
                                <td>1 mínima</td>
                                <td>2 semínimas</td>
                            </tr>
                            <tr>
                                <td>1 semínima</td>
                                <td>2 colcheias</td>
                            </tr>
                            <tr>
                                <td>1 colcheia</td>
                                <td>2 semicolcheias</td>
                            </tr>
                            <tr>
                                <td>1 semicolcheia</td>
                                <td>2 fusas</td>
                            </tr>
                            <tr>
                                <td>1 fusa</td>
                                <td>2 semifusas</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <div class="manual-conceito">
                <h3>Entenda na prática</h3>

                <p>
                    Imagine que uma semibreve tenha
                    a duração de quatro tempos.
                    Podemos representar esse mesmo
                    intervalo de diferentes maneiras:
                </p>

                <ul>
                    <li>1 semibreve;</li>
                    <li>2 mínimas;</li>
                    <li>4 semínimas;</li>
                    <li>8 colcheias;</li>
                    <li>16 semicolcheias.</li>
                </ul>

                <p>
                    Embora a quantidade e o tipo
                    de figuras sejam diferentes,
                    todas essas combinações possuem
                    a mesma duração total.
                </p>
            </div>

            <div class="manual-conceito">
                <h3>Como calcular as equivalências?</h3>

                <p>
                    Para encontrar a equivalência
                    de uma figura, basta dividi-la
                    em duas figuras de duração
                    imediatamente menor.
                </p>

                <p>
                    Por exemplo:
                </p>

                <ul>
                    <li>1 semínima = 2 colcheias;</li>
                    <li>1 colcheia = 2 semicolcheias;</li>
                    <li>1 semicolcheia = 2 fusas;</li>
                    <li>1 fusa = 2 semifusas.</li>
                </ul>

                <p>
                    Esse princípio também funciona
                    no sentido contrário: duas figuras
                    menores podem ser agrupadas para
                    representar uma figura de duração
                    maior.
                </p>
            </div>

            ${dica("Pense nas figuras como partes de um mesmo intervalo de tempo. Duas figuras menores podem ocupar exatamente o mesmo tempo que uma figura maior.")}
        </div>
    `
},

   {
    titulo: "Pausas Musicais",
    conteudo: `
        <div class="manual-pagina">



            <h2>Pausas Musicais</h2>

            <p>
                Na música, nem todos os momentos são
                preenchidos por sons. Existem também
                momentos de silêncio, representados
                pelas <strong>pausas musicais</strong>.
            </p>

            <p>
                Cada pausa possui uma duração específica,
                assim como as figuras musicais. Ela indica
                quanto tempo o músico deve permanecer
                em silêncio.
            </p>

            <div class="manual-conceito">
                <h3>Conheça as pausas</h3>

                <p>
                    Cada figura musical possui uma pausa
                    correspondente, com a mesma duração.
                    Veja a tabela:
                </p>

                <div class="manual-tabela">
                    <table>
                        <thead>
                            <tr>
                                <th>Pausa</th>
                                <th>Símbolo</th>
                                <th>Duração</th>
                            </tr>
                        </thead>

                        <tbody>
                            <tr>
                                <td>Semibreve</td>
                                <td>𝄻</td>
                                <td>4 tempos</td>
                            </tr>
                            <tr>
                                <td>Mínima</td>
                                <td>𝄼</td>
                                <td>2 tempos</td>
                            </tr>
                            <tr>
                                <td>Semínima</td>
                                <td>𝄽</td>
                                <td>1 tempo</td>
                            </tr>
                            <tr>
                                <td>Colcheia</td>
                                <td>𝄾</td>
                                <td>1/2 tempo</td>
                            </tr>
                            <tr>
                                <td>Semicolcheia</td>
                                <td>𝄿</td>
                                <td>1/4 de tempo</td>
                            </tr>
                            <tr>
                                <td>Fusa</td>
                                <td>𝅀</td>
                                <td>1/8 de tempo</td>
                            </tr>
                            <tr>
                                <td>Semifusa</td>
                                <td>𝅁</td>
                                <td>1/16 de tempo</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <div class="manual-conceito">
                <h3>Como entender as durações?</h3>

                <p>
                    Assim como acontece com as figuras
                    musicais, cada pausa tem metade da
                    duração da pausa anterior.
                </p>

                <p>
                    Por exemplo:
                </p>

                <ul>
                    <li>
                        Uma pausa de semibreve equivale
                        a duas pausas de mínima.
                    </li>
                    <li>
                        Uma pausa de mínima equivale
                        a duas pausas de semínima.
                    </li>
                    <li>
                        Uma pausa de semínima equivale
                        a duas pausas de colcheia.
                    </li>
                </ul>

                <p>
                    Essa relação permite representar
                    o mesmo intervalo de silêncio
                    utilizando diferentes pausas.
                </p>
            </div>

            <div class="manual-conceito">
                <h3>Qual é a importância das pausas?</h3>

                <p>
                    As pausas ajudam a organizar os
                    silêncios dentro dos compassos.
                    Elas também contribuem para a
                    construção dos padrões rítmicos.
                </p>

                <p>
                    Ao analisar uma partitura, é
                    importante observar tanto as
                    figuras musicais quanto as pausas,
                    pois ambas determinam a duração
                    dos acontecimentos musicais.
                </p>
            </div>

            ${dica("Lembre-se: uma pausa não significa que a música parou. Ela indica apenas que, naquele momento, deve haver silêncio. Observe as pausas na partitura para compreender o ritmo!")}
        </div>
    `
},

    {
        titulo: "O Compasso",
        conteudo: `
            <div class="manual-pagina">

               

                <h2>O Compasso</h2>

                <p>
                    O compasso é a divisão da música em
                    grupos de tempos. Esses grupos são
                    separados por barras verticais na partitura.
                </p>

                <div class="manual-conceito">
                    <h3>Exemplos de compassos</h3>

                    <div class="formula-exemplo">
                        <strong>2/4</strong>
                        <p>Dois tempos por compasso.</p>
                    </div>

                    <div class="formula-exemplo">
                        <strong>3/4</strong>
                        <p>Três tempos por compasso.</p>
                    </div>

                    <div class="formula-exemplo">
                        <strong>4/4</strong>
                        <p>Quatro tempos por compasso.</p>
                    </div>
                </div>

                <h3>Organização dos compassos</h3>

                <p>
                    Os compassos organizam os sons e os
                    silêncios em grupos de tempos.
                    A quantidade e a subdivisão desses
                    tempos dependem da fórmula de compasso.
                </p>

                <div class="manual-conceito">
                    <h3>Na partitura</h3>
                    <p>
                        As barras verticais delimitam os
                        compassos e ajudam a visualizar
                        a organização da música.
                    </p>
                </div>

                ${dica("Observe as barras verticais da partitura e conte os tempos de cada compasso.")}
            </div>
        `
    },

    {
        titulo: "Compassos Simples e Compostos",
        conteudo: `
            <div class="manual-pagina">

              

                <h2>Compassos Simples e Compostos</h2>

                <h3>Compassos simples</h3>

                <p>
                    Nos compassos simples, cada tempo
                    pode ser dividido naturalmente em
                    duas partes iguais.
                </p>

                <div class="manual-tabela">
                    <table>
                        <thead>
                            <tr>
                                <th>Fórmula</th>
                                <th>Tempos</th>
                                <th>Subdivisão</th>
                            </tr>
                        </thead>

                        <tbody>
                            <tr>
                                <td>2/4</td>
                                <td>2</td>
                                <td>Binária</td>
                            </tr>
                            <tr>
                                <td>3/4</td>
                                <td>3</td>
                                <td>Binária</td>
                            </tr>
                            <tr>
                                <td>4/4</td>
                                <td>4</td>
                                <td>Binária</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <h3>Compassos compostos</h3>

                <p>
                    Nos compassos compostos, cada tempo
                    principal pode ser dividido naturalmente
                    em três partes iguais.
                </p>

                <div class="manual-tabela">
                    <table>
                        <thead>
                            <tr>
                                <th>Fórmula</th>
                                <th>Tempos</th>
                                <th>Subdivisão</th>
                            </tr>
                        </thead>

                        <tbody>
                            <tr>
                                <td>6/8</td>
                                <td>2</td>
                                <td>Ternária</td>
                            </tr>
                            <tr>
                                <td>9/8</td>
                                <td>3</td>
                                <td>Ternária</td>
                            </tr>
                            <tr>
                                <td>12/8</td>
                                <td>4</td>
                                <td>Ternária</td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <div class="manual-conceito">
                    <h3>Qual é a diferença?</h3>
                    <p>
                        No compasso simples, cada tempo
                        se subdivide em duas partes.
                        No composto, cada tempo principal
                        se subdivide em três partes.
                    </p>
                </div>

                ${dica("Para diferenciar os compassos, observe como os tempos principais são subdivididos: em duas ou três partes.")}
            </div>
        `
    },

    {
    titulo: "Fórmula de Compasso e Como Jogar",
    conteudo: `
        <div class="manual-pagina">

            

            <h2>Fórmula de Compasso</h2>

            <p>
                A fórmula de compasso é representada
                por dois números, um sobre o outro,
                no início da partitura. Ela indica
                como os tempos são organizados em
                cada compasso.
            </p>

            <div class="manual-conceito">
                <h3>O que significam os números?</h3>

                <p>
                    <strong>Numerador:</strong>
                    indica a quantidade de unidades
                    de referência que compõem o compasso.
                </p>

                <p>
                    <strong>Denominador:</strong>
                    indica qual figura musical é
                    utilizada como unidade de referência.
                </p>
            </div>

            <div class="manual-tabela">
                <table>
                    <thead>
                        <tr>
                            <th>Fórmula</th>
                            <th>Interpretação</th>
                        </tr>
                    </thead>

                    <tbody>
                        <tr>
                            <td>2/4</td>
                            <td>2 semínimas</td>
                        </tr>
                        <tr>
                            <td>3/4</td>
                            <td>3 semínimas</td>
                        </tr>
                        <tr>
                            <td>4/4</td>
                            <td>4 semínimas</td>
                        </tr>
                        <tr>
                            <td>6/8</td>
                            <td>6 colcheias</td>
                        </tr>
                        <tr>
                            <td>9/8</td>
                            <td>9 colcheias</td>
                        </tr>
                        <tr>
                            <td>12/8</td>
                            <td>12 colcheias</td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <h2>Como identificar a fórmula de compasso?</h2>

            <p>
                Durante as fases, você deverá observar
                a partitura e utilizar seus conhecimentos
                musicais para descobrir a fórmula de
                compasso. Siga estas etapas:
            </p>

            <div class="manual-passos">

                <p>
                    <strong>1. Observe as figuras e as pausas</strong><br>
                    Identifique quais figuras musicais
                    aparecem na partitura e observe
                    suas respectivas durações.
                </p>

                <p>
                    <strong>2. Observe as barras de compasso</strong><br>
                    Verifique como as figuras e as pausas
                    estão distribuídas entre as barras
                    verticais que delimitam os compassos.
                </p>

                <p>
                    <strong>3. Calcule a duração</strong><br>
                    Utilize a equivalência das figuras
                    para compreender a duração total
                    representada em cada compasso.
                </p>

                <p>
                    <strong>4. Identifique a organização rítmica</strong><br>
                    Observe a pulsação e procure perceber
                    se os tempos principais são subdivididos
                    em duas ou três partes.
                </p>

                <p>
                    <strong>5. Relacione a partitura com o áudio</strong><br>
                    Escute a música e tente acompanhar
                    a pulsação. Utilize o áudio como
                    apoio para compreender a organização
                    rítmica apresentada na partitura.
                </p>

                <p>
                    <strong>6. Escolha a fórmula de compasso</strong><br>
                    Com base nas figuras, nas pausas,
                    na organização dos compassos e na
                    escuta musical, selecione a alternativa
                    correspondente.
                </p>

            </div>

            <div class="manual-conceito">
                <h3>Importante!</h3>

                <p>
                    A quantidade de notas, sozinha,
                    não é suficiente para identificar
                    uma fórmula de compasso. É necessário
                    considerar também a duração das figuras,
                    a organização dos tempos e a subdivisão
                    rítmica.
                </p>
            </div>

            ${dica("Analise cada compasso com atenção. Conte as durações, observe a organização rítmica e utilize a música como apoio. A fórmula não está indicada na partitura: você deverá identificá-la!")}
        </div>
    `
}
];



let paginaAtual = 0;
let audioEstavaTocandoAntesDaAjuda = false;

const el = (id) => document.getElementById(id);

function mostrarPagina() {

    const p = paginas[paginaAtual];

    const paginaManual = el("paginaManual");

    if (!paginaManual) {
        return;
    }

    paginaManual.innerHTML = `
        ${p.conteudo}

        <span class="livro-numero-pagina">
            ${paginaAtual + 1}
        </span>
    `;

    el("livroNumero").textContent =
        `${paginaAtual + 1} / ${paginas.length}`;

    el("livroTitulo").textContent =
        p.titulo;

    el("paginaAnterior").disabled =
        paginaAtual === 0;

    el("paginaProxima").disabled =
        paginaAtual === paginas.length - 1;

    paginaManual.scrollTop = 0;

    paginaManual.classList.remove("virando");

    void paginaManual.offsetWidth;

    paginaManual.classList.add("virando");
}


function abrirPagina(n) {
    paginaAtual = Math.min(Math.max(0, n), paginas.length - 1);
    mostrarPagina();
}

/* =====================================================
   COMUNICAÇÃO COM O JOGO (home.js)
   -----------------------------------------------------
   O livro avisa o restante do sistema quando abre e fecha,
   por eventos em `document`:

     manual:aberto   → detail: { emFase: boolean }
     manual:fechado  → detail: { emFase: boolean }

   `emFase` é true quando a tela da fase está visível (o
   manual também abre pelo topo, fora de qualquer fase; nesse
   caso o cronômetro não deve ser mexido).
   ===================================================== */

function livroEstaAberto() {
    const overlay = el("livroOverlay");
    return !!overlay && overlay.style.display === "flex";
}

function manualEmFase() {

    // Fase aberta (qualquer nível)
    if (document.body.classList.contains("modo-fase")) {
        return true;
    }

    const tela = el("telaFase");

    return !!tela && getComputedStyle(tela).display !== "none";
}

function avisarManual(nome) {
    document.dispatchEvent(
        new CustomEvent(nome, { detail: { emFase: manualEmFase() } })
    );
}


function abrirLivro(n = 0) {
    if (window.manualBloqueado && window.manualBloqueado()) return;
    /*
     * Já está aberto (ex.: clique duplo no "?"): só troca de
     * página. Sem esta guarda, a segunda chamada enxergava o
     * áudio já pausado, zerava o flag e a música nunca
     * voltava ao fechar; e o evento "manual:aberto" sairia
     * duas vezes.
     */
    if (livroEstaAberto()) {
        abrirPagina(typeof n === "number" ? n : 0);
        return;
    }

    const audio = el("faseAudio");

    /*
     * Guarda o estado do áudio antes de abrir o manual.
     */
    audioEstavaTocandoAntesDaAjuda =
        !!audio && !audio.paused && !audio.ended;

    /*
     * Se o manual foi aberto durante a fase,
     * pausa a música.
     *
     * O cronômetro NÃO é controlado aqui: o home.js decide
     * (pausa limitada) ao receber "manual:aberto".
     */
    if (audioEstavaTocandoAntesDaAjuda && audio) {
        audio.pause();
    }

    el("livroOverlay").style.display = "flex";

    abrirPagina(typeof n === "number" ? n : 0);

    avisarManual("manual:aberto");
}

function fecharLivro() {

    if (!livroEstaAberto()) return;

    el("livroOverlay").style.display = "none";

    /*
     * Se o jogador abriu o manual enquanto a música
     * estava tocando, retoma a reprodução ao fechar.
     */
    const audio = el("faseAudio");

    if (
        audio &&
        audioEstavaTocandoAntesDaAjuda &&
        !audio.ended
    ) {
        audio.play().catch((erro) => {
            console.warn(
                "Não foi possível retomar o áudio:",
                erro
            );
        });
    }

    audioEstavaTocandoAntesDaAjuda = false;

    avisarManual("manual:fechado");
}


el("paginaProxima").onclick = () => abrirPagina(paginaAtual + 1);
el("paginaAnterior").onclick = () => abrirPagina(paginaAtual - 1);

document.querySelectorAll(".livro-aba").forEach((aba) => {
    aba.onclick = () => abrirPagina(Number(aba.dataset.pagina));
});

el("fecharLivro").onclick = fecharLivro;

/* =====================================================
   BOTÕES DE AJUDA
   ===================================================== */

/*
 * Ajuda do topo:
 * abre o Manual do Maestro na introdução.
 */
const btnManualTopo = el("abrirHelpTopo");

if (btnManualTopo) {
    btnManualTopo.onclick = () => {
        abrirLivro(0);
    };
}


const btnManualFase = el("abrirHelpFase");

if (btnManualFase) {
    btnManualFase.onclick = () => {
        abrirLivro(0);
    };
}

document.addEventListener("keydown", (e) => {
    if (el("livroOverlay").style.display !== "flex") return;
    if (e.key === "Escape")     fecharLivro();
    if (e.key === "ArrowRight") el("paginaProxima").click();
    if (e.key === "ArrowLeft")  el("paginaAnterior").click();
});

window.abrirLivro = abrirLivro;
window.abrirPagina = abrirPagina;
window.fecharLivro = fecharLivro;



