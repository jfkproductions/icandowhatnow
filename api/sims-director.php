<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); echo json_encode(['ok'=>false,'error'=>'POST required']); exit; }

$key = getenv('GEMINI_API_KEY') ?: '';
$keyFile = __DIR__ . '/gemini-key.php';
if ($key === '' && is_file($keyFile)) $key = trim((string) require $keyFile);

$in = json_decode((string)file_get_contents('php://input'), true) ?: [];
$action = (string)($in['action'] ?? '');
$profile = is_array($in['userProfile'] ?? null) ? $in['userProfile'] : [];
$ikigai = is_array($profile['ikigai'] ?? null) ? $profile['ikigai'] : [];
$type = $profile['personality']['resolvedType'] ?? 'UNSPECIFIED';
$tags = static function (string $k) use ($ikigai): string {
    $v = $ikigai[$k] ?? [];
    if (!is_array($v)) return '?';
    $v = array_values(array_filter(array_map('strval', $v), static fn($t) => trim($t) !== ''));
    return $v === [] ? '?' : implode(', ', $v);
};
$profileLine = 'MBTI ' . $type . '; Love: ' . $tags('loveTags') . '; GoodAt: ' . $tags('goodAtTags') . '; PaidFor: ' . $tags('paysTags') . '; WorldNeeds: ' . $tags('worldNeedsTags') . '; Avoid: ' . $tags('hateAvoidTags');
$severity = max(1, min(3, (int)($in['conflictSeverity'] ?? 1)));

$contract = static fn(string $s): string => 'Return ONLY valid minified JSON matching this schema: ' . $s . '. No markdown fences, no commentary.';
$prompts = [
    'career_trials' => ['system' => 'You are a career simulation game director. You design short interactive job trials.', 'user' => 'Player profile: ' . $profileLine . '. Generate 5 personalized career trial scenarios across DIFFERENT industries, each with exactly 3 task steps and each task having exactly 3 options where exactly one is correct. ' . $contract('[{"id":"t1","careerTitle":"...","category":"...","briefing":"<=280 chars","tasks":[{"prompt":"...","options":[{"label":"...","correct":true},{"label":"...","correct":false},{"label":"...","correct":false}],"timeLimitSec":45}],"salaryRange":"$X-$Y","marketNote":"<=140 chars"}]')],
    'conflict' => ['system' => 'You are a workplace drama writer for a serious game about conflict styles.', 'user' => 'Player profile: ' . $profileLine . '. Severity ' . $severity . ' of 3 (1=peer friction, 2=team failure, 3=ethical dilemma). Create ONE branching dialogue: 2 nodes, each node exactly 3 choices whose "style" values differ (pick from COMPETING/COLLABORATING/COMPROMISING/AVOIDING/ACCOMMODATING). ' . $contract('{"id":"c1","title":"...","severity":1,"setup":"<=200 chars","npcName":"...","nodes":[{"id":"n1","prompt":"...","choices":[{"id":"ch1","label":"...","style":"COLLABORATING","outcome":"<=120 chars"}]}]}')],
    'kiosk' => ['system' => 'You are a news analyst for a life-simulation game kiosk.', 'user' => 'Player profile: ' . $profileLine . '. Curate 4 most relevant current headlines and 4 rising jobs matched to this profile. ' . $contract('{"generatedAt":"ISO","headlines":[{"id":"h1","headline":"...","source":"..."}],"hotJobs":[{"id":"j1","headline":"job title - why it fits this profile","source":"market","hotJob":"Job Title"}],"isOffline":false}')],
    'world_cards' => ['system' => 'You are an impact-sector analyst for a game about what the world needs.', 'user' => 'Player WorldNeeds tags: ' . $tags('worldNeedsTags') . '. Avoid tags: ' . $tags('hateAvoidTags') . '. Generate 6 real-world cause cards. ' . $contract('[{"id":"w1","causeTitle":"...","summary":"<=180 chars","sourceHeadline":"optional matching headline","alignedTags":["..."]}]')],
];

// Bundled offline fallback data (small but shaped so client validators accept it).
$fallbackTrials = [
    ['id'=>'trial-data-analyst','careerTitle'=>'Data Analyst','category'=>'Data & Tech','briefing'=>'Turn messy spreadsheets into a story leadership can act on.','salaryRange'=>'$55,000-$85,000','marketNote'=>'Every team wants self-serve dashboards.','tasks'=>[['prompt'=>'Sales dropped 12% this quarter. What do you check first?','timeLimitSec'=>60,'options'=>[['label'=>'Compare regions to see where the drop is concentrated.','correct'=>true],['label'=>'Redesign dashboard colors so trends pop more.','correct'=>false],['label'=>'Email everyone asking if they broke something.','correct'=>false]]]]],
    ['id'=>'trial-ux-designer','careerTitle'=>'UX Designer','category'=>'Design','briefing'=>'Make software so clear that people forget they are using it.','salaryRange'=>'$60,000-$95,000','marketNote'=>'Teams want designers who prototype fast.','tasks'=>[['prompt'=>'Users abandon signup at step 3 of 5. What do you do first?','timeLimitSec'=>60,'options'=>[['label'=>'Watch session recordings of people hitting that step.','correct'=>true],['label'=>'Add confetti to reward anyone who finishes.','correct'=>false],['label'=>'Delete step 3 without telling anyone.','correct'=>false]]]]],
    ['id'=>'trial-nurse','careerTitle'=>'Registered Nurse','category'=>'Healthcare','briefing'=>'Blend clinical precision with calm human presence on a busy ward.','salaryRange'=>'$65,000-$100,000','marketNote'=>'Aging populations keep nursing dependable.','tasks'=>[['prompt'=>'A patient says pain jumped from 4 to 8. First action?','timeLimitSec'=>60,'options'=>[['label'=>'Recheck vitals now and follow the pain escalation protocol.','correct'=>true],['label'=>'Explain that soreness is normal after surgery.','correct'=>false],['label'=>'Wait for the next scheduled medication round.','correct'=>false]]]]],
    ['id'=>'trial-sdr','careerTitle'=>'Sales Development Rep','category'=>'Sales','briefing'=>'Open doors with curiosity and resilience, one honest conversation at a time.','salaryRange'=>'$45,000-$75,000 + commission','marketNote'=>'Rejection tolerance is the real skill.','tasks'=>[['prompt'=>'A prospect says "not interested" within five seconds. You say...','timeLimitSec'=>60,'options'=>[['label'=>'"Fair enough - one quick question before I let you go?"','correct'=>true],['label'=>'Deliver the full pitch louder and faster.','correct'=>false],['label'=>'Hang up and blacklist the account forever.','correct'=>false]]]]],
    ['id'=>'trial-field-tech','careerTitle'=>'Field Service Technician','category'=>'Skilled Trades','briefing'=>'Keep the physical world running with diagnostics, tools, and steady hands.','salaryRange'=>'$50,000-$80,000','marketNote'=>'Renewables keep pulling technicians into growth installs.','tasks'=>[['prompt'=>'A rooftop unit trips its breaker again after you reset it. You...','timeLimitSec'=>60,'options'=>[['label'=>'Measure current draw to find the real fault first.','correct'=>true],['label'=>'Reset it several more times and hope it holds.','correct'=>false],['label'=>'Install a bigger breaker to stop the tripping.','correct'=>false]]]]]
];
$fallbackConflicts = [
    1 => ['id'=>'conflict-fridge','title'=>'The Office Fridge Standoff','severity'=>1,'setup'=>'A teammate keeps eating your labeled lunch. It happened again today.','npcName'=>'Priya','nodes'=>[
        ['id'=>'fridge-n1','prompt'=>'How do you open the conversation with Priya?','choices'=>[['id'=>'fridge-c1a','label'=>'Tell her the lunch theft stops today, full stop.','style'=>'COMPETING','outcome'=>''],['id'=>'fridge-c1b','label'=>'Ask what a fair shared-fridge system looks like to her.','style'=>'COLLABORATING','outcome'=>''],['id'=>'fridge-c1c','label'=>'Skip it and switch to shelf-stable snacks.','style'=>'AVOIDING','outcome'=>'']]],
        ['id'=>'fridge-n2','prompt'=>'Priya apologizes but mentions she is drowning in deadlines.','choices'=>[['id'=>'fridge-c2a','label'=>'Let this one go; she is clearly overwhelmed.','style'=>'ACCOMMODATING','outcome'=>''],['id'=>'fridge-c2b','label'=>'Agree on labeled shelves you both maintain.','style'=>'COMPROMISING','outcome'=>''],['id'=>'fridge-c2c','label'=>'Push for office policy with real consequences.','style'=>'COMPETING','outcome'=>'']]]
    ]],
    2 => ['id'=>'conflict-credit','title'=>'Stolen Credit at the Sprint Demo','severity'=>2,'setup'=>'Marcus presented your analysis as his own in front of leadership.','npcName'=>'Marcus','nodes'=>[
        ['id'=>'credit-n1','prompt'=>'You run into Marcus minutes after the demo ends.','choices'=>[['id'=>'credit-c1a','label'=>'Tell him plainly that claiming your work is not okay.','style'=>'COMPETING','outcome'=>''],['id'=>'credit-c1b','label'=>'Say nothing now and avoid him this week.','style'=>'AVOIDING','outcome'=>''],['id'=>'credit-c1c','label'=>'Ask him to credit you in his follow-up notes.','style'=>'COMPROMISING','outcome'=>'']]],
        ['id'=>'credit-n2','prompt'=>'Leadership requests follow-up answers "from your team."','choices'=>[['id'=>'credit-c2a','label'=>'Propose co-presenting the next phase with clear roles.','style'=>'COLLABORATING','outcome'=>''],['id'=>'credit-c2b','label'=>'Feed him the answers and let the moment pass.','style'=>'ACCOMMODATING','outcome'=>''],['id'=>'credit-c2c','label'=>'Suggest a jointly signed memo naming contributors.','style'=>'COMPROMISING','outcome'=>'']]]
    ]],
    3 => ['id'=>'conflict-scope','title'=>'The Weekend Scope Creep','severity'=>3,'setup'=>'Dana moved the launch to Monday and expects you to cancel weekend plans.','npcName'=>'Dana','nodes'=>[
        ['id'=>'scope-n1','prompt'=>'Dana announces the schedule change in a Friday 5pm meeting.','choices'=>[['id'=>'scope-c1a','label'=>'State clearly that you cannot work this weekend and why.','style'=>'COMPETING','outcome'=>''],['id'=>'scope-c1b','label'=>'Counter with a slimmed launch you can realistically hit.','style'=>'COMPROMISING','outcome'=>''],['id'=>'scope-c1c','label'=>'Nod along and decide later whether to resist.','style'=>'AVOIDING','outcome'=>'']]],
        ['id'=>'scope-n2','prompt'=>'Dana pulls you aside: "Everyone is sacrificing. Be a team player."','choices'=>[['id'=>'scope-c2a','label'=>'Map the must-haves together and spread them across the week.','style'=>'COLLABORATING','outcome'=>''],['id'=>'scope-c2b','label'=>'Cancel your plans and absorb the extra hours.','style'=>'ACCOMMODATING','outcome'=>''],['id'=>'scope-c2c','label'=>'Escalate the unrealistic timeline to the program manager.','style'=>'COMPETING','outcome'=>'']]]
    ]]
];
$fallbackKiosk = ['generatedAt'=>gmdate('c'),'headlines'=>[
    ['id'=>'news-makerspaces','headline'=>'Local Makerspaces Report Record Interest in Hands-On Skills','source'=>'Community Wire'],
    ['id'=>'news-clinics','headline'=>'Neighborhood Clinics Pilot Walk-In Mental Health Checkups','source'=>'Health Desk'],
    ['id'=>'news-solar','headline'=>'City Approves Community Solar Grid for Eastside Districts','source'=>'Metro Daily']],
    'hotJobs'=>[
    ['id'=>'job-electrician','headline'=>'Apprentice Electrician - paid training, union pathway','source'=>'Hiring Hall','hotJob'=>'Apprentice Electrician'],
    ['id'=>'job-solar','headline'=>'Solar Installer Trainees - no experience needed','source'=>'Green Jobs Now','hotJob'=>'Solar Installer'],
    ['id'=>'job-care','headline'=>'Elder Care Companions - flexible weekday shifts','source'=>'CaringWorks','hotJob'=>'Elder Care Companion']],
    'isOffline'=>true];
$fallbackWorldCards = [
    ['id'=>'world-cool-down','causeTitle'=>'Cool the Neighborhood','summary'=>'Shade sails, tree wells, and cool roofs for streets that bake every summer.','sourceHeadline'=>'Heat Islands Put Outdoor Workers at Risk','alignedTags'=>['Climate']],
    ['id'=>'world-open-minds','causeTitle'=>'Open Minds Initiative','summary'=>'Peer support circles and free counseling slots at community centers.','sourceHeadline'=>'Waitlists Grow at Youth Counseling Centers','alignedTags'=>['Mental Health']],
    ['id'=>'world-digital-bridge','causeTitle'=>'Bridge the Digital Divide','summary'=>'Device repairs, loaner hotspots, and patient tutoring for first-time internet users.','sourceHeadline'=>'Job Applications Move Online, Leaving Some Behind','alignedTags'=>['Digital Literacy']],
    ['id'=>'world-golden-hours','causeTitle'=>'Golden Hours Program','summary'=>'Friendly visits, shared rides, and tech help so elders stay independent longer.','sourceHeadline'=>'Seniors Isolate as Local Services Shrink','alignedTags'=>['Elder Care']],
    ['id'=>'world-full-tables','causeTitle'=>'Full Tables Project','summary'=>'Gleaning crews and community kitchens turning surplus harvest into shared meals.','sourceHeadline'=>'Food Bank Demand Hits Five-Year High','alignedTags'=>['Food Security']],
    ['id'=>'world-clean-current','causeTitle'=>'Clean Current Campaign','summary'=>'Rooftop solar co-ops and battery backups for clinics and schools.','sourceHeadline'=>'Blackouts Push Towns Toward Microgrids','alignedTags'=>['Clean Energy']]
];
$fallbackData = ['career_trials'=>$fallbackTrials,'conflict'=>$fallbackConflicts[$severity],'kiosk'=>$fallbackKiosk,'world_cards'=>$fallbackWorldCards];

function sims_director_fallback(array $fallbackData, string $action): void {
    echo json_encode(['ok'=>true,'data'=>$fallbackData[$action] ?? $fallbackData['kiosk'],'isFallback'=>true]);
    exit;
}

if (!isset($prompts[$action])) { http_response_code(400); echo json_encode(['ok'=>false,'error'=>'unknown action']); exit; }
if ($key === '' || str_starts_with($key, 'YOUR_')) { sims_director_fallback($fallbackData, $action); exit; }

$request = $prompts[$action]['system'] . "\n\n" . $prompts[$action]['user'];
$body = json_encode(['contents'=>[['role'=>'user','parts'=>[['text'=>$request]]]],'generationConfig'=>['temperature'=>0.8]]);
$url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=' . rawurlencode($key);
$ch = curl_init($url);
curl_setopt_array($ch, [CURLOPT_POST=>true, CURLOPT_POSTFIELDS=>$body, CURLOPT_HTTPHEADER=>['Content-Type: application/json'], CURLOPT_RETURNTRANSFER=>true, CURLOPT_TIMEOUT=>45]);
$raw = curl_exec($ch);
$status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);
$data = json_decode((string)$raw, true);
$text = $data['candidates'][0]['content']['parts'][0]['text'] ?? '';
$parsed = null;
if ($status >= 200 && $status < 300 && is_string($text) && preg_match('/\[[\s\S]*\]|\{[\s\S]*\}/', $text, $m)) {
    $parsed = json_decode($m[0], true);
}
if (!is_array($parsed)) { sims_director_fallback($fallbackData, $action); exit; }
echo json_encode(['ok'=>true,'data'=>$parsed,'isFallback'=>false]);
