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

require_once __DIR__ . '/paymant-config.php';

$rawBody = file_get_contents('php://input');
$input = json_decode($rawBody, true);
if (!is_array($input)) {
    $input = $_POST;
}

$fullname = trim((string)($input['fullname'] ?? $input['customer_name'] ?? 'Customer'));
$email = trim((string)($input['email'] ?? $input['customer_email'] ?? 'customer@netzenbd.shop'));
$amountNum = (float)($input['amount'] ?? 0);
$orderId = trim((string)($input['orderId'] ?? $input['order_id'] ?? ('ORDER-' . time())));
$successUrl = trim((string)($input['success_url'] ?? ''));
$cancelUrl = trim((string)($input['cancel_url'] ?? ''));
$webhookUrl = trim((string)($input['webhook_url'] ?? ''));

if ($amountNum <= 0 || $successUrl === '' || $cancelUrl === '') {
    http_response_code(400);
    echo json_encode(['ok' => false, 'message' => 'Missing required checkout parameters (amount, success_url, cancel_url).']);
    exit;
}

$amountStr = (floor($amountNum) == $amountNum) ? (string)((int)$amountNum) : number_format($amountNum, 2, '.', '');

$payload = [
    'amount' => $amountStr,
    'customer_name' => mb_substr($fullname, 0, 128),
    'customer_email' => mb_substr($email, 0, 256),
    'order_id' => $orderId,
    'success_url' => $successUrl,
    'cancel_url' => $cancelUrl,
];

if ($webhookUrl !== '') {
    $payload['webhook_url'] = $webhookUrl;
}

$ch = curl_init();
curl_setopt_array($ch, [
    CURLOPT_URL => PAYMANT_BASE_URL . '/create-payment.php',
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 25,
    CURLOPT_POST => true,
    CURLOPT_POSTFIELDS => json_encode($payload),
    CURLOPT_HTTPHEADER => [
        'API-KEY: ' . PAYMANT_API_KEY,
        'Authorization: Bearer ' . PAYMANT_API_KEY,
        'Content-Type: application/json',
        'Accept: application/json'
    ]
]);

$response = curl_exec($ch);
$curlErr = curl_error($ch);
$httpCode = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($response === false || $curlErr !== '') {
    http_response_code(502);
    echo json_encode(['ok' => false, 'message' => 'Could not connect to Paymant gateway: ' . $curlErr]);
    exit;
}

$decoded = json_decode($response, true);
if (!is_array($decoded)) {
    http_response_code(502);
    echo json_encode(['ok' => false, 'message' => 'Unexpected response from Paymant gateway.']);
    exit;
}

$checkoutUrl = $decoded['checkout_url'] ?? $decoded['payment_url'] ?? $decoded['url'] ?? $decoded['redirect_url'] ?? '';

if (!empty($decoded['success']) && $checkoutUrl !== '') {
    echo json_encode([
        'ok' => true,
        'payment_url' => $checkoutUrl
    ]);
    exit;
}

http_response_code($httpCode >= 400 ? $httpCode : 400);
echo json_encode([
    'ok' => false,
    'message' => $decoded['message'] ?? $decoded['error'] ?? 'Unable to create Paymant payment session.'
]);
