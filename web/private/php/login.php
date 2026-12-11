<?php
header('Content-Type: application/json');

session_start();

function resposta($status, $mensagem) {
    echo json_encode([
        "status" => $status,
        "message" => $mensagem
    ]);
    exit;
}

try {
    require __DIR__ . "/conexao.php";
} catch (Throwable $erro) {
    resposta("error", "Erro ao conectar ao servidor!");
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    resposta("error", "Método inválido.");
}

$email = $_POST['email'] ?? '';
$senha = $_POST['senha'] ?? '';

if ($email == '' || $senha == '') {
    resposta("error", "Preencha todos os campos!");
}

try {
    $consulta = $pdo->prepare("SELECT * FROM usuarios WHERE email = ?");
    $consulta->execute([$email]);
    $usuario = $consulta->fetch();

    if (!$usuario) {
        resposta("error", "Usuário não encontrado!");
    }

    if (empty($usuario['senha_hash'])) {
        resposta("error", "Esta conta usa login com Google. Entre pelo botão do Google.");
    }

    if (!password_verify($senha, $usuario['senha_hash'])) {
        resposta("error", "Senha incorreta!");
    }

if (!in_array($usuario['email_verificado'] ?? false,
    [true, 't', 1, '1'], true)) {
    resposta("error", "Confirme seu e-mail antes de entrar.");
}

    $_SESSION['usuario_id'] = $usuario['id'];
    $_SESSION['nome'] = $usuario['nome'];

    resposta("success", "Login realizado com sucesso!");

} catch (PDOException $erro) {
    resposta("error", "Erro no servidor!");
}