<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: https://icandowhatnow.jfkproductionstech.com');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: POST, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); echo json_encode(['error' => 'POST required']); exit; }

// Set GEMINI_API_KEY in Hostinger's PHP environment, or replace this with a
// value loaded from a file outside public_html. Never put the key in React.
$apiKey = trim((string) (getenv('GEMINI_API_KEY') ?: ''));
// Shared hosting fallback: create api/gemini-key.php manually on Hostinger.
// It must contain only: <?php return 'YOUR_KEY';
$localKeyFile = __DIR__ . '/gemini-key.php';
$privateKeyFile = __DIR__ . '/../../private/gemini-key.php';
if ($apiKey === '' && is_file($localKeyFile)) {
    $apiKey = trim((string) require $localKeyFile);
}
// VPS/alternative layout: allow a key outside public_html as well.
if ($apiKey === '' && is_file($privateKeyFile)) {
    $apiKey = trim((string) require $privateKeyFile);
}
if ($apiKey === '') { http_response_code(500); echo json_encode(['error' => 'GEMINI_API_KEY is not configured on the server']); exit; }

$input = json_decode(file_get_contents('php://input'), true) ?: [];
$prompt = "You are the Lead Cognitive Psychologist and Master Dungeon Master for 'The Compass of Self' self-discovery journey.\n\n" .
    "Dilemma Encounter: " . ($input['scenario'] ?? '') . "\n" .
    "Option A: " . ($input['optionA'] ?? '') . "\n" .
    "Option B: " . ($input['optionB'] ?? '') . "\n" .
    "Player Decision: " . ($input['userChoice'] ?? 'Pending choice') . "\n" .
    "Cognitive Axis: " . ($input['dichotomy'] ?? 'General MBTI Dilemma') . "\n\n" .
    "Explain the cognitive tension, likely strengths and blind spots, two workplace examples, and one pitfall. Use crisp markdown.";

$payload = json_encode(['contents' => [['role' => 'user', 'parts' => [['text' => $prompt]]]]]);
$url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=' . rawurlencode($apiKey);
$ch = curl_init($url);
curl_setopt_array($ch, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => $payload, CURLOPT_HTTPHEADER => ['Content-Type: application/json'], CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 45]);
$raw = curl_exec($ch); $status = curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
$data = json_decode((string)$raw, true);
if ($status < 200 || $status >= 300) { http_response_code(502); echo json_encode(['error' => $data['error']['message'] ?? 'Gemini request failed']); exit; }
echo json_encode(['reply' => $data['candidates'][0]['content']['parts'][0]['text'] ?? 'No response generated.']);
