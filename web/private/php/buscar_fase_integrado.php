<?php

header('Content-Type: application/json; charset=UTF-8');

require __DIR__ . '/conexao.php';


try {

    // =====================================================
    // RECEBER ID DA FASE
    // =====================================================

    $fase = filter_input(
        INPUT_GET,
        'fase',
        FILTER_VALIDATE_INT
    );

    if (!$fase) {

        http_response_code(400);

        echo json_encode([
            'sucesso' => false,
            'erro' => 'Fase inválida.'
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }


    // =====================================================
    // BUSCAR FASE + MÚSICA + COMPASSO CORRETO
    // =====================================================

    $sql = "
        SELECT
            f.id AS id_fase,
            f.id_nivel,
            f.nome AS fase_nome,
            f.ordem AS fase_ordem,
            f.tempo_limite,
            f.pontuacao_maxima,

            m.id AS id_musica,
            m.nome AS musica_nome,
            m.enunciado,
            m.partitura,
            m.audio,
            m.ordem AS musica_ordem,

            c.id AS id_compasso_correto,
            c.formula AS compasso_correto

        FROM public.fase f

        INNER JOIN public.musica m
            ON m.id_fase = f.id

        INNER JOIN public.compasso c
            ON c.id = m.id_compasso

        WHERE f.ordem = :fase
          AND f.id_nivel = 1

        ORDER BY m.ordem

        LIMIT 1
    ";

    $stmt = $pdo->prepare($sql);

    $stmt->execute([
        ':fase' => $fase
    ]);

    $dados = $stmt->fetch();


    // =====================================================
    // VERIFICAR SE A FASE EXISTE
    // =====================================================

    if (!$dados) {

        http_response_code(404);

        echo json_encode([
            'sucesso' => false,
            'erro' => 'Fase não encontrada.'
        ], JSON_UNESCAPED_UNICODE);

        exit;
    }


    // =====================================================
    // BUSCAR ALTERNATIVAS
    // =====================================================

    $sqlAlternativas = "
        SELECT
            a.id,
            c.id AS id_compasso,
            c.formula

        FROM public.alternativa a

        INNER JOIN public.compasso c
            ON c.id = a.id_compasso

        WHERE a.id_musica = :musica

        ORDER BY a.id
    ";

    $stmtAlternativas =
        $pdo->prepare($sqlAlternativas);

    $stmtAlternativas->execute([
        ':musica' => $dados['id_musica']
    ]);

    $alternativas =
        $stmtAlternativas->fetchAll();


    // =====================================================
    // MONTAR RESPOSTA
    // =====================================================

    echo json_encode([

        'sucesso' => true,

        'fase' => [

            'id' =>
                (int) $dados['id_fase'],

            'nivel' =>
                (int) $dados['id_nivel'],

            'nome' =>
                $dados['fase_nome'],

            'ordem' =>
                (int) $dados['fase_ordem'],

            'tempo_limite' =>
                (int) $dados['tempo_limite'],

            'pontuacao_maxima' =>
                (int) $dados['pontuacao_maxima']

        ],

        'musica' => [

            'id' =>
                (int) $dados['id_musica'],

            'nome' =>
                $dados['musica_nome'],

            'enunciado' =>
                $dados['enunciado'],

            'partitura' =>
                $dados['partitura'],

            'audio' =>
                $dados['audio'],

            'compasso_correto' =>
                $dados['compasso_correto']

        ],

        'alternativas' =>
            $alternativas

    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([

        'sucesso' => false,

        'erro' =>
            'Erro ao consultar os dados da fase.'

    ], JSON_UNESCAPED_UNICODE);

}