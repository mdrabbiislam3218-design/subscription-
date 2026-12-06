<?php
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$rawBody = file_get_contents('php://input');
$payload = json_decode($rawBody, true);
if (!is_array($payload)) {
    $payload = $_POST;
}

echo json_encode([
    'ok' => true,
    'success' => true,
    'message' => 'Webhook processed successfully',
    'received' => is_array($payload) ? count($payload) : 0
]);
