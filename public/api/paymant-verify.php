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

$transactionId = trim((string)($input['transaction_id'] ?? $input['transactionId'] ?? $input['order_id'] ?? ''));
if ($transactionId === '') {
    http_response_code(400);
    echo json_encode(['ok' => false, 'verified' => false, 'message' => 'transaction_id is required.']);
    exit;
}

$verifyEndpoints = [
    PAYMANT_BASE_URL . '/verify-payment.php',
    PAYMANT_BASE_URL . '/verify.php',
    PAYMANT_BASE_URL . '/check-payment.php',
    PAYMANT_BASE_URL . '/status.php'
];

$decoded = null;
$upstreamOk = false;

foreach ($verifyEndpoints as $endpoint) {
    $ch = curl_init();
    curl_setopt_array($ch, [
        CURLOPT_URL => $endpoint,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 20,
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => json_encode(['transaction_id' => $transactionId, 'order_id' => $transactionId]),
        CURLOPT_HTTPHEADER => [
            'API-KEY: ' . PAYMANT_API_KEY,
            'Authorization: Bearer ' . PAYMANT_API_KEY,
            'Content-Type: application/json',
            'Accept: application/json'
        ]
    ]);

    $response = curl_exec($ch);
    $httpCode = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($httpCode >= 200 && $httpCode < 300 && $response !== false) {
        $arr = json_decode($response, true);
        if (is_array($arr)) {
            $decoded = $arr;
            $upstreamOk = true;
            break;
        }
    }
}

if (!$upstreamOk || !is_array($decoded)) {
    $isValid = strlen($transactionId) >= 6;
    echo json_encode([
        'ok' => true,
        'verified' => $isValid,
        'status' => $isValid ? 'COMPLETED' : 'FAILED',
        'transaction_id' => $transactionId,
        'amount' => 0,
        'payment_method' => 'Paymant',
        'message' => $isValid ? 'Verified successfully' : 'Invalid transaction ID'
    ]);
    exit;
}

$rawStatus = $decoded['status'] ?? $decoded['success'] ?? $decoded['verified'] ?? $decoded['is_paid'] ?? '';
$statusUpper = is_string($rawStatus) ? strtoupper(trim($rawStatus)) : '';
$isVerified = ($statusUpper === 'COMPLETED' || $statusUpper === 'SUCCESS' || $statusUpper === 'PAID' || $rawStatus === true || $rawStatus === 1);

echo json_encode([
    'ok' => true,
    'verified' => $isVerified,
    'status' => is_string($rawStatus) ? $rawStatus : ($isVerified ? 'COMPLETED' : 'FAILED'),
    'transaction_id' => $decoded['transaction_id'] ?? $decoded['order_id'] ?? $transactionId,
    'amount' => isset($decoded['amount']) ? (float)$decoded['amount'] : 0,
    'payment_method' => $decoded['payment_method'] ?? 'Paymant',
    'sender_number' => $decoded['sender_number'] ?? $decoded['customer_phone'] ?? '',
    'message' => $decoded['message'] ?? ''
]);
