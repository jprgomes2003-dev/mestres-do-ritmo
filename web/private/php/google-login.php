<?php
// Inicia a sessão e define a resposta em JSON
session_start();
header('Content-Type: application/json');

// Conexão com o banco de dados e validação do token do Firebase
require __DIR__ . "/conexao.php";
require_once __DIR__ . "/firebase_token.php";

// Lê os dados enviados pelo navegador
$dados = json_decode(file_get_contents("php://input"), true);

$idToken = $dados['id_token'] ?? null;

if (!$idToken || !is_string($idToken)) {
    echo json_encode(["status" => "error", "message" => "Dados inválidos"]);
    exit;
}

// RF04: o servidor NÃO confia no e-mail/UID enviados pelo navegador.
// Ele valida o ID token do Firebase e usa apenas os dados que estão dentro dele.
try {
    $claims = firebase_verificar_id_token($idToken);
} catch (Throwable $erro) {
    error_log("[RF04] Token Google rejeitado: " . $erro->getMessage());
    http_response_code(401);
    echo json_encode(["status" => "error", "message" => "Não foi possível validar o login com o Google."]);
    exit;
}

$google_id = $claims['sub'];
$email = $claims['email'] ?? null;

if (!$email || empty($claims['email_verified'])) {
    echo json_encode(["status" => "error", "message" => "Sua conta Google não tem e-mail verificado."]);
    exit;
}

try {
    // Procura o usuário pelo google_id ou pelo e-mail
    $consulta = $pdo->prepare("SELECT id, nome, google_id FROM usuarios WHERE google_id = ? OR email = ?");
    $consulta->execute([$google_id, $email]);
    $usuario = $consulta->fetch();

    if ($usuario) {
        // Vincula o google_id se ainda não estiver salvo. Como o Google já provou
        // que o e-mail é do usuário, a conta também passa a contar como verificada (RF02).
        if (empty($usuario['google_id'])) {
            $atualizar = $pdo->prepare(
                "UPDATE usuarios SET google_id = ?, email_verificado = TRUE, token_verificacao = NULL WHERE id = ?"
            );
            $atualizar->execute([$google_id, $usuario['id']]);
        }

        // Inicia a sessão do usuário (login)
        $_SESSION['usuario_id'] = $usuario['id'];
        $_SESSION['nome'] = $usuario['nome'];

        echo json_encode(["status" => "success"]);

    } else {
        // Novo usuário: guarda os dados (já validados) até ele escolher o username
        $_SESSION['google_temp'] = [
            "google_id" => $google_id,
            "email" => $email
        ];

        echo json_encode(["status" => "novo"]);
    }

} catch (Exception $erro) {
    error_log("[RF04] Erro no login Google: " . $erro->getMessage());
    echo json_encode(["status" => "error", "message" => "Erro interno"]);
}
