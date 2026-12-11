<?php
// RF04: validação, no servidor, do ID token do Firebase Authentication.
// Confere assinatura (RS256 com as chaves públicas do Google), emissor,
// público (projeto), validade e provedor. Não depende de bibliotecas externas;
// precisa das extensões openssl (e, de preferência, curl) do PHP.

const FIREBASE_PROJECT_ID = 'mestres-do-ritmo';
const FIREBASE_CERTS_URL  = 'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

function firebase_b64url_decode(string $texto)
{
    $resto = strlen($texto) % 4;
    if ($resto) {
        $texto .= str_repeat('=', 4 - $resto);
    }
    return base64_decode(strtr($texto, '-_', '+/'), true);
}

function firebase_http_get(string $url): string
{
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        $opcoes = [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT        => 10,
            CURLOPT_FOLLOWLOCATION => true,
        ];
        if (!empty($_ENV['CURL_CA_BUNDLE'])) {
            $opcoes[CURLOPT_CAINFO] = $_ENV['CURL_CA_BUNDLE'];
        }
        curl_setopt_array($ch, $opcoes);
        $resposta = curl_exec($ch);
        $erro = curl_error($ch);
        curl_close($ch);
        if ($resposta === false) {
            throw new RuntimeException('Falha ao baixar chaves do Google: ' . $erro);
        }
        return $resposta;
    }

    $contexto = stream_context_create(['http' => ['timeout' => 10]]);
    $resposta = @file_get_contents($url, false, $contexto);
    if ($resposta === false) {
        throw new RuntimeException('Falha ao baixar chaves do Google.');
    }
    return $resposta;
}

function firebase_certificados(bool $forcar = false): array
{
    $arquivo = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'firebase_securetoken_certs.json';

    if (!$forcar && is_file($arquivo) && (time() - filemtime($arquivo)) < 3600) {
        $dados = json_decode((string) file_get_contents($arquivo), true);
        if (is_array($dados) && $dados) {
            return $dados;
        }
    }

    $json  = firebase_http_get(FIREBASE_CERTS_URL);
    $dados = json_decode($json, true);
    if (!is_array($dados) || !$dados) {
        throw new RuntimeException('Resposta inválida ao buscar chaves públicas do Google.');
    }

    @file_put_contents($arquivo, $json, LOCK_EX);
    return $dados;
}

/**
 * Valida o ID token e devolve os dados (claims) confiáveis.
 * Lança exceção se qualquer verificação falhar.
 */
function firebase_verificar_id_token(string $idToken): array
{
    $partes = explode('.', $idToken);
    if (count($partes) !== 3) {
        throw new InvalidArgumentException('Token malformado.');
    }
    [$h64, $p64, $s64] = $partes;

    $cabecalho  = json_decode((string) firebase_b64url_decode($h64), true);
    $dados      = json_decode((string) firebase_b64url_decode($p64), true);
    $assinatura = firebase_b64url_decode($s64);

    if (!is_array($cabecalho) || !is_array($dados) || $assinatura === false) {
        throw new InvalidArgumentException('Token ilegível.');
    }
    if (($cabecalho['alg'] ?? '') !== 'RS256' || empty($cabecalho['kid'])) {
        throw new InvalidArgumentException('Algoritmo do token não aceito.');
    }

    $kid   = $cabecalho['kid'];
    $certs = firebase_certificados();
    if (!isset($certs[$kid])) {
        $certs = firebase_certificados(true); // as chaves do Google giram periodicamente
    }
    if (!isset($certs[$kid])) {
        throw new InvalidArgumentException('Chave de assinatura desconhecida.');
    }

    $chave = openssl_pkey_get_public($certs[$kid]);
    if ($chave === false) {
        throw new RuntimeException('Não foi possível ler a chave pública.');
    }

    $valida = openssl_verify($h64 . '.' . $p64, $assinatura, $chave, OPENSSL_ALGO_SHA256);
    if ($valida !== 1) {
        throw new InvalidArgumentException('Assinatura do token inválida.');
    }

    $agora  = time();
    $folga  = 60; // tolerância para diferença de relógio (segundos)

    if (($dados['aud'] ?? '') !== FIREBASE_PROJECT_ID) {
        throw new InvalidArgumentException('Token emitido para outro projeto.');
    }
    if (($dados['iss'] ?? '') !== 'https://securetoken.google.com/' . FIREBASE_PROJECT_ID) {
        throw new InvalidArgumentException('Emissor do token inválido.');
    }
    if (!isset($dados['exp']) || $dados['exp'] < $agora - $folga) {
        throw new InvalidArgumentException('Token expirado.');
    }
    if (!isset($dados['iat']) || $dados['iat'] > $agora + $folga) {
        throw new InvalidArgumentException('Token com data de emissão inválida.');
    }
    if (empty($dados['sub']) || !is_string($dados['sub'])) {
        throw new InvalidArgumentException('Token sem identificador de usuário.');
    }
    if (($dados['firebase']['sign_in_provider'] ?? '') !== 'google.com') {
        throw new InvalidArgumentException('Provedor de login não aceito.');
    }

    return $dados;
}
