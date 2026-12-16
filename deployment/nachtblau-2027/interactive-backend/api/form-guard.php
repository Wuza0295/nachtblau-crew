<?php
declare(strict_types=1);
function nb_form_error(string $message, int $status): never {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode(['error' => $message], JSON_UNESCAPED_UNICODE);
    exit;
}
function nb_form_guard(string $form): void {
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') nb_form_error('Nur POST erlaubt.', 405);
    if (!str_starts_with(strtolower((string) ($_SERVER['CONTENT_TYPE'] ?? '')), 'application/json')) {
        nb_form_error('Ungültiger Inhaltstyp.', 415);
    }
    if (($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') === 'cross-site') nb_form_error('Ungültige Herkunft.', 403);
    $origin = (string) ($_SERVER['HTTP_ORIGIN'] ?? '');
    if ($origin !== '' && strtolower((string) parse_url($origin, PHP_URL_HOST)) !==
        strtolower((string) preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? ''))) {
        nb_form_error('Ungültige Herkunft.', 403);
    }
    if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 16384) nb_form_error('Anfrage zu groß.', 413);
    $dir = sys_get_temp_dir() . '/nb-form-' . hash('sha256', __DIR__);
    if (!is_dir($dir) && !@mkdir($dir, 0700) && !is_dir($dir)) nb_form_error('Bitte später erneut versuchen.', 503);
    $file = $dir . '/' . hash('sha256', $form . ':' . ($_SERVER['REMOTE_ADDR'] ?? 'unknown'));
    $handle = @fopen($file, 'c+');
    if (!$handle || !flock($handle, LOCK_EX)) nb_form_error('Bitte später erneut versuchen.', 503);
    @chmod($file, 0600);
    $state = json_decode(stream_get_contents($handle), true);
    $now = time();
    if (!is_array($state) || ($state['start'] ?? 0) <= $now - 900) $state = ['start' => $now, 'count' => 0];
    $state['count']++;
    rewind($handle); ftruncate($handle, 0); fwrite($handle, json_encode($state)); fflush($handle);
    flock($handle, LOCK_UN); fclose($handle);
    if ($state['count'] > 5) nb_form_error('Zu viele Anfragen. Bitte später erneut versuchen.', 429);
}
