<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); echo json_encode(['error'=>'POST required']); exit; }
$body = json_decode(file_get_contents('php://input'), true) ?: [];
$profile = $body['userProfile'] ?? [];
$type = strtoupper((string)($profile['level2AssessmentData']['verificationResult']['type'] ?? $profile['personality']['resolvedType'] ?? 'INTJ'));
$base = substr($type, 0, 4);
$careers = [
  'ENTP' => [['title'=>'Innovation Consultant','description'=>'Challenge stale assumptions and help teams create sharper options for new growth.'],['title'=>'Product Strategist','description'=>'Stress-test ideas, spot market openings, and shape products before the path is obvious.']],
  'INTJ' => [['title'=>'Systems Architect','description'=>'Design complex products, platforms, or workflows where long-range logic and clean structure matter.'],['title'=>'Strategy Consultant','description'=>'Turn ambiguous business problems into researched options, clear tradeoffs, and executable plans.']],
  'INFP' => [['title'=>'Creative Director','description'=>'Shape meaningful concepts and guide expressive work with a strong sense of purpose.'],['title'=>'Counsellor','description'=>'Help people understand themselves and move toward values-aligned choices.']],
  'ENFP' => [['title'=>'Creative Strategist','description'=>'Connect people, possibilities, and ideas to launch energising new directions.'],['title'=>'Community Builder','description'=>'Create belonging and momentum around missions that matter.']]
];
$result = $careers[$base] ?? $careers['INTJ'];
$catalog = [
  ['Systems Architect','Design complex products, platforms, and workflows.'],
  ['Innovation Consultant','Challenge stale assumptions and create sharper growth options.'],
  ['Product Strategist','Shape products around real user and market opportunities.'],
  ['Strategy Consultant','Turn ambiguous problems into researched, executable plans.'],
  ['Research Engineer','Explore difficult questions and translate theory into useful tools.'],
  ['Data Scientist','Find meaningful patterns in complex information.'],
  ['UX Researcher','Discover the human needs behind difficult product decisions.'],
  ['Service Designer','Improve how people experience complex services end to end.'],
  ['Venture Builder','Turn promising ideas into validated products and businesses.'],
  ['Founder / Venture Lead','Build ambitious solutions through vision and decisive execution.'],
  ['Program Director','Coordinate people, resources, and milestones toward measurable impact.'],
  ['Operations Director','Remove bottlenecks and align teams around strong standards.'],
  ['Change Management Lead','Guide organisations through meaningful transformation.'],
  ['Technology Advisor','Translate emerging technology into practical business advantage.'],
  ['Content Strategist','Create clear narratives that move audiences toward action.'],
  ['Creative Director','Shape meaningful concepts and guide expressive work.'],
  ['Learning Experience Designer','Build engaging systems that help people learn and grow.'],
  ['Career Coach','Help people make values-aligned decisions and build momentum.'],
  ['Policy Innovation Lead','Design better systems for complex social and public challenges.'],
  ['Independent Researcher','Combine deep focus, curiosity, and original investigation.']
];
foreach ($catalog as [$title, $description]) {
  if (count($result) >= 20) break;
  $result[] = ['title' => $title, 'description' => $description];
}
echo json_encode(['success'=>true,'aiStatus'=>'offline','aiError'=>'PHP hosting career fallback loaded.','careers'=>$result,'personalityType'=>$type]);
