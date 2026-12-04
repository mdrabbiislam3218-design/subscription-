<?php
// RupantorPay Merchant Configuration
// Reads RUPANTORPAY_API_KEY from server environment or protected ../.env file (public_html/.env)
$resolvedApiKey = '';

$envCandidates = [
    getenv('RUPANTORPAY_API_KEY'),
    $_ENV['RUPANTORPAY_API_KEY'] ?? null,
    $_SERVER['RUPANTORPAY_API_KEY'] ?? null,
];

foreach ($envCandidates as $candidate) {
    if (is_string($candidate) && trim($candidate) !== '') {
        $resolvedApiKey = trim($candidate);
        break;
    }
}

if ($resolvedApiKey === '') {
    $envFilePath = dirname(__DIR__) . '/.env';
    if (is_file($envFilePath) && is_readable($envFilePath)) {
        $lines = file($envFilePath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
        if (is_array($lines)) {
            foreach ($lines as $line) {
                $trimmed = trim($line);
                if ($trimmed === '' || strpos($trimmed, '#') === 0) {
                    continue;
                }
                if (preg_match('/^RUPANTORPAY_API_KEY\s*=\s*(.+)$/', $trimmed, $matches)) {
                    $val = trim($matches[1]);
                    $val = trim($val, "\"'");
                    if ($val !== '') {
                        $resolvedApiKey = $val;
                        break;
                    }
                }
            }
        }
    }
}

define(
    'RUPANTORPAY_API_KEY',
    $resolvedApiKey !== '' ? $resolvedApiKey : 'YOUR_RUPANTORPAY_API_KEY'
);
define('RUPANTORPAY_BASE_URL', 'https://payment.rupantorpay.com/api/payment');
