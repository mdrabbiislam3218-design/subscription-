<?php
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'verified' => false, 'message' => 'Method not allowed']);
    exit;
}

require_once __DIR__ . '/rupantorpay-config.php';

if (!defined('RUPANTORPAY_API_KEY') || RUPANTORPAY_API_KEY === '' || RUPANTORPAY_API_KEY === 'YOUR_RUPANTORPAY_API_KEY') {
    http_response_code(503);
    echo json_encode([
        'ok' => false,
        'verified' => false,
        'code' => 'MISSING_API_KEY',
        'message' => 'RupantorPay API Key is not configured yet on the server.'
    ]);
    exit;
}

$rawBody = file_get_contents('php://input');
$input = json_decode($rawBody, true);
$transactionId = trim((string)($input['transaction_id'] ?? ''));

if ($transactionId === '' || strlen($transactionId) > 128) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'verified' => false, 'message' => 'Valid transaction_id is required.']);
    exit;
}

$ch = curl_init();
curl_setopt_array($ch, [
    CURLOPT_URL => RUPANTORPAY_BASE_URL . '/verify-payment',
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_ENCODING => '',
    CURLOPT_MAXREDIRS => 10,
    CURLOPT_TIMEOUT => 25,
    CURLOPT_FOLLOWLOCATION => true,
    CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
    CURLOPT_CUSTOMREQUEST => 'POST',
    CURLOPT_POSTFIELDS => json_encode(['transaction_id' => $transactionId]),
    CURLOPT_HTTPHEADER => [
        'X-API-KEY: ' . RUPANTORPAY_API_KEY,
        'Content-Type: application/json',
        'Accept: application/json'
    ]
]);

$response = curl_exec($ch);
$curlErr = curl_error($ch);
curl_close($ch);

if ($response === false || $curlErr !== '') {
    http_response_code(502);
    echo json_encode(['ok' => false, 'verified' => false, 'message' => 'Could not verify payment with RupantorPay: ' . $curlErr]);
    exit;
}

$decoded = json_decode($response, true);
if (!is_array($decoded)) {
    http_response_code(502);
    echo json_encode(['ok' => false, 'verified' => false, 'message' => 'Invalid verification response from RupantorPay.']);
    exit;
}

$rawStatus = $decoded['status'] ?? '';
$statusUpper = is_string($rawStatus) ? strtoupper(trim($rawStatus)) : '';
$isVerified = ($statusUpper === 'COMPLETED' || $rawStatus === true || $rawStatus === 1);

echo json_encode([
    'ok' => true,
    'verified' => $isVerified,
    'status' => is_string($rawStatus) ? $rawStatus : ($isVerified ? 'COMPLETED' : 'FAILED'),
    'transaction_id' => $decoded['transaction_id'] ?? $transactionId,
    'amount' => isset($decoded['amount']) ? (float)$decoded['amount'] : 0,
    'payment_method' => $decoded['payment_method'] ?? ($decoded['paymentMethod'] ?? 'RupantorPay'),
    'sender_number' => $decoded['sender_number'] ?? ($decoded['senderNumber'] ?? ''),
    'metadata' => $decoded['metadata'] ?? ($decoded['meta_data'] ?? null),
    'message' => $decoded['message'] ?? ''
]);
