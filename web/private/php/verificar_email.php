<?php
require __DIR__ . "/conexao.php";

$token = $_GET['token'] ?? '';
$ok = false;

// O token gerado no cadastro tem sempre 64 caracteres hexadecimais
if (is_string($token) && preg_match('/^[a-f0-9]{64}$/D', $token)) {
    try {
        $stmt = $pdo->prepare(
            "UPDATE public.usuarios
                SET email_verificado = TRUE, token_verificacao = NULL
              WHERE token_verificacao = ?
          RETURNING id"
        );
        $stmt->execute([$token]);
        $ok = ($stmt->fetchColumn() !== false);
    } catch (PDOException $e) {
        error_log("Erro ao verificar e-mail: " . $e->getMessage());
    }
}

header("Location: ../../public/index.html?email=" . ($ok ? "confirmado" : "erro"));
exit;
