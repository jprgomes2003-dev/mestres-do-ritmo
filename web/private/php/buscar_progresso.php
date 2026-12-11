<?php
session_start();
header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');

if (empty($_SESSION['usuario_id'])) {
    http_response_code(401);
    echo json_encode(['sucesso' => false, 'erro' => 'Usuário não está logado.'], JSON_UNESCAPED_UNICODE);
    exit;
}

require_once __DIR__ . '/conexao.php';

try {
    $sql = "
        SELECT f.id_nivel, f.ordem, pf.concluida, pf.pontuacao
        FROM public.fase f
        LEFT JOIN public.progresso_fase pf
          ON pf.id_fase = f.id AND pf.id_usuario = :usuario
        ORDER BY f.id_nivel, f.ordem
    ";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([':usuario' => (int) $_SESSION['usuario_id']]);
    $fases = [];
    foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $linha) {
        $nivel = (int) $linha['id_nivel'];
        $ordem = (int) $linha['ordem'];
        $fases[$nivel][$ordem] = [
            'concluida' => in_array($linha['concluida'], [true, 't', 1, '1'], true),
            'pontuacao' => (int) ($linha['pontuacao'] ?? 0)
        ];
    }
    echo json_encode(['sucesso' => true, 'fases' => $fases], JSON_UNESCAPED_UNICODE);
} catch (PDOException $e) {
    error_log('Erro ao buscar progresso: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['sucesso' => false, 'erro' => 'Erro ao consultar o progresso.'], JSON_UNESCAPED_UNICODE);
}
