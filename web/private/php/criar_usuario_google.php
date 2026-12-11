<?php
session_start();
header('Content-Type: application/json');
require __DIR__ . "/conexao.php";

// VERIFICA SE EXISTE SESSÃO TEMP DO GOOGLE (criada só após validar o token no google-login.php)
if (!isset($_SESSION['google_temp'])) {
    echo json_encode([
        "status" => "error",
        "message" => "Sessão inválida"
    ]);
    exit;
}

// DADOS DO FRONT
$data = json_decode(file_get_contents("php://input"), true);
$nome = trim($data['nome'] ?? '');

if (!$nome) {
    echo json_encode([
        "status" => "error",
        "message" => "Nome obrigatório"
    ]);
    exit;
}

if (mb_strlen($nome) > 100) {
    echo json_encode([
        "status" => "error",
        "message" => "O nome deve ter no máximo 100 caracteres"
    ]);
    exit;
}

// DADOS DA SESSÃO TEMP
$google_id = $_SESSION['google_temp']['google_id'];
$email = $_SESSION['google_temp']['email'];

try {
    // VERIFICA SE EMAIL JÁ EXISTE
    $check = $pdo->prepare("SELECT id FROM usuarios WHERE email = ?");
    $check->execute([$email]);

    if ($check->rowCount() > 0) {
        echo json_encode([
            "status" => "error",
            "message" => "Email já cadastrado"
        ]);
        exit;
    }

    // VERIFICA SE O NOME DE USUÁRIO JÁ EXISTE (a coluna nome é única)
    $checkNome = $pdo->prepare("SELECT id FROM usuarios WHERE nome = ?");
    $checkNome->execute([$nome]);

    if ($checkNome->rowCount() > 0) {
        echo json_encode([
            "status" => "error",
            "message" => "Esse nome de usuário já está em uso. Escolha outro."
        ]);
        exit;
    }

    // INSERE NOVO USUÁRIO (e-mail já verificado pelo Google)
    $sql = "INSERT INTO usuarios (nome, email, google_id, email_verificado)
            VALUES (?, ?, ?, TRUE)
            RETURNING id";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([$nome, $email, $google_id]);

    $idCriado = $stmt->fetchColumn();

    // CRIA SESSÃO REAL
    $_SESSION['usuario_id'] = $idCriado;
    $_SESSION['nome'] = $nome;

    // LIMPA SESSÃO TEMP
    unset($_SESSION['google_temp']);

    echo json_encode([
        "status" => "success"
    ]);

} catch (Exception $e) {
    error_log("[RF04] Erro ao criar usuário Google: " . $e->getMessage());
    echo json_encode([
        "status" => "error",
        "message" => "Erro ao criar usuário"
    ]);
}
