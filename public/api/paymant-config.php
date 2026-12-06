<?php
// Paymant Gateway Configuration
$resolvedApiKey = 'pk_1d9329966b49d037d9550dea2420b1e292595securt 044264169cd';

$envCandidates = [
    getenv('PAY_API_KEY'),
    getenv('PAYMANT_API_KEY'),
    getenv('EMONPAY_API_KEY'),
    $_ENV['PAY_API_KEY'] ?? null,
    $_SERVER['PAY_API_KEY'] ?? null,
];

foreach ($envCandidates as $candidate) {
    if (is_string($candidate) && trim($candidate) !== '') {
        $resolvedApiKey = trim($candidate);
        break;
    }
}

if ($resolvedApiKey === '' || $resolvedApiKey === 'YOUR_PAY_API_KEY') {
    $resolvedApiKey = 'pk_1d9329966b49d037d9550dea2420b1e292595securt 044264169cd';
}

$cleanApiKey = preg_replace('/\s+/', '', $resolvedApiKey);

define('PAYMANT_API_KEY', $cleanApiKey);
define('PAYMANT_BASE_URL', 'https://paymant.netzenubscription.shop/api');
