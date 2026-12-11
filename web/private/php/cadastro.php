<?php
require __DIR__ . "/conexao.php";
require_once __DIR__ . "/email.php";

header('Content-Type: application/json');

function resposta($status, $message) {
    echo json_encode([
        "status" => $status,
        "message" => $message
    ]);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] == "POST") {

    $nome = trim($_POST['nome'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $senha = $_POST['senha'] ?? '';
    $confirmar_senha = $_POST['confirmar_senha'] ?? '';
    $data_nascimento = $_POST['data_nascimento'] ?? '';

    if (empty($nome) || empty($email) || empty($senha) || empty($confirmar_senha) || empty($data_nascimento)) {
        resposta("error", "Preencha todos os campos!");
    }

    if (strlen($senha) < 6) {
    resposta("error", "A senha deve ter pelo menos 6 caracteres!");
}

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        resposta("error", "E-mail inválido!");
    }

    if ($senha !== $confirmar_senha) {
        resposta("error", "Senhas não coincidem!");
    }

    try {
        $dataAtual = new DateTime();
        $dataNasc = new DateTime($data_nascimento);
    } catch (Exception $e) {
        resposta("error", "Data de nascimento inválida!");
    }

    if ($dataNasc > $dataAtual) {
        resposta("error", "Data de nascimento inválida!");
    }

    try {

        $sql = "SELECT id FROM usuarios WHERE email = ?";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$email]);

        if ($stmt->rowCount() > 0) {
            resposta("error", "Email já cadastrado!");
        }

        $sql = "SELECT id FROM usuarios WHERE nome = ?";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$nome]);

        if ($stmt->rowCount() > 0) {
            resposta("error", "Nome de usuário já existe!");
        }

        $senha_hash = password_hash($senha, PASSWORD_DEFAULT);

        // RF02: a conta nasce NÃO verificada, com um token aleatório de 64 caracteres
        $token = bin2hex(random_bytes(32));

        $sql = "INSERT INTO usuarios (nome, email, senha_hash, data_nascimento, email_verificado, token_verificacao)
                VALUES (?, ?, ?, ?, FALSE, ?)
                RETURNING id";

        $stmt = $pdo->prepare($sql);
        $stmt->execute([$nome, $email, $senha_hash, $data_nascimento, $token]);
        $idCriado = $stmt->fetchColumn();

        // Se o e-mail não puder ser enviado, desfaz o cadastro para o usuário tentar de novo
        if (!enviar_email_confirmacao($email, $nome, $token)) {
            $pdo->prepare("DELETE FROM usuarios WHERE id = ?")->execute([$idCriado]);
            resposta("error", "Não foi possível enviar o e-mail de confirmação. Tente novamente em instantes.");
        }

        resposta("success", "Cadastro realizado! Enviamos um link de confirmação para o seu e-mail.");

    } catch (PDOException $e) {
        error_log("Erro ao cadastrar: " . $e->getMessage());
        resposta("error", "Erro ao cadastrar!");
    }
}
