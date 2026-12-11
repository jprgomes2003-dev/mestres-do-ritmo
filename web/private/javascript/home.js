//-- FIREBASE (versão compat, carregada pelo index.html) --//
let autenticacao;
let provedor;
let firebaseConectado = false;

try {
    const configuracaoFirebase = {
          apiKey: "AIzaSyDCK1GikaMX3LpgfdSuMLDb6QNzkLlcmcw",

            authDomain: "mestres-do-ritmo.firebaseapp.com",

            databaseURL: "https://mestres-do-ritmo-default-rtdb.firebaseio.com",

            projectId: "mestres-do-ritmo",

            storageBucket: "mestres-do-ritmo.firebasestorage.app",

            messagingSenderId: "814687660145",

            appId: "1:814687660145:web:c9c0b5d96e12d1092e53d0"


    };

    firebase.initializeApp(configuracaoFirebase);

    autenticacao = firebase.auth();
    provedor = new firebase.auth.GoogleAuthProvider();

    provedor.addScope("email");
    provedor.addScope("profile");

    firebaseConectado = true;
    console.log("Firebase conectado.");
} catch (erro) {
    console.error("Erro ao conectar o Firebase:", erro);
    firebaseConectado = false;
}


//-- LOGIN COM GOOGLE --//
let loginGoogleEmAndamento = false;

async function fazerLoginComGoogle() {

    //-- Evita clique duplo --//
    if (loginGoogleEmAndamento) {
        return;
    }

    //-- Verifica se o Firebase carregou --//
    if (firebaseConectado === false) {
        mostrarToast("O login com Google não carregou.", "#dc3545");
        return;
    }

    loginGoogleEmAndamento = true;

    try {
        //-- Abre a janela do Google --//
        const resultado = await autenticacao.signInWithPopup(provedor);
        const usuario = resultado.user;

        if (!usuario || !usuario.uid || !usuario.email) {
            throw new Error("Dados do usuário incompletos.");
        }

        const idToken = await usuario.getIdToken();

        //-- Envia os dados para o PHP --//
        const resposta = await fetch("../private/php/google-login.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify({
                google_id: usuario.uid,
                email: usuario.email,
                id_token: idToken
            })
        });

        const data = await lerRespostaJSON(resposta);
        console.log("Resposta google-login.php:", data);

        //-- Usuário já cadastrado --//
        if (data.status === "success") {
            mostrarToast("Login com Google realizado!");
            setTimeout(function () {
                location.reload();
            }, 500);
            return;
        }

        //-- Usuário novo: fecha o login e pede o nome --//
        if (data.status === "novo") {

            // fecha o modal de login (ele abre com a classe "ativo")
            document.getElementById("loginModal")?.classList.remove("ativo");

            const popupUsername = document.getElementById("popupUsername");

            if (popupUsername) {
                popupUsername.style.display = "flex";
                popupUsername.style.zIndex = "99999"; // garante que fica por cima
            } else {
                mostrarToast("É necessário escolher um nome para sua conta.", "#ffc107");
            }

            return;
        }

        //-- Qualquer outro retorno é erro --//
        mostrarToast(data.message || "Não foi possível entrar com o Google.", "#dc3545");

    } catch (erro) {
        console.error("Erro no login Google:", erro);

        if (erro && erro.code === "auth/popup-closed-by-user") {
            mostrarToast("A janela de login foi fechada.", "#ffc107");
            return;
        }

        if (erro && erro.code === "auth/popup-blocked") {
            mostrarToast("O navegador bloqueou a janela do Google.", "#dc3545");
            return;
        }

        mostrarToast("Erro ao realizar login com Google. Veja o Console (F12).", "#dc3545");

    } finally {
        loginGoogleEmAndamento = false;
    }
}

document.getElementById('btnJogarInicial').addEventListener('click', function () {
    const btnLogin = document.getElementById('btnLogin');
    if (btnLogin) btnLogin.click();
});
// =====================================================
// TOAST
// =====================================================

function mostrarToast(mensagem, cor = "#28a745") {

    const toast = document.createElement("div");

    toast.innerText = mensagem;

    Object.assign(toast.style, {
        position: "fixed",
        top: "20px",
        right: "20px",
        background: cor,
        color: "#fff",
        padding: "12px 18px",
        borderRadius: "8px",
        zIndex: "999999",
        boxShadow: "0 4px 15px rgba(0,0,0,.3)",
        fontFamily: "Arial, sans-serif",
        maxWidth: "350px",
        lineHeight: "1.4"
    });

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 4000);
}

window.mostrarToast = mostrarToast;


// =====================================================
// FUNÇÃO PARA LER RESPOSTAS DO PHP
// =====================================================

async function lerRespostaJSON(res) {

    const texto = await res.text();

    console.log("Resposta do servidor:", texto);

    try {
        return JSON.parse(texto);
    } catch (erro) {
        console.error("O servidor não retornou JSON válido:", texto);
        throw new Error("Resposta inválida do servidor.");
    }
}


// =====================================================
// SENHA
// =====================================================

function toggleSenha(id, elemento) {

    const input = document.getElementById(id);

    if (!input) {
        return;
    }

    const icon = elemento?.querySelector("i");

    if (!icon) {
        return;
    }

    if (input.type === "password") {

        input.type = "text";

        icon.classList.remove("bi-eye");
        icon.classList.add("bi-eye-slash");

    } else {

        input.type = "password";

        icon.classList.remove("bi-eye-slash");
        icon.classList.add("bi-eye");

    }
}

window.toggleSenha = toggleSenha;


// =====================================================
// PERFIL
// =====================================================

function abrirPerfil() {

    const modal = document.getElementById("modalPerfil");

    if (modal) {
        modal.style.display = "flex";
    }
}

function fecharPerfil() {

    const modal = document.getElementById("modalPerfil");

    if (modal) {
        modal.style.display = "none";
    }
}

window.abrirPerfil = abrirPerfil;
window.fecharPerfil = fecharPerfil;

//---Troca de tela no modelo SPA---//
function mostrarTela(idParaMostrar) {

    const telas = [
        "telaInicial",
        "dashboard",
        "telaDificuldade",
        "telaMapaIniciante",
        "telaMapaIntermediario",
        "telaMapaAvancado",
        "telaFase"
    ];

    telas.forEach(id => {

        const elemento = document.getElementById(id);

        if (!elemento) {
            return;
        }

        elemento.style.display =
            id === idParaMostrar ? "flex" : "none";

    });

    const semBotoesTopo =
        idParaMostrar === "telaInicial" ||
        idParaMostrar === "telaDificuldade";

    const helpTopo = document.querySelector(".topo-help-btn");
    const menuTopo = document.querySelector(".top-menu");

    if (helpTopo) {
        helpTopo.classList.toggle("d-none", semBotoesTopo);
    }

    if (menuTopo) {
        menuTopo.classList.toggle("d-none", semBotoesTopo);
    }

    if (idParaMostrar === "dashboard") {
        atualizarDashboard();
    }

}

window.mostrarTela = mostrarTela;


//---Objeto de configuração para os níveis de dificuldade--0//
const NIVEIS = {

    facil: {
        nome: "Iniciante",
        nomeProgresso: "iniciante",
        mapa: "telaMapaIniciante",
        fases: 5,
        tempo: 80
    },

    medio: {
        nome: "Intermediário",
        nomeProgresso: "intermediario",
        mapa: "telaMapaIntermediario",
        fases: 5,
        tempo: 70,
        desbloqueio: { de: "facil", pontos: 300 }  
    },

    dificil: {
        nome: "Avançado",
        nomeProgresso: "avancado",
        mapa: "telaMapaAvancado",
        fases: 1,
        tempo: 60,                                   
        desbloqueio: { de: "medio", pontos: 400 }    
    }

};

// Pontuação por fase: 100 se acertar em até 30s de desafio, senão 50
// (5 fases × 100 = 500 pontos máximos por nível)
const PONTOS_FASE_MAXIMO = 100;
const PONTOS_FASE_MINIMO = 50;
const TEMPO_PONTUACAO_MAXIMA_S = 30;

window.nivelAtual = "facil";
window.faseAtual = 1;

// Duração (em segundos) da fase do nível atual
function duracaoFaseSegundos() {

    const nivel = NIVEIS[window.nivelAtual] || NIVEIS.facil;

    return nivel.tempo;

}


// =====================================================
// PROGRESSÃO — DESBLOQUEIO DOS NÍVEIS POR PONTOS
// -----------------------------------------------------
// Guarda a MELHOR pontuação de cada fase (refazer só melhora).
// Iniciante: sempre liberado
// Intermediário: libera com 300/500 no Iniciante
// Avançado: libera com 400/500 no Intermediário
// Salvo em localStorage, separado por usuário.
// =====================================================

const Progressao = (function () {

    function chave() {
        return "mestres-do-ritmo:progresso:" +
            (window.usuarioProgressoId || "visitante");
    }

    function ler() {

        try {

            const texto = localStorage.getItem(chave());

            const dados = texto ? JSON.parse(texto) : {};

            return dados && typeof dados === "object" ? dados : {};

        } catch (erro) {

            return {};

        }
    }

    function gravar(dados) {

        try {

            localStorage.setItem(chave(), JSON.stringify(dados));

        } catch (erro) {

            console.warn("Não foi possível salvar a progressão:", erro);

        }
    }

    function pontosFase(nivel, fase) {

        const valor = Number((ler()[nivel] || {})[fase]) || 0;

        return Math.min(PONTOS_FASE_MAXIMO, Math.max(0, valor));
    }

    function pontosNivel(nivel) {

        const config = NIVEIS[nivel];

        if (!config) {
            return 0;
        }

        let total = 0;

        for (let fase = 1; fase <= config.fases; fase++) {
            total += pontosFase(nivel, fase);
        }

        return total;
    }

    function pontosMaximos(nivel) {

        const config = NIVEIS[nivel];

        return config ? config.fases * PONTOS_FASE_MAXIMO : 0;
    }

    function desbloqueado(nivel) {

        const config = NIVEIS[nivel];

        if (!config) {
            return false;
        }

        if (!config.desbloqueio) {
            return true;
        }

        return pontosNivel(config.desbloqueio.de) >= config.desbloqueio.pontos;
    }

    // Devolve a lista de níveis que acabaram de ser desbloqueados
    function registrar(nivel, fase, pontos) {

        const antes = Object.keys(NIVEIS).filter(desbloqueado);

        const dados = ler();

        dados[nivel] = dados[nivel] || {};

        if ((Number(dados[nivel][fase]) || 0) < pontos) {

            dados[nivel][fase] = pontos;

            gravar(dados);

        }

        const novos = Object.keys(NIVEIS).filter(
            n => desbloqueado(n) && !antes.includes(n)
        );

        atualizarBloqueioNiveis();

        return novos;
    }

    return {
        pontosFase,
        pontosNivel,
        pontosMaximos,
        desbloqueado,
        registrar
    };

})();

window.Progressao = Progressao;

//--- ESTATÍSTICAS DO DASHBOARD---//

const Estatisticas = (function () {

    function chave() {
        return "mestres-do-ritmo:partidas:" +
            (window.usuarioProgressoId || "visitante");
    }

    function partidas() {
        try {
            return Number(localStorage.getItem(chave())) || 0;
        } catch (erro) {
            return 0;
        }
    }

    function registrarPartida() {
        try {
            localStorage.setItem(chave(), String(partidas() + 1));
        } catch (erro) {
            console.warn("Não foi possível salvar as partidas:", erro);
        }
    }

    function pontuacaoTotal() {
        return Object.keys(NIVEIS).reduce(
            (soma, nivel) => soma + Progressao.pontosNivel(nivel),
            0
        );
    }

    return { partidas, registrarPartida, pontuacaoTotal };

})();

window.Estatisticas = Estatisticas;

function atualizarDashboard() {

    const totalJogos = document.getElementById("totalJogos");
    const totalAcertos = document.getElementById("totalAcertos");

    if (totalJogos) {
        totalJogos.textContent = Estatisticas.partidas();
    }

    if (totalAcertos) {
        totalAcertos.textContent = Estatisticas.pontuacaoTotal();
    }
}

window.atualizarDashboard = atualizarDashboard;

function avisarNivelBloqueado(nivel) {

    const config = NIVEIS[nivel];

    if (!config || !config.desbloqueio) {
        return;
    }

    const anterior = NIVEIS[config.desbloqueio.de];

    const tem = Progressao.pontosNivel(config.desbloqueio.de);

    mostrarToast(
        `Nível bloqueado. Faça ${config.desbloqueio.pontos} pontos no ` +
        `${anterior.nome} (você tem ${tem}).`,
        "#ffc107"
    );
}

function anunciarProgressao(desbloqueados) {

    setTimeout(() => {

        desbloqueados.forEach(nivel => {

            mostrarToast(` Nível ${NIVEIS[nivel].nome} desbloqueado!`);

        });

        if (window.nivelAtual === "dificil") {

            mostrarToast(" Desafio final concluído! Parabéns, maestro!");

        }

    }, 1500);
}


// -----------------------------------------------------
// Cartões de nível na tela de dificuldade
// Reconhece o cartão por data-nivel="medio" OU pelo
// onclick="iniciarJogo('medio')" que já existe no HTML.
// -----------------------------------------------------

function nivelDoElemento(el) {

    if (el.dataset && el.dataset.nivel) {
        return el.dataset.nivel;
    }

    const onclick = el.getAttribute("onclick") || "";

    const achou = onclick.match(/iniciarJogo\(\s*['"](\w+)['"]/);

    return achou ? achou[1] : null;
}

function injetarEstiloNiveis() {

    if (document.getElementById("nivelBloqueioEstilo")) {
        return;
    }

    const estilo = document.createElement("style");

    estilo.id = "nivelBloqueioEstilo";

    estilo.textContent = `
        .nivel-bloqueado {
            filter: grayscale(.9) brightness(.75);
            cursor: not-allowed;
        }

        .nivel-selo {
            display: block;
            margin-top: .35rem;
            font-size: .75rem;
            line-height: 1.3;
            font-weight: 700;
            letter-spacing: .02em;
        }
    `;

    document.head.appendChild(estilo);
}

function atualizarBloqueioNiveis() {

    injetarEstiloNiveis();

    document
        .querySelectorAll("[data-nivel], [onclick*='iniciarJogo']")
        .forEach(el => {

            const nivel = nivelDoElemento(el);

            const config = NIVEIS[nivel];

            if (!config) {
                return;
            }

            const livre = Progressao.desbloqueado(nivel);

            el.classList.toggle("nivel-bloqueado", !livre);

            el.setAttribute("aria-disabled", livre ? "false" : "true");

            let selo = el.querySelector(".nivel-selo");

            if (!selo) {

                selo = document.createElement("small");

                selo.className = "nivel-selo";

                el.appendChild(selo);

            }

            if (!livre) {

                const anterior = NIVEIS[config.desbloqueio.de];

                selo.textContent =
                    `🔒 ${Progressao.pontosNivel(config.desbloqueio.de)}` +
                    `/${config.desbloqueio.pontos} pts no ${anterior.nome}`;

            } else if (config.fases === 1) {

                selo.textContent = Progressao.pontosFase(nivel, 1) > 0
                    ? "✓ Concluído"
                    : "Desafio final";

            } else {

                const proximo = Object.keys(NIVEIS).find(
                    n => NIVEIS[n].desbloqueio && NIVEIS[n].desbloqueio.de === nivel
                );

                const total = Progressao.pontosNivel(nivel);
                const maximo = Progressao.pontosMaximos(nivel);

                selo.textContent = proximo
                    ? `${total}/${maximo} pts · meta: ${NIVEIS[proximo].desbloqueio.pontos}`
                    : `${total}/${maximo} pts`;

            }

        });

    atualizarPontosMapa();
}

// -----------------------------------------------------
// Pontos no mapa de cada nível
// Painel fixo com: pontos do nível, barra de progresso com a
// marca da meta e quanto falta para liberar o próximo nível.
// Também coloca a nota de cada fase (100 / 50 pts) nos botões
// de fase, reconhecidos por data-fase="3" ou pelo onclick
// abrirFase('facil', 3) / abrirFaseIniciante(3) etc.
// -----------------------------------------------------

function faseDoElemento(el) {

    if (el.dataset && el.dataset.fase) {
        return Number(el.dataset.fase);
    }

    const onclick = el.getAttribute("onclick") || "";

    let achou = onclick.match(/abrirFase\(\s*['"]\w+['"]\s*,\s*(\d+)/);

    if (!achou) {
        achou = onclick.match(/abrirFase\w+\(\s*(\d+)/);
    }

    return achou ? Number(achou[1]) : null;
}

function atualizarPontosMapa() {

    Object.keys(NIVEIS).forEach(nivel => {

        const config = NIVEIS[nivel];

        const tela = document.getElementById(config.mapa);

        if (!tela) {
            return;
        }

        const total = Progressao.pontosNivel(nivel);

        const maximo = Progressao.pontosMaximos(nivel);

        const proximo = Object.keys(NIVEIS).find(
            n => NIVEIS[n].desbloqueio && NIVEIS[n].desbloqueio.de === nivel
        );

        let painel = tela.querySelector(".mapa-pontos");

        if (!painel) {

            painel = document.createElement("div");

            painel.className = "mapa-pontos";

            painel.setAttribute("aria-live", "polite");

            tela.appendChild(painel);

        }

        const percentual = maximo ? Math.min(100, (total / maximo) * 100) : 0;

        let textoMeta = "";

        let marco = "";

        if (proximo) {

            const meta = NIVEIS[proximo].desbloqueio.pontos;

            const falta = Math.max(0, meta - total);

            textoMeta = falta > 0
                ? `Faltam <strong>${falta} pts</strong> para liberar o ${NIVEIS[proximo].nome}`
                : `🔓 ${NIVEIS[proximo].nome} desbloqueado`;

            marco = `<span class="mapa-pontos__marco" style="left:${(meta / maximo) * 100}%"
                        title="Meta: ${meta} pts"></span>`;

        } else {

            textoMeta = total > 0
                ? "🏆 Desafio final concluído"
                : `Acerte em até <strong>${config.tempo}s</strong>`;

        }

        painel.classList.toggle("mapa-pontos--completo", !!proximo && total >= NIVEIS[proximo].desbloqueio.pontos);

        painel.innerHTML = `
            <div class="mapa-pontos__linha">
                <span class="mapa-pontos__total">⭐ ${total}/${maximo} pts</span>
                <span class="mapa-pontos__meta">${textoMeta}</span>
            </div>
            <div class="mapa-pontos__barra">
                <div class="mapa-pontos__preenchimento" style="width:${percentual}%"></div>
                ${marco}
            </div>
        `;

        // Nota de cada fase nos botões do mapa
        tela
            .querySelectorAll("[data-fase], [onclick*='abrirFase']")
            .forEach(botao => {

                const fase = faseDoElemento(botao);

                if (!fase) {
                    return;
                }

                let selo = botao.querySelector(".fase-pontos");

                if (!selo) {

                    selo = document.createElement("small");

                    selo.className = "fase-pontos";

                    botao.appendChild(selo);

                }

                const pontos = Progressao.pontosFase(nivel, fase);

                selo.textContent = pontos > 0 ? `${pontos} pts` : "—";

                selo.classList.toggle("fase-pontos--maximo", pontos >= PONTOS_FASE_MAXIMO);

            });

    });
}

window.atualizarPontosMapa = atualizarPontosMapa;

window.atualizarBloqueioNiveis = atualizarBloqueioNiveis;

document.addEventListener("DOMContentLoaded", atualizarBloqueioNiveis);


// =====================================================
// ÁUDIO + CORTINA DA PARTITURA
// =====================================================

let animationPartitura = null;
let musicaAtual = null;
let idFaseBancoAtual = null;

let faseFeedbackTimeout = null;

// =====================================================
// CACHE DE ELEMENTOS E MEDIDAS DA PARTITURA
// -----------------------------------------------------
// Evita getElementById/getBoundingClientRect a cada quadro
// do requestAnimationFrame (reflow). As medidas só são
// recalculadas em recalcularMedidasPartitura().
// =====================================================

const partituraCache = {

    audio: null,
    movimento: null,
    viewport: null,
    cortina: null,
    imagem: null,

    larguraOriginal: 0,
    escala: 1,

    larguraViewport: 0,
    distanciaMaxima: 0,
    larguraFaixa: 12

};

function obterElementosPartitura() {

    if (!partituraCache.audio) {
        partituraCache.audio = document.getElementById("faseAudio");
    }

    if (!partituraCache.movimento) {
        partituraCache.movimento = document.getElementById("partituraMovimento");
    }

    if (!partituraCache.viewport) {
        partituraCache.viewport = document.getElementById("partituraViewport");
    }

    if (!partituraCache.cortina) {
        partituraCache.cortina = document.getElementById("partituraReveal");
    }

    if (!partituraCache.imagem) {
        partituraCache.imagem =
            partituraCache.movimento?.querySelector("img") || null;
    }

    return partituraCache;
}

// =====================================================
// RECALCULAR MEDIDAS DA PARTITURA
// (chamar quando a imagem carrega e no resize — nunca no rAF)
// =====================================================

function recalcularMedidasPartitura() {

    const { movimento, viewport, imagem } =
        obterElementosPartitura();

    if (!movimento || !viewport || !imagem) {
        return;
    }

    partituraCache.larguraOriginal = imagem.naturalWidth || 0;

    partituraCache.larguraViewport = viewport.clientWidth;

    const larguraAtual = imagem.getBoundingClientRect().width;

    partituraCache.escala = partituraCache.larguraOriginal
        ? larguraAtual / partituraCache.larguraOriginal
        : 1;

    const larguraPartitura = movimento.scrollWidth;

    partituraCache.distanciaMaxima =
        Math.max(0, larguraPartitura - partituraCache.larguraViewport);

    partituraCache.larguraFaixa = Math.max(
        12,
        Math.min(20, partituraCache.larguraViewport * 0.015)
    );

    if (partituraCache.cortina) {

        partituraCache.cortina.style.width =
            `${partituraCache.larguraFaixa}px`;

        partituraCache.cortina.style.left = "0px";
        partituraCache.cortina.style.right = "auto";

    }
}

let resizePartituraTimeoutId = null;

window.addEventListener("resize", () => {

    clearTimeout(resizePartituraTimeoutId);

    resizePartituraTimeoutId = setTimeout(() => {
        recalcularMedidasPartitura();
    }, 150);

});

// =====================================================
// CRONÔMETRO DA FASE
// =====================================================

let tempoRestante = 80;
let intervaloCronometro = null;
let cronometroIniciado = false;
let cronometroFinalizado = false;

// -----------------------------------------------------
// PAUSA LIMITADA AO CONSULTAR O MANUAL DO MAESTRO
// (até 15s no total por tentativa, acumulado)
// -----------------------------------------------------

const LIMITE_PAUSA_MANUAL = 15; // segundos

let tempoPausaManualUsado = 0;
let pausaManualAtiva = false;
let pausaManualTimeoutId = null;
let pausaManualInicioTimestamp = null;

// -----------------------------------------------------
// RELÓGIO POR PRAZO (performance.now), não por tick
// -----------------------------------------------------

// Tempo da fase atual (muda conforme o nível)
let tempoFaseMs = 80000;

let cronometroFimMs = 0;
let cronometroRestanteMs = tempoFaseMs;

// Aplica a duração do nível atual ao cronômetro
function aplicarTempoDoNivel() {

    const segundos = duracaoFaseSegundos();

    tempoFaseMs = segundos * 1000;

    tempoRestante = segundos;

    cronometroRestanteMs = tempoFaseMs;

}

// true depois que a tentativa foi decidida (acertou ou errou)
let tentativaEncerrada = false;

// true enquanto o manual está aberto (eventos do livro.js)
let manualAberto = false;

let desafioIniciado = false;

let contagemDesafioAtiva = false;

let reproducaoBloqueada = false;

// -----------------------------------------------------
// LIMITE DE REPRODUÇÕES DA MÚSICA POR TENTATIVA
// (retomar uma pausa no meio da música não conta)
// -----------------------------------------------------

const LIMITE_REPRODUCOES = 2;
let reproducoesFeitas = 0;


// =====================================================
// MANUAL BLOQUEADO ATÉ O DESAFIO COMEÇAR
// =====================================================

function manualBloqueado() {

    return document.body.classList.contains("modo-fase")
        && !cronometroIniciado;

}

function atualizarBloqueioManual() {

    const bloqueado = manualBloqueado();

    document
        .querySelectorAll(".help-btn .icon-btn")
        .forEach(botao => {

            botao.classList.toggle("manual-bloqueado", bloqueado);

            botao.setAttribute(
                "aria-disabled",
                bloqueado ? "true" : "false"
            );

        });

    const timer = document.getElementById("faseTimer");

    if (timer) {
        timer.classList.toggle("fase-timer--apagado", bloqueado);
    }
}

window.manualBloqueado = manualBloqueado;
window.atualizarBloqueioManual = atualizarBloqueioManual;

// =====================================================
// POSICIONAR O BALÃO DE FEEDBACK SOBRE A PARTITURA
// =====================================================

function posicionarFeedbackSobrePartitura(feedbackEl) {

    const viewport = document.getElementById("partituraViewport");

    if (!viewport || !feedbackEl) {
        return;
    }

    const rect = viewport.getBoundingClientRect();

    if (rect.width === 0 || rect.height === 0) {
        return;
    }

    const centroX = rect.left + rect.width / 2;
    const centroY = rect.top + rect.height / 2;

    feedbackEl.style.left = `${centroX}px`;
    feedbackEl.style.top = `${centroY}px`;
}

window.posicionarFeedbackSobrePartitura = posicionarFeedbackSobrePartitura;


// =====================================================
// MOSTRAR FEEDBACK
// =====================================================

function mostrarFaseFeedback(feedbackEl, html, classe) {

    feedbackEl.innerHTML = html;

    feedbackEl.className = "fase-feedback " + classe;

    posicionarFeedbackSobrePartitura(feedbackEl);

    feedbackEl.style.display = "block";

    if (faseFeedbackTimeout) {
        clearTimeout(faseFeedbackTimeout);
    }

    faseFeedbackTimeout = setTimeout(() => {

        feedbackEl.style.display = "none";

        faseFeedbackTimeout = null;

    }, 3500);
}

window.mostrarFaseFeedback = mostrarFaseFeedback;

// =====================================================
// ANIMAÇÃO VISUAL DA PONTUAÇÃO
// (só exibe o valor recebido; não calcula nem salva)
// =====================================================

function mostrarAnimacaoPontuacao(pontos) {

    document
        .querySelectorAll(".animacao-pontuacao-mestres")
        .forEach(el => el.remove());

    const valor = Number(pontos) || 0;

    const el = document.createElement("div");

    el.className = "animacao-pontuacao-mestres";

    if (valor <= 0) {
        el.classList.add("animacao-pontuacao-mestres--zero");
    }

    el.textContent = valor > 0 ? `+${valor} pts` : "0 pts";

    el.setAttribute("aria-hidden", "true");

    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;

    const viewport = document.getElementById("partituraViewport");

    if (viewport) {

        const rect = viewport.getBoundingClientRect();

        if (rect.width > 0 && rect.height > 0) {
            x = rect.left + rect.width / 2;
            y = rect.top + rect.height / 2;
        }

    }

    el.style.left = `${x}px`;
    el.style.top = `${y}px`;

    document.body.appendChild(el);

    const remover = () => el.remove();

    el.addEventListener("animationend", remover, { once: true });

    setTimeout(remover, 1800);
}

window.mostrarAnimacaoPontuacao = mostrarAnimacaoPontuacao;

// =====================================================
// REPOSICIONAR O BALÃO AO REDIMENSIONAR/GIRAR A TELA
// =====================================================

window.addEventListener("resize", () => {

    const feedback = document.getElementById("faseFeedback");

    if (feedback && feedback.style.display === "block") {
        posicionarFeedbackSobrePartitura(feedback);
    }

});

// =====================================================
// ATUALIZAR CRONÔMETRO NA TELA
// =====================================================

function atualizarCronometro() {

    const elemento = document.getElementById("faseTimer");

    if (!elemento) {
        return;
    }

    const valor = document.getElementById("faseTimerValor");

    const barra = document.getElementById("faseTimerBarra");

    if (valor) {
        valor.textContent = `${Math.floor(tempoRestante / 60)}:${String(tempoRestante % 60).padStart(2, "0")}`;
    }

    if (barra) {

        const porcentagem = Math.max(0, Math.min(100, (tempoRestante / duracaoFaseSegundos()) * 100));

        barra.style.width = `${porcentagem}%`;

    }

    elemento.classList.remove("tempo-atencao", "tempo-critico");

    if (tempoRestante <= 10) {

        elemento.classList.add("tempo-critico");

    } else if (tempoRestante <= 20) {

        elemento.classList.add("tempo-atencao");

    }
}


// =====================================================
// INICIAR CRONÔMETRO
// =====================================================

function iniciarCronometro() {

    if (cronometroIniciado || cronometroFinalizado) {
        return;
    }

    cronometroIniciado = true;

    // O desafio começou: libera o manual
    atualizarBloqueioManual();

    // Libera as alternativas e revela o botão Responder
    liberarRespostaFase();

    aplicarTempoDoNivel();

    tentativaEncerrada = false;

    atualizarCronometro();

    iniciarIntervaloCronometro();
}


// =====================================================
// INICIAR O INTERVALO (TICK) DO CRONÔMETRO
// =====================================================

function iniciarIntervaloCronometro() {

    if (intervaloCronometro !== null) {
        return;
    }

    cronometroFimMs = performance.now() + cronometroRestanteMs;

    intervaloCronometro = setInterval(() => {

        const restanteMs = cronometroFimMs - performance.now();

        const segundos = Math.max(0, Math.ceil(restanteMs / 1000));

        if (segundos !== tempoRestante) {

            tempoRestante = segundos;

            atualizarCronometro();

        }

        if (restanteMs <= 0) {

            clearInterval(intervaloCronometro);

            intervaloCronometro = null;

            cronometroFinalizado = true;

            cronometroRestanteMs = 0;

            tempoRestante = 0;

            atualizarCronometro();

            tempoEsgotado();

        }

    }, 100);
}


// =====================================================
// RETOMAR CRONÔMETRO (após pausa do manual/menu)
// =====================================================

function retomarCronometro() {

    if (intervaloCronometro !== null) {
        return;
    }

    if (!cronometroIniciado || cronometroFinalizado || tentativaEncerrada) {
        return;
    }

    iniciarIntervaloCronometro();
}


// =====================================================
// MANUAL DO MAESTRO — PAUSA LIMITADA DO CRONÔMETRO
// =====================================================

document.addEventListener("manual:aberto", (evento) => {

    manualAberto = true;

    // Fallback: se o livro não informar `emFase`, usa a classe do body
    const emFase =
        !!(evento.detail && evento.detail.emFase) ||
        document.body.classList.contains("modo-fase");

    if (!emFase) {
        return;
    }

    if (intervaloCronometro === null) {
        return;
    }

    if (tempoPausaManualUsado >= LIMITE_PAUSA_MANUAL) {
        return;
    }

    pararCronometro();

    pausaManualAtiva = true;

    pausaManualInicioTimestamp = Date.now();

    const restanteMs =
        (LIMITE_PAUSA_MANUAL - tempoPausaManualUsado) * 1000;

    pausaManualTimeoutId = setTimeout(() => {

        tempoPausaManualUsado = LIMITE_PAUSA_MANUAL;

        pausaManualAtiva = false;

        pausaManualTimeoutId = null;

        retomarCronometro();

    }, restanteMs);

});

document.addEventListener("manual:fechado", () => {

    manualAberto = false;

    if (pausaManualAtiva) {

        if (pausaManualTimeoutId !== null) {

            clearTimeout(pausaManualTimeoutId);

            pausaManualTimeoutId = null;

        }

        const decorridoSegundos =
            (Date.now() - pausaManualInicioTimestamp) / 1000;

        tempoPausaManualUsado = Math.min(
            LIMITE_PAUSA_MANUAL,
            tempoPausaManualUsado + decorridoSegundos
        );

        pausaManualAtiva = false;

        pausaManualInicioTimestamp = null;

        retomarCronometro();

    }

    // Se o tempo esgotou com o manual aberto, a música não volta
    if (cronometroFinalizado) {

        const audio = document.getElementById("faseAudio");

        if (audio) {
            audio.pause();
        }

    }

});


//---API DE LEITURA DO CRONÔMETRO — usada pelo manual (livro.js)---//

window.CronometroFaseInfo = {

    // segundos restantes da fase
    get tempoRestante() {
        return tempoRestante;
    },

    // duração total da fase do nível atual (segundos)
    get duracaoFase() {
        return duracaoFaseSegundos();
    },

    get pausaLimite() {
        return LIMITE_PAUSA_MANUAL;
    },

    get pausaRestante() {

        let usado = tempoPausaManualUsado;

        if (pausaManualAtiva && pausaManualInicioTimestamp !== null) {

            usado += (Date.now() - pausaManualInicioTimestamp) / 1000;

        }

        const restante = LIMITE_PAUSA_MANUAL - usado;

        return Math.max(0, Math.ceil(restante));

    },

    get pausaEsgotada() {
        return this.pausaRestante <= 0;
    },

    get pausaAtiva() {
        return pausaManualAtiva;
    },

    get faseFinalizada() {

        if (cronometroFinalizado) {
            return true;
        }

        const btn = document.getElementById("btnResponderFase");

        return !!btn && (
            btn.dataset.modo === "continuar" ||
            btn.dataset.modo === "reiniciar"
        );

    }

};


// =====================================================
// PARAR CRONÔMETRO
// =====================================================

function pararCronometro() {

    if (intervaloCronometro !== null) {

        cronometroRestanteMs =
            Math.max(0, cronometroFimMs - performance.now());

        clearInterval(intervaloCronometro);

        intervaloCronometro = null;

    }
}


// =====================================================
// ENCERRAR A TENTATIVA (acertou ou errou) — DEFINITIVO
// =====================================================

function encerrarCronometroDaTentativa() {

    tentativaEncerrada = true;

    pararCronometro();

    if (pausaManualTimeoutId !== null) {

        clearTimeout(pausaManualTimeoutId);

        pausaManualTimeoutId = null;

    }

    pausaManualAtiva = false;

    pausaManualInicioTimestamp = null;
}


// =====================================================
// RESETAR CRONÔMETRO
// =====================================================

function resetarCronometro() {

    pararCronometro();

    aplicarTempoDoNivel();

    tentativaEncerrada = false;

    cronometroIniciado = false;

    cronometroFinalizado = false;

    atualizarCronometro();

    atualizarBloqueioManual();

    bloquearRespostaFase();

    if (pausaManualTimeoutId !== null) {

        clearTimeout(pausaManualTimeoutId);

        pausaManualTimeoutId = null;

    }

    tempoPausaManualUsado = 0;

    pausaManualAtiva = false;

    pausaManualInicioTimestamp = null;

    // Nova tentativa: as reproduções da música voltam ao limite
    reproducoesFeitas = 0;
}


// =====================================================
// BLOQUEAR REPRODUÇÃO DA MÚSICA
// =====================================================

function bloquearReproducao() {

    const audio = document.getElementById("faseAudio");

    const btnMostrar = document.getElementById("btnMostrarPartitura");

    if (audio) {

        audio.pause();

        audio.currentTime = 0;

    }

    if (typeof pararSincronizacao === "function") {

        pararSincronizacao();

    }

    reproducaoBloqueada = true;

    if (btnMostrar) {

        btnMostrar.disabled = true;

        btnMostrar.classList.add("reproducao-bloqueada");

    }
}

// =====================================================
// LIBERAR REPRODUÇÃO
// =====================================================

function liberarReproducao() {

    const btnMostrar = document.getElementById("btnMostrarPartitura");

    reproducaoBloqueada = false;

    if (btnMostrar) {

        btnMostrar.disabled = false;

        btnMostrar.classList.remove("reproducao-bloqueada");

        btnMostrar.innerHTML = `
            <i class="bi bi-play-circle-fill"></i>
            Começar
        `;

    }
}


// =====================================================
// LIBERAR / BLOQUEAR RESPOSTA DA FASE
// =====================================================

function liberarRespostaFase() {

    document
        .querySelectorAll(".fase-alternativa")
        .forEach(item => {
            item.disabled = false;
        });

    const btnResponder = document.getElementById("btnResponderFase");

    if (btnResponder) {
        btnResponder.classList.add("fase-responder-visivel");
    }
}

function bloquearRespostaFase() {

    document
        .querySelectorAll(".fase-alternativa")
        .forEach(item => {
            item.disabled = true;
            item.classList.remove("selecionada");
        });

    const btnResponder = document.getElementById("btnResponderFase");

    if (btnResponder) {
        btnResponder.disabled = true;
        btnResponder.classList.remove("fase-responder-visivel");
    }
}


// =====================================================
// TEMPO ESGOTADO
// =====================================================

function tempoEsgotado() {

    Estatisticas.registrarPartida();

    const audio = document.getElementById("faseAudio");

    const btnResponder = document.getElementById("btnResponderFase");

    const textoResponder = document.getElementById("textoResponderFase");

    const feedback = document.getElementById("faseFeedback");

    if (audio) {

        audio.pause();
        audio.currentTime = 0;

    }

    bloquearReproducao();

    mostrarAnimacaoPontuacao(0);

    document
        .querySelectorAll(".fase-alternativa")
        .forEach(item => {
            item.disabled = true;
        });

    if (btnResponder) {

        if (textoResponder) {
            textoResponder.textContent = "Tente novamente";
        }

        btnResponder.dataset.modo = "reiniciar";

        btnResponder.disabled = false;

        btnResponder.classList.add(
            "fase-responder-visivel",
            "modo-reiniciar",
            "modo-tempo-esgotado"
        );

        btnResponder.style.opacity = "1";
        btnResponder.style.visibility = "visible";
        btnResponder.style.pointerEvents = "auto";
        btnResponder.style.transform = "translateY(0) scale(1)";

        console.log("Tempo esgotado: botão Tente novamente exibido.");

    }

    if (feedback) {

        mostrarFaseFeedback(
            feedback,
            `
                <strong>⏱ Tempo esgotado!</strong>

                <p>
                    O tempo da fase terminou.
                </p>

                <p>
                    Clique em <strong>TENTE NOVAMENTE</strong>
                    para reiniciar a fase.
                </p>
            `,
            "errado"
        );

    }
}

// =====================================================
// MENSAGEM DE PREPARAÇÃO DA FASE
// =====================================================

function mostrarMensagemPreparacao() {

    const viewport = document.getElementById("partituraViewport");

    if (!viewport) {
        return;
    }

    let mensagem = document.getElementById("fasePreparacao");

    if (!mensagem) {

        mensagem = document.createElement("div");

        mensagem.id = "fasePreparacao";
        mensagem.className = "fase-preparacao";

        mensagem.innerHTML = `
            <div class="fase-preparacao-icone">
                <i class="bi bi-stopwatch-fill"></i>
            </div>
            <span>
                Clique em <strong>COMEÇAR</strong> para iniciar!
            </span>
        `;

        viewport.appendChild(mensagem);
    }

    mensagem.style.display = "flex";
}

// =====================================================
// RESETAR PARTITURA
// =====================================================

function resetarPartitura() {

    const btnMostrar = document.getElementById("btnMostrarPartitura");

    const partituraMovimento = document.getElementById("partituraMovimento");

    const cortina = document.getElementById("partituraReveal");

    pararSincronizacao();

    if (btnMostrar) {

        btnMostrar.style.display = "flex";

        btnMostrar.innerHTML = `
            <i class="bi bi-play-circle-fill"></i>
            Começar
        `;

        btnMostrar.setAttribute("aria-label", "Começar desafio");

    }

    if (partituraMovimento) {

        partituraMovimento.style.visibility = "hidden";
        partituraMovimento.style.opacity = "0";
        partituraMovimento.style.transform = "translate3d(0, 0, 0)";

    }

    if (cortina) {
        cortina.style.width = "clamp(12px, 1.5vw, 20px)";
        cortina.style.left = "0px";
        cortina.style.right = "auto";
        cortina.style.transform = "translate3d(0, 0, 0)";
        cortina.style.opacity = "0";
    }

    mostrarMensagemPreparacao();

    // Só bloqueia a resposta se o desafio ainda NÃO começou
    if (!cronometroIniciado) {
        bloquearRespostaFase();
    }
}


// =====================================================
// PARAR SINCRONIZAÇÃO
// =====================================================

function pararSincronizacao() {

    if (animationPartitura !== null) {

        cancelAnimationFrame(animationPartitura);

        animationPartitura = null;

    }
}


// =====================================================
// MAPAS DAS NOTAS — INICIANTE
// Posições X na imagem original da partitura
// =====================================================

const mapaNotasFase01 = [

    { tempo: 0.00, x: 300 },
    { tempo: 0.50, x: 393 },
    { tempo: 1.00, x: 500 },
    { tempo: 1.50, x: 580 },

    { tempo: 2.00, x: 687 },
    { tempo: 2.25, x: 746 },
    { tempo: 2.50, x: 800 },
    { tempo: 2.75, x: 852 },

    { tempo: 3.00, x: 934 },

    { tempo: 4.00, x: 1079 },
    { tempo: 4.25, x: 1130 },
    { tempo: 4.50, x: 1188 },
    { tempo: 4.75, x: 1243 },

    { tempo: 5.00, x: 1322 },
    { tempo: 5.50, x: 1404 },

    { tempo: 6.00, x: 1512 },
    { tempo: 6.25, x: 1567 },
    { tempo: 6.50, x: 1622 },
    { tempo: 6.75, x: 1674 },

    { tempo: 7.00, x: 1757 }

];


// FASE 02 — Compasso 3/4 — 120 BPM
const mapaNotasFase02 = [

    { tempo: 0.00, x: 484 },

    { tempo: 0.50, x: 516 },
    { tempo: 1.00, x: 543 },

    { tempo: 1.50, x: 604 },

    { tempo: 2.00, x: 644 },
    { tempo: 2.50, x: 684 },

    { tempo: 3.00, x: 746 },

    { tempo: 3.50, x: 790 },
    { tempo: 4.00, x: 829 },

    { tempo: 4.50, x: 896 },

    { tempo: 5.00, x: 951 },
    { tempo: 5.50, x: 1010 },

    { tempo: 6.00, x: 1088 },

    { tempo: 6.50, x: 1143 },
    { tempo: 7.00, x: 1202 },

    { tempo: 7.50, x: 1280 },

    { tempo: 8.00, x: 1340 },
    { tempo: 8.50, x: 1397 },

    { tempo: 9.00, x: 1474 },

    { tempo: 9.50, x: 1530 },
    { tempo: 10.00, x: 1590 },

    { tempo: 10.50, x: 1668 }

];

// FASE 03 — fase_03_midi_18s.mid · imagem 2032×774px
const mapaNotasFase03 = [

    // COMPASSO 3/4
    { tempo: 0.00, x: 487 },
    { tempo: 0.640973, x: 534 },
    { tempo: 1.287019, x: 581 },
    { tempo: 1.927992, x: 644 },
    { tempo: 3.21332, x: 697 },
    { tempo: 3.857675, x: 771 },
    { tempo: 4.500339, x: 827 },
    { tempo: 5.143003, x: 887 },
    { tempo: 5.785666, x: 972 },
    { tempo: 7.713658, x: 1096 },
    { tempo: 8.998986, x: 1166 },

    // COMPASSO 4/4
    { tempo: 10.286005, x: 1272 },
    { tempo: 10.928669, x: 1327 },
    { tempo: 11.573024, x: 1381 },
    { tempo: 12.215688, x: 1434 },
    { tempo: 12.858352, x: 1507 },
    { tempo: 14.14368, x: 1579 },
    { tempo: 15.429008, x: 1676 }

];

// FASE 04 — Piano — 3/4 — 144 BPM — 480 ticks = 1 semínima
const mapaNotasFase04 = [

    { tempo: 0.4167, x: 474 },   // COMPASSO 1
    { tempo: 1.6667, x: 646 },   // COMPASSO 2
    { tempo: 2.9167, x: 817 },   // COMPASSO 3
    { tempo: 4.1667, x: 989 },   // COMPASSO 4
    { tempo: 5.4167, x: 1161 },  // COMPASSO 5
    { tempo: 6.6667, x: 1333 },  // COMPASSO 6
    { tempo: 7.9167, x: 1505 },  // COMPASSO 7
    { tempo: 9.1667, x: 1690 },  // COMPASSO 8
    { tempo: 10.4167, x: 1780 }  // FINAL DO ÁUDIO

];

// FASE 05 — Flauta — imagem 2032 × 774 px — ~92 BPM
const mapaNotasFase05 = [
    { tempo: 0.000, x: 369  },
    { tempo: 0.326, x: 456  },
    { tempo: 0.652, x: 544  },
    { tempo: 0.978, x: 632  },
    { tempo: 1.957, x: 822  },
    { tempo: 2.935, x: 988  },
    { tempo: 3.261, x: 1075 },
    { tempo: 3.587, x: 1163 },
    { tempo: 3.913, x: 1275 },
    { tempo: 4.891, x: 1442 },
    { tempo: 5.870, x: 1631 }
];


// FASE 01 — Violino + Violoncelo — 6/8 — 72 BPM — imagem 2032×774px
const mapaNotasFase001 = [

    // COMPASSO 1
    { tempo: 0.000,  x: 458 },
    { tempo: 0.417,  x: 507 },
    { tempo: 0.833,  x: 555 },
    { tempo: 1.250,  x: 603 },

    // COMPASSO 2
    { tempo: 2.500,  x: 722 },
    { tempo: 2.917,  x: 769 },
    { tempo: 3.333,  x: 819 },
    { tempo: 3.750,  x: 868 },

    // COMPASSO 3
    { tempo: 5.000,  x: 985 },
    { tempo: 5.417,  x: 1034 },
    { tempo: 5.833,  x: 1083 },
    { tempo: 6.250,  x: 1131 },

    // COMPASSO 4
    { tempo: 7.500,  x: 1249 },
    { tempo: 7.917,  x: 1298 },
    { tempo: 8.333,  x: 1347 },
    { tempo: 8.750,  x: 1397 },

    // COMPASSO 5
    { tempo: 10.000, x: 1514 },
    { tempo: 11.250, x: 1605 },

    // COMPASSO 6
    { tempo: 12.500, x: 1722 }

];


// FASE 02 — Violão — 3/4 — 90 BPM — imagem 2032×774px
const mapaNotasFase002 = [

    // COMPASSO 1 (pausa de colcheia + baixo no início)
    { tempo: 0.000,  x: 308 },
    { tempo: 0.333,  x: 367 },
    { tempo: 0.667,  x: 427 },
    { tempo: 1.000,  x: 485 },
    { tempo: 1.333,  x: 543 },
    { tempo: 1.667,  x: 605 },

    // COMPASSO 2
    { tempo: 2.000,  x: 688 },
    { tempo: 2.333,  x: 747 },
    { tempo: 2.667,  x: 806 },
    { tempo: 3.000,  x: 865 },
    { tempo: 3.333,  x: 924 },
    { tempo: 3.667,  x: 985 },

    // COMPASSO 3
    { tempo: 4.000,  x: 1072 },
    { tempo: 4.333,  x: 1130 },
    { tempo: 4.667,  x: 1188 },
    { tempo: 5.000,  x: 1247 },
    { tempo: 5.333,  x: 1305 },
    { tempo: 5.667,  x: 1366 },

    // COMPASSO 4
    { tempo: 6.000,  x: 1457 },
    { tempo: 7.000,  x: 1597 },

    // COMPASSO 5
    { tempo: 8.000,  x: 1703 }

];

// FASE 03 — Violão — 12/8 — ♩. = 65 — imagem 2032×774px
const mapaNotasFase003 = [

    // COMPASSO 1 (pausa de colcheia na melodia + nota grave no início)
    { tempo: 0.000,  x: 275 },
    { tempo: 0.308,  x: 322 },
    { tempo: 0.615,  x: 368 },
    { tempo: 0.923,  x: 415 },
    { tempo: 1.231,  x: 461 },
    { tempo: 1.538,  x: 508 },
    { tempo: 1.846,  x: 555 },
    { tempo: 2.154,  x: 601 },
    { tempo: 2.462,  x: 648 },
    { tempo: 2.769,  x: 695 },
    { tempo: 3.077,  x: 741 },
    { tempo: 3.385,  x: 788 },

    // COMPASSO 2
    { tempo: 3.692,  x: 862 },
    { tempo: 4.000,  x: 908 },
    { tempo: 4.308,  x: 955 },
    { tempo: 4.615,  x: 1001 },
    { tempo: 4.923,  x: 1047 },
    { tempo: 5.231,  x: 1094 },
    { tempo: 5.538,  x: 1141 },
    { tempo: 5.846,  x: 1188 },
    { tempo: 6.154,  x: 1235 },
    { tempo: 6.462,  x: 1281 },
    { tempo: 6.769,  x: 1328 },
    { tempo: 7.077,  x: 1375 },

    // COMPASSO 3
    { tempo: 7.385,  x: 1450 },
    { tempo: 8.308,  x: 1540 },
    { tempo: 8.615,  x: 1587 },
    { tempo: 8.923,  x: 1633 },
    { tempo: 9.231,  x: 1680 }

];

// FASE 04 — Violino + Violoncelo — 2/4 — 96 BPM — imagem 2032×774px
const mapaNotasFase004 = [

    // COMPASSO 1
    { tempo: 0.000, x: 358 },
    { tempo: 0.156, x: 383 },
    { tempo: 0.312, x: 407 },
    { tempo: 0.469, x: 431 },
    { tempo: 0.625, x: 455 },
    { tempo: 0.781, x: 479 },
    { tempo: 0.938, x: 503 },
    { tempo: 1.094, x: 528 },

    // COMPASSO 2 (pausa de colcheia no violino; o violoncelo toca em 1.25)
    { tempo: 1.250, x: 577 },
    { tempo: 1.562, x: 613 },
    { tempo: 1.719, x: 637 },
    { tempo: 1.875, x: 662 },
    { tempo: 2.188, x: 698 },

    // COMPASSO 3
    { tempo: 2.500, x: 752 },
    { tempo: 2.656, x: 776 },
    { tempo: 2.812, x: 800 },
    { tempo: 2.969, x: 824 },
    { tempo: 3.125, x: 848 },
    { tempo: 3.281, x: 873 },
    { tempo: 3.438, x: 897 },
    { tempo: 3.594, x: 921 },

    // COMPASSO 4 (pausa no violino; o violoncelo toca em 3.75)
    { tempo: 3.750, x: 970 },
    { tempo: 4.062, x: 1007 },
    { tempo: 4.375, x: 1043 },
    { tempo: 4.531, x: 1067 },
    { tempo: 4.688, x: 1092 },
    { tempo: 4.844, x: 1116 },

    // COMPASSO 5
    { tempo: 5.000, x: 1166 },
    { tempo: 5.156, x: 1189 },
    { tempo: 5.312, x: 1214 },
    { tempo: 5.469, x: 1238 },
    { tempo: 5.625, x: 1262 },
    { tempo: 5.781, x: 1286 },
    { tempo: 5.938, x: 1310 },
    { tempo: 6.094, x: 1334 },

    // COMPASSO 6
    { tempo: 6.250, x: 1384 },
    { tempo: 6.562, x: 1421 },
    { tempo: 6.719, x: 1444 },
    { tempo: 6.875, x: 1469 },
    { tempo: 7.188, x: 1506 },

    // COMPASSO 7
    { tempo: 7.500, x: 1558 },
    { tempo: 7.656, x: 1582 },
    { tempo: 7.812, x: 1607 },
    { tempo: 7.969, x: 1631 },
    { tempo: 8.125, x: 1656 },
    { tempo: 8.281, x: 1680 },
    { tempo: 8.438, x: 1704 },
    { tempo: 8.594, x: 1729 },

    // COMPASSO 8
    { tempo: 8.750, x: 1778 }

];

// FASE 05 — Flauta + Violoncelo — 6/4 — 90 BPM — imagem 2032×774px
const mapaNotasFase005 = [

    // COMPASSO 1 (pausa de semicolcheia no início; escala ascendente na flauta)
    { tempo: 0.167, x: 338 },
    { tempo: 0.333, x: 357 },
    { tempo: 0.500, x: 375 },
    { tempo: 0.667, x: 393 },
    { tempo: 0.833, x: 411 },
    { tempo: 1.000, x: 434 },
    { tempo: 1.167, x: 452 },
    { tempo: 1.333, x: 470 },
    { tempo: 1.500, x: 491 },
    { tempo: 1.667, x: 516 },
    { tempo: 1.833, x: 540 },
    { tempo: 2.000, x: 564 },
    { tempo: 2.167, x: 588 },
    { tempo: 2.333, x: 612 },
    { tempo: 2.500, x: 636 },
    { tempo: 2.667, x: 660 },
    { tempo: 2.833, x: 684 },
    { tempo: 3.000, x: 708 },
    { tempo: 3.167, x: 732 },
    { tempo: 3.333, x: 757 },
    { tempo: 3.500, x: 780 },
    { tempo: 3.667, x: 805 },
    { tempo: 3.833, x: 829 },

    // COMPASSO 2 (pausa de semicolcheia no início)
    { tempo: 4.167, x: 972 },
    { tempo: 4.333, x: 1024 },
    { tempo: 4.500, x: 1077 },
    { tempo: 4.667, x: 1128 },
    { tempo: 4.833, x: 1182 },
    { tempo: 5.000, x: 1233 },
    { tempo: 5.667, x: 1390 },
    { tempo: 5.833, x: 1442 },
    { tempo: 6.000, x: 1495 },
    { tempo: 6.167, x: 1547 },
    { tempo: 6.333, x: 1599 }

];

// FASE FINAL — Violino — 12/8 — colcheia = 120 — imagem 2032×774px
const mapaNotasDificil01 = [

    // COMPASSO 1
    { tempo: 0.000, x: 208 },
    { tempo: 0.500, x: 250 },
    { tempo: 1.000, x: 291 },
    { tempo: 1.500, x: 333 },
    { tempo: 2.000, x: 375 },
    { tempo: 2.500, x: 416 },
    { tempo: 3.000, x: 458 },
    { tempo: 3.500, x: 500 },
    { tempo: 4.000, x: 541 },
    { tempo: 4.500, x: 585 },

    // COMPASSO 2
    { tempo: 6.000, x: 680 },
    { tempo: 7.000, x: 742 },
    { tempo: 7.500, x: 778 },
    { tempo: 8.500, x: 851 },
    { tempo: 9.000, x: 888 },
    { tempo: 10.000, x: 950 },
    { tempo: 10.500, x: 986 },
    { tempo: 11.500, x: 1059 },

    // COMPASSO 3
    { tempo: 12.000, x: 1121 },
    { tempo: 12.750, x: 1174 },
    { tempo: 13.500, x: 1226 },
    { tempo: 14.250, x: 1279 },
    { tempo: 15.000, x: 1331 },
    { tempo: 15.750, x: 1384 },
    { tempo: 16.500, x: 1436 },
    { tempo: 17.250, x: 1489 },

    // COMPASSO 4 (ré final: mínima ligada a semicolcheia, dura até 24.0)
    { tempo: 18.000, x: 1560 },
    { tempo: 18.750, x: 1613 },
    { tempo: 19.500, x: 1666 },
    { tempo: 20.250, x: 1722 },
    { tempo: 21.750, x: 1806 }

];
//---MAPAS DE NOTAS POR NÍVEL E FASE---//

const MAPAS_NOTAS = {

    facil: {
        1: mapaNotasFase01,
        2: mapaNotasFase02,
        3: mapaNotasFase03,
        4: mapaNotasFase04,
        5: mapaNotasFase05
    },

    medio: {
        1: mapaNotasFase001,
        2: mapaNotasFase002,
        3: mapaNotasFase003,
        4: mapaNotasFase004,
        5: mapaNotasFase005

    },

        dificil: {
        1: mapaNotasDificil01,
    },

};

function obterMapaNotas() {

    return (MAPAS_NOTAS[window.nivelAtual] || {})[window.faseAtual] || null;

}


function obterPosicaoNota(tempoAtual, duracaoAudioForcada) {

    const notas = obterMapaNotas();

    // Fase sem mapa de notas: faixa linear até o fim da imagem
    if (!notas || notas.length === 0) {

        const dur = duracaoAudioForcada || partituraCache.audio?.duration || 1;

        const larg = partituraCache.imagem?.naturalWidth || 0;

        return Math.min(1, tempoAtual / dur) * Math.max(0, larg - 80);

    }

    if (tempoAtual <= notas[0].tempo) {
        return notas[0].x;
    }

    for (let i = 0; i < notas.length - 1; i++) {

        const notaAtual = notas[i];
        const proximaNota = notas[i + 1];

        if (
            tempoAtual >= notaAtual.tempo &&
            tempoAtual <= proximaNota.tempo
        ) {

            const distanciaTempo =
                proximaNota.tempo - notaAtual.tempo;

            const progresso =
                (tempoAtual - notaAtual.tempo) / distanciaTempo;

            return (
                notaAtual.x +
                (proximaNota.x - notaAtual.x) * progresso
            );

        }

    }

    // =================================================
    // DEPOIS DA ÚLTIMA NOTA
    // CONTINUAR A FAIXA ATÉ O FINAL DA PARTITURA
    // =================================================

    const ultimaNota = notas[notas.length - 1];

    const duracaoAudio =
        duracaoAudioForcada ||
        partituraCache.audio?.duration ||
        ultimaNota.tempo;

    const tempoRestanteFinal =
        Math.max(0, duracaoAudio - ultimaNota.tempo);

    if (tempoRestanteFinal <= 0) {
        return ultimaNota.x;
    }

    const progressoFinal =
        Math.min(
            1,
            Math.max(0, (tempoAtual - ultimaNota.tempo) / tempoRestanteFinal)
        );

    const larguraFinal =
        partituraCache.imagem?.naturalWidth || ultimaNota.x;

    const xFinal =
        Math.max(ultimaNota.x, larguraFinal - 80);

    return (
        ultimaNota.x + (xFinal - ultimaNota.x) * progressoFinal
    );
}


// =====================================================
// SINCRONIZAR PARTITURA COM AS NOTAS DO ÁUDIO
// =====================================================

function sincronizarPartitura() {

    const {
        audio,
        movimento: partitura,
        cortina,
        larguraOriginal,
        escala,
        larguraViewport,
        distanciaMaxima,
        larguraFaixa
    } = partituraCache;

    if (!audio || !partitura || !cortina) {
        return;
    }

    if (!audio.duration || !isFinite(audio.duration)) {

        animationPartitura = null;

        return;

    }

    // Sem medida de imagem ainda: tenta recalcular uma vez
    if (!larguraOriginal) {

        recalcularMedidasPartitura();

        if (!partituraCache.larguraOriginal) {

            animationPartitura = !audio.paused && !audio.ended
                ? requestAnimationFrame(sincronizarPartitura)
                : null;

            return;

        }

    }

    const progresso =
        Math.min(1, Math.max(0, audio.currentTime / audio.duration));

    // Movimento da partitura (compositor only — sem reflow)
    const deslocamento = distanciaMaxima * progresso;

    partitura.style.transform =
        `translate3d(-${deslocamento}px, 0, 0)`;

    const tempoAtual = audio.currentTime;

    const xNotaOriginal = obterPosicaoNota(tempoAtual, audio.duration);

    const escalaAtual = partituraCache.escala || escala;
    const xNota = xNotaOriginal * escalaAtual;

    const xNotaTela = xNota - deslocamento;

    const faixa = partituraCache.larguraFaixa || larguraFaixa;
    const viewportW = partituraCache.larguraViewport || larguraViewport;

    const xFaixa = Math.max(
        0,
        Math.min(viewportW - faixa, xNotaTela - faixa / 2)
    );

    cortina.style.transform = `translate3d(${xFaixa}px, 0, 0)`;
    cortina.style.opacity = "1";

    if (!audio.paused && !audio.ended) {

        animationPartitura =
            requestAnimationFrame(sincronizarPartitura);

    } else {

        animationPartitura = null;

    }
}


// =====================================================
// TOCAR / PAUSAR + MOSTRAR PARTITURA
// =====================================================

async function alternarMostrarPartitura() {

    const audio = document.getElementById("faseAudio");
    const movimento = document.getElementById("partituraMovimento");
    const viewport = document.getElementById("partituraViewport");
    const botao = document.getElementById("btnMostrarPartitura");

    if (!audio) {
        console.error("Elemento #faseAudio não encontrado.");
        return;
    }

    if (!movimento) {
        console.error("Elemento #partituraMovimento não encontrado.");
        return;
    }

    if (reproducaoBloqueada) {
        console.log("Reprodução bloqueada: pergunta já foi respondida.");
        return;
    }

    if (!audio.src) {
        mostrarToast(
            "Esta fase ainda não carregou o áudio.",
            "#ffc107"
        );
        return;
    }

    // PAUSAR
    if (!audio.paused) {
        audio.pause();
        return;
    }

    // É uma reprodução nova (do início)? Retomar uma pausa não conta.
    const novaReproducao = audio.ended || audio.currentTime < 0.05;

    if (novaReproducao && reproducoesFeitas >= LIMITE_REPRODUCOES) {

        mostrarToast(
            `Você já ouviu a música ${LIMITE_REPRODUCOES} vezes.`,
            "#ffc107"
        );

        return;
    }

    // SE A MÚSICA TERMINOU, VOLTAR PARA O INÍCIO
    if (audio.ended) {

        audio.currentTime = 0;

        resetarPartitura();

    }

    // ESCONDER MENSAGEM DE PREPARAÇÃO
    const mensagemPreparacao = document.getElementById("fasePreparacao");

    if (mensagemPreparacao) {
        mensagemPreparacao.style.display = "none";
    }

    // MOSTRAR A PARTITURA SUAVEMENTE
    movimento.style.visibility = "visible";

    movimento.classList.remove("partitura-entrada-suave");

    void movimento.offsetWidth;

    movimento.classList.add("partitura-entrada-suave");

    // CONTAGEM ANTES DO ÁUDIO (só na 1ª vez da tentativa)
    if (!cronometroIniciado && !cronometroFinalizado) {

        if (botao) {
            botao.disabled = true;
        }

        await tocarAnimacaoPartitura(viewport);

        if (botao) {
            botao.disabled = false;
        }

    }

    // REPRODUZIR ÁUDIO
    try {

        await audio.play();

        if (novaReproducao) {
            reproducoesFeitas++;
        }

        console.log("Áudio iniciado.", reproducoesFeitas, "/", LIMITE_REPRODUCOES);

    } catch (erro) {

        console.error("Erro ao reproduzir áudio:", erro);

        mostrarToast(
            "Não foi possível reproduzir o áudio.",
            "#dc3545"
        );

    }
}

// =====================================================
// TOQUE DE PREPARAÇÃO NA PARTITURA (contagem 1, 2, 3, VALENDO!)
// =====================================================

function tocarAnimacaoPartitura(viewport) {

    return new Promise(resolve => {

        if (!viewport) {
            resolve();
            return;
        }

        viewport.classList.add("partitura-toque");

        const cursor = document.createElement("div");

        cursor.className = "partitura-toque-cursor";

        viewport.appendChild(cursor);

        const numero = document.createElement("div");

        numero.className = "partitura-toque-numero";

        viewport.appendChild(numero);

        const contagem = ["1", "2", "3", "VALENDO!"];

        let indiceContagem = 0;

        function mostrarProximoNumero() {

            numero.textContent = contagem[indiceContagem];

            numero.classList.remove("partitura-toque-numero--pop");

            void numero.offsetWidth;

            numero.classList.add("partitura-toque-numero--pop");

            indiceContagem++;

        }

        mostrarProximoNumero();

        const intervaloContagem = setInterval(() => {

            if (indiceContagem < contagem.length) {
                mostrarProximoNumero();
            }

        }, 1000);

        setTimeout(() => {

            clearInterval(intervaloContagem);

            viewport.classList.remove("partitura-toque");

            const movimento = document.getElementById("partituraMovimento");
            movimento?.classList.remove("partitura-entrada-suave");
            if (movimento) {
                movimento.style.opacity = "1";
            }

            cursor.remove();

            numero.remove();

            resolve();

        }, 4000);

    });
}


// =====================================================
// AJUSTAR PROPORÇÃO DA PARTITURA
// =====================================================

function ajustarProporcaoPartitura() {

    const viewport = document.getElementById("partituraViewport");
    const imagem = document.querySelector("#partituraMovimento img");

    if (!viewport || !imagem) return;

    function aplicar() {

        if (!imagem.naturalWidth || !imagem.naturalHeight) return;

        viewport.style.setProperty(
            "--partitura-ratio",
            `${imagem.naturalWidth} / ${imagem.naturalHeight}`
        );

        recalcularMedidasPartitura();
    }

    if (imagem.complete) {
        aplicar();
    } else {
        imagem.addEventListener("load", aplicar, { once: true });
    }
}


// =====================================================
// EVENTOS DO PLAYER DE ÁUDIO / CORTINA
// =====================================================

document.addEventListener("DOMContentLoaded", () => {

    const btnMostrar = document.getElementById("btnMostrarPartitura");

    const audio = document.getElementById("faseAudio");

    const fasePartitura = document.getElementById("fasePartitura");

    if (fasePartitura && !fasePartitura.src) {

        fasePartitura.src =
            "../public/partituras/iniciante/fase_01.png";

    }

    ajustarProporcaoPartitura();

    btnMostrar?.addEventListener("click", () => {
        alternarMostrarPartitura();
    });

    // TOCOU
    audio?.addEventListener("play", () => {

        // Reprodução bloqueada: a música não pode voltar
        if (reproducaoBloqueada) {

            audio.pause();

            return;

        }

        const botao = document.getElementById("btnMostrarPartitura");

        if (botao) {

            botao.innerHTML = `
                <i class="bi bi-pause-circle-fill"></i>
                Pausar
            `;

            botao.setAttribute("aria-label", "Pausar música");

        }

        iniciarCronometro();

        sincronizarPartitura();

    });

    // PAUSOU
    audio?.addEventListener("pause", () => {

        pararSincronizacao();

        const botao = document.getElementById("btnMostrarPartitura");

        if (botao && !audio.ended) {

            botao.innerHTML = `
                <i class="bi bi-play-circle-fill"></i>
                Pausado
            `;

            botao.setAttribute("aria-label", "Continuar música");

        }

    });

    // ÁUDIO TERMINOU
    audio?.addEventListener("ended", () => {

        const botao = document.getElementById("btnMostrarPartitura");

        if (botao) {

            if (reproducoesFeitas >= LIMITE_REPRODUCOES) {

                botao.disabled = true;

                botao.classList.add("reproducao-bloqueada");

                botao.innerHTML = `
                    <i class="bi bi-volume-mute-fill"></i>
                    Sem reproduções
                `;

                botao.setAttribute("aria-label", "Limite de reproduções atingido");

            } else {

                botao.innerHTML = `
                    <i class="bi bi-play-circle-fill"></i>
                    Reproduzir (${LIMITE_REPRODUCOES - reproducoesFeitas} restante)
                `;

                botao.setAttribute("aria-label", "Ouvir a música novamente");

            }

        }

        pararSincronizacao();

        const { movimento, cortina } = obterElementosPartitura();

        if (cortina) {
            cortina.style.opacity = "0";
        }

        if (movimento) {

            movimento.style.transform =
                `translate3d(-${partituraCache.distanciaMaxima}px, 0, 0)`;

        }

    });

    console.log("Controle de áudio/cortina configurado.");

});


// =====================================================
// DOM PRINCIPAL
// =====================================================

document.addEventListener("DOMContentLoaded", () => {

    // Estado inicial seguro: só a tela inicial até o check-auth responder
    mostrarTela("telaInicial");


    // =================================================
    // ELEMENTOS
    // =================================================

    const modal = document.getElementById("loginModal");
    const formLogin = document.getElementById("formLogin");
    const formCadastro = document.getElementById("formCadastro");
    const googleBtn = document.getElementById("google-login");
    const areaUsuario = document.getElementById("area-usuario");
    const popup = document.getElementById("popupUsername");
    const btnAbrirCadastro = document.getElementById("abrirCadastro");
    const btnVoltarLogin = document.getElementById("voltarLogin");
    const fecharModal = document.getElementById("fecharModal");
    const spotlightOverlay = document.getElementById("spotlightOverlay");
    const spotlightBlocker = document.getElementById("spotlightBlocker");
    const btnJogar = document.querySelector(".btn-jogar");
    const btnTutorial = document.getElementById("btnTutorial");


    // =================================================
    // BOTÕES DE AJUDA "?" (topo e fase), pela classe
    // stopPropagation evita abrir e fechar o manual no mesmo clique
    // =================================================

    const botoesAjuda = document.querySelectorAll(".help-btn .icon-btn");

    const helpBtn = botoesAjuda[0] || null;

    botoesAjuda.forEach(botao => {

        botao.addEventListener("click", evento => {

            evento.preventDefault();
            evento.stopPropagation();

            if (manualBloqueado()) {

                mostrarToast(
                    "O manual será liberado quando o desafio começar.",
                    "#ffc107"
                );

                return;

            }

            if (typeof window.abrirLivro === "function") {

                window.abrirLivro();

            } else {

                console.warn(
                    "window.abrirLivro não está definida (livro.js carregou?)."
                );

            }

            if (tutorialGuiaEtapa === 0) {

                tutorialGuiaEtapa = 1;

                atualizarGuiaTutorial();

            }

        });

    });


    // =================================================
    // TUTORIAL GUIA
    // =================================================

    const tutorialGuia = document.getElementById("tutorialGuia");

    const tutorialGuiaMensagem = document.getElementById("tutorialGuiaMensagem");

    let tutorialGuiaEtapa = 2;

    const cardPartidas = document.getElementById("cardPartidas");
    const cardPontuacao = document.getElementById("cardPontuacao");

    let guiaDashEtapa = -1;
    // =================================================
    // ELEMENTOS DO TUTORIAL
    // =================================================

    const tutorialModal = document.getElementById("tutorialModal");
    const fecharTutorial = document.getElementById("fecharTutorial");
    const tutorialProximo = document.getElementById("tutorialProximo");
    const tutorialVoltar = document.getElementById("tutorialVoltar");
    const tutorialEtapa = document.getElementById("tutorialEtapa");
    const tutorialTitulo = document.getElementById("tutorialTitulo");
    const tutorialTexto = document.getElementById("tutorialTexto");
    const tutorialDemo = document.getElementById("tutorialDemo");
    const tutorialResponder = document.getElementById("tutorialResponder");
    const tutorialFeedback = document.getElementById("tutorialFeedback");
    const tutorialPersonagemTitulo = document.getElementById("tutorialPersonagemTitulo");
    const tutorialPersonagemTexto = document.getElementById("tutorialPersonagemTexto");
    const alternativas = document.querySelectorAll(".tutorial-alternativa");


    // =================================================
    // VARIÁVEIS
    // =================================================

    let etapaAtual = 0;

    let respostaSelecionada = null;

    let tutorialRespondido = false;

    const respostaTutorial = "4/4";


    // =================================================
    // ETAPAS DO TUTORIAL
    // =================================================

    const etapasTutorial = [

        {
            titulo: "Como Jogar",

            texto: `
                <p>
                    Bem-vindo ao
                    <strong>Mestres do Ritmo!</strong>
                </p>

                <p>
                    Neste tutorial você aprenderá
                    como funciona uma partida
                    e como descobrir a
                    <strong>fórmula de compasso</strong>.
                </p>
            `,

            personagemTitulo: "Olá, jovem músico!",

            personagemTexto:
                "Eu sou o Maestro Valentim! Vou acompanhar você nesta jornada e ensinar tudo o que precisa saber para dominar os ritmos."
        },

        {
            titulo: "Observe a Partitura",

            texto: `
                <p>
                    Durante uma partida,
                    você encontrará uma
                    <strong>partitura musical</strong>.
                </p>

                <p>
                    Observe atentamente as figuras
                    rítmicas, pausas e a organização
                    dos tempos.
                </p>

                <p>
                    Essas informações serão
                    importantes para descobrir
                    o compasso.
                </p>
            `,

            personagemTitulo: "Olhos atentos!",

            personagemTexto:
                "O primeiro segredo é observar. As figuras rítmicas estão cheias de pistas. Não tenha pressa: examine a partitura com cuidado."
        },

        {
            titulo: "Descubra o Compasso",

            texto: `
                <p>
                    Seu objetivo é descobrir
                    qual fórmula de compasso
                    organiza aquele ritmo.
                </p>

                <p>
                    Pense em quantos tempos existem
                    e como eles estão agrupados.
                </p>
            `,

            personagemTitulo: "Agora vem o desafio!",

            personagemTexto:
                "Conte os tempos e observe como eles se agrupam. É justamente aí que você encontrará a pista para descobrir o compasso."
        },

        {
            titulo: "Vamos Praticar!",

            texto: `
                <p>
                    Agora é sua vez!
                </p>

                <p>
                    Observe a partitura abaixo
                    e escolha a fórmula de compasso
                    que você acredita estar correta.
                </p>
            `,

            personagemTitulo: "É hora de mostrar o que aprendeu!",

            personagemTexto:
                "Vamos fazer um pequeno exercício. Analise a partitura com calma, escolha sua resposta e depois clique em Responder.",

            demonstracao: true
        },

        {
            titulo: "Você Está Pronto!",

            texto: `
                <p>
                    Muito bem!
                </p>

                <p>
                    Durante uma partida você terá
                    <strong>1 questão</strong>.
                </p>

                <p>
                    Analise cada partitura,
                    descubra o compasso e escolha
                    sua resposta.
                </p>

                <p>
                    Ao final, você verá sua
                    <strong>pontuação</strong>
                </p>

                <p>
                    <strong>Boa sorte, maestro!</strong>
                </p>
            `,

            personagemTitulo: "Muito bem!",

            personagemTexto:
                "Você já sabe o caminho. Agora quero ver o que consegue fazer sozinho. Prepare seus ouvidos e mostre que você é um verdadeiro Mestre do Ritmo!"
        }

    ];


    // =================================================
    // POSICIONAR GUIA
    // =================================================

    function posicionarGuia(alvoEl) {

        if (!tutorialGuia || !alvoEl) {
            return;
        }

        const rect = alvoEl.getBoundingClientRect();

        if (rect.width === 0 || rect.height === 0) {
            return;
        }

        tutorialGuia.style.visibility = "hidden";

        tutorialGuia.style.display = "flex";

        const guiaWidth = tutorialGuia.offsetWidth;

        const guiaHeight = tutorialGuia.offsetHeight;

        const centro = rect.left + rect.width / 2;

        let esquerda = centro - guiaWidth / 2;

        const margem = 10;

        esquerda = Math.max(
            margem,
            Math.min(esquerda, window.innerWidth - guiaWidth - margem)
        );

        let topo = rect.bottom + 12;

        if (topo + guiaHeight > window.innerHeight - margem) {

            topo = rect.top - guiaHeight - 12;

        }

        tutorialGuia.style.left = `${esquerda}px`;

        tutorialGuia.style.top = `${topo}px`;

        tutorialGuia.style.visibility = "visible";
    }


    // =================================================
    // GUIA APÓS CONCLUSÃO DO TUTORIAL
    // =================================================

    function mostrarPassoGuiaDashboard() {

    const passos = [
        {
            alvo: cardPartidas,
            mensagem: `
                Aqui você acompanha quantas
                <strong>partidas</strong> já jogou.
                Clique no card para continuar.
            `
        },
        {
            alvo: cardPontuacao,
            mensagem: `
                Aqui fica a sua
                <strong>pontuação</strong>.
                Clique no card para continuar.
            `
        },
        {
            alvo: btnJogar,
            mensagem: `
                Clique em
                <strong>Jogar</strong>
                para iniciar sua jornada!
            `
        }
    ];

    const passo = passos[guiaDashEtapa];

    if (!passo || !passo.alvo || !tutorialGuia) {
        return;
    }

    tutorialGuia.style.display = "flex";
    tutorialGuia.style.visibility = "hidden";

    tutorialGuia.classList.add("spotlight-guia", "guia-como-jogar");

    if (tutorialGuiaMensagem) {
        tutorialGuiaMensagem.innerHTML = passo.mensagem;
    }

    requestAnimationFrame(() => {
        posicionarGuia(passo.alvo);
        posicionarSpotlight(passo.alvo);
    });

    definirAlvoSpotlight(passo.alvo);
}

function mostrarGuiaJogar() {

    if (!btnJogar || !tutorialGuia) {
        return;
    }

    guiaDashEtapa = 0;

    mostrarPassoGuiaDashboard();
}


    // =================================================
    // ESCONDER GUIA DO BOTÃO JOGAR
    // =================================================

    function esconderGuiaJogar() {

    guiaDashEtapa = -1;

            if (tutorialGuia) {

            tutorialGuia.style.display = "none";

            tutorialGuia.style.visibility = "hidden";

            tutorialGuia.classList.remove(
                "spotlight-guia",
                "guia-como-jogar"
            );

        }

        if (spotlightOverlay) {
            spotlightOverlay.classList.remove("ativo");
        }

        if (spotlightBlocker) {
            spotlightBlocker.classList.remove("ativo");
        }

        definirAlvoSpotlight(null);
    }


    // =================================================
    // MARCAR/DESMARCAR ELEMENTO EM DESTAQUE
    // =================================================

    function definirAlvoSpotlight(elemento) {

        document
            .querySelectorAll(".spotlight-alvo")
            .forEach(el => {
                el.classList.remove("spotlight-alvo");
            });

        if (!elemento) {
            return;
        }

        elemento.classList.add("spotlight-alvo");

        const wrapper = elemento.closest(".help-btn");

        if (wrapper) {
            wrapper.classList.add("spotlight-alvo");
        }
    }


    // =================================================
    // POSICIONAR SPOTLIGHT
    // (brilho visual + bloqueio real de clique fora do alvo)
    // =================================================

    function posicionarSpotlight(alvoEl) {

        if (!spotlightOverlay || !alvoEl) {
            return;
        }

        const rect = alvoEl.getBoundingClientRect();

        if (rect.width === 0 || rect.height === 0) {

            spotlightOverlay.classList.remove("ativo");

            spotlightBlocker?.classList.remove("ativo");

            return;

        }

        const margem = 6;

        const x = rect.left - margem;
        const y = rect.top - margem;
        const w = rect.width + margem * 2;
        const h = rect.height + margem * 2;

        spotlightOverlay.style.left = `${x}px`;
        spotlightOverlay.style.top = `${y}px`;
        spotlightOverlay.style.width = `${w}px`;
        spotlightOverlay.style.height = `${h}px`;

        spotlightOverlay.classList.add("ativo");

        if (spotlightBlocker) {

            const vw = window.innerWidth;
            const vh = window.innerHeight;

            spotlightBlocker.style.clipPath =
                `path(evenodd, "M0 0H${vw}V${vh}H0Z M${x} ${y}H${x + w}V${y + h}H${x}Z")`;

            spotlightBlocker.classList.add("ativo");

        }
    }


    // =================================================
    // ATUALIZAR GUIA
    // =================================================

    function atualizarGuiaTutorial() {

        if (!tutorialGuia) {
            return;
        }

        // ETAPA 0
        if (tutorialGuiaEtapa === 0) {

            tutorialGuia.style.display = "flex";

            tutorialGuia.classList.add("spotlight-guia");

            tutorialGuia.classList.remove("guia-como-jogar");

            if (tutorialGuiaMensagem) {

                tutorialGuiaMensagem.innerHTML = `
                    Clique no botão
                    <strong>?</strong>
                    quando precisar lembrar os conceitos ritmicos durante as partidas.
                `;

            }

            requestAnimationFrame(() => {

                posicionarGuia(helpBtn);

                posicionarSpotlight(helpBtn);

            });

            definirAlvoSpotlight(helpBtn);

            return;

        }

        // ETAPA 1
        if (tutorialGuiaEtapa === 1) {

            tutorialGuia.style.display = "flex";

            tutorialGuia.classList.add("spotlight-guia");

            tutorialGuia.classList.add("guia-como-jogar");

            if (tutorialGuiaMensagem) {

                tutorialGuiaMensagem.innerHTML = `
                    Agora clique em
                    <strong>Como Jogar</strong>
                    para começar o tutorial.
                `;

            }

            requestAnimationFrame(() => {

                posicionarGuia(btnTutorial);

                posicionarSpotlight(btnTutorial);

            });

            definirAlvoSpotlight(btnTutorial);

            return;

        }

        // ETAPA 2 — ESCONDER
        tutorialGuia.style.display = "none";

        tutorialGuia.style.visibility = "hidden";

        tutorialGuia.classList.remove("spotlight-guia");

        if (spotlightOverlay) {
            spotlightOverlay.classList.remove("ativo");
        }

        if (spotlightBlocker) {
            spotlightBlocker.classList.remove("ativo");
        }

        definirAlvoSpotlight(null);
    }


    // =================================================
    // RESIZE
    // =================================================

    window.addEventListener("resize", () => {

        if (tutorialGuiaEtapa === 0) {

            posicionarGuia(helpBtn);

            posicionarSpotlight(helpBtn);

        } else if (tutorialGuiaEtapa === 1) {

            posicionarGuia(btnTutorial);
            posicionarSpotlight(btnTutorial);

        } else if (guiaDashEtapa >= 0) {

            mostrarPassoGuiaDashboard();

        }

        });
    // =================================================
    // RESET DEMONSTRAÇÃO
    // =================================================

    function resetarDemonstracao() {

        respostaSelecionada = null;

        tutorialRespondido = false;

        alternativas.forEach(botao => {

            botao.classList.remove("selecionada", "correta", "incorreta");

            botao.disabled = false;

        });

        if (tutorialResponder) {

            tutorialResponder.disabled = true;

            tutorialResponder.textContent = "Responder";

            delete tutorialResponder.dataset.resposta;

        }

        if (tutorialFeedback) {

            tutorialFeedback.style.display = "none";

            tutorialFeedback.innerHTML = "";

            tutorialFeedback.className = "tutorial-feedback";

        }
    }


    // =================================================
    // ATUALIZAR TUTORIAL
    // =================================================

    function atualizarTutorial() {

        if (!tutorialModal) {
            return;
        }

        const etapa = etapasTutorial[etapaAtual];

        if (!etapa) {
            return;
        }

        if (tutorialEtapa) {

            tutorialEtapa.textContent =
                `ETAPA ${etapaAtual + 1} DE ${etapasTutorial.length}`;

        }

        if (tutorialTitulo) {
            tutorialTitulo.textContent = etapa.titulo;
        }

        if (tutorialTexto) {
            tutorialTexto.innerHTML = etapa.texto;
        }

        if (tutorialPersonagemTitulo) {
            tutorialPersonagemTitulo.textContent = etapa.personagemTitulo || "";
        }

        if (tutorialPersonagemTexto) {
            tutorialPersonagemTexto.textContent = etapa.personagemTexto || "";
        }

        if (tutorialVoltar) {
            tutorialVoltar.disabled = etapaAtual === 0;
        }

        if (tutorialProximo) {

            if (etapaAtual === etapasTutorial.length - 1) {

                tutorialProximo.innerHTML = `
                    Concluir
                    <i class="bi bi-check-lg"></i>
                `;

            } else {

                tutorialProximo.innerHTML = `
                    Próximo
                    <i class="bi bi-arrow-right"></i>
                `;

            }

        }

        if (tutorialDemo) {

            tutorialDemo.style.display =
                etapa.demonstracao ? "block" : "none";

        }

        if (etapa.demonstracao) {
            resetarDemonstracao();
        }
    }


    // =================================================
    // ABRIR / FECHAR TUTORIAL
    // =================================================

    function abrirTutorial() {

        etapaAtual = 0;

        respostaSelecionada = null;

        tutorialRespondido = false;

        atualizarTutorial();

        if (tutorialModal) {
            tutorialModal.style.display = "flex";
        }
    }

    function fecharTutorialFuncao() {

        if (tutorialModal) {
            tutorialModal.style.display = "none";
        }

        resetarDemonstracao();

        if (tutorialGuiaEtapa !== 2) {
            atualizarGuiaTutorial();
        }
    }


    // =================================================
    // ALTERNATIVAS DO TUTORIAL
    // =================================================

    alternativas.forEach(botao => {

        botao.addEventListener("click", () => {

            if (tutorialRespondido) {
                return;
            }

            alternativas.forEach(item => {

                item.classList.remove("selecionada", "correta", "incorreta");

            });

            if (tutorialFeedback) {
                tutorialFeedback.style.display = "none";
            }

            botao.classList.add("selecionada");

            respostaSelecionada = botao.dataset.resposta;

            if (tutorialResponder) {
                tutorialResponder.disabled = false;
            }

        });

    });


    // =================================================
    // RESPONDER DEMONSTRAÇÃO
    // =================================================

    tutorialResponder?.addEventListener("click", () => {

        if (!respostaSelecionada) {

            mostrarToast("Escolha uma alternativa.", "#dc3545");

            return;

        }

        if (tutorialRespondido) {
            return;
        }

        const acertou = respostaSelecionada === respostaTutorial;

        alternativas.forEach(botao => {

            botao.disabled = true;

            if (botao.dataset.resposta === respostaTutorial) {
                botao.classList.add("correta");
            }

            if (
                botao.dataset.resposta === respostaSelecionada &&
                !acertou
            ) {
                botao.classList.add("incorreta");
            }

        });

        if (acertou) {

            tutorialRespondido = true;

            if (tutorialFeedback) {

                tutorialFeedback.innerHTML = `
                    <strong>✓ Muito bem!</strong>

                    <p>
                        Você identificou corretamente
                        a fórmula de compasso
                        <strong>${respostaTutorial}</strong>.
                    </p>

                    <p>
                        É exatamente assim que você
                        responderá às questões durante
                        uma partida.
                    </p>
                `;

                tutorialFeedback.className = "tutorial-feedback correto";

                tutorialFeedback.style.display = "block";

            }

            if (tutorialPersonagemTitulo) {
                tutorialPersonagemTitulo.textContent = "Bravo!";
            }

            if (tutorialPersonagemTexto) {

                tutorialPersonagemTexto.textContent =
                    "Excelente! Você analisou o ritmo corretamente. Está começando a pensar como um verdadeiro Mestre do Ritmo!";

            }

            if (tutorialResponder) {

                tutorialResponder.textContent = "Respondido";

                tutorialResponder.disabled = true;

            }

        } else {

            if (tutorialFeedback) {

                tutorialFeedback.innerHTML = `
                    <strong>Vamos entender.</strong>

                    <p>
                        A alternativa correta
                        neste exemplo é
                        <strong>${respostaTutorial}</strong>.
                    </p>

                    <p>
                        Observe como os tempos
                        estão organizados na partitura.
                    </p>
                `;

                tutorialFeedback.className = "tutorial-feedback errado";

                tutorialFeedback.style.display = "block";

            }

            if (tutorialPersonagemTitulo) {
                tutorialPersonagemTitulo.textContent = "Hmm... quase lá!";
            }

            if (tutorialPersonagemTexto) {

                tutorialPersonagemTexto.textContent =
                    "Não desanime! Observe novamente as figuras e tente perceber como os tempos estão agrupados. A resposta correta está destacada.";

            }

            tutorialRespondido = false;

            alternativas.forEach(botao => {
                botao.disabled = false;
            });

            if (tutorialResponder) {
                tutorialResponder.disabled = false;
            }

        }

    });


    // =================================================
    // PRÓXIMA / ANTERIOR ETAPA
    // =================================================

    async function proximaEtapa() {

        const etapa = etapasTutorial[etapaAtual];

        if (etapa?.demonstracao && !tutorialRespondido) {

            mostrarToast(
                "Responda à demonstração antes de continuar.",
                "#ffc107"
            );

            return;

        }

        if (etapaAtual >= etapasTutorial.length - 1) {

            await concluirTutorial();

            return;

        }

        etapaAtual++;

        atualizarTutorial();
    }

    function etapaAnterior() {

        if (etapaAtual <= 0) {
            return;
        }

        etapaAtual--;

        atualizarTutorial();
    }


    // =================================================
    // CONCLUIR TUTORIAL
    // =================================================

    async function concluirTutorial() {

        try {

            const resposta = await fetch(
                "../private/php/marcar-tutorial-concluido.php",
                {
                    method: "POST",
                    headers: { "Accept": "application/json" }
                }
            );

            const data = await lerRespostaJSON(resposta);

            if (data.status === "success") {

                console.log("Tutorial concluído.");

                tutorialGuiaEtapa = 2;

                fecharTutorialFuncao();

                mostrarToast(
                    "Tutorial concluído! Boa sorte, maestro!",
                    "#28a745"
                );

                setTimeout(() => {

                    mostrarGuiaJogar();

                }, 500);

            } else {

                console.error("Erro ao salvar tutorial:", data.message);

                mostrarToast(
                    data.message || "Não foi possível salvar o tutorial.",
                    "#dc3545"
                );

            }

        } catch (erro) {

            console.error("Erro ao concluir tutorial:", erro);

            mostrarToast("Erro ao salvar conclusão do tutorial.", "#dc3545");

        }
    }


    // =================================================
    // BOTÃO COMO JOGAR
    // =================================================

    btnTutorial?.addEventListener("click", () => {

        if (tutorialGuia) {

            tutorialGuia.style.display = "none";

            tutorialGuia.style.visibility = "hidden";

        }

        if (spotlightOverlay) {
            spotlightOverlay.classList.remove("ativo");
        }

        if (spotlightBlocker) {
            spotlightBlocker.classList.remove("ativo");
        }

        abrirTutorial();

    });

    tutorialProximo?.addEventListener("click", proximaEtapa);

    tutorialVoltar?.addEventListener("click", etapaAnterior);

    fecharTutorial?.addEventListener("click", fecharTutorialFuncao);

    tutorialModal?.addEventListener("click", evento => {

        if (evento.target === tutorialModal) {

            fecharTutorialFuncao();

        }

    });


    // =================================================
    // POPUP USERNAME
    // =================================================

    if (popup) {
        popup.style.display = "none";
    }


    // =================================================
    // LOGIN MODAL
    // =================================================

    document
        .getElementById("btnLogin")
        ?.addEventListener("click", () => {

            modal?.classList.add("ativo");

        });

    btnAbrirCadastro?.addEventListener("click", () => {

        if (formLogin) {
            formLogin.style.display = "none";
        }

        if (formCadastro) {
            formCadastro.style.display = "block";
        }

    });

    btnVoltarLogin?.addEventListener("click", () => {

        if (formCadastro) {
            formCadastro.style.display = "none";
        }

        if (formLogin) {
            formLogin.style.display = "block";
        }

    });

    fecharModal?.addEventListener("click", () => {

        modal?.classList.remove("ativo");

    });


    // =================================================
    // LOGIN COM GOOGLE
    // =================================================

    googleBtn?.addEventListener("click", () => {
        fazerLoginComGoogle();
    });


    // =================================================
    // OLHOS DAS SENHAS
    // =================================================

    document
        .querySelectorAll(".olho-senha")
        .forEach(elemento => {

            elemento.addEventListener("click", () => {

                const id = elemento.getAttribute("data-target");

                toggleSenha(id, elemento);

            });

        });


    // =================================================
    // BOTÃO JOGAR
    // =================================================

    btnJogar?.addEventListener("click", () => {

        esconderGuiaJogar();

        mostrarTela("telaDificuldade");

    });

        cardPartidas?.addEventListener("click", () => {

        if (guiaDashEtapa === 0) {
            guiaDashEtapa = 1;
            mostrarPassoGuiaDashboard();
        }

    });

    cardPontuacao?.addEventListener("click", () => {

        if (guiaDashEtapa === 1) {
            guiaDashEtapa = 2;
            mostrarPassoGuiaDashboard();
        }

    });
    // =================================================
    // LOGIN NORMAL
    // =================================================

    formLogin?.addEventListener("submit", async evento => {

        evento.preventDefault();

        try {

            const resposta = await fetch(
                "../private/php/login.php",
                {
                    method: "POST",
                    body: new FormData(formLogin)
                }
            );

            const data = await lerRespostaJSON(resposta);

            if (data.status === "success") {

                mostrarToast("Login realizado com sucesso!");

                setTimeout(() => {
                    location.reload();
                }, 500);

            } else {

                mostrarToast(
                    data.message || "Usuário ou senha incorretos.",
                    "#dc3545"
                );

            }

        } catch (erro) {

            console.error("Erro no login:", erro);

            mostrarToast("Erro ao conectar com o servidor.", "#dc3545");

        }

    });


    // =================================================
    // CADASTRO
    // =================================================

    formCadastro?.addEventListener("submit", async evento => {

        evento.preventDefault();

        const campoSenha = formCadastro.querySelector('[name="senha"]');

        const campoConfirmar =
            formCadastro.querySelector('[name="confirmar_senha"]');

        const senha = campoSenha?.value || "";

        const confirmar = campoConfirmar?.value || "";

        if (senha.length < 6) {

            mostrarToast(
                "A senha deve ter pelo menos 6 caracteres.",
                "#dc3545"
            );

            return;

        }

        if (senha !== confirmar) {

            mostrarToast("As senhas não coincidem.", "#dc3545");

            return;

        }

        try {

            const resposta = await fetch(
                "../private/php/cadastro.php",
                {
                    method: "POST",
                    body: new FormData(formCadastro)
                }
            );

            const data = await lerRespostaJSON(resposta);

            if (data.status === "success") {

            mostrarToast(data.message || "Cadastro realizado com sucesso!");
                formCadastro.reset();

                if (formCadastro && formLogin) {

                    formCadastro.style.display = "none";

                    formLogin.style.display = "block";

                }

            } else {

                mostrarToast(
                    data.message || "Não foi possível realizar o cadastro.",
                    "#dc3545"
                );

            }

        } catch (erro) {

            console.error("Erro no cadastro:", erro);

            mostrarToast("Erro ao conectar com o servidor.", "#dc3545");

        }

    });


    // =================================================
    // CRIAR USUÁRIO GOOGLE
    // =================================================

    window.salvarUsername = async function () {

        const input = document.getElementById("inputUsername");

        const nome = input?.value.trim();

        if (!nome) {

            mostrarToast("Digite um nome.", "#dc3545");

            return;

        }

        try {

            const resposta = await fetch(
                "../private/php/criar_usuario_google.php",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json",
                        "Accept": "application/json"
                    },

                    body: JSON.stringify({ nome: nome })
                }
            );

            const data = await lerRespostaJSON(resposta);

            console.log("Resposta criar usuário:", data);

            if (data.status === "success") {

                mostrarToast("Conta criada com sucesso!");

                setTimeout(() => {
                    location.reload();
                }, 500);

            } else {

                mostrarToast(
                    data.message || "Não foi possível criar a conta.",
                    "#dc3545"
                );

            }

        } catch (erro) {

            console.error("Erro ao criar usuário Google:", erro);

            mostrarToast("Erro ao criar usuário.", "#dc3545");

        }

    };


    // =================================================
    // SALVAR PERFIL
    // =================================================

    document
        .getElementById("salvarPerfil")
        ?.addEventListener("click", async () => {

            const nomeInput = document.getElementById("perfilNome");

            const senhaAtualInput = document.getElementById("senhaAtual");

            const novaSenhaInput = document.getElementById("novaSenha");

            const nome = nomeInput?.value.trim();

            if (!nome) {

                mostrarToast("O nome não pode ficar vazio.", "#dc3545");

                return;

            }

            const payload = { nome: nome };

            const novaSenha = novaSenhaInput?.value || "";

            if (novaSenha) {

                payload.senha_atual = senhaAtualInput?.value || "";

                payload.nova_senha = novaSenha;

            }

            try {

                const resposta = await fetch(
                    "../private/php/atualizar_usuario.php",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type": "application/json",
                            "Accept": "application/json"
                        },

                        body: JSON.stringify(payload)
                    }
                );

                const data = await lerRespostaJSON(resposta);

                if (data.status === "success") {

                    mostrarToast("Perfil atualizado!");

                    if (senhaAtualInput) {
                        senhaAtualInput.value = "";
                    }

                    if (novaSenhaInput) {
                        novaSenhaInput.value = "";
                    }

                    fecharPerfil();

                    const nomeDashboard =
                        document.getElementById("dashboardNome");

                    if (nomeDashboard) {

                        nomeDashboard.innerText = "Olá, " + nome;

                    }

                } else {

                    mostrarToast(
                        data.message || "Não foi possível salvar.",
                        "#dc3545"
                    );

                }

            } catch (erro) {

                console.error("Erro ao atualizar perfil:", erro);

                mostrarToast("Erro ao salvar perfil.", "#dc3545");

            }

        });


    // =================================================
    // CHECK AUTH (usa mostrarTela para resetar todas as telas)
    // =================================================

    async function verificarAutenticacao() {

        try {

            const resposta = await fetch(
                "../private/php/check-auth.php",
                {
                    method: "GET",

                    headers: { "Accept": "application/json" },

                    cache: "no-store"
                }
            );

            const data = await lerRespostaJSON(resposta);

            console.log("Check auth:", data);

            // LOGADO
            if (data.logado) {

                // Progressão separada por usuário
                window.usuarioProgressoId = "u:" + (data.nome || "");

                atualizarBloqueioNiveis();

                mostrarTela("dashboard");

                const nomeEl = document.getElementById("dashboardNome");

                if (nomeEl) {

                    nomeEl.innerText = "Olá, " + (data.nome || "");

                }

                if (data.tutorial_concluido === false) {

                    tutorialGuiaEtapa = 0;

                } else {

                    tutorialGuiaEtapa = 2;

                }

                atualizarGuiaTutorial();

                if (areaUsuario) {

                    areaUsuario.innerHTML = `

                        <div class="dropdown">

                            <button
                                class="icon-btn dropdown-toggle"
                                type="button"
                                data-bs-toggle="dropdown"
                                aria-expanded="false"
                            >

                                <i class="bi bi-person-circle"></i>

                            </button>


                            <ul
                                class="dropdown-menu
                                       dropdown-menu-dark
                                       dropdown-menu-end"
                            >

                                <li class="px-3 py-2 text-white">

                                    <i class="bi bi-person-fill me-2"></i>

                                    ${data.nome || ""}

                                </li>


                                <li>
                                    <hr class="dropdown-divider">
                                </li>


                                <li>

                                    <button
                                        type="button"
                                        class="dropdown-item"
                                        id="btnPerfil"
                                    >

                                        <i class="bi bi-person-gear me-2"></i>

                                        Perfil

                                    </button>

                                </li>


                                <li>

                                    <button
                                        type="button"
                                        class="dropdown-item text-danger"
                                        id="btnLogout"
                                    >

                                        <i class="bi bi-box-arrow-right me-2"></i>

                                        Sair

                                    </button>

                                </li>

                            </ul>

                        </div>

                    `;

                }

                return;

            }

            // NÃO LOGADO
            if (data.precisa_username) {

                if (popup) {
                    popup.style.display = "flex";
                }

            } else if (areaUsuario) {

                mostrarTela("telaInicial");

                areaUsuario.innerHTML = `

                    <button
                        type="button"
                        id="btnLogin"
                        class="icon-btn"
                    >

                        <i class="bi bi-person-fill"></i>

                    </button>

                `;

                document
                    .getElementById("btnLogin")
                    ?.addEventListener("click", () => {

                        modal?.classList.add("ativo");

                    });

            }

            tutorialGuiaEtapa = 2;

            atualizarGuiaTutorial();

        } catch (erro) {

            console.error("Falha ao verificar autenticação:", erro);

            mostrarTela("telaInicial");

        }
    }

    verificarAutenticacao();


    // =================================================
    // EVENTOS DINÂMICOS (logout / perfil)
    // =================================================

    document.addEventListener("click", async evento => {

        // LOGOUT
        const logoutBtn = evento.target.closest("#btnLogout");

        if (logoutBtn) {

            try {

                const resposta = await fetch(
                    "../private/php/logout.php",
                    { method: "GET" }
                );

                if (!resposta.ok) {

                    throw new Error("Erro ao realizar logout.");

                }

                location.reload();

            } catch (erro) {

                console.error("Erro logout:", erro);

                mostrarToast("Não foi possível sair.", "#dc3545");

            }

            return;

        }

        // PERFIL
        const perfilBtn = evento.target.closest("#btnPerfil");

        if (perfilBtn) {

            try {

                const resposta = await fetch(
                    "../private/php/get_usuario.php",
                    {
                        method: "GET",
                        headers: { "Accept": "application/json" }
                    }
                );

                const user = await lerRespostaJSON(resposta);

                const nome = document.getElementById("perfilNome");

                const email = document.getElementById("perfilEmail");

                if (nome) {
                    nome.value = user.nome || "";
                }

                if (email) {
                    email.innerText = user.email || "";
                }

                abrirPerfil();

            } catch (erro) {

                console.error("Erro ao carregar perfil:", erro);

                mostrarToast("Erro ao carregar perfil.", "#dc3545");

            }

        }

    });

});


/* =====================================================
   MENU DE PAUSA — FASE
   ===================================================== */

(function () {
    'use strict';

    var overlay       = document.getElementById('pausaFaseOverlay');
    var btnAbrir      = document.getElementById('btnPausarFase');
    var telaFase      = document.getElementById('telaFase');

    if (!overlay || !btnAbrir) return;

    var vistaMenu     = document.getElementById('pausaVistaMenu');
    var vistaConfirma = document.getElementById('pausaVistaConfirmar');
    var infoFase      = document.getElementById('pausaFaseInfo');

    var btnContinuar  = document.getElementById('pausaContinuar');
    var btnSair       = document.getElementById('pausaSair');
    var btnNao        = document.getElementById('pausaConfirmarVoltar');
    var btnSim        = document.getElementById('pausaConfirmarSair');

    var estado = {
        aberto: false,
        focoAnterior: null,
        audioTocando: false
    };

    var TRANSICAO_MS = 300;


    /* ---------- utilidades ---------- */

    function emitir(nome) {
        document.dispatchEvent(new CustomEvent(nome));
    }

    function audioDaFase() {
        return document.getElementById('faseAudio');
    }

    function textoDe(id) {
        var el = document.getElementById(id);
        return el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
    }

    function atualizarInfoFase() {
        var numero = textoDe('faseNumero');
        var nome   = textoDe('faseNome');
        infoFase.textContent = [numero, nome].filter(Boolean).join(' · ');
        infoFase.hidden = !infoFase.textContent;
    }

    function mostrarVista(qual) {
        var confirmar = qual === 'confirmar';

        vistaMenu.hidden     = confirmar;
        vistaConfirma.hidden = !confirmar;

        // o foco inicial da confirmação é o botão SEGURO (não sair)
        (confirmar ? btnNao : btnContinuar).focus();
    }

    function focaveis() {
        var vista = vistaConfirma.hidden ? vistaMenu : vistaConfirma;
        return Array.prototype.slice.call(vista.querySelectorAll('button'));
    }


    /* ---------- abrir / fechar ---------- */

    function abrir() {
        if (estado.aberto) return;
        estado.aberto = true;
        estado.focoAnterior = document.activeElement;

        // pausa o áudio da partitura, lembrando se estava tocando
        var audio = audioDaFase();
        estado.audioTocando = !!(audio && !audio.paused && !audio.ended);
        if (estado.audioTocando) audio.pause();

        if (telaFase) telaFase.classList.add('fase-pausada');

        atualizarInfoFase();

        overlay.hidden = false;
        // força o reflow para a transição de entrada rodar
        void overlay.offsetWidth;
        overlay.classList.add('is-aberto');

        mostrarVista('menu');
        btnAbrir.setAttribute('aria-expanded', 'true');

        emitir('fase:pausada');
    }

    function fechar(opcoes) {
        if (!estado.aberto) return;
        opcoes = opcoes || {};
        estado.aberto = false;

        overlay.classList.remove('is-aberto');
        btnAbrir.setAttribute('aria-expanded', 'false');

        setTimeout(function () {
            overlay.hidden = true;
            vistaMenu.hidden = false;
            vistaConfirma.hidden = true;
        }, TRANSICAO_MS);

        if (telaFase) telaFase.classList.remove('fase-pausada');

        if (opcoes.retomar) {
            var audio = audioDaFase();
            if (estado.audioTocando && audio) {
                var p = audio.play();
                if (p && typeof p.catch === 'function') p.catch(function () {});
            }
            emitir('fase:retomada');

            if (estado.focoAnterior && estado.focoAnterior.focus) {
                estado.focoAnterior.focus();
            }
        }

        estado.audioTocando = false;
    }

    function sairSemSalvar() {
        // avisa o restante do jogo que NÃO deve gravar nada
        window.faseSairSemSalvar = true;
        emitir('fase:sair-sem-salvar');

        fechar({ retomar: false });

        try {
            if (typeof window.voltarMapa === 'function') {
                window.voltarMapa();
            }
        } finally {
            // a flag só vale durante esta saída
            setTimeout(function () { window.faseSairSemSalvar = false; }, 0);
        }
    }


    /* ---------- eventos ---------- */

    btnAbrir.addEventListener('click', abrir);

    btnContinuar.addEventListener('click', function () {
        fechar({ retomar: true });
    });

    btnSair.addEventListener('click', function () {
        mostrarVista('confirmar');
    });

    btnNao.addEventListener('click', function () {
        mostrarVista('menu');
    });

    btnSim.addEventListener('click', sairSemSalvar);

    // clique fora do cartão = continuar (só no menu de pausa)
    overlay.addEventListener('click', function (e) {
        if (e.target === overlay && vistaConfirma.hidden) {
            fechar({ retomar: true });
        }
    });

    document.addEventListener('keydown', function (e) {
        if (!estado.aberto) return;

        if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            if (!vistaConfirma.hidden) {
                mostrarVista('menu');
            } else {
                fechar({ retomar: true });
            }
            return;
        }

        // mantém o foco do teclado preso dentro do menu
        if (e.key === 'Tab') {
            var lista = focaveis();
            if (!lista.length) return;

            var primeiro = lista[0];
            var ultimo   = lista[lista.length - 1];

            if (e.shiftKey && document.activeElement === primeiro) {
                e.preventDefault();
                ultimo.focus();
            } else if (!e.shiftKey && document.activeElement === ultimo) {
                e.preventDefault();
                primeiro.focus();
            } else if (lista.indexOf(document.activeElement) === -1) {
                e.preventDefault();
                primeiro.focus();
            }
        }
    }, true);


    /* ---------- API pública (opcional) ---------- */

    window.abrirPausaFase = abrir;

})();


// =====================================================
// MENU DE PAUSA — PAUSA/RETOMA O CRONÔMETRO JUNTO COM A MÚSICA
// =====================================================

document.addEventListener('fase:pausada', () => {
    pararCronometro();
});

document.addEventListener('fase:retomada', () => {
    retomarCronometro();
});

//---IniciarJogo (escolha do nível → abre o mapa)---//
window.iniciarJogo = function (nivel) {

    console.log("Nível selecionado:", nivel);

    const config = NIVEIS[nivel];

    if (!config) {
        console.warn("Nível inválido:", nivel);
        return;
    }

    if (!Progressao.desbloqueado(nivel)) {
        avisarNivelBloqueado(nivel);
        return;
    }

    atualizarPontosMapa();

    mostrarTela(config.mapa);

};


// =====================================================
// VOLTAR PARA A TELA DE DIFICULDADE
// =====================================================

window.voltarParaDificuldade = function () {

    atualizarBloqueioNiveis();

    mostrarTela("telaDificuldade");

};


// =====================================================
// ABRIR FASE (qualquer nível)
// =====================================================

window.abrirFase = function (nivel, fase) {

    console.log("Abrindo fase:", nivel, fase);

    const config = NIVEIS[nivel];

    if (!config || fase < 1 || fase > config.fases) {

        console.warn("Nível/fase inválido:", nivel, fase);

        return;
    }

    if (!Progressao.desbloqueado(nivel)) {

        avisarNivelBloqueado(nivel);

        return;
    }

    window.nivelAtual = nivel;
    window.faseAtual = fase;

    // Nunca entra numa fase com a flag do manual "presa"
    manualAberto = false;

    document.body.classList.add("modo-fase");

    mostrarTela("telaFase");

    carregarFase(nivel, fase);

    atualizarBloqueioManual();

};

// Atalhos de compatibilidade (onclick antigo do HTML)
window.abrirFaseIniciante     = fase => window.abrirFase("facil", fase);
window.abrirFaseIntermediario = fase => window.abrirFase("medio", fase);
window.abrirFaseAvancado      = fase => window.abrirFase("dificil", fase);


// =====================================================
// CARREGAR FASE (qualquer nível)
// =====================================================

window.carregarFase = async function (nivel, fase) {

    console.log("Carregando dados da fase:", nivel, fase);


    // =================================================
    // ELEMENTOS DA TELA
    // =================================================

    const faseNumero = document.getElementById("faseNumero");

    const faseNome = document.getElementById("faseNome");

    const faseEnunciado = document.getElementById("faseEnunciado");

    const fasePartitura = document.getElementById("fasePartitura");

    const faseAlternativas = document.getElementById("faseAlternativas");

    const faseFeedback = document.getElementById("faseFeedback");

    const btnResponder = document.getElementById("btnResponderFase");

    const textoResponder = document.getElementById("textoResponderFase");

    const audio = document.getElementById("faseAudio");

    const timerExistente = document.getElementById("faseTimer");

    if (!timerExistente && faseEnunciado) {

        const timer = document.createElement("div");

        timer.id = "faseTimer";

        timer.className = "fase-timer";

        // Relógio simples: só o ícone e o tempo
        timer.innerHTML = `
            <div class="fase-timer-linha">
                <i class="bi bi-stopwatch-fill"></i>
                <span id="faseTimerValor">${Math.floor(duracaoFaseSegundos() / 60)}:${String(duracaoFaseSegundos() % 60).padStart(2, "0")}</span>
            </div>
        `;

        const faseHeader = document.querySelector("#telaFase .fase-header");

        if (faseHeader) {

            faseHeader.appendChild(timer);

        } else {

            faseEnunciado.insertAdjacentElement("afterend", timer);

        }

    }


    // =================================================
    // LIMPAR ESTADO DA TELA
    // =================================================

    faseFeedback.style.display = "none";

    faseFeedback.innerHTML = "";

    faseFeedback.className = "fase-feedback";

    btnResponder.disabled = true;
    btnResponder.dataset.modo = "responder";
    btnResponder.classList.remove(
        "modo-continuar",
        "modo-reiniciar",
        "modo-tempo-esgotado"
    );

    if (textoResponder) {
        textoResponder.textContent = "Responder";
    }

    faseAlternativas.innerHTML = "";

    fasePartitura.src = "";
    resetarCronometro();
    liberarReproducao();


    // =================================================
    // LIMPAR ÁUDIO ANTERIOR
    // =================================================

    if (audio) {

        audio.pause();

        audio.currentTime = 0;

        audio.removeAttribute("src");

        audio.load();

    }


    // RECOBRIR A PARTITURA COM A CORTINA NOVAMENTE
    resetarPartitura();


    // =================================================
    // BUSCAR DADOS NO PHP
    // =================================================

    try {

        const resposta = await fetch(
            "../private/php/buscar_fase.php?nivel=" + encodeURIComponent(nivel) +
            "&fase=" + encodeURIComponent(fase)
        );

        if (!resposta.ok) {

            throw new Error("Erro HTTP: " + resposta.status);

        }

        const dados = await resposta.json();

        console.log("Dados recebidos do PHP:", dados);

        if (!dados.sucesso) {

            throw new Error(
                dados.erro || "Não foi possível carregar a fase."
            );

        }

        // GUARDAR MÚSICA ATUAL
        musicaAtual = dados.musica;
        idFaseBancoAtual = Number(dados.fase.id);

        console.log("Música carregada:", musicaAtual);

        // CONFIGURAR ÁUDIO
        if (audio && musicaAtual.audio) {

            audio.src = "../public/" + musicaAtual.audio;

            audio.load();

            console.log("URL do áudio:", audio.src);

        } else {

            console.warn("Esta música não possui áudio.");

        }

        // PREENCHER DADOS DA FASE
        faseNumero.textContent = "FASE " + dados.fase.ordem;

        faseNome.textContent = dados.musica.nome;

        faseEnunciado.textContent = dados.musica.enunciado;

        // PARTITURA
        fasePartitura.src = "../public/" + dados.musica.partitura;

        ajustarProporcaoPartitura();


        // =================================================
        // ALTERNATIVAS
        // =================================================

        dados.alternativas.forEach(alternativa => {

            const botao = document.createElement("button");

            botao.type = "button";

            botao.className = "fase-alternativa";

            // Começa bloqueada: só libera quando o cronômetro iniciar
            botao.disabled = true;

            botao.textContent = alternativa.formula;

            botao.dataset.compasso = alternativa.id_compasso;

            botao.dataset.resposta = alternativa.formula;

            botao.addEventListener("click", () => {

                // Manual aberto por cima da fase: ignora a seleção
                if (manualAberto) {
                    return;
                }

                document
                    .querySelectorAll(".fase-alternativa")
                    .forEach(item => {

                        item.classList.remove("selecionada");

                    });

                botao.classList.add("selecionada");

                btnResponder.disabled = false;

            });

            faseAlternativas.appendChild(botao);

        });

        // GUARDAR RESPOSTA CORRETA
        faseAlternativas.dataset.correta = dados.musica.compasso_correto;

        faseAlternativas.dataset.idCompassoCorreto =
            dados.musica.id_compasso_correto;

        console.log("Resposta correta:", dados.musica.compasso_correto);

    } catch (erro) {

        console.error("Erro ao carregar fase:", erro);

        faseFeedback.innerHTML = `
            <strong>Erro ao carregar a fase.</strong>

            <p>
                Não foi possível carregar os dados
                desta fase.
            </p>
        `;

        faseFeedback.className = "fase-feedback errado";

        faseFeedback.style.display = "block";

    }

};

// =====================================================
// RESPONDER FASE
// =====================================================

document.addEventListener("DOMContentLoaded", () => {

    const btn = document.getElementById("btnResponderFase");
    const textoBtn = document.getElementById("textoResponderFase");

    btn?.addEventListener("click", () => {

        // Manual aberto por cima da fase: não deixa responder "por trás"
        if (manualAberto) {
            return;
        }

        // MODO "CONTINUAR"
        if (btn.dataset.modo === "continuar") {

            avancarAposAcerto();

            return;
        }

        // MODO "REINICIAR"
        if (btn.dataset.modo === "reiniciar") {

            reiniciarFase();

            return;
        }

        // VERIFICA SE EXISTE UMA RESPOSTA SELECIONADA
        const selecionada =
            document.querySelector(".fase-alternativa.selecionada");

        if (!selecionada) {
            return;
        }

        const resposta = selecionada.dataset.resposta;

        const alternativas = document.getElementById("faseAlternativas");

        const correta = alternativas.dataset.correta;

        console.log("Resposta escolhida:", resposta);
        console.log("Resposta correta:", correta);

        const feedback = document.getElementById("faseFeedback");


        // =================================================
        // RESPOSTA CORRETA
        // =================================================

        if (resposta === correta) {

            // Captura o tempo real antes de encerrar a tentativa
            const restanteMs = intervaloCronometro !== null
                ? Math.max(0, cronometroFimMs - performance.now())
                : cronometroRestanteMs;
            const tempoGasto = Math.max(0, Math.ceil((tempoFaseMs - restanteMs) / 1000));
            const pontuacaoObtida = tempoGasto <= TEMPO_PONTUACAO_MAXIMA_S
                ? PONTOS_FASE_MAXIMO
                : PONTOS_FASE_MINIMO;

            encerrarCronometroDaTentativa();

            bloquearReproducao();

            mostrarAnimacaoPontuacao(pontuacaoObtida);

            mostrarFaseFeedback(
                feedback,
                `
                    <strong>✓ Muito bem!</strong>

                    <p>
                        Você identificou corretamente
                        a fórmula de compasso
                        <strong>${correta}</strong>.
                    </p>
                `,
                "correto"
            );

            document
                .querySelectorAll(".fase-alternativa")
                .forEach(item => {
                    item.disabled = true;
                });

            // Guarda a melhor pontuação e libera os próximos níveis
                        anunciarProgressao(
                Progressao.registrar(
                    window.nivelAtual,
                    window.faseAtual,
                    pontuacaoObtida
                )
            );

            Estatisticas.registrarPartida();

            // Registra a conclusão da fase (nome do nível atual)
            if (typeof Progresso !== "undefined") {

                Progresso.concluirFase(
                    (NIVEIS[window.nivelAtual] || NIVEIS.facil).nomeProgresso,
                    window.faseAtual,
                    pontuacaoObtida,
                    idFaseBancoAtual,
                    tempoGasto
                ).catch(erro => {
                    console.error("Não foi possível salvar o progresso:", erro);
                    mostrarToast("Não foi possível salvar seu progresso. Verifique sua conexão e tente novamente.", "#dc3545");
                });

            }

            if (textoBtn) {

                textoBtn.textContent = "Continuar";

            }

            btn.dataset.modo = "continuar";

            btn.disabled = false;

            btn.classList.add("modo-continuar");

        }


        // =================================================
        // RESPOSTA INCORRETA
        // =================================================

               else {

            encerrarCronometroDaTentativa();

            Estatisticas.registrarPartida();

            bloquearReproducao();

            mostrarAnimacaoPontuacao(0);

            document
                .querySelectorAll(".fase-alternativa")
                .forEach(item => {
                    item.disabled = true;
                });

            mostrarFaseFeedback(
                feedback,
                `
                    <strong>✗ Resposta incorreta</strong>

                    <p>
                        A resposta selecionada
                        não está correta.
                    </p>

                    <p>
                        Tente novamente!
                    </p>
                `,
                "errado"
            );

            if (textoBtn) {

                textoBtn.textContent = "Tente novamente";

            }

            btn.dataset.modo = "reiniciar";

            btn.disabled = false;

            btn.classList.add("modo-reiniciar");

        }

    });

});


// =====================================================
// AVANÇAR APÓS ACERTAR
// =====================================================

function avancarAposAcerto() {

    const btn = document.getElementById("btnResponderFase");
    const textoBtn = document.getElementById("textoResponderFase");

    if (textoBtn) {
        textoBtn.textContent = "Responder";
    }

    btn.dataset.modo = "responder";
    btn.disabled = true;
    btn.classList.remove(
        "modo-continuar",
        "modo-reiniciar",
        "modo-tempo-esgotado"
    );

    voltarMapa();

}

/* =====================================================
   resultado-fase — VITÓRIA e DERROTA da fase

   Observa as classes do botão #btnResponderFase:

     .modo-continuar                        → VITÓRIA (acertou)
     .modo-reiniciar                        → DERROTA (errou)
     .modo-reiniciar + .modo-tempo-esgotado → DERROTA por tempo

   Mostra toast + botão fixo ("Continuar"/"Tentar novamente")
   e ao clicar aciona o botão real, que roda o fluxo original
   (avancarAposAcerto() ou reiniciarFase()).
   ===================================================== */

(function () {
    "use strict";

    var tela = document.getElementById("telaFase");
    var botaoReal = document.getElementById("btnResponderFase");
    var feedback = document.getElementById("faseFeedback");
    var numeroFase = document.getElementById("faseNumero");

    if (!tela || !botaoReal) {
        return;
    }

    var toast = null;
    var botaoFixo = null;
    var estado = null;      /* null | "vitoria" | "erro" | "tempo" */


    /* ---------- que resultado o botão real indica? ---------- */

    function lerEstado() {

        var cls = botaoReal.classList;

        if (cls.contains("modo-continuar")) {
            return "vitoria";
        }

        if (cls.contains("modo-reiniciar")) {
            return cls.contains("modo-tempo-esgotado") ? "tempo" : "erro";
        }

        return null;
    }


    /* ---------- textos do toast ---------- */

    function limparSimbolo(texto) {
        return (texto || "").replace(/^[\s\u2713\u2717\u2714\u2718\u23F1\uFE0F]+/, "").trim();
    }

    function partesDoFeedback() {

        var titulo = "";
        var texto = "";

        if (feedback) {

            var forte = feedback.querySelector("strong");
            var par = feedback.querySelector("p");

            if (forte) {
                titulo = limparSimbolo(forte.textContent);
            }

            if (par) {
                texto = par.textContent.replace(/\s+/g, " ").trim();
            }
        }

        return { titulo: titulo, texto: texto };
    }

    function mensagem(tipo) {

        if (tipo === "vitoria") {

            var f = partesDoFeedback();

            return {
                titulo: f.titulo || "Muito bem!",
                texto: f.texto || "Resposta correta!"
            };
        }

        if (tipo === "tempo") {
            return {
                titulo: "Tempo esgotado!",
                texto: "O relógio zerou antes da sua resposta."
            };
        }

        return {
            titulo: "Resposta incorreta",
            texto: "Ouça de novo e tente outra vez."
        };
    }

    var CONFIG = {

        vitoria: {
            classeTela: "fase-vitoria",
            classeToast: "",
            icone: "bi-check-circle-fill",
            classeBotao: "",
            textoBotao: "Continuar",
            iconeBotao: "bi-arrow-right"
        },

        erro: {
            classeTela: "fase-derrota",
            classeToast: "fase-toast--derrota",
            icone: "bi-x-circle-fill",
            classeBotao: "fase-acao-btn--derrota",
            textoBotao: "Tentar novamente",
            iconeBotao: "bi-arrow-repeat"
        },

        tempo: {
            classeTela: "fase-derrota",
            classeTelaExtra: "fase-derrota--tempo",
            classeToast: "fase-toast--tempo",
            icone: "bi-stopwatch-fill",
            classeBotao: "fase-acao-btn--derrota",
            textoBotao: "Tentar novamente",
            iconeBotao: "bi-arrow-repeat"
        }

    };


    /* ---------- criação dos elementos ---------- */

    function criarToast(tipo) {

        var cfg = CONFIG[tipo];
        var msg = mensagem(tipo);

        var el = document.createElement("div");

        el.id = "faseToastResultado";
        el.className = "fase-toast" + (cfg.classeToast ? " " + cfg.classeToast : "");
        el.setAttribute("role", "status");
        el.setAttribute("aria-live", "polite");

        var icone = document.createElement("i");
        icone.className = "bi " + cfg.icone;
        icone.setAttribute("aria-hidden", "true");

        var bloco = document.createElement("div");
        bloco.className = "fase-toast-texto";

        var titulo = document.createElement("strong");
        titulo.textContent = msg.titulo;

        var texto = document.createElement("small");
        texto.textContent = msg.texto;

        bloco.appendChild(titulo);
        bloco.appendChild(texto);

        el.appendChild(icone);
        el.appendChild(bloco);

        return el;
    }

    function criarBotao(tipo) {

        var cfg = CONFIG[tipo];

        var el = document.createElement("button");

        el.id = "btnAcaoResultadoFase";
        el.type = "button";
        el.className = "fase-acao-btn" + (cfg.classeBotao ? " " + cfg.classeBotao : "");

        var rotulo = document.createElement("span");
        rotulo.textContent = cfg.textoBotao;

        var icone = document.createElement("i");
        icone.className = "bi " + cfg.iconeBotao;
        icone.setAttribute("aria-hidden", "true");

        el.appendChild(rotulo);
        el.appendChild(icone);

        el.addEventListener("click", acionar);

        return el;
    }

    /* o texto do feedback chega um instante depois da classe;
       relê o toast para garantir a mensagem final */
    function atualizarTextoDoToast() {

        if (!toast || estado !== "vitoria") {
            return;
        }

        var msg = mensagem("vitoria");

        var titulo = toast.querySelector("strong");
        var texto = toast.querySelector("small");

        if (titulo) {
            titulo.textContent = msg.titulo;
        }

        if (texto) {
            texto.textContent = msg.texto;
        }
    }


    /* ---------- entrar / sair ---------- */

    function entrar(tipo) {

        var cfg = CONFIG[tipo];

        estado = tipo;

        tela.classList.add(cfg.classeTela);

        if (cfg.classeTelaExtra) {
            tela.classList.add(cfg.classeTelaExtra);
        }

        toast = criarToast(tipo);
        botaoFixo = criarBotao(tipo);

        tela.appendChild(toast);
        tela.appendChild(botaoFixo);

        window.requestAnimationFrame(atualizarTextoDoToast);

        /* foco no botão: Enter / Espaço seguem em frente */
        window.setTimeout(function () {
            if (botaoFixo) {
                botaoFixo.focus({ preventScroll: true });
            }
        }, 1100);
    }

    function sair() {

        estado = null;

        tela.classList.remove(
            "fase-vitoria",
            "fase-derrota",
            "fase-derrota--tempo"
        );

        if (toast && toast.parentNode) {
            toast.parentNode.removeChild(toast);
        }

        if (botaoFixo && botaoFixo.parentNode) {
            botaoFixo.parentNode.removeChild(botaoFixo);
        }

        toast = null;
        botaoFixo = null;
    }

    function sincronizar() {

        var novo = lerEstado();

        if (novo === estado) {
            return;
        }

        sair();

        if (novo) {
            entrar(novo);
        }
    }


    /* ---------- clique no botão fixo ---------- */

    function acionar() {

        var tipo = estado;

        if (botaoFixo) {
            botaoFixo.disabled = true;      /* evita clique duplo */
        }

        if (tipo === "vitoria") {
            document.dispatchEvent(new CustomEvent("fase:continuar"));
        }

        /* roda o fluxo original do jogo:
             vitória → avancarAposAcerto() → volta ao mapa
             derrota → reiniciarFase()     → recarrega a fase */
        botaoReal.click();
    }


    /* ---------- observadores ---------- */

    new MutationObserver(sincronizar).observe(botaoReal, {
        attributes: true,
        attributeFilter: ["class"]
    });

    if (feedback) {
        new MutationObserver(atualizarTextoDoToast).observe(feedback, {
            childList: true,
            characterData: true,
            subtree: true
        });
    }

    /* tela escondida (voltou ao mapa, "sair sem salvar"...) */

    new MutationObserver(function () {
        if (estado && window.getComputedStyle(tela).display === "none") {
            sair();
        }
    }).observe(tela, {
        attributes: true,
        attributeFilter: ["style", "class"]
    });

    /* outra fase carregada na mesma tela */

    if (numeroFase) {
        new MutationObserver(function () {
            if (estado) {
                sair();
            }
        }).observe(numeroFase, {
            childList: true,
            characterData: true,
            subtree: true
        });
    }

    sincronizar();

})();


// =====================================================
// REINICIAR FASE (após erro) — recarrega a fase atual do zero
// =====================================================

function reiniciarFase() {

    liberarReproducao();

    if (typeof window.faseAtual === "undefined") {
        return;
    }

    carregarFase(window.nivelAtual, window.faseAtual);

}


// =====================================================
// VOLTAR AO MAPA DO NÍVEL ATUAL
// =====================================================

window.voltarMapa = function () {

    document.body.classList.remove("modo-fase");

    atualizarBloqueioManual();

    atualizarPontosMapa();

    mostrarTela((NIVEIS[window.nivelAtual] || NIVEIS.facil).mapa);

};

// Nome antigo, mantido por compatibilidade
window.voltarMapaIniciante = window.voltarMapa;


// =====================================================
// MANUAL DO MAESTRO — CRONÔMETRO + AVISO DA PAUSA DE 15s
// -----------------------------------------------------
// Painel próprio (position: fixed, filho do body): NÃO entra
// no fluxo do #livroOverlay, então não desloca o livro.
// Só existe enquanto o livro está aberto dentro de uma fase.
// (o indicador antigo do livro.js deve ser removido)
// =====================================================

(function () {

    let hud = null;
    let cron = null;
    let aviso = null;
    let intervalo = null;
    let avisoTimeout = null;
    let ultimaMensagem = "";

    function livroAberto() {
        const overlay = document.getElementById("livroOverlay");
        return !!overlay && overlay.style.display === "flex";
    }

    function formatar(segundos) {
        const s = Math.max(0, Math.floor(segundos));
        return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    }

    function injetarEstilo() {

        if (document.getElementById("manualHudEstilo")) {
            return;
        }

        const estilo = document.createElement("style");

        estilo.id = "manualHudEstilo";

        estilo.textContent = `
            #manualHud {
                position: fixed;
                top: calc(env(safe-area-inset-top, 0px) + 4px);
                left: 50%;
                transform: translateX(-50%);
                z-index: 2147483000;
                display: flex;
                flex-direction: column;
                align-items: center;
                gap: 6px;
                width: max-content;
                max-width: calc(100vw - 24px);
                pointer-events: none;
                user-select: none;
            }

            .manual-hud__cron {
                display: flex;
                flex-wrap: nowrap;
                gap: 0 .9rem;
                padding: .15rem .75rem;
                border-radius: 999px;
                background: rgba(30, 18, 8, .94);
                color: #f3d9a0;
                border: 1px solid rgba(214, 170, 90, .55);
                font-size: clamp(.68rem, 2.3vw, .85rem);
                line-height: 1.4;
                font-variant-numeric: tabular-nums;
                white-space: nowrap;
            }

            .manual-hud__cron[data-urgencia="atencao"] { color: #ffd166; }
            .manual-hud__cron[data-urgencia="critico"] { color: #ff8a80; }
            .manual-hud__cron[data-estado="esgotada"] [data-campo="pausa"] { opacity: .75; }
            .manual-hud__cron[data-estado="encerrada"] { opacity: .85; }

            .manual-hud__aviso {
                margin: 0;
                padding: .4rem .75rem;
                border-radius: 12px;
                background: rgba(30, 18, 8, .96);
                color: #f3d9a0;
                border: 1px solid rgba(214, 170, 90, .4);
                font-size: .75rem;
                line-height: 1.35;
                text-align: center;
                max-width: min(92vw, 360px);
                opacity: 0;
                transition: opacity .25s ease;
            }

            .manual-hud__aviso.visivel { opacity: 1; }
        `;

        document.head.appendChild(estilo);
    }

    function garantirElementos() {

        injetarEstilo();

        hud = document.getElementById("manualHud");

        if (hud) {
            cron = hud.querySelector(".manual-hud__cron");
            aviso = hud.querySelector(".manual-hud__aviso");
            return;
        }

        hud = document.createElement("div");
        hud.id = "manualHud";

        cron = document.createElement("div");
        cron.className = "manual-hud__cron";
        cron.innerHTML = `
            <span data-campo="tempo"></span>
            <span data-campo="pausa"></span>
        `;

        aviso = document.createElement("p");
        aviso.className = "manual-hud__aviso";
        aviso.setAttribute("role", "status");

        hud.append(cron, aviso);

        document.body.appendChild(hud);
    }

    // Mostra o aviso por alguns segundos e depois some
    function mostrarAviso(html) {

        if (html === ultimaMensagem) {
            return;
        }

        ultimaMensagem = html;

        aviso.innerHTML = html;

        aviso.classList.add("visivel");

        clearTimeout(avisoTimeout);

        avisoTimeout = setTimeout(() => {
            aviso.classList.remove("visivel");
        }, 5000);
    }

    function atualizar() {

        const info = window.CronometroFaseInfo;

        if (!info || !cron || !aviso) {
            return;
        }

        const campoTempo = cron.querySelector('[data-campo="tempo"]');
        const campoPausa = cron.querySelector('[data-campo="pausa"]');

        const tempo = info.tempoRestante;
        const finalizada = info.faseFinalizada;

        campoTempo.textContent = `⏱ Tempo: ${formatar(tempo)}`;

        let estado = "";
        let mensagem = "";

        if (finalizada) {

            estado = "encerrada";
            campoPausa.textContent = "Fase encerrada";
            mensagem = "A fase já terminou. Pode ler o manual à vontade.";

        } else if (info.pausaAtiva) {

            estado = "pausado";
            campoPausa.textContent = `⏸ Pausa: ${info.pausaRestante}s`;
            mensagem = `⏸ <strong>Tempo pausado</strong> por até ${info.pausaLimite}s no total da tentativa.`;

        } else if (info.pausaEsgotada) {

            estado = "esgotada";
            campoPausa.textContent = "Pausa esgotada";
            mensagem = `⏱ <strong>A pausa de ${info.pausaLimite}s acabou.</strong> O cronômetro voltou a correr; você pode continuar lendo.`;

        } else {

            campoPausa.textContent = `Pausa disponível: ${info.pausaRestante}s`;
            mensagem = `O cronômetro fica pausado por até <strong>${info.pausaLimite}s</strong> enquanto o manual está aberto.`;

        }

        if (estado) {
            cron.dataset.estado = estado;
        } else {
            delete cron.dataset.estado;
        }

        if (!finalizada && tempo <= 10) {
            cron.dataset.urgencia = "critico";
        } else if (!finalizada && tempo <= 20) {
            cron.dataset.urgencia = "atencao";
        } else {
            delete cron.dataset.urgencia;
        }

        mostrarAviso(mensagem);
    }

    function esconder() {

        clearInterval(intervalo);
        intervalo = null;

        clearTimeout(avisoTimeout);
        avisoTimeout = null;

        ultimaMensagem = "";

        const existente = document.getElementById("manualHud");

        if (existente) {
            existente.remove();
        }

        hud = null;
        cron = null;
        aviso = null;
    }

    function mostrar() {

        if (!livroAberto()) {
            return;
        }

        garantirElementos();

        atualizar();

        clearInterval(intervalo);

        intervalo = setInterval(() => {

            if (!livroAberto() || !document.body.classList.contains("modo-fase")) {
                esconder();
                return;
            }

            atualizar();

        }, 250);
    }

    // Os eventos são disparados em `document` e não borbulham até `window`
    document.addEventListener("manual:aberto", (e) => {

        const emFase =
            !!(e.detail && e.detail.emFase) ||
            document.body.classList.contains("modo-fase");

        if (!emFase) {
            esconder();
            return;
        }

        mostrar();
    });

    document.addEventListener("manual:fechado", esconder);

    document.addEventListener("fase:sair-sem-salvar", esconder);

})();

document.addEventListener("DOMContentLoaded", function () {
    const estado = new URLSearchParams(window.location.search).get("email");
    if (!estado) {
        return;
    }
    if (estado === "confirmado") {
        mostrarToast("E-mail confirmado! Agora você já pode entrar.");
    } else {
        mostrarToast("Link de confirmação inválido ou já utilizado.", "#dc3545");
    }
    history.replaceState(null, "", window.location.pathname);
});