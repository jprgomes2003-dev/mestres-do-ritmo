<?php

session_start();

header('Content-Type: application/json');

$response = [
    "logado" => false,
    "precisa_username" => false,
    "tutorial_concluido" => false
];


// =====================================================
// VERIFICAR USUÁRIO LOGADO
// =====================================================

if (
    isset($_SESSION['usuario_id']) &&
    !empty($_SESSION['usuario_id'])
) {

    $response["logado"] = true;

    $response["nome"] =
        $_SESSION['nome'] ?? "";


    // =================================================
    // CONEXÃO COM POSTGRESQL
    // =================================================

    require_once __DIR__ . '/conexao.php';


    try {

        $sql = "
            SELECT tutorial_concluido
            FROM public.usuarios
            WHERE id = :id
        ";

        $stmt = $pdo->prepare($sql);

        $stmt->execute([
            ":id" => $_SESSION['usuario_id']
        ]);

        $usuario = $stmt->fetch(PDO::FETCH_ASSOC);


        if ($usuario) {

            // CORREÇÃO: o PDO com PostgreSQL devolve colunas boolean
            // como STRING "t"/"f" (não como true/false do PHP). Um
            // simples (bool) "f" vira `true`, porque em PHP qualquer
            // string não vazia diferente de "0" é truthy — inclusive
            // a letra "f". Isso fazia tutorial_concluido sempre dar
            // true, mesmo com "f" gravado no banco.
            $valor = $usuario["tutorial_concluido"];

            $response["tutorial_concluido"] =
                $valor === true
                || $valor === 't'
                || $valor === 1
                || $valor === '1';

        }

    } catch (PDOException $e) {

        error_log(
            "Erro ao verificar tutorial: " .
            $e->getMessage()
        );

        $response["tutorial_concluido"] = false;

    }

}


// =====================================================
// GOOGLE — USUÁRIO PRECISA ESCOLHER USERNAME
// =====================================================

if (isset($_SESSION['google_temp'])) {

    $response["precisa_username"] = true;

}


// =====================================================
// RETORNAR JSON
// =====================================================

echo json_encode($response);