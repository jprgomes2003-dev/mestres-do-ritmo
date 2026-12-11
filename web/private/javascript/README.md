# Mestres do Ritmo — Guia do JavaScript

Este documento explica o que o JavaScript faz no projeto: quais arquivos existem, como as telas funcionam, como o jogo calcula a pontuação e como o front-end conversa com o PHP.

O jogo é uma página única (**SPA**): o `index.html` contém todas as telas, e o JavaScript mostra uma de cada vez.

---

## 1. Arquivos JavaScript

| Arquivo | Como é carregado | Papel |
|---|---|---|
| `private/javascript/home.js` | `type="module"` | Arquivo principal: login, telas, níveis, fases, áudio e partitura, cronômetro, pontuação, tutorial, perfil e pausa |
| `private/javascript/progresso.js` | `defer` | Objeto `Progresso`, chamado pelo `home.js` em `Progresso.concluirFase(...)` para registrar a conclusão da fase |
| `private/javascript/mapa.js` | `type="module"` | Lógica dos mapas de fases |
| `private/javascript/livro.js` | `type="module"` | Manual do Maestro (`window.abrirLivro`) e os eventos `manual:aberto` e `manual:fechado` |

> Este README detalha o `home.js`. Os outros três arquivos estão descritos só pelo modo como o `home.js` e o `index.html` os usam.

Bibliotecas externas (CDN): Bootstrap 5.3.3, Bootstrap Icons e Firebase (`firebase-app-compat` e `firebase-auth-compat`, versão 10.12.2).

---

## 2. Visão geral do `home.js`

O arquivo está dividido em blocos, nesta ordem:

1. Firebase e login com Google
2. Utilitários (toast, leitura de JSON, senha, perfil)
3. Navegação entre telas (`mostrarTela`)
4. Níveis, pontuação e progressão
5. Áudio e partitura (cortina sincronizada)
6. Cronômetro da fase
7. Carregar fase e responder
8. Resultado da fase (toast e botão fixo)
9. Tutorial e guia com spotlight
10. Login, cadastro, perfil e verificação de autenticação
11. Menu de pausa da fase
12. Cronômetro e aviso durante o Manual do Maestro

---

## 3. Firebase e login com Google

- O Firebase é inicializado dentro de um `try/catch`. Se falhar, `firebaseConectado` fica `false` e o login com Google mostra um aviso.
- `fazerLoginComGoogle()`:
  1. abre a janela do Google com `signInWithPopup`;
  2. pega o `idToken`;
  3. envia `google_id`, `email` e `id_token` para `google-login.php`;
  4. se a resposta for `success`, recarrega a página;
  5. se for `novo`, fecha o login e abre `#popupUsername` para a pessoa escolher o nome.
- `salvarUsername()` envia o nome escolhido para `criar_usuario_google.php`.
- A flag `loginGoogleEmAndamento` evita clique duplo.
- O botão **Jogar** da tela inicial apenas dispara o clique em `#btnLogin`, que abre o modal de login.

---

## 4. Utilitários

| Função | O que faz |
|---|---|
| `mostrarToast(mensagem, cor)` | Mostra uma mensagem no canto da tela por 4 segundos |
| `lerRespostaJSON(res)` | Lê a resposta do PHP como texto e converte para JSON; se não for JSON válido, lança erro |
| `toggleSenha(id, elemento)` | Alterna o campo entre senha e texto e troca o ícone do olho |
| `abrirPerfil()` / `fecharPerfil()` | Abrem e fecham o modal de perfil |

---

## 5. Navegação entre telas (SPA)

```js
mostrarTela("dashboard");
```

`mostrarTela(id)` mostra uma tela (`display: flex`) e esconde as outras.

Telas controladas: `telaInicial`, `dashboard`, `telaDificuldade`, `telaMapaIniciante`, `telaMapaIntermediario`, `telaMapaAvancado` e `telaFase`.

Regras:
- Na **tela inicial** e na **tela de dificuldade**, o botão de ajuda e o menu de usuário (`.topo-help-btn` e `.top-menu`) ficam escondidos com a classe `d-none`.
- Ao ir para o `dashboard`, chama `atualizarDashboard()`.

Funções auxiliares de navegação:

| Função | Destino |
|---|---|
| `iniciarJogo(nivel)` | Abre o mapa do nível (se estiver desbloqueado) |
| `voltarParaDificuldade()` | Volta à tela de dificuldade |
| `abrirFase(nivel, fase)` | Abre a fase e chama `carregarFase` |
| `voltarMapa()` | Volta ao mapa do nível atual |

---

## 6. Níveis, pontuação e progressão

### Configuração dos níveis

O objeto `NIVEIS` define cada nível:

| Chave | Nome | Fases | Tempo | Desbloqueio |
|---|---|---|---|---|
| `facil` | Iniciante | 5 | 80 s | sempre liberado |
| `medio` | Intermediário | 5 | 70 s | 300 pontos no Iniciante |
| `dificil` | Avançado | 1 | 60 s | 400 pontos no Intermediário |

### Pontuação

Constantes:
- `PONTOS_FASE_MAXIMO = 100`
- `PONTOS_FASE_MINIMO = 50`
- `TEMPO_PONTUACAO_MAXIMA_S = 30`

Quem acerta em até 30 s ganha 100 pontos; depois disso, 50. Quem erra ou deixa o tempo acabar ganha 0 e pode tentar de novo.

### Progressão (`Progressao`)

Guarda no `localStorage` a **melhor** pontuação de cada fase, separada por usuário. Refazer uma fase só melhora a nota.

Métodos principais: `pontosFase`, `pontosNivel`, `pontosMaximos`, `desbloqueado` e `registrar`. O `registrar` devolve a lista de níveis que acabaram de ser desbloqueados.

### Estatísticas (`Estatisticas`)

Guardam no `localStorage` o número de partidas e somam a pontuação total, que aparecem no dashboard.

### Funções de interface da progressão

- `atualizarDashboard()`: preenche partidas e pontuação.
- `atualizarBloqueioNiveis()`: marca os cartões de nível como bloqueados e escreve os pontos neles.
- `atualizarPontosMapa()`: cria o painel de pontos e a barra de progresso em cada mapa.
- `avisarNivelBloqueado(nivel)` e `anunciarProgressao(...)`: mostram os toasts de bloqueio e desbloqueio.

> **Atenção:** o `localStorage` pode ser alterado por quem usa o navegador. Ele serve para a interface do jogo. O registro oficial de cada fase concluída é enviado ao banco por `Progresso.concluirFase(...)`.

---

## 7. Áudio e partitura

A partitura é uma imagem que se move enquanto o áudio toca, com uma faixa (cortina) que marca a nota atual.

- `partituraCache` guarda os elementos e as medidas, para não recalcular a cada quadro.
- `recalcularMedidasPartitura()` roda quando a imagem carrega e quando a janela muda de tamanho.
- `sincronizarPartitura()` roda a cada quadro com `requestAnimationFrame`: move a imagem e posiciona a cortina conforme `audio.currentTime`.
- `alternarMostrarPartitura()` controla o botão **Reproduzir/Pausar**:
  - limita a música a **2 reproduções** por tentativa (`LIMITE_REPRODUCOES`); retomar uma pausa não conta;
  - na primeira vez da tentativa, mostra a contagem **1, 2, 3, VALENDO!** antes do áudio;
  - o cronômetro só começa quando o áudio toca pela primeira vez.
- `bloquearReproducao()` e `liberarReproducao()` travam e liberam o botão.

### Mapas das notas

Cada fase tem uma lista `{ tempo, x }`: o segundo do áudio e a posição da nota na imagem original. A cortina anda entre os pontos.

| Nível | Mapas |
|---|---|
| Iniciante | `mapaNotasFase01` a `mapaNotasFase05` |
| Intermediário | `mapaNotasFase001` a `mapaNotasFase005` |
| Avançado | ainda vazio em `MAPAS_NOTAS.dificil` |

Sem mapa, a faixa anda de forma linear até o fim da imagem. `obterPosicaoNota()` faz a interpolação entre as notas.

---

## 8. Cronômetro da fase

- O relógio usa `performance.now()` e um prazo final (`cronometroFimMs`), e não conta ticks. Isso evita atraso.
- `iniciarCronometro()` roda quando o áudio toca pela primeira vez, libera as alternativas e o botão Responder.
- `pararCronometro()` e `retomarCronometro()` pausam e retomam.
- `encerrarCronometroDaTentativa()` encerra a tentativa quando a pessoa responde.
- `resetarCronometro()` zera tudo para uma nova tentativa.
- `tempoEsgotado()` bloqueia as alternativas, mostra 0 pontos e o botão **Tente novamente**.

### Pausa pelo Manual do Maestro

Enquanto o manual está aberto durante a fase, o cronômetro fica pausado por até **15 segundos no total** por tentativa (`LIMITE_PAUSA_MANUAL`). Depois disso, volta a correr mesmo com o manual aberto. O manual fica bloqueado até o desafio começar (`manualBloqueado()`).

### API de leitura

`window.CronometroFaseInfo` expõe, só para leitura: `tempoRestante`, `duracaoFase`, `pausaLimite`, `pausaRestante`, `pausaEsgotada`, `pausaAtiva` e `faseFinalizada`. O `livro.js` e o HUD do manual usam essa API.

---

## 9. Carregar fase e responder

### `carregarFase(nivel, fase)`

1. Cria o cronômetro na tela, se ainda não existir.
2. Limpa o feedback, o áudio e a partitura.
3. Chama `buscar_fase.php?nivel=...&fase=...`.
4. Preenche número, nome e enunciado da fase, a partitura e o áudio.
5. Cria os botões de alternativa (`.fase-alternativa`), inicialmente bloqueados.
6. Guarda a resposta correta em `faseAlternativas.dataset.correta`.

### Responder

O botão `#btnResponderFase` tem três modos, guardados em `dataset.modo`:

| Modo | O que acontece ao clicar |
|---|---|
| `responder` | Compara a alternativa selecionada com a correta |
| `continuar` | Chama `avancarAposAcerto()` e volta ao mapa |
| `reiniciar` | Chama `reiniciarFase()` e recarrega a fase |

**Se acertar:**
1. calcula o tempo gasto e a pontuação (100 ou 50);
2. encerra o cronômetro e bloqueia a música;
3. mostra a animação de pontos e o feedback;
4. chama `Progressao.registrar(...)` e `Estatisticas.registrarPartida()`;
5. envia a conclusão ao banco com `Progresso.concluirFase(...)`.

**Se errar:** encerra a tentativa, registra a partida, mostra 0 pontos e libera **Tente novamente**.

### Feedback

- `mostrarFaseFeedback(...)`: balão sobre a partitura por 3,5 s.
- `mostrarAnimacaoPontuacao(pontos)`: animação `+100 pts` ou `0 pts`. Só exibe o valor; não calcula nem salva nada.

### Resultado da fase

Um bloco observa as classes do botão Responder (`modo-continuar`, `modo-reiniciar`, `modo-tempo-esgotado`) e mostra o toast de vitória ou derrota e o botão fixo **Continuar** ou **Tentar novamente**. O botão fixo aciona o botão real, então o fluxo original continua o mesmo.

---

## 10. Tutorial e guia

### Tutorial (5 etapas)

- As etapas ficam em `etapasTutorial`, cada uma com título, texto e fala do Maestro Valentim.
- A etapa 4 é uma demonstração: a pessoa escolhe um compasso e responde (`respostaTutorial = "4/4"`). Só avança depois de acertar.
- `concluirTutorial()` chama `marcar-tutorial-concluido.php`.

### Guia com spotlight

Para quem ainda não fez o tutorial, `atualizarGuiaTutorial()` destaca, em sequência, o botão **?** e o botão **Como Jogar**. Depois do tutorial, o guia do dashboard (`mostrarPassoGuiaDashboard()`) destaca Partidas, Pontuação e Jogar.

Funções de apoio: `posicionarGuia`, `posicionarSpotlight` e `definirAlvoSpotlight`. O brilho é visual, e um bloqueador transparente (`clip-path`) impede cliques fora do alvo.

---

## 11. Login, cadastro e perfil

| Ação | Arquivo PHP |
|---|---|
| Login normal | `login.php` |
| Cadastro | `cadastro.php` |
| Verificar se está logado | `check-auth.php` |
| Sair | `logout.php` |
| Ler dados do usuário | `get_usuario.php` |
| Atualizar nome e senha | `atualizar_usuario.php` |
| Login Google | `google-login.php` |
| Criar usuário Google | `criar_usuario_google.php` |
| Concluir tutorial | `marcar-tutorial-concluido.php` |
| Buscar fase | `buscar_fase.php` |

`verificarAutenticacao()` roda ao carregar a página:
- **Logado:** define o usuário da progressão, mostra o `dashboard` e troca o botão de login pelo menu com Perfil e Sair.
- **Não logado:** mostra a `telaInicial`. Se o Google criou o login mas falta o nome, abre o popup de username.

O cadastro valida no front-end: senha com pelo menos 6 caracteres e confirmação igual.

---

## 12. Menu de pausa da fase

O botão do mapa (`#btnPausarFase`) abre o menu de pausa:
- pausa o áudio e o cronômetro, e lembra se a música estava tocando;
- **Continuar** retoma o áudio e o cronômetro;
- **Sair sem salvar** pede confirmação e volta ao mapa, descartando a fase (`window.faseSairSemSalvar`);
- `Esc` continua a fase, e o foco do teclado fica preso dentro do menu.

---

## 13. Manual do Maestro: cronômetro e aviso

Um painel fixo (`#manualHud`) aparece enquanto o manual está aberto durante a fase. Mostra o tempo restante, a pausa disponível e um aviso temporário. É criado e removido pelo JavaScript e não interfere no layout do livro.

---

## 14. Eventos personalizados

| Evento | Quem dispara | Quem escuta |
|---|---|---|
| `manual:aberto` / `manual:fechado` | `livro.js` | cronômetro e HUD do manual |
| `fase:pausada` / `fase:retomada` | menu de pausa | cronômetro |
| `fase:sair-sem-salvar` | menu de pausa | HUD do manual |
| `fase:continuar` | resultado da fase | disponível para outros módulos |

---

## 15. Variáveis e funções globais (`window`)

`window.nivelAtual`, `window.faseAtual`, `window.usuarioProgressoId`, `window.Progressao`, `window.Estatisticas`, `window.mostrarTela`, `window.iniciarJogo`, `window.abrirFase`, `window.carregarFase`, `window.voltarMapa`, `window.mostrarToast`, `window.atualizarBloqueioNiveis`, `window.atualizarPontosMapa`, `window.CronometroFaseInfo`, `window.abrirPausaFase`.

Elas existem porque o HTML usa `onclick="..."` e porque os módulos conversam entre si.

---

## 16. Como adicionar uma fase nova

1. **Banco:** cadastre a fase, a música e as alternativas.
2. **`NIVEIS`:** ajuste `fases` e `tempo`, se for preciso.
3. **`MAPAS_NOTAS`:** crie a lista `{ tempo, x }` da fase. O `tempo` vem do arquivo MIDI e o `x` é a posição da nota na imagem da partitura.
4. **Mapa (HTML):** adicione o botão da fase com `onclick="abrirFase('nivel', numero)"`.
5. **Arquivos:** coloque a imagem da partitura e o áudio em `public/`, nos caminhos cadastrados no banco.

---

## 17. Fluxo resumido

```
Login/Cadastro → (Tutorial) → Dashboard → Dificuldade → Mapa → Fase
                                                              │
        ┌────────────── áudio toca → cronômetro inicia ◄──────┘
        ▼
  Responder ── acertou → registra pontos (localStorage + banco) → volta ao mapa
            └─ errou / tempo → Tente novamente → recarrega a fase
```
