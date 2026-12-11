// =====================================================
// MESTRES DO RITMO
// MAPA — PAN + ZOOM + FOCO NA FASE (TODOS OS NÍVEIS)
//
// Cada tela de mapa (#telaMapaIniciante, #telaMapaIntermediario,
// #telaMapaAvancado) ganha a sua própria instância, com estado
// independente (posição, zoom, fase em foco). Basta a seção ter
// dentro: .mapa-container > .mapa-mundo > .mapa-cenario + fases.
// =====================================================

(function () {

    "use strict";

    // =====================================================
    // CONFIGURAÇÃO DO FOCO (igual para os três mapas)
    //
    // Em vez de um zoom fixo, o foco enquadra uma "área da
    // fase" (um retângulo ao redor do botão) dentro da tela.
    // Assim o resultado fica igual em celular e em desktop.
    // =====================================================

    // Tamanho da área focada, em múltiplos do botão da fase.
    const AREA_FASE_DESKTOP = 16.0;
    const AREA_FASE_TABLET = 14.5;
    const AREA_FASE_MOBILE = 12.5;

    // Respiro em relação à tela (0.86 = usa 86% da tela).
    const MARGEM_SEGURA = 0.86;

    // Espaço reservado para a UI fixa (título no topo,
    // botão voltar) — o centro do foco sobe um pouco.
    const RESERVA_TOPO = 64;
    const RESERVA_BASE = 24;

    // Elementos que NÃO devem iniciar o arraste do mapa
    const SELETOR_IGNORAR_ARRASTE =
        ".fase-btn, .mapa-voltar, .mapa-btn, .icon-btn, .fase-help-btn, button, a";

    // Mapas disponíveis: id da seção → nomes aceitos para o nível
    const MAPAS = [
        { id: "telaMapaIniciante",     niveis: ["facil", "iniciante"] },
        { id: "telaMapaIntermediario", niveis: ["medio", "intermediario"] },
        { id: "telaMapaAvancado",      niveis: ["dificil", "avancado"] }
    ];

    // Instâncias criadas: id da seção → { secao, niveis, focar(), fase }
    const instancias = {};


    // =====================================================
    // CRIA UMA INSTÂNCIA DE MAPA PARA UMA SEÇÃO
    // =====================================================

    function criarMapa(secao) {

        const container = secao.querySelector(".mapa-container");
        const mundo = secao.querySelector(".mapa-mundo");
        const imagem = secao.querySelector(".mapa-cenario");

        if (!container || !mundo || !imagem) {
            console.warn("Mapa: elementos não encontrados em #" + secao.id);
            return null;
        }

        // ---------- dimensões / estado (só deste mapa) ----------

        let imagemLargura = 0;
        let imagemAltura = 0;

        let escala = 1;
        let escalaMinima = 1;
        let escalaMaxima = 3;

        let posX = 0;
        let posY = 0;

        let arrastando = false;
        let inicioX = 0;
        let inicioY = 0;
        let inicioPosX = 0;
        let inicioPosY = 0;

        let pincando = false;
        let distanciaInicial = 0;
        let escalaInicial = 1;

        let faseAtual = 1;


        // =================================================
        // INICIALIZAÇÃO
        // =================================================

        function prepararMapa() {

            carregarDimensoes();

            if (!imagemLargura || !imagemAltura) {
                console.warn("Mapa: dimensões da imagem inválidas em #" + secao.id);
                return;
            }

            ajustarMapaParaTela();

            requestAnimationFrame(() => focarNaFase(faseAtual, false));
        }

        function carregarDimensoes() {

            imagemLargura = imagem.naturalWidth || imagem.width;
            imagemAltura = imagem.naturalHeight || imagem.height;

            if (!imagemLargura || !imagemAltura) return;

            mundo.style.width = imagemLargura + "px";
            mundo.style.height = imagemAltura + "px";
        }


        // =================================================
        // MEDIDAS
        // =================================================

        function obterTamanhoTela() {
            return {
                largura: container.clientWidth,
                altura: container.clientHeight
            };
        }

        function calcularEscalaMinima() {

            const tela = obterTamanhoTela();

            if (!imagemLargura || !imagemAltura || !tela.largura || !tela.altura) return;

            // "cover": o mapa sempre preenche a tela inteira.
            escalaMinima = Math.max(
                tela.largura / imagemLargura,
                tela.altura / imagemAltura
            );

            if (!isFinite(escalaMinima) || escalaMinima <= 0) escalaMinima = 1;

            escalaMaxima = Math.max(escalaMinima * 3, escalaMinima + 1);
        }

        function ajustarMapaParaTela() {

            if (!imagemLargura || !imagemAltura) return;

            calcularEscalaMinima();
            escala = escalaMinima;
            centralizarMapa();
            aplicarTransform();
        }

        function centralizarMapa() {

            const tela = obterTamanhoTela();

            posX = (tela.largura - imagemLargura * escala) / 2;
            posY = (tela.altura - imagemAltura * escala) / 2;

            limitarPosicao();
        }

        function aplicarTransform() {
            mundo.style.transform =
                `translate3d(${posX}px, ${posY}px, 0) scale(${escala})`;
        }

        function limitarPosicao() {

            const tela = obterTamanhoTela();
            const larguraMundo = imagemLargura * escala;
            const alturaMundo = imagemAltura * escala;

            if (larguraMundo <= tela.largura) {
                posX = (tela.largura - larguraMundo) / 2;
            } else {
                posX = Math.max(tela.largura - larguraMundo, Math.min(posX, 0));
            }

            if (alturaMundo <= tela.altura) {
                posY = (tela.altura - alturaMundo) / 2;
            } else {
                posY = Math.max(tela.altura - alturaMundo, Math.min(posY, 0));
            }
        }


        // =================================================
        // FASES (procura só dentro deste mapa)
        // =================================================

        function encontrarFase(numero) {

            const botoes = secao.querySelectorAll(".fase-btn");

            for (const botao of botoes) {
                const fase = Number(botao.dataset.fase || botao.textContent.trim());
                if (fase === Number(numero)) return botao;
            }

            return null;
        }

        // Retângulo do botão em coordenadas do mundo (escala 1).
        function obterAreaFase(botao) {

            if (!botao) return null;

            // Medição pela posição REAL na tela. O botão fica dentro de
            // .fase-marcador (position:absolute), então botao.offsetLeft /
            // offsetTop são relativos ao marcador e NÃO ao mapa — com eles
            // o foco cairia sempre no canto superior esquerdo. Aqui o
            // centro é convertido de pixels da tela para coordenadas do
            // mundo usando a escala que está realmente aplicada agora
            // (que pode diferir de "escala" durante a animação).
            const rBotao = botao.getBoundingClientRect();
            const rMundo = mundo.getBoundingClientRect();

            if (rBotao.width && rBotao.height && rMundo.width && imagemLargura) {

                const escalaReal = rMundo.width / imagemLargura;

                if (escalaReal > 0) {
                    return {
                        x: (rBotao.left + rBotao.width / 2 - rMundo.left) / escalaReal,
                        y: (rBotao.top + rBotao.height / 2 - rMundo.top) / escalaReal,
                        // tamanho de layout (ignora o scale do hover)
                        largura: botao.offsetWidth,
                        altura: botao.offsetHeight
                    };
                }
            }

            // Fallback (mapa oculto: sem medidas): usa --x / --y em %.
            let largura = botao.offsetWidth;
            let altura = botao.offsetHeight;
            let x = botao.offsetLeft + largura / 2;
            let y = botao.offsetTop + altura / 2;

            // Fallback quando o botão é posicionado por --x/--y em %.
            if (!largura || !altura) {
                const estilo = getComputedStyle(botao);
                const px = parseFloat(estilo.getPropertyValue("--x"));
                const py = parseFloat(estilo.getPropertyValue("--y"));
                if (!isNaN(px) && !isNaN(py)) {
                    x = (px / 100) * imagemLargura;
                    y = (py / 100) * imagemAltura;
                }
                largura = altura = Math.min(imagemLargura, imagemAltura) * 0.06;
            }

            return { x, y, largura, altura };
        }

        function tamanhoAreaFoco(telaLargura) {
            if (telaLargura <= 600) return AREA_FASE_MOBILE;
            if (telaLargura <= 1024) return AREA_FASE_TABLET;
            return AREA_FASE_DESKTOP;
        }


        // =================================================
        // FOCAR NA FASE
        //
        // Enquadra toda a área da fase (botão + arredores) no
        // centro visível da tela, respeitando a UI fixa e sem
        // nunca ultrapassar os limites do mapa.
        // =================================================

        function focarNaFase(numero, animar = true) {

            const botao = encontrarFase(numero);

            if (!botao || !imagemLargura || !imagemAltura) return;

            const area = obterAreaFase(botao);
            if (!area) return;

            const tela = obterTamanhoTela();
            if (!tela.largura || !tela.altura) return;

            calcularEscalaMinima();

            // Área do mundo que queremos enquadrar.
            const multiplicador = tamanhoAreaFoco(tela.largura);
            const areaLargura = area.largura * multiplicador;
            const areaAltura = area.altura * multiplicador;

            // Área útil da tela (descontando a UI fixa).
            const utilLargura = tela.largura * MARGEM_SEGURA;
            const utilAltura = Math.max(
                120,
                (tela.altura - RESERVA_TOPO - RESERVA_BASE) * MARGEM_SEGURA
            );

            // Escala que faz a área caber inteira (menor eixo manda).
            let novaEscala = Math.min(
                utilLargura / areaLargura,
                utilAltura / areaAltura
            );

            novaEscala = Math.max(escalaMinima, Math.min(novaEscala, escalaMaxima));
            escala = novaEscala;

            // Centro visível: leva em conta o espaço da UI no topo.
            const centroX = tela.largura / 2;
            const centroY = RESERVA_TOPO + (tela.altura - RESERVA_TOPO - RESERVA_BASE) / 2;

            posX = centroX - area.x * escala;
            posY = centroY - area.y * escala;

            limitarPosicao();

            if (animar) mundo.classList.add("animando");

            aplicarTransform();

            if (animar) {
                setTimeout(() => mundo.classList.remove("animando"), 850);
            }
        }


        // =================================================
        // ZOOM
        // =================================================

        function calcularDistancia(t1, t2) {
            const dx = t2.clientX - t1.clientX;
            const dy = t2.clientY - t1.clientY;
            return Math.sqrt(dx * dx + dy * dy);
        }

        function zoomEmPonto(novaEscala, centroX, centroY) {

            novaEscala = Math.max(escalaMinima, Math.min(novaEscala, escalaMaxima));

            const mundoX = (centroX - posX) / escala;
            const mundoY = (centroY - posY) / escala;

            escala = novaEscala;

            posX = centroX - mundoX * escala;
            posY = centroY - mundoY * escala;

            limitarPosicao();
            aplicarTransform();
        }


        // =================================================
        // EVENTOS (ligados só a este mapa)
        // =================================================

        function adicionarEventos() {

            container.addEventListener("mousedown", (evento) => {

                if (evento.target.closest(SELETOR_IGNORAR_ARRASTE)) {
                    return;
                }

                arrastando = true;
                inicioX = evento.clientX;
                inicioY = evento.clientY;
                inicioPosX = posX;
                inicioPosY = posY;

                container.classList.add("arrastando");
            });

            window.addEventListener("mousemove", (evento) => {
                if (!arrastando) return;
                posX = inicioPosX + (evento.clientX - inicioX);
                posY = inicioPosY + (evento.clientY - inicioY);
                limitarPosicao();
                aplicarTransform();
            });

            window.addEventListener("mouseup", () => {
                if (!arrastando) return;
                arrastando = false;
                container.classList.remove("arrastando");
            });

            container.addEventListener("wheel", (evento) => {
                evento.preventDefault();
                mundo.classList.remove("animando");

                const rect = container.getBoundingClientRect();
                const x = evento.clientX - rect.left;
                const y = evento.clientY - rect.top;

                // Zoom proporcional ao delta (trackpad não estoura o limite).
                const dy = evento.deltaY *
                    (evento.deltaMode === 1 ? 16 : evento.deltaMode === 2 ? 100 : 1);

                zoomEmPonto(escala * Math.exp(-dy * 0.0015), x, y);
            }, { passive: false });

            container.addEventListener("touchstart", (evento) => {

                if (evento.touches.length === 1) {

                    if (evento.target.closest(SELETOR_IGNORAR_ARRASTE)) {
                        return;
                    }

                    const toque = evento.touches[0];

                    arrastando = true;
                    inicioX = toque.clientX;
                    inicioY = toque.clientY;
                    inicioPosX = posX;
                    inicioPosY = posY;
                }

                if (evento.touches.length === 2) {
                    arrastando = false;
                    pincando = true;
                    distanciaInicial = calcularDistancia(evento.touches[0], evento.touches[1]);
                    escalaInicial = escala;
                }

            }, { passive: false });

            container.addEventListener("touchmove", (evento) => {

                evento.preventDefault();

                if (evento.touches.length === 1 && arrastando) {
                    const toque = evento.touches[0];
                    posX = inicioPosX + (toque.clientX - inicioX);
                    posY = inicioPosY + (toque.clientY - inicioY);
                    limitarPosicao();
                    aplicarTransform();
                }

                if (evento.touches.length === 2 && pincando) {

                    const t1 = evento.touches[0];
                    const t2 = evento.touches[1];
                    const distanciaAtual = calcularDistancia(t1, t2);

                    if (distanciaInicial <= 0) return;

                    const rect = container.getBoundingClientRect();

                    zoomEmPonto(
                        escalaInicial * (distanciaAtual / distanciaInicial),
                        (t1.clientX + t2.clientX) / 2 - rect.left,
                        (t1.clientY + t2.clientY) / 2 - rect.top
                    );
                }

            }, { passive: false });

            container.addEventListener("touchend", (evento) => {

                if (evento.touches.length === 0) {
                    arrastando = false;
                    pincando = false;
                }

                if (evento.touches.length === 1) {
                    pincando = false;
                    const toque = evento.touches[0];
                    arrastando = true;
                    inicioX = toque.clientX;
                    inicioY = toque.clientY;
                    inicioPosX = posX;
                    inicioPosY = posY;
                }
            });

            // =============================================
            // REDIMENSIONAMENTO / ROTAÇÃO / ZOOM DO NAVEGADOR
            // Refaz o enquadramento da fase para o novo tamanho.
            // Também dispara quando o mapa passa de oculto
            // (display:none) para visível — é assim que cada
            // mapa se enquadra ao ser aberto.
            // =============================================

            let agendado = false;

            function reagir() {
                if (agendado) return;
                agendado = true;
                requestAnimationFrame(() => {
                    agendado = false;
                    if (!imagemLargura || !imagemAltura) return;
                    const tela = obterTamanhoTela();
                    if (!tela.largura || !tela.altura) return;
                    calcularEscalaMinima();
                    focarNaFase(faseAtual, false);
                });
            }

            window.addEventListener("resize", reagir);
            window.addEventListener("orientationchange", reagir);
            if (window.visualViewport) {
                window.visualViewport.addEventListener("resize", reagir);
            }
            new ResizeObserver(reagir).observe(container);
        }


        // =================================================
        // START DESTA INSTÂNCIA
        // =================================================

        adicionarEventos();

        // Sem a imagem, o mapa nunca recebe tamanho e parece "quebrado".
        imagem.addEventListener("error", () => {
            console.error(
                "Mapa: não foi possível carregar a imagem de #" + secao.id +
                " (" + imagem.getAttribute("src") + "). " +
                "Confira o nome do arquivo (acentos e maiúsculas/minúsculas)."
            );
        });

        if (imagem.complete && imagem.naturalWidth) {
            prepararMapa();
        } else {
            imagem.addEventListener("load", prepararMapa, { once: true });
        }

        // API da instância
        return {

            secao: secao,

            definirFase(numero) {
                faseAtual = Number(numero) || 1;
            },

            focar(numero, animar = true) {
                if (numero !== undefined) faseAtual = Number(numero) || 1;
                focarNaFase(faseAtual, animar);
            }

        };
    }


    // =====================================================
    // QUAL MAPA É O ALVO DE UMA CHAMADA GLOBAL?
    // 1) o nível pedido; 2) o mapa visível agora;
    // 3) o nível atual do jogo; 4) o iniciante.
    // =====================================================

    function mapaDoNivel(nivel) {

        if (!nivel) return null;

        const nome = String(nivel).toLowerCase();

        const item = MAPAS.find(m => m.niveis.indexOf(nome) !== -1);

        return item ? instancias[item.id] || null : null;
    }

    function mapaVisivel() {

        for (const item of MAPAS) {

            const inst = instancias[item.id];

            if (inst && inst.secao.style.display !== "none"
                && getComputedStyle(inst.secao).display !== "none") {
                return inst;
            }

        }

        return null;
    }

    function resolverMapa(nivel) {

        return mapaDoNivel(nivel)
            || mapaVisivel()
            || mapaDoNivel(window.nivelAtual)
            || instancias[MAPAS[0].id]
            || null;
    }


    // =====================================================
    // API GLOBAL (compatível com as chamadas antigas)
    //
    // window.focarMapaNaFase(fase)            → mapa visível
    // window.focarMapaNaFase(fase, "medio")   → mapa do nível
    // =====================================================

    window.focarMapaNaFase = function (fase, nivel) {

        const inst = resolverMapa(nivel);

        if (inst) inst.focar(Number(fase) || 1, true);

    };

    window.focarFaseAtualDoMapa = function (nivel) {

        const inst = resolverMapa(nivel);

        if (inst) inst.focar(undefined, true);

    };

    // Define a fase em foco sem animar (útil antes de abrir o mapa)
    window.definirFaseDoMapa = function (fase, nivel) {

        const inst = resolverMapa(nivel);

        if (inst) inst.definirFase(fase);

    };


    // =====================================================
    // START — cria uma instância para cada mapa da página
    // =====================================================

    function iniciar() {

        MAPAS.forEach(item => {

            const secao = document.getElementById(item.id);

            if (!secao) return;

            const inst = criarMapa(secao);

            if (inst) instancias[item.id] = inst;

        });

    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", iniciar, { once: true });
    } else {
        iniciar();
    }

})();