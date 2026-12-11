<?php
session_start();
header('Content-Type: application/json; charset=UTF-8');

if (empty($_SESSION['usuario_id'])) {
    http_response_code(401);
    echo json_encode(['sucesso' => false, 'erro' => 'Usuário não está logado.'], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['sucesso' => false, 'erro' => 'Método não permitido.'], JSON_UNESCAPED_UNICODE);
    exit;
}

$dados = json_decode(file_get_contents('php://input'), true);
$idFase = filter_var($dados['id_fase'] ?? null, FILTER_VALIDATE_INT);
$pontuacao = filter_var($dados['pontuacao'] ?? null, FILTER_VALIDATE_INT);
$tempoGasto = filter_var($dados['tempo_gasto'] ?? null, FILTER_VALIDATE_INT);

if (!$idFase || $pontuacao === false || !in_array($pontuacao, [50, 100], true) || $tempoGasto === false || $tempoGasto < 0) {
    http_response_code(400);
    echo json_encode(['sucesso' => false, 'erro' => 'Dados de progresso inválidos.'], JSON_UNESCAPED_UNICODE);
    exit;
}

require_once __DIR__ . '/conexao.php';

try {
    // A fase precisa existir. O nível e a ordem são obtidos do banco,
    // nunca confiando em valores enviados pelo navegador.
    $verificar = $pdo->prepare('SELECT id FROM public.fase WHERE id = :fase');
    $verificar->execute([':fase' => $idFase]);
    if (!$verificar->fetchColumn()) {
        http_response_code(404);
        echo json_encode(['sucesso' => false, 'erro' => 'Fase não encontrada.'], JSON_UNESCAPED_UNICODE);
        exit;
    }

    $sql = "
        INSERT INTO public.progresso_fase
            (id_usuario, id_fase, concluida, pontuacao, tempo_gasto, data_conclusao)
        VALUES
            (:usuario, :fase, TRUE, :pontuacao, :tempo, CURRENT_TIMESTAMP)
        ON CONFLICT (id_usuario, id_fase) DO UPDATE SET
            concluida = TRUE,
            pontuacao = GREATEST(public.progresso_fase.pontuacao, EXCLUDED.pontuacao),
            tempo_gasto = CASE
                WHEN EXCLUDED.pontuacao > public.progresso_fase.pontuacao
                  OR (EXCLUDED.pontuacao = public.progresso_fase.pontuacao
                      AND (public.progresso_fase.tempo_gasto IS NULL OR EXCLUDED.tempo_gasto < public.progresso_fase.tempo_gasto))
                THEN EXCLUDED.tempo_gasto
                ELSE public.progresso_fase.tempo_gasto
            END,
            data_conclusao = CASE
                WHEN EXCLUDED.pontuacao > public.progresso_fase.pontuacao
                  OR (EXCLUDED.pontuacao = public.progresso_fase.pontuacao
                      AND (public.progresso_fase.tempo_gasto IS NULL OR EXCLUDED.tempo_gasto < public.progresso_fase.tempo_gasto))
                THEN CURRENT_TIMESTAMP
                ELSE public.progresso_fase.data_conclusao
            END
    ";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ':usuario' => (int) $_SESSION['usuario_id'],
        ':fase' => $idFase,
        ':pontuacao' => $pontuacao,
        ':tempo' => $tempoGasto
    ]);
    echo json_encode(['sucesso' => true, 'mensagem' => 'Progresso salvo.'], JSON_UNESCAPED_UNICODE);
} catch (PDOException $e) {
    error_log('Erro ao salvar progresso: ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['sucesso' => false, 'erro' => 'Erro ao salvar o progresso.'], JSON_UNESCAPED_UNICODE);
}
