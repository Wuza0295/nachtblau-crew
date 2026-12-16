<?php
require_once __DIR__ . '/lib.php';
require_once __DIR__ . '/form-guard.php';
nb_form_guard('application');

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Nur POST erlaubt']);
    exit;
}

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);
if (!is_array($data)) {
    $data = $_POST;
}

if (!empty($data['website'])) {
    echo json_encode(['ok' => true]);
    exit;
}

$name = trim($data['name'] ?? '');
$email = trim($data['email'] ?? '');
$position = trim($data['position'] ?? '');
$portfolio = trim($data['portfolio'] ?? '');
$availability = trim($data['availability'] ?? '');
$message = trim($data['message'] ?? '');
$privacy = !empty($data['privacy']);
if (preg_match('/[\r\n]/', $name . $email . $position) || strlen($name) > 100 ||
    strlen($email) > 320 || strlen($position) > 120 || strlen($message) > 8000 ||
    strlen($portfolio) > 1000 || strlen($availability) > 500) {
    nb_form_error('Die Angaben sind ungültig oder zu lang.', 422);
}

$errors = [];

if ($name === '' || mb_strlen($name) < 2) {
    $errors[] = 'Bitte gib deinen Namen an.';
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'Bitte gib eine gültige E-Mail-Adresse an.';
}
if ($position === '') {
    $errors[] = 'Bitte wähle eine Position.';
}
if ($message === '' || mb_strlen($message) < 20) {
    $errors[] = 'Bitte beschreibe deine Motivation (mind. 20 Zeichen).';
}
if (!$privacy) {
    $errors[] = 'Bitte bestätige die Datenschutzhinweise.';
}

if ($errors) {
    http_response_code(422);
    echo json_encode(['error' => implode(' ', $errors)]);
    exit;
}

$cfg = loadConfig();
$to = $cfg['careers']['email'] ?? 'hello@nachtblau-interactive.de';
// ALL-INKL: Absender muss eine existierende Postfach-Adresse der Domain sein
$from = $cfg['careers']['mailFrom'] ?? $to;

$subject = 'Bewerbung NachtBlau Interactive — ' . $position . ' (' . $name . ')';

$body = "Neue Bewerbung über nachtblau-interactive.de\n\n";
$body .= "Name: {$name}\n";
$body .= "E-Mail: {$email}\n";
$body .= "Position: {$position}\n";
if ($portfolio !== '') {
    $body .= "Portfolio: {$portfolio}\n";
}
if ($availability !== '') {
    $body .= "Verfügbarkeit: {$availability}\n";
}
$body .= "\n--- Motivation ---\n\n{$message}\n\n";
$body .= "---\nGesendet: " . date('d.m.Y H:i') . " (Europe/Berlin)\n";
$body .= "IP: " . ($_SERVER['REMOTE_ADDR'] ?? 'unbekannt') . "\n";

$headers = [
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'From: NachtBlau Interactive <' . $from . '>',
    'Reply-To: ' . $name . ' <' . $email . '>',
    'X-Mailer: NachtBlau-Apply/1.0',
];

$sent = @mail($to, '=?UTF-8?B?' . base64_encode($subject) . '?=', $body, implode("\r\n", $headers));

if (!$sent) {
    http_response_code(500);
    echo json_encode(['error' => 'Die Bewerbung konnte nicht gesendet werden. Bitte später erneut versuchen oder direkt an ' . $to . ' schreiben.']);
    exit;
}

echo json_encode(['ok' => true, 'message' => 'Vielen Dank! Deine Bewerbung wurde gesendet.']);
