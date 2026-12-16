<?php
declare(strict_types=1);
require_once __DIR__ . '/bootstrap.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST'
    || !str_starts_with(strtolower((string) ($_SERVER['CONTENT_TYPE'] ?? '')), 'application/json')) {
    crew_json(['error' => 'Diese Anfrage wird nicht unterstützt.'], 405);
}
if (($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') === 'cross-site') {
    crew_json(['error' => 'Die Anfrage kommt nicht von dieser Website.'], 403);
}
crew_assert_same_origin();
try {
    $config = crew_config();
    $pdo = crew_pdo($config);
    $body = crew_read_json();
    $action = (string) ($body['action'] ?? '');
    $ip = (string) ($_SERVER['REMOTE_ADDR'] ?? 'unknown');
    if ($action === 'request') {
        $email = crew_normalize_email((string) ($body['email'] ?? ''));
        $generic = ['success' => true];
        $allowedIp = crew_rate_allowed($pdo, 'reset:ip:' . $ip, 10);
        $allowedEmail = crew_rate_allowed($pdo, 'reset:email:' . $email, 3);
        if (!$allowedIp || !$allowedEmail || !crew_valid_email($email)) {
            crew_json($generic);
        }
        $user = crew_find_user_by_email($pdo, $email);
        if (!$user || (int) $user['email_verified'] !== 1) {
            crew_json($generic);
        }
        $raw = crew_token_raw();
        $now = time();
        $pdo->beginTransaction();
        try {
            $pdo->prepare('DELETE FROM crew_password_resets WHERE user_id = ? AND used_at IS NULL')
                ->execute([(int) $user['id']]);
            $pdo->prepare('INSERT INTO crew_password_resets (token_hash, user_id, expires_at, used_at) VALUES (?, ?, ?, NULL)')
                ->execute([hash('sha256', $raw), (int) $user['id'], $now + 1800]);
            $pdo->commit();
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            throw $e;
        }
        $url = 'https://nachtblau-crew.de/passwort-zuruecksetzen?token=' . rawurlencode($raw);
        $message = "Hallo,\n\nFür dein NachtBlau-Crew-Konto wurde ein neues Passwort angefordert.\n"
            . "Der Link ist 30 Minuten gültig und einmal verwendbar.\n" . $url
            . "\n\nWenn du das nicht warst, ignoriere diese Nachricht.\n";
        $sent = false;
        if (crew_smtp_configured($config)) {
            $sent = crew_smtp_send($config['smtp'], $email, 'Passwort zurücksetzen – NachtBlau Crew', $message);
        } else {
            $from = crew_mail_from($config);
            if ($from !== '') {
                $sent = @mail($email, 'NachtBlau Crew Passwort', $message,
                    ['From' => $from, 'Content-Type' => 'text/plain; charset=UTF-8']);
            }
        }
        if (!$sent) crew_log('Passwort-Wiederherstellung: Versand fehlgeschlagen.');
        crew_json($generic);
    }
    if ($action === 'complete') {
        if (!crew_rate_allowed($pdo, 'reset:complete:ip:' . $ip, 30)) {
            crew_json(['error' => 'Zu viele Versuche. Bitte versuche es später erneut.'], 429);
        }
        $token = (string) ($body['token'] ?? '');
        $password = (string) ($body['password'] ?? '');
        $confirm = (string) ($body['passwordConfirm'] ?? '');
        if ($token === '' || strlen($token) > 512 || strlen($password) < 8 || strlen($password) > 128
            || !hash_equals($password, $confirm)) {
            crew_json(['error' => 'Link oder Passwortangaben sind ungültig.'], 400);
        }
        $hash = hash('sha256', $token);
        $now = time();
        $pdo->beginTransaction();
        try {
            $stmt = $pdo->prepare('SELECT user_id FROM crew_password_resets WHERE token_hash = ? AND used_at IS NULL AND expires_at > ?');
            $stmt->execute([$hash, $now]);
            $id = $stmt->fetchColumn();
            if ($id === false) {
                $pdo->rollBack();
                crew_json(['error' => 'Der Link ist ungültig oder abgelaufen.'], 400);
            }
            $use = $pdo->prepare('UPDATE crew_password_resets SET used_at = ? WHERE token_hash = ? AND used_at IS NULL AND expires_at > ?');
            $use->execute([$now, $hash, $now]);
            if ($use->rowCount() !== 1) {
                $pdo->rollBack();
                crew_json(['error' => 'Der Link ist ungültig oder abgelaufen.'], 400);
            }
            $pdo->prepare('UPDATE crew_users SET password_hash = ? WHERE id = ?')
                ->execute([password_hash($password, PASSWORD_DEFAULT), (int) $id]);
            $pdo->prepare('UPDATE crew_password_resets SET used_at = ? WHERE user_id = ? AND used_at IS NULL')
                ->execute([$now, (int) $id]);
            $pdo->commit();
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            throw $e;
        }
        crew_json(['success' => true]);
    }
    crew_json(['error' => 'Diese Anfrage wird nicht unterstützt.'], 400);
} catch (Throwable $e) {
    crew_log('Passwort-Wiederherstellung fehlgeschlagen.');
    crew_json(['error' => 'Die Anfrage konnte nicht verarbeitet werden.'], 500);
}
