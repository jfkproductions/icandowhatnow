<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); echo json_encode(['error'=>'POST required']); exit; }
$key = trim((string) (getenv('GEMINI_API_KEY') ?: ''));
$keyFile = __DIR__ . '/gemini-key.php';
if ($key === '' && is_file($keyFile)) $key = trim((string) require $keyFile);
if ($key === '') { http_response_code(500); echo json_encode(['error'=>'Gemini key is not configured']); exit; }
$in = json_decode(file_get_contents('php://input'), true) ?: [];
$name = $in['characterProfile']['name'] ?? 'Seeker';
$dichotomy = $in['dichotomy'] ?? 'J_VS_P';
$location = $in['location'] ?? 'The Astral Citadel';
$context = $in['baseScenarioContext'] ?? '';
$index = (int)($in['encounterIndex'] ?? 1);
$prompt = "Return ONLY valid JSON with keys questTitle, location, scenario, dmNarrative, contextTag, optionA, optionB, reasoningTrace. optionA and optionB must each have label and weights. Create a cinematic self-discovery dilemma for {$name}, testing {$dichotomy}, at {$location}, trial {$index}. Base context: {$context}";
$body = json_encode(['contents'=>[['role'=>'user','parts'=>[['text'=>$prompt]]]]]);
$url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=' . rawurlencode($key);
$ch = curl_init($url); curl_setopt_array($ch,[CURLOPT_POST=>true,CURLOPT_POSTFIELDS=>$body,CURLOPT_HTTPHEADER=>['Content-Type: application/json'],CURLOPT_RETURNTRANSFER=>true,CURLOPT_TIMEOUT=>45]);
$raw = curl_exec($ch); $status = curl_getinfo($ch,CURLINFO_HTTP_CODE); curl_close($ch);
$response = json_decode((string)$raw,true);
if ($status < 200 || $status >= 300) { http_response_code(502); echo json_encode(['error'=>$response['error']['message'] ?? 'Gemini request failed']); exit; }
$text = $response['candidates'][0]['content']['parts'][0]['text'] ?? '';
$text = preg_replace('/^```json\s*|\s*```$/', '', trim($text));
$dilemma = json_decode($text,true);
if (!is_array($dilemma)) { http_response_code(502); echo json_encode(['error'=>'Gemini returned invalid dilemma JSON']); exit; }
echo json_encode(['success'=>true,'dilemma'=>$dilemma]);
