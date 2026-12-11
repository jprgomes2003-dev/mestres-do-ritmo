<?php

session_start();

header('Content-Type: application/json');

$response = [
    "status" => "error"
];


// =====================================================
// VERIFICAR LOGIN
// =====================================================

if (
    !isset($_SESSION['usuario_id']) ||
    empty($_SESSION['usuario_id'])
) {

    $response["message"] = "Usuário não está logado.";

    echo json_encode($response);

    exit;
}


// =====================================================
// CONEXÃO
// =====================================================

require_once __DIR__ . '/conexao.php';


// =====================================================
// MARCAR TUTORIAL COMO CONCLUÍDO
// =====================================================

try {

    $sql = "
        UPDATE public.usuarios
        SET tutorial_concluido = TRUE
        WHERE id = :id
    ";

    $stmt = $pdo->prepare($sql);

    $stmt->execute([
        ":id" => $_SESSION['usuario_id']
    ]);


    if ($stmt->rowCount() > 0) {

        $response["status"] = "success";

        $response["message"] =
            "Tutorial marcado como concluído.";

    } else {

        $response["status"] = "success";

        $response["message"] =
            "Tutorial já estava concluído.";

    }


} catch (PDOException $e) {

    error_log(
        "Erro ao concluir tutorial: " .
        $e->getMessage()
    );

    $response["message"] =
        "Erro ao atualizar tutorial.";

}


echo json_encode($response);