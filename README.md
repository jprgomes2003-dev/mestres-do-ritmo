# 🎼 Mestres do Ritmo

Jogo educativo web para apoiar a aprendizagem da **percepção de compasso rítmico**, desenvolvido como Trabalho de Graduação (TG) do curso de Sistemas de Informação da Universidade de Taubaté (Unitau).

## 🎯 Sobre o projeto

O Mestres do Ritmo é um **quiz musical** com interface temática de orquestra e arquitetura SPA (uma única página). O jogador ouve um trecho musical, analisa a partitura e escolhe a **fórmula de compasso** correta (2/4, 3/4, 4/4, 6/8, 12/8 e outras), dentro de um tempo limite.

### Funcionalidades

- **Três níveis de dificuldade:** Iniciante e Intermediário (5 fases cada) e Avançado (desafio final), com mapa de fases interativo.
- **Partida:** partitura sincronizada com o áudio, alternativas de resposta e cronômetro.
- **Pontuação e progressão:** 100 pontos para acertos em até 30 s e 50 depois disso; os níveis são liberados por pontos.
- **Apoio ao jogador:** tutorial com o Maestro Valentim e Manual do Maestro, que pausa o cronômetro por até 15 s.
- **Dashboard:** partidas jogadas e pontuação acumulada.
- **Autenticação híbrida:** cadastro e login com e-mail e senha (PHP/PostgreSQL) ou com conta Google (Firebase Authentication). O servidor valida o token do Firebase.
- **Confirmação de e-mail:** o cadastro envia um link de confirmação via SMTP (PHPMailer).

## 🛠️ Tecnologias

| Camada | Tecnologias |
|---|---|
| Front-end | HTML5, CSS3, JavaScript, Bootstrap 5 e Bootstrap Icons |
| Back-end | PHP (PDO), sessões PHP |
| Banco de dados | PostgreSQL |
| Autenticação externa | Firebase Authentication (login com Google) |
| E-mail | PHPMailer (SMTP) |
| Dependências PHP | Composer (PHPMailer e phpdotenv) |
| Servidor | Apache (XAMPP) |
| Material musical | Composições próprias, feitas no MuseScore |

## 🎥 Demonstração

[Assista ao sistema em execução no YouTube](https://youtu.be/3A4WIQYTQys)

## 📁 Estrutura do projeto

```
game-music/
├── .env.example          ← modelo das configurações (copie para .env)
├── composer.json         ← dependências PHP
├── database/
│   └── banco.sql         ← criação das tabelas
└── web/
    ├── public/           ← página, estilos, imagens, partituras e músicas
    └── private/
        ├── javascript/   ← lógica do jogo
        └── php/          ← endpoints do back-end
```

Documentação detalhada em `docs/`: `README_JavaScript.md`, `README_PHP.md` e `README_public.md`.

## 🚀 Como executar localmente

### Requisitos

- Apache e PHP 8 ou superior, com as extensões `pdo_pgsql`, `openssl`, `mbstring` e (de preferência) `curl`
- PostgreSQL
- Composer
- Um projeto no Firebase com o login Google ativado
- Uma conta de e-mail com SMTP (por exemplo, uma senha de app do Gmail)

### Passo a passo

1. **Clone o repositório** dentro da pasta do servidor (por exemplo, `htdocs` do XAMPP):

   ```bash
   git clone https://github.com/SEU-USUARIO/mestres-do-ritmo.git game-music
   cd game-music
   ```

2. **Instale as dependências PHP:**

   ```bash
   composer install
   ```

3. **Crie o banco de dados** no PostgreSQL e execute o script `database/banco.sql`. Depois cadastre os níveis, as fases, as músicas, os compassos e as alternativas (veja `docs/README_PHP.md`).

4. **Configure o `.env`:** copie o modelo e preencha com os seus dados.

   ```bash
   cp .env.example .env
   ```

   Principais variáveis: `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASS`, `APP_URL`, `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`, `SMTP_PORT`, `SMTP_SECURE` e `SMTP_FROM`.

5. **Configure o Firebase:**
   - No `web/private/javascript/home.js`, troque o objeto de configuração do Firebase pelo do seu projeto.
   - No `web/private/php/firebase_token.php`, ajuste `FIREBASE_PROJECT_ID` para o ID do seu projeto.
   - No console do Firebase, autorize o domínio (por exemplo, `localhost`) na lista de domínios do login.

6. **Inicie o Apache e o PostgreSQL** e abra no navegador:

   ```
   http://localhost/game-music/web/public/index.html
   ```

> O jogo carrega Bootstrap, fontes e Firebase pela internet. Sem conexão, a página perde o estilo e o login com Google não funciona.

## ⚠️ Limitações

- Versão alfa: os testes foram internos e verificaram o **funcionamento** do sistema, não a eficácia pedagógica.
- O conteúdo se concentra na identificação de fórmulas de compasso, e o jogo foi feito para a web.

## 👨‍💻 Autoria

Desenvolvido por **Enzo Bittencourt Pedrosa** e **João Pedro Rocha Gomes**, como requisito para a obtenção do grau de Bacharel em Sistemas de Informação pela Universidade de Taubaté (Unitau), em 2026.

Orientador: Prof. Dr. Luis Fernando de Almeida.
