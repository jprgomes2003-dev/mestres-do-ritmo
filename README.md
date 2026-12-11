🎼 Mestres do Ritmo

Jogo educativo web voltado ao ensino e à prática de teoria musical e percepção rítmica, desenvolvido como Trabalho de Conclusão de Curso (TCC).

🎯 Sobre o Projeto

O Mestres do Ritmo utiliza uma interface interativa com temática de orquestra (arquitetura SPA) para guiar o jogador por diferentes níveis de dificuldade e fases musicais, oferecendo feedback visual e sonoro em tempo real.

Funcionalidades Principais

• Autenticação Híbrida: Login e cadastro convencional via PHP/PostgreSQL e autenticação externa com contas Google via Firebase Authentication.
• Serviço de E-mail: Envio automatizado de mensagens transacionais (confirmação de e-mail) via SMTP com PHPMailer.
• Dashboard: Acompanhamento de desempenho e progresso do jogador.
• Progressão de Fases: Seleção de dificuldade e mapa de fases interativo.
• Gameplay Musical: Desafios práticos de ritmo e teoria musical.

🛠️ Tecnologias Utilizadas

• Frontend: HTML5, CSS3, JavaScript (arquitetura SPA)
• Backend: PHP
• Banco de Dados: PostgreSQL
• Autenticação Externa: Firebase Authentication (Login com Google)
• Envio de E-mails: PHPMailer (SMTP)
• Servidor Web: Apache

🎥 Demonstração

Assista ao vídeo do sistema em execução: Clique aqui para acessar no YouTube
https://youtu.be/3A4WIQYTQys?si=4-7fJgar7fSUsaa5

🚀 Como Executar o Projeto Localmente

1. Clone este repositório:bash
git clone https://github.com/SEU-USUARIO/mestres-do-ritmo.git
Use o código com cuidado.
2. Mova a pasta do projeto para o diretório do seu servidor local (ex.: htdocs no XAMPP ou www no WAMP).
3. Banco de Dados: Crie o banco de dados no PostgreSQL, execute o script SQL de criação das tabelas (disponível na pasta do projeto) e configure as credenciais de conexão no arquivo PHP correspondente.
4. Autenticação Google: Insira suas chaves de API do Firebase Authentication no arquivo de configuração do cliente para habilitar o login com Google.
5. Serviço de E-mail (SMTP): Configure o host SMTP, porta, endereço de e-mail e senha de aplicativo nas configurações do PHPMailer.
6. Inicie o servidor Apache (com as extensões pgsql/pdo_pgsql e openssl habilitadas no PHP) e acesse pelo navegador: http://localhost/nome-da-pasta.

👨‍💻 Autoria

Desenvolvido por João Pedro Rocha Gomes e Enzo Bittencourt Pedrosa como requisito para obtenção do grau de Sistemas de Informação — 2026.