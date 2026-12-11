<?php

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception as MailException;

require_once __DIR__ . '/../../../vendor/autoload.php';

function enviar_email_confirmacao(string $para, string $nome, string $token): bool
{
    $appUrl = rtrim($_ENV['APP_URL'] ?? 'http://localhost/game-music', '/');
    $link   = $appUrl . '/web/private/php/verificar_email.php?token=' . urlencode($token);

    $host = trim($_ENV['SMTP_HOST'] ?? '');

 
    if ($host === '' || empty($_ENV['SMTP_USER']) || empty($_ENV['SMTP_PASS'])) {
    error_log("Configuracao SMTP incompleta.");
    return false;
}
    $nomeHtml = htmlspecialchars($nome, ENT_QUOTES, 'UTF-8');
    $linkHtml = htmlspecialchars($link, ENT_QUOTES, 'UTF-8');

    try {
        $mail = new PHPMailer(true);
        $mail->isSMTP();
        $mail->Host       = $host;
        $mail->SMTPAuth   = true;
        $mail->Username   = $_ENV['SMTP_USER'] ?? '';
        $mail->Password   = $_ENV['SMTP_PASS'] ?? '';
        $seguranca        = strtolower($_ENV['SMTP_SECURE'] ?? 'tls');
        $mail->SMTPSecure = ($seguranca === 'ssl')
            ? PHPMailer::ENCRYPTION_SMTPS
            : PHPMailer::ENCRYPTION_STARTTLS;
        $mail->Port       = (int) ($_ENV['SMTP_PORT'] ?? 587);
        $mail->CharSet    = 'UTF-8';

        $remetente = $_ENV['SMTP_FROM'] ?? ($_ENV['SMTP_USER'] ?? '');
        $mail->setFrom($remetente, 'Mestres do Ritmo');
        $mail->addAddress($para, $nome);

        $mail->isHTML(true);
        $mail->Subject = 'Confirme seu e-mail - Mestres do Ritmo';
        $mail->Body    = "<p>Olá, <strong>$nomeHtml</strong>!</p>"
                       . "<p>Para ativar sua conta no Mestres do Ritmo, confirme seu e-mail:</p>"
                       . "<p><a href=\"$linkHtml\">Confirmar meu e-mail</a></p>"
                       . "<p>Se você não fez esse cadastro, ignore esta mensagem.</p>";
        $mail->AltBody = "Olá, $nome!\n\nConfirme seu e-mail acessando:\n$link\n\n"
                       . "Se você não fez esse cadastro, ignore esta mensagem.";

        $mail->send();
        return true;

    } catch (MailException $e) {
        error_log('[RF02] Falha ao enviar e-mail: ' . $e->getMessage());
        return false;
    }
}
