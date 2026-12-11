# Mestres do Ritmo — Guia do PHP

Este documento descreve o back-end do projeto, com base nos arquivos da pasta `private/php/`.

O back-end é um conjunto de scripts PHP simples. Cada script atende a uma ação do front-end (`home.js`) e responde em **JSON**. O banco é o **PostgreSQL**, acessado com **PDO**, em um servidor local XAMPP (Apache + PHP). O usuário fica logado por **sessão PHP**.

---

## 1. Visão geral

```
Navegador (home.js / progresso.js)
        │  fetch() com FormData ou JSON
        ▼
private/php/*.php ──► conexao.php ($pdo) ──► PostgreSQL
        │
        ├──► sessão PHP ($_SESSION)
        ├──► Firebase (valida o token do login Google)
        └──► SMTP (PHPMailer: e-mail de confirmação)
```

Pontos gerais:
- Todas as consultas usam **consultas preparadas** (`?` ou `:nome`), o que protege contra injeção de SQL.
- Erros de banco vão para o `error_log`; o navegador recebe só uma mensagem genérica.
- A sessão guarda `usuario_id`, `nome` e, durante o primeiro login com Google, `google_temp`.

---

## 2. Configuração

### `conexao.php`

- Carrega o `vendor/autoload.php` (Composer) e o **phpdotenv**, que lê o arquivo `.env`.
- Conecta ao PostgreSQL com PDO, em modo de exceções, com `FETCH_ASSOC` como padrão e codificação UTF-8.
- Se a conexão falhar, responde **500** com uma mensagem genérica.

### Variáveis do `.env`

Não coloque o `.env` no GitHub.

| Variável | Uso |
|---|---|
| `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASS` | Conexão com o PostgreSQL |
| `APP_URL` | Endereço do site, usado no link do e-mail de confirmação |
| `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` | Servidor e conta de e-mail (obrigatórios para o cadastro) |
| `SMTP_PORT`, `SMTP_SECURE`, `SMTP_FROM` | Porta (padrão 587), `tls` ou `ssl`, e remetente |
| `CURL_CA_BUNDLE` | Opcional: certificado para o cURL, útil no Windows/XAMPP |

### Dependências

- **PHPMailer** e **phpdotenv**, instalados pelo Composer.
- Extensões PHP: `pdo_pgsql`, `openssl` e, de preferência, `curl`.

---

## 3. Endpoints

| Arquivo | Método | Login? | Para que serve |
|---|---|---|---|
| `check-auth.php` | GET | — | Diz se há usuário logado e se o tutorial foi concluído |
| `login.php` | POST (form) | — | Login com e-mail e senha |
| `cadastro.php` | POST (form) | — | Cadastro e envio do e-mail de confirmação |
| `verificar_email.php` | GET | — | Confirma o e-mail pelo link recebido |
| `google-login.php` | POST (JSON) | — | Login com Google, validando o token no servidor |
| `criar_usuario_google.php` | POST (JSON) | sessão temporária | Cria a conta Google com o nome escolhido |
| `logout.php` | GET | — | Encerra a sessão |
| `get_usuario.php` | GET | sim | Dados do perfil |
| `atualizar_usuario.php` | POST (JSON) | sim | Troca nome e/ou senha |
| `marcar-tutorial-concluido.php` | POST | sim | Marca o tutorial como concluído |
| `buscar_fase.php` | GET | — | Dados completos de uma fase |
| `salvar_progresso.php` | POST (JSON) | sim | Grava a conclusão de uma fase |
| `buscar_progresso.php` | GET | sim | Lista o progresso do usuário em todas as fases |

### Arquivos auxiliares

- `email.php`: função `enviar_email_confirmacao()`, usada pelo cadastro.
- `firebase_token.php`: função `firebase_verificar_id_token()`, usada pelo login Google.

### Arquivos que não são usados pelo `home.js`

- `home.php`: página de boas-vindas antiga, que exige sessão.
- `verificar_usuario.php`: consulta se existe usuário com um `google_id`. O fluxo atual do Google não o chama.
- `buscar_fase_integrado.php`: versão antiga do `buscar_fase.php`, fixa no nível 1 (Iniciante), que busca só por `fase`. Quem usa o JavaScript atual é o `buscar_fase.php`.

Se não forem mais necessários, podem ser removidos do projeto.

---

## 4. Autenticação e conta

### Cadastro com e-mail (`cadastro.php`)

1. Valida: campos preenchidos, senha com no mínimo 6 caracteres, e-mail válido, senhas iguais e data de nascimento válida e não futura.
2. Confere se o **e-mail** e o **nome** ainda não existem.
3. Guarda a senha com `password_hash()`.
4. Cria a conta como **não verificada**, com um token aleatório de 64 caracteres (`random_bytes`).
5. Envia o e-mail de confirmação (`email.php`, via PHPMailer). **Se o envio falhar, a conta é apagada**, para a pessoa tentar de novo.

### Confirmação do e-mail (`verificar_email.php`)

Recebe `?token=...`, aceita só 64 caracteres hexadecimais, marca `email_verificado = TRUE`, apaga o token e redireciona para `index.html?email=confirmado` (ou `?email=erro`).

### Login com e-mail e senha (`login.php`)

- Confere se o usuário existe, se a conta tem senha (contas só do Google não têm), `password_verify()` e se o **e-mail foi confirmado**.
- Em caso de sucesso, grava `usuario_id` e `nome` na sessão.

### Login com Google (`google-login.php` + `firebase_token.php`)

O navegador envia o `id_token` do Firebase. O servidor **não confia** no e-mail nem no `google_id` que vêm junto: valida o token e usa só os dados que estão dentro dele.

O `firebase_token.php` confere:
- assinatura RS256, com as chaves públicas do Google (em cache de 1 hora);
- projeto (`aud`) e emissor (`iss`);
- validade (`exp`) e data de emissão (`iat`);
- provedor de login `google.com`.

Depois:
- se o usuário já existe (por `google_id` ou e-mail), faz login e vincula o `google_id` se faltar; a conta passa a contar como verificada;
- se não existe, guarda `google_id` e e-mail em `$_SESSION['google_temp']` e responde `status: "novo"`.

### Criar conta Google (`criar_usuario_google.php`)

Só funciona se existir `google_temp` na sessão (criada depois de o token ser validado). Valida o nome (obrigatório, até 100 caracteres, único) e cria o usuário, com o e-mail já verificado. Depois cria a sessão real e apaga `google_temp`.

### Verificar sessão (`check-auth.php`)

Devolve:

```json
{ "logado": true, "nome": "Maria", "tutorial_concluido": false, "precisa_username": false }
```

`tutorial_concluido` é lido do banco. O código trata o booleano do PostgreSQL (`"t"`/`"f"`) para não dar resultado errado.

### Perfil

- `get_usuario.php`: devolve `nome`, `email`, `data_nascimento` e `tem_senha` (sem expor o hash).
- `atualizar_usuario.php`: troca a senha (exige a senha atual, se a conta tiver senha; mínimo de 6 caracteres) e/ou o nome.
- `marcar-tutorial-concluido.php`: define `tutorial_concluido = TRUE`.

---

## 5. Fases e jogo

### `buscar_fase.php`

```
GET buscar_fase.php?nivel=medio&fase=3
```

| Parâmetro | Valores |
|---|---|
| `nivel` | `facil` (1), `medio` (2), `dificil` (3). Padrão: `facil` |
| `fase` | número da fase dentro do nível |

Passo a passo:
1. Valida os parâmetros (400 se forem inválidos).
2. Busca a fase, a **primeira música** dela (`ORDER BY m.ordem LIMIT 1`) e o compasso correto, juntando `fase`, `musica` e `compasso` (404 se não existir).
3. Busca as alternativas:
   - **Iniciante e Intermediário:** as da tabela `alternativa`, ligadas à música.
   - **Avançado:** reaproveita as do **Intermediário** (compassos distintos); se o compasso correto não estiver na lista, ele é acrescentado.
4. Responde com `fase`, `musica` e `alternativas`.

Exemplo de resposta (valores ilustrativos):

```json
{
  "sucesso": true,
  "fase": { "id": 7, "nivel": 2, "nome": "...", "ordem": 1, "tempo_limite": 70, "pontuacao_maxima": 100 },
  "musica": {
    "id": 7, "nome": "...", "enunciado": "...",
    "partitura": "caminho/da/partitura.png", "audio": "caminho/do/audio.mp3",
    "compasso_correto": "6/8", "id_compasso_correto": 4
  },
  "alternativas": [ { "id": 1, "id_compasso": 1, "formula": "2/4" } ]
}
```

Erros: **400** (parâmetro inválido), **404** (fase não encontrada) e **500** (erro de banco).

### `salvar_progresso.php`

Entrada (JSON):

```json
{ "id_fase": 7, "pontuacao": 100, "tempo_gasto": 24 }
```

Regras:
- exige login (**401**) e método POST (**405**);
- `pontuacao` só pode ser **50 ou 100**, e `tempo_gasto` não pode ser negativo (**400**);
- a fase precisa existir no banco (**404**);
- o nível e a ordem vêm do banco, nunca do navegador.

O `INSERT ... ON CONFLICT (id_usuario, id_fase) DO UPDATE` guarda sempre a **melhor** pontuação:
- a pontuação só sobe (`GREATEST`);
- se a pontuação for igual, vale o **menor** tempo gasto;
- `data_conclusao` só é atualizada quando o resultado melhora.

### `buscar_progresso.php`

Devolve, por nível e ordem da fase, se está concluída e qual a pontuação:

```json
{ "sucesso": true, "fases": { "1": { "1": { "concluida": true, "pontuacao": 100 } } } }
```

Usa `LEFT JOIN`, então fases ainda não jogadas aparecem como `concluida: false` e `pontuacao: 0`. A resposta não é guardada em cache.

---

## 6. Banco de dados

Tabelas usadas pelo código (schema `public`):

| Tabela | Campos principais |
|---|---|
| `usuarios` | `id`, `nome` (único), `email` (único), `senha_hash`, `google_id`, `data_nascimento`, `email_verificado`, `token_verificacao`, `tutorial_concluido` |
| `nivel` | `id`, `nome` |
| `fase` | `id`, `id_nivel`, `nome`, `ordem`, `tempo_limite`, `pontuacao_maxima` |
| `musica` | `id`, `id_fase`, `id_compasso`, `nome`, `enunciado`, `ordem`, `audio`, `partitura` |
| `compasso` | `id`, `formula` |
| `alternativa` | `id`, `id_musica`, `id_compasso` |
| `progresso_fase` | `id_usuario`, `id_fase` (par único), `concluida`, `pontuacao`, `tempo_gasto`, `data_conclusao` |

> **Atenção:** no código, a tabela de jogadores se chama **`usuarios`** (plural), e tem as colunas `email_verificado` e `token_verificacao`. No MER do TG, ela aparece como `USUARIO`, sem essas duas colunas. Se a banca comparar, vale atualizar o MER ou explicar a diferença.

Relacionamentos: `nivel` 1─n `fase` 1─1 `musica` n─1 `compasso`; `musica` 1─n `alternativa`; `usuarios` 1─n `progresso_fase` n─1 `fase`.

---

## 7. Segurança: o que já está feito

- **Senhas** guardadas com `password_hash()` e conferidas com `password_verify()`.
- **Login com Google** validado no servidor: assinatura, projeto, emissor, validade e provedor. O `google_id` e o e-mail enviados pelo navegador são ignorados.
- **E-mail confirmado** antes do login normal (token aleatório de 64 caracteres).
- **Consultas preparadas** em todo o SQL.
- **Sessão PHP** para o usuário logado; `logout.php` apaga os dados e o cookie.
- **Progresso**: o servidor só aceita 50 ou 100 pontos, confere se a fase existe e nunca baixa a pontuação já salva.
- **Segredos** (banco e SMTP) fora do código, no `.env`.

### Limitações conhecidas (para dizer com honestidade)

- **A correção da resposta é feita no navegador.** O `buscar_fase.php` envia o compasso correto ao front, e o `salvar_progresso.php` aceita 50 ou 100 pontos sem conferir a resposta. Quem alterasse a requisição poderia registrar pontos sem acertar. Em um sistema real, o servidor receberia a alternativa escolhida e faria a correção.
- **`atualizar_usuario.php`** não valida o tamanho do nome nem avisa quando o nome já existe; nesse caso o banco recusa e o usuário vê só "Erro interno".
- **Sem proteção extra contra tentativas de senha**, como limite de tentativas no login.
- **`tempo_limite` e `pontuacao_maxima`** existem no banco e vão no JSON, mas o `home.js` usa os valores definidos no próprio JavaScript (`NIVEIS` e constantes de pontuação).

---

## 8. Como adicionar uma fase nova

Exemplo para o Avançado, fase 1 (ajuste ids, nomes e caminhos):

```sql
INSERT INTO public.fase (id_nivel, nome, ordem, tempo_limite, pontuacao_maxima)
VALUES (3, 'Desafio Final', 1, 60, 100);

INSERT INTO public.musica (id_fase, id_compasso, nome, enunciado, ordem, audio, partitura)
VALUES (
  (SELECT id FROM public.fase WHERE id_nivel = 3 AND ordem = 1),
  (SELECT id FROM public.compasso WHERE formula = '12/8'),
  'Desafio Final',
  'Observe a partitura e identifique a fórmula de compasso utilizada.',
  1,
  'caminho/do/audio.mp3',
  'caminho/da/partitura.png'
);
```

- Iniciante e Intermediário: cadastre também as linhas de `alternativa` da música.
- Avançado: não precisa de `alternativa`, porque o PHP reaproveita as do Intermediário.
- Os caminhos de `audio` e `partitura` ficam relativos à pasta `public/`.
- No JavaScript, falta o mapa de notas da fase em `MAPAS_NOTAS`.

---

## 9. Testando sem o jogo

Com o XAMPP e o PostgreSQL ligados:

```
http://localhost/<pasta-do-projeto>/private/php/buscar_fase.php?nivel=facil&fase=1
http://localhost/<pasta-do-projeto>/private/php/check-auth.php
```

- `buscar_fase.php` deve devolver `"sucesso": true`.
- `check-auth.php` deve devolver `"logado": false` se você não estiver logado.
- `salvar_progresso.php` e `buscar_progresso.php` só respondem com sessão ativa (senão, **401**). Teste-os pelo próprio jogo, depois de entrar.
- Se `conexao.php` falhar, confira o `.env` e se a extensão `pdo_pgsql` está ativa no `php.ini`.

---

## 10. Resumo para a apresentação

- O PHP recebe pedidos do JavaScript e responde em JSON, conversando com o PostgreSQL por PDO e consultas preparadas.
- Cadastro com confirmação por e-mail (PHPMailer), senhas com `password_hash` e login Google validado no servidor.
- O `buscar_fase.php` entrega a fase completa; o `salvar_progresso.php` guarda a melhor pontuação de cada fase.
- Limitação reconhecida: a correção da resposta é feita no navegador, o que é aceitável num protótipo de TG.
