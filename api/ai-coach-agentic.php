<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); echo json_encode(['error'=>'POST required']); exit; }
$key = getenv('GEMINI_API_KEY') ?: '';
$keyFile = __DIR__ . '/gemini-key.php';
if ($key === '' && is_file($keyFile)) $key = trim((string) require $keyFile);
$in = json_decode(file_get_contents('php://input'), true) ?: [];
$prompt = trim((string)($in['userPrompt'] ?? ''));
$profile = $in['userProfile'] ?? [];
$name = $profile['characterProfile']['name'] ?? 'Seeker';
$type = $profile['personality']['resolvedType'] ?? 'INTJ';
$persona = ucfirst((string)($in['personaId'] ?? 'sora'));
$fallback = "✨ **{$persona} Guidance for {$name}**\n\nBased on your **[{$type}]** archetype, focus on one high-leverage proof-of-work project and protect your energy with clear boundaries.\n\n*(Server is operating in offline mode)*";
if ($key === '' || str_starts_with($key, 'YOUR_')) { echo json_encode(['reply'=>$fallback,'isFallback'=>true,'modelUsed'=>'deterministic-engine']); exit; }
$context = json_encode($profile, JSON_UNESCAPED_SLASHES);
$request = "You are {$persona}, a practical career coach. Give concise structured markdown advice to {$name} ({$type}). User message: {$prompt}. Profile JSON: {$context}";
$body = json_encode(['contents'=>[['role'=>'user','parts'=>[['text'=>$request]]]]]);
$url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=' . rawurlencode($key);
$ch = curl_init($url); curl_setopt_array($ch,[CURLOPT_POST=>true,CURLOPT_POSTFIELDS=>$body,CURLOPT_HTTPHEADER=>['Content-Type: application/json'],CURLOPT_RETURNTRANSFER=>true,CURLOPT_TIMEOUT=>45]);
$raw = curl_exec($ch); $status = curl_getinfo($ch,CURLINFO_HTTP_CODE); curl_close($ch); $data = json_decode((string)$raw,true);
$reply = $data['candidates'][0]['content']['parts'][0]['text'] ?? '';
if ($status < 200 || $status >= 300 || $reply === '') { echo json_encode(['reply'=>$fallback,'isFallback'=>true,'modelUsed'=>'deterministic-engine']); exit; }
echo json_encode(['reply'=>$reply,'spokenSummary'=>substr(preg_replace('/[*#]/','',$reply),0,180),'isFallback'=>false,'modelUsed'=>'gemini-3.6-flash']);
