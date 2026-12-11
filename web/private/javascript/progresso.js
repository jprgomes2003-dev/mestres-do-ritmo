/* Progresso persistido no PostgreSQL. Requer buscar_progresso.php e salvar_progresso.php. */
const Progresso = (() => {
    const ENDPOINT_BUSCAR = "../private/php/buscar_progresso.php";
    const ENDPOINT_SALVAR = "../private/php/salvar_progresso.php";
    const IDS_NIVEL = { iniciante: 1, intermediario: 2, avancado: 3 };
    let dados = {};
    let carregado = false;

    function idNivel(nivel) { return IDS_NIVEL[nivel] ?? null; }
    function fasesDoNivel(nivel) {
        const lista = dados[idNivel(nivel)] || {};
        return Object.entries(lista).filter(([, p]) => p.concluida).map(([ordem]) => Number(ordem)).sort((a,b) => a-b);
    }
    function pontuacaoNivel(nivel) {
        const lista = dados[idNivel(nivel)] || {};
        return Object.values(lista).reduce((total, p) => total + (p.concluida ? Number(p.pontuacao || 0) : 0), 0);
    }
  function nivelAnteriorLiberado(nivel) {
    if (nivel === "iniciante") return true;

    if (nivel === "intermediario")
        return pontuacaoNivel("iniciante") >= 300;
    if (nivel === "avancado")
        return pontuacaoNivel("intermediario") >= 400;

    return false;
}
    function estaConcluida(nivel, fase) {
        return Boolean((dados[idNivel(nivel)] || {})[fase]?.concluida);
    }
    function estaDesbloqueada(nivel, fase) {
        if (!nivelAnteriorLiberado(nivel)) return false;
        if (Number(fase) === 1) return true;
        return estaConcluida(nivel, Number(fase) - 1);
    }
    function atualizarMapa(nivel) {
        const ids = { iniciante: "telaMapaIniciante", intermediario: "telaMapaIntermediario", avancado: "telaMapaAvancado" };
        const mapa = document.getElementById(ids[nivel]);
        if (!mapa) return;
        mapa.querySelectorAll(".fase-btn").forEach(btn => {
            const fase = Number(btn.dataset.fase);
            const desbloqueada = estaDesbloqueada(nivel, fase);
            const concluida = estaConcluida(nivel, fase);
            const estavaBloqueada = btn.classList.contains("bloqueada");
            btn.classList.toggle("bloqueada", !desbloqueada);
            btn.classList.toggle("fase-concluida", concluida);
            btn.disabled = !desbloqueada;
            btn.setAttribute("aria-disabled", String(!desbloqueada));
            if (estavaBloqueada && desbloqueada) {
                btn.classList.add("desbloqueando");
                setTimeout(() => btn.classList.remove("desbloqueando"), 800);
            }
        });
    }
    function atualizarTodosMapas() { ["iniciante", "intermediario", "avancado"].forEach(atualizarMapa); }
    async function carregar() {
        const resposta = await fetch(ENDPOINT_BUSCAR, { credentials: "same-origin", cache: "no-store" });
        const json = await resposta.json();
        if (!resposta.ok || !json.sucesso) throw new Error(json.erro || "Falha ao carregar progresso.");
        dados = json.fases || {};
        carregado = true;
        atualizarTodosMapas();
        return dados;
    }
    async function concluirFase(nivel, fase, pontuacao, idFase, tempoGasto) {
        if (!idFase) throw new Error("ID da fase no banco não foi informado.");
        const resposta = await fetch(ENDPOINT_SALVAR, {
            method: "POST", credentials: "same-origin",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id_fase: Number(idFase), pontuacao: Number(pontuacao), tempo_gasto: Number(tempoGasto) })
        });
        const json = await resposta.json();
        if (!resposta.ok || !json.sucesso) throw new Error(json.erro || "Falha ao salvar progresso.");
        await carregar();
        return json;
    }
    function inicializarMapa(nivel) { atualizarMapa(nivel); }
    function reiniciar() { return Promise.reject(new Error("O progresso é persistido no banco e não pode ser apagado pelo mapa.")); }
    return { carregar, estaDesbloqueada, estaConcluida, concluirFase, inicializarMapa, atualizarMapa, fasesConcluidas: fasesDoNivel, pontuacaoNivel, get carregado() { return carregado; } };
})();
window.Progresso = Progresso;

document.addEventListener("DOMContentLoaded", async () => {
    try {
        await Progresso.carregar();
    } catch (erro) {
        console.error("Erro ao carregar progresso do servidor:", erro);
        // Mantém o iniciante acessível se o servidor estiver indisponível.
        const mapa = document.getElementById("telaMapaIniciante");
        mapa?.querySelectorAll(".fase-btn").forEach(btn => {
            const fase = Number(btn.dataset.fase);
            const liberada = fase === 1;
            btn.disabled = !liberada;
            btn.classList.toggle("bloqueada", !liberada);
            btn.setAttribute("aria-disabled", String(!liberada));
        });
    }
    ["abrirFaseIniciante", "abrirFaseIntermediario", "abrirFaseAvancado"].forEach(nomeFn => {
        const nivel = nomeFn.replace("abrirFase", "").toLowerCase();
        const original = window[nomeFn];
        if (typeof original !== "function") return;
        window[nomeFn] = function (fase) {
            if (!Progresso.estaDesbloqueada(nivel, Number(fase))) return;
            return original(fase);
        };
    });
});


