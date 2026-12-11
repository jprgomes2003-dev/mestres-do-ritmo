# Mestres do Ritmo — Pasta `public`

A pasta `public/` guarda tudo o que o navegador carrega: a página do jogo, os estilos, as imagens, as partituras e as músicas. Não há lógica de servidor aqui. O JavaScript fica em `private/javascript/` e o PHP em `private/php/`.

---

## 1. Onde ela fica no projeto

Pelos caminhos usados no código (`../public/...`, `../private/...` e o `vendor/` do Composer), a estrutura esperada é:

```
game-music/                  ← raiz do projeto (pasta no htdocs do XAMPP)
├── .env                     ← senhas e configurações (não vai para o GitHub)
├── vendor/                  ← bibliotecas do Composer (PHPMailer, phpdotenv)
└── web/
    ├── public/              ← ESTA PASTA
    └── private/
        ├── javascript/      ← home.js, progresso.js, mapa.js, livro.js
        └── php/             ← scripts do back-end
```

Para abrir o jogo com o XAMPP ligado (ajuste o nome da pasta ao seu projeto):

```
http://localhost/game-music/web/public/index.html
```

---

## 2. Estrutura da pasta

```
public/
├── index.html               ← única página do jogo (SPA)
├── assets/
│   ├── style.css            ← estilos gerais (~7.000 linhas)
│   ├── game.css             ← estilos do jogo (~2.200 linhas)
│   └── cores.css            ← só um comentário com a paleta de cores
├── img/                     ← logo, personagens, mapas, fundos e figuras (37 MB)
│   └── partituras/          ← SVG do tutorial (e uma cópia antiga da fase 1)
├── partituras/              ← imagens das partituras de cada fase (28 MB)
│   ├── iniciante/           ← fase_01.png … fase_05.png
│   ├── intermediario/       ← fase_01.png … fase_05.png
│   └── avancado/            ← fase_final.png
├── musicas/                 ← áudio de cada fase (2,7 MB)
│   ├── iniciante/           ← fase_01 … fase_05 (.mp3 e .mid)
│   ├── intermediario/       ← fase_01 … fase_05 (.mp3 e .mid)
│   └── avancado/            ← fase_final (.mp3 e .mid)
└── dist/                    ← cópias antigas do index.html (veja a seção 8)
```

---

## 3. `index.html`

É a única página do jogo. Todas as telas ficam dentro dela, e o `home.js` mostra uma de cada vez.

### O que ela carrega

| Tipo | Origem |
|---|---|
| Bootstrap 5.3.3 (CSS e JS) | CDN (jsDelivr) |
| Bootstrap Icons 1.11.3 | CDN (jsDelivr) |
| Fontes **Cinzel** e **EB Garamond** | Google Fonts |
| Firebase (`app` e `auth`, versão 10.12.2, modo compat) | CDN (gstatic) |
| `assets/style.css` e `assets/game.css` | Esta pasta |
| `progresso.js`, `mapa.js`, `livro.js` e `home.js` | `../private/javascript/` |

> O jogo depende da internet para carregar o Bootstrap, as fontes e o Firebase. Sem internet, a página abre sem estilo e o login com Google não funciona.

### Telas e elementos principais

| Id | O que é |
|---|---|
| `telaInicial` | Logo e botão **Jogar** |
| `dashboard` | Boas-vindas, partidas, pontuação, **Jogar** e **Como Jogar** |
| `telaDificuldade` | Escolha entre Iniciante, Intermediário e Avançado |
| `telaMapaIniciante`, `telaMapaIntermediario`, `telaMapaAvancado` | Mapas com os botões de fase |
| `telaFase` | Partitura, áudio, alternativas, cronômetro e **Responder** |
| `tutorialModal` | Tutorial do Maestro Valentim (5 etapas) |
| `loginModal` | Login e cadastro |
| `modalPerfil` | Edição do perfil |
| `popupUsername` | Escolha do nome no primeiro login com Google |
| `livroOverlay` | Manual do Maestro |
| `pausaFaseOverlay` | Menu de pausa da fase |

### Caminhos relativos

Os links usam `../public/...` e `../private/...`. Isso funciona porque `public/` e `private/` ficam lado a lado dentro da pasta `web/`. Se você mover o `index.html` ou as pastas, esses caminhos quebram.

---

## 4. `assets/` (estilos)

| Arquivo | Conteúdo |
|---|---|
| `style.css` | Estilo geral, com a identidade visual. Usa as variáveis `--font-display` e `--font-body` (fontes Cinzel e EB Garamond) |
| `game.css` | Estilo do jogo: dashboard, mapas, tela da fase, tutorial, pausa, resultado e ajustes para telas menores (28 regras `@media`) |
| `cores.css` | Contém só um comentário com a paleta de cores. **Não é carregado** pelo `index.html` |

Os fundos são aplicados pelo CSS, e as imagens do `index.html` entram pelas tags `<img>`.

---

## 5. `img/` (imagens do jogo)

| Grupo | Arquivos |
|---|---|
| Logo e personagens | `logo.png`, `maestro.png`, `maestro_valentim_sorrindo_batuta.png`, `valentim.png`, `batuta.png` |
| Mapas das fases | `mapa-iniciante.png`, `mapa-intermediário.png`, `avancado-mapa.png` |
| Fundos | `fundo.jpg`, `fundo-dash.jpg`, `fundo-dificuldade.jpg`, `fundo-fase.jpg`, `fundo-livro.png`, `fundo-jogo.jpg`, `fundo-tela.jpg`, `papel.png`, `pergaminho.png` |
| Manual do Maestro | `livro.png`, `livro-fundo.png`, `livro-tutorial.png`, `figuras.png`, `compassos.png` |
| Tutorial | `tutorial.png`, `icone-tutorial.png`, `partituras/tutorial-exemplo-sem-formula.svg` |
| Outros | `alto-falante.png`, `partida.png`, `logo-removebg-preview(1).png` |

Quem usa o quê:
- **`index.html`:** `logo.png`, `maestro.png`, `maestro_valentim_sorrindo_batuta.png`, os três mapas e o SVG do tutorial.
- **CSS:** `fundo.jpg`, `fundo-dash.jpg`, `fundo-dificuldade.jpg`, `fundo-fase.jpg` e `fundo-livro.png`.
- **Os demais** não aparecem no `index.html` nem nos CSS. Podem ser usados pelo `livro.js` e pelo `mapa.js`, que não foram analisados, ou estar sem uso. Confirme antes de apagar qualquer um.

---

## 6. `partituras/` e `musicas/` (conteúdo das fases)

Cada fase tem uma partitura em PNG e um áudio em MP3.

| Nível | Fases | Partitura | Áudio |
|---|---|---|---|
| Iniciante | 5 | `partituras/iniciante/fase_01.png` … `fase_05.png` | `musicas/iniciante/fase_01.mp3` … `fase_05.mp3` |
| Intermediário | 5 | `partituras/intermediario/fase_01.png` … `fase_05.png` | `musicas/intermediario/fase_01.mp3` … `fase_05.mp3` |
| Avançado | 1 | `partituras/avancado/fase_final.png` | `musicas/avancado/fase_final.mp3` |

- Todas as partituras têm **2032 × 774 pixels**. O mapa de notas do `home.js` usa as posições em pixels dessa imagem original, então a imagem de uma fase não pode mudar de tamanho sem refazer o mapa.
- Os arquivos **`.mid`** (MIDI) **não são tocados pelo jogo**. Servem de fonte dos tempos das notas, usados para montar o mapa de notas que sincroniza a partitura com o áudio.
- No banco de dados, os campos `partitura` e `audio` guardam o caminho **relativo a `public/`** (por exemplo `partituras/iniciante/fase_01.png`). O JavaScript acrescenta `../public/` na frente.

---

## 7. Como adicionar uma fase nova

1. **Partitura:** exporte a imagem em 2032 × 774 px e salve em `partituras/<nivel>/`.
2. **Áudio:** exporte o MP3 em `musicas/<nivel>/`. Guarde também o `.mid`, pois dele sai o mapa de notas.
3. **Banco:** cadastre a fase, a música e as alternativas, com os caminhos relativos a `public/` (veja o `README_PHP.md`).
4. **Mapa de notas:** crie a lista `{ tempo, x }` em `MAPAS_NOTAS`, no `home.js`.
5. **Mapa de fases:** adicione o botão da fase no `index.html`, em `telaMapa<Nivel>`, com `onclick="abrirFase('nivel', numero)"`.

Padrão de nomes: `fase_01`, `fase_02`… e `fase_final` para o desafio do Avançado.

---

## 8. Pontos de atenção

**Para a apresentação**
- **Internet:** Bootstrap, fontes e Firebase vêm da internet. Teste o jogo na rede do local e tenha um roteador de celular como plano B.
- **Peso:** a pasta tem cerca de 68 MB. Cada partitura e cada imagem grande pesa de 2 a 3 MB, e uma fase carrega várias delas. Em uma rede lenta, a primeira abertura pode demorar.

**Organização**
- **`dist/`:** `dist/index.html` é idêntico ao `index.html`, `dist/dist/index.html` é uma versão antiga com comentários diferentes, e `dist/mapa.html` está vazio. Pode ser apagada.
- **`cores.css`:** só tem um comentário e não é usado.
- **`img/partituras/iniciante/fase_01.png`:** parece uma cópia antiga. As partituras em uso estão em `partituras/` (na raiz de `public/`).
- **Nomes:** os MIDI do Intermediário usam hífen (`fase-01.mid`), e os MP3 usam sublinhado (`fase_01.mp3`). No Iniciante, o primeiro MIDI é `Fase_01.mid`, com F maiúsculo. Isso não atrapalha o jogo, mas vale padronizar.
- **Acentos e parênteses:** `mapa-intermediário.png` tem acento (no zip aparece como `mapa-intermedi#U00e1rio.png`), e `logo-removebg-preview(1).png` tem parênteses. Em servidores Linux e em deploys, nomes assim costumam dar erro. O mais seguro é renomear para `mapa-intermediario.png` e atualizar o `index.html`.

**Possíveis melhorias**
- Comprimir as imagens (por exemplo para WebP) para o jogo carregar mais rápido.
- Apagar o que não é usado, depois de confirmar nos scripts do `private/javascript/`.