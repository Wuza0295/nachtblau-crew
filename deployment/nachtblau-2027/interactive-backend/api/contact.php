<?php
declare(strict_types=1);
require_once __DIR__ . '/lib.php';
require_once __DIR__ . '/form-guard.php';
nb_form_guard('contact');
$data = json_decode(file_get_contents('php://input'), true);
if (!is_array($data)) nb_form_error('Ungültige Anfrage.', 400);
if (!empty($data['website'])) { header('Content-Type: application/json'); echo '{"ok":true}'; exit; }
$name = trim((string) ($data['name'] ?? ''));
$email = trim((string) ($data['email'] ?? ''));
$message = trim((string) ($data['message'] ?? ''));
if (strlen($name) < 2 || strlen($name) > 100 || preg_match('/[\r\n]/', $name . $email) ||
    !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($message) < 20 || strlen($message) > 8000 ||
    empty($data['privacy'])) nb_form_error('Bitte prüfe Name, E-Mail, Nachricht und Datenschutzhinweis.', 422);
$config = loadConfig();
$to = (string) ($config['contact']['email'] ?? '');
$from = (string) ($config['careers']['mailFrom'] ?? $to);
if (!filter_var($to, FILTER_VALIDATE_EMAIL) || !filter_var($from, FILTER_VALIDATE_EMAIL)) {
    nb_form_error('Der Versand ist derzeit nicht verfügbar.', 503);
}
$headers = ['MIME-Version: 1.0', 'Content-Type: text/plain; charset=UTF-8',
    'From: NachtBlau Interactive <' . $from . '>', 'Reply-To: ' . $email];
$sent = @mail($to, 'NachtBlau Interactive Kontakt', "Name: $name\nE-Mail: $email\n\n$message", implode("\r\n", $headers));
if (!$sent) nb_form_error('Der Versand ist derzeit nicht verfügbar.', 503);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
echo '{"ok":true}';
