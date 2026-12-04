<?php
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'message' => 'Method not allowed']);
    exit;
}

require_once __DIR__ . '/rupantorpay-config.php';

if (!defined('RUPANTORPAY_API_KEY') || RUPANTORPAY_API_KEY === '' || RUPANTORPAY_API_KEY === 'YOUR_RUPANTORPAY_API_KEY') {
    http_response_code(503);
    echo json_encode([
        'ok' => false,
        'code' => 'MISSING_API_KEY',
        'message' => 'RupantorPay API Key is not configured yet on the server (public_html/api/rupantorpay-config.php).'
    ]);
    exit;
}

$rawBody = file_get_contents('php://input');
$input = json_decode($rawBody, true);
if (!is_array($input)) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'message' => 'Invalid JSON request body']);
    exit;
}

$fullname = trim((string)($input['fullname'] ?? 'Customer'));
$email = trim((string)($input['email'] ?? ''));
$amountNum = (float)($input['amount'] ?? 0);
$successUrl = trim((string)($input['success_url'] ?? ''));
$cancelUrl = trim((string)($input['cancel_url'] ?? ''));
$webhookUrl = trim((string)($input['webhook_url'] ?? ''));
$metaData = $input['meta_data'] ?? [];

if ($fullname === '' || $email === '' || $amountNum <= 0 || $successUrl === '' || $cancelUrl === '') {
    http_response_code(400);
    echo json_encode(['ok' => false, 'message' => 'Missing required checkout parameters (fullname, email, amount, urls).']);
    exit;
}

$amountStr = (floor($amountNum) == $amountNum) ? (string)((int)$amountNum) : number_format($amountNum, 2, '.', '');

$payload = [
    'fullname' => mb_substr($fullname, 0, 128),
    'email' => mb_substr($email, 0, 256),
    'amount' => $amountStr,
    'success_url' => $successUrl,
    'cancel_url' => $cancelUrl,
    'meta_data' => is_array($metaData) ? $metaData : []
];

if ($webhookUrl !== '') {
    $payload['webhook_url'] = $webhookUrl;
}

$clientHost = $_SERVER['HTTP_HOST'] ?? 'localhost';

$ch = curl_init();
curl_setopt_array($ch, [
    CURLOPT_URL => RUPANTORPAY_BASE_URL . '/checkout',
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_ENCODING => '',
    CURLOPT_MAXREDIRS => 10,
    CURLOPT_TIMEOUT => 25,
    CURLOPT_FOLLOWLOCATION => true,
    CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
    CURLOPT_CUSTOMREQUEST => 'POST',
    CURLOPT_POSTFIELDS => json_encode($payload),
    CURLOPT_HTTPHEADER => [
        'X-API-KEY: ' . RUPANTORPAY_API_KEY,
        'Content-Type: application/json',
        'Accept: application/json',
        'X-CLIENT: ' . $clientHost
    ]
]);

$response = curl_exec($ch);
$curlErr = curl_error($ch);
$httpCode = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($response === false || $curlErr !== '') {
    http_response_code(502);
    echo json_encode(['ok' => false, 'message' => 'Could not connect to RupantorPay gateway: ' . $curlErr]);
    exit;
}

$decoded = json_decode($response, true);
if (!is_array($decoded)) {
    http_response_code(502);
    echo json_encode(['ok' => false, 'message' => 'Unexpected response from RupantorPay gateway.']);
    exit;
}

if (!empty($decoded['payment_url'])) {
    echo json_encode([
        'ok' => true,
        'payment_url' => $decoded['payment_url']
    ]);
    exit;
}

http_response_code($httpCode >= 400 ? $httpCode : 400);
echo json_encode([
    'ok' => false,
    'message' => $decoded['message'] ?? 'Unable to create RupantorPay payment session.'
]);
