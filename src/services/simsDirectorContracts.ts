import { CareerRating, CareerTrialScenario, ConflictScenario, HobbyActivityDef, IkigaiPillar, KioskBrief, NewsItem, ReforgePillarVerdict, SimsSessionData, UserGameState, WorldNeedsCard } from '../types';

const isStr = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;

export function validateCareerTrials(v: unknown): CareerTrialScenario[] {
  if (!Array.isArray(v) || v.length === 0) throw new Error('career trials must be a non-empty array');
  return v.map((raw: any, i: number) => {
    if (!isStr(raw?.id) || !isStr(raw?.careerTitle) || !isStr(raw?.briefing) || !isStr(raw?.salaryRange)) {
      throw new Error(`trial[${i}] missing core fields`);
    }
    if (!Array.isArray(raw?.tasks) || raw.tasks.length === 0) throw new Error(`trial[${i}] needs >=1 task`);
    return {
      id: raw.id, careerTitle: raw.careerTitle,
      category: isStr(raw.category) ? raw.category : 'General',
      briefing: raw.briefing, salaryRange: raw.salaryRange,
      marketNote: isStr(raw.marketNote) ? raw.marketNote : undefined,
      tasks: raw.tasks.map((task: any, j: number) => ({
        prompt: String(task?.prompt ?? ''),
        timeLimitSec: typeof task?.timeLimitSec === 'number' ? task.timeLimitSec : 60,
        options: (Array.isArray(task?.options) ? task.options : []).map((o: any) => ({
          label: String(o?.label ?? ''), correct: !!o?.correct
        }))
      })).filter((task: any) => task.prompt && task.options.length >= 2)
    };
  }).filter((t: CareerTrialScenario) => t.tasks.length > 0);
}

export function validateConflictScenario(v: unknown): ConflictScenario {
  const c: any = v;
  if (!isStr(c?.id) || !isStr(c?.title) || !isStr(c?.setup) || !isStr(c?.npcName)) throw new Error('conflict missing core fields');
  if (!Array.isArray(c?.nodes) || c.nodes.length === 0) throw new Error('conflict needs nodes');
  const severity = ([1, 2, 3] as const).includes(c.severity) ? c.severity as 1 | 2 | 3 : 1;
  return {
    id: c.id, title: c.title, severity, setup: c.setup, npcName: c.npcName,
    nodes: c.nodes.map((n: any, i: number) => ({
      id: isStr(n?.id) ? n.id : `node-${i}`,
      prompt: String(n?.prompt ?? ''),
      choices: (Array.isArray(n?.choices) ? n.choices : []).map((ch: any, j: number) => ({
        id: isStr(ch?.id) ? ch.id : `ch-${i}-${j}`,
        label: String(ch?.label ?? ''),
        style: (['COMPETING','COLLABORATING','COMPROMISING','AVOIDING','ACCOMMODATING'].includes(ch?.style) ? ch.style : 'COMPROMISING'),
        outcome: String(ch?.outcome ?? '')
      })).filter((ch: any) => ch.label)
    })).filter((n: any) => n.prompt && n.choices.length >= 2)
  };
}

export function validateKioskBrief(v: unknown): KioskBrief {
  const k: any = v || {};
  const items = (arr: unknown): NewsItem[] => (Array.isArray(arr) ? arr : []).map((n: any, i: number) => ({
    id: isStr(n?.id) ? n.id : `news-${i}`,
    headline: String(n?.headline ?? ''),
    source: String(n?.source ?? 'Wire'),
    hotJob: isStr(n?.hotJob) ? n.hotJob : undefined
  })).filter((n: NewsItem) => n.headline);
  return {
    generatedAt: isStr(k.generatedAt) ? k.generatedAt : new Date().toISOString(),
    headlines: items(k.headlines),
    hotJobs: items(k.hotJobs),
    isOffline: !!k.isOffline
  };
}

export function validateWorldNeedsCards(v: unknown): WorldNeedsCard[] {
  if (!Array.isArray(v) || v.length === 0) throw new Error('world cards must be non-empty');
  return v.map((raw: any, i: number) => {
    if (!isStr(raw?.id) || !isStr(raw?.causeTitle) || !isStr(raw?.summary)) throw new Error(`card[${i}] invalid`);
    return {
      id: raw.id, causeTitle: raw.causeTitle, summary: raw.summary,
      sourceHeadline: isStr(raw.sourceHeadline) ? raw.sourceHeadline : undefined,
      alignedTags: Array.isArray(raw.alignedTags) ? raw.alignedTags.map(String).slice(0, 8) : []
    };
  });
}

export function computeTrialParams(tags: { goodAt: string[]; pays: string[] }): Array<{ difficulty: number; salaryLow: number; salaryHigh: number }> {
  const seedBase = [...tags.goodAt, ...tags.pays].join('|');
  let seed = 0;
  for (let i = 0; i < seedBase.length; i++) seed = (seed * 31 + seedBase.charCodeAt(i)) >>> 0;
  const rand = (n: number) => { seed = (seed * 1103515245 + 12345) >>> 0; return (seed >>> 16) % n; };
  return FALLBACK_CAREER_TRIALS.map((_, idx) => ({
    difficulty: 1 + rand(5),
    salaryLow: 45000 + rand(40) * 1000 + idx * 2000,
    salaryHigh: 90000 + rand(80) * 1000 + idx * 5000
  }));
}

export function evaluateSimsCompletion(s: SimsSessionData) {
  const careersOk = s.careersTried.length >= 5;
  const hobbyOk = !!s.hobbyAdopted;
  const conflictsOk = s.conflictStyles.filter((c) => c.styles.length > 0).length >= 3;
  return { complete: careersOk && hobbyOk && conflictsOk, careersOk, hobbyOk, conflictsOk };
}

export function scoreWorldAllocation(cards: WorldNeedsCard[], hours: Record<string, number>, rejectedIds: string[], worldNeedsTags: string[], hateTags: string[]) {
  const norm = (s: string) => s.toLowerCase().trim();
  let alignedHours = 0;
  for (const card of cards) {
    const h = hours[card.id] || 0;
    if (h <= 0) continue;
    const aligned = card.alignedTags.some((t) => worldNeedsTags.map(norm).includes(norm(t)));
    alignedHours += aligned ? h : Math.round(h * 0.5);
  }
  const rejectedDealbreakers = rejectedIds.filter((id) => {
    const card = cards.find((c) => c.id === id);
    return !!card && card.alignedTags.some((t) => hateTags.map(norm).includes(norm(t)));
  }).length;
  const ranked = [...cards]
    .filter((c) => (hours[c.id] || 0) > 0)
    .sort((a, b) => (hours[b.id] || 0) - (hours[a.id] || 0))
    .slice(0, 5)
    .map((c) => c.causeTitle);
  return { alignedHours, rejectedDealbreakers, worldNeedsBoost: ranked };
}

// ---------------------------------------------------------------------------
// Offline fallback scenario pack (shapes validated by this file's validators)
// ---------------------------------------------------------------------------

export const FALLBACK_CAREER_TRIALS: CareerTrialScenario[] = [
  {
    id: 'trial-data-analyst',
    careerTitle: 'Data Analyst',
    category: 'Data & Tech',
    briefing: 'Turn messy spreadsheets into a story leadership can act on.',
    salaryRange: '$55,000–$85,000',
    marketNote: 'Every team wants self-serve dashboards, and someone brave enough to clean the data.',
    tasks: [
      {
        prompt: 'Sales dropped 12% this quarter. What do you check first?',
        timeLimitSec: 60,
        options: [
          { label: 'Compare regions to see where the drop is concentrated.', correct: true },
          { label: 'Redesign dashboard colors so trends pop more.', correct: false },
          { label: 'Email everyone asking if they broke something.', correct: false }
        ]
      },
      {
        prompt: 'Two reports contradict each other. Your best next move?',
        timeLimitSec: 60,
        options: [
          { label: 'Trace both back to source queries for definition mismatches.', correct: true },
          { label: 'Average them into one blended number.', correct: false },
          { label: 'Present whichever chart looks better in slides.', correct: false }
        ]
      },
      {
        prompt: 'A manager wants "insights" by tomorrow morning. You start by…',
        timeLimitSec: 60,
        options: [
          { label: 'Asking which decision they face, then pulling only that data.', correct: true },
          { label: 'Exporting every table into one giant spreadsheet.', correct: false },
          { label: 'Building a report of charts with no written summary.', correct: false }
        ]
      }
    ]
  },
  {
    id: 'trial-ux-designer',
    careerTitle: 'UX Designer',
    category: 'Design',
    briefing: 'Make software so clear that people forget they are using it.',
    salaryRange: '$60,000–$95,000',
    marketNote: 'Teams want designers who can prototype fast and test with real humans.',
    tasks: [
      {
        prompt: 'Users abandon signup at step 3 of 5. What do you do first?',
        timeLimitSec: 60,
        options: [
          { label: 'Watch session recordings of people hitting that step.', correct: true },
          { label: 'Add confetti to reward anyone who finishes.', correct: false },
          { label: 'Delete step 3 without telling anyone.', correct: false }
        ]
      },
      {
        prompt: 'Stakeholders love a feature users completely ignore. You respond by…',
        timeLimitSec: 60,
        options: [
          { label: 'Pairing usage data with quotes about what users need.', correct: true },
          { label: 'Shipping it because stakeholders approve budgets.', correct: false },
          { label: 'Burying the feature behind three menus quietly.', correct: false }
        ]
      },
      {
        prompt: 'Your polished prototype tests badly. The strongest response is to…',
        timeLimitSec: 60,
        options: [
          { label: 'Log the top confusion points and fix the biggest one.', correct: true },
          { label: 'Explain the design to testers until they agree.', correct: false },
          { label: 'Scrap everything and restart on a wild new concept.', correct: false }
        ]
      }
    ]
  },
  {
    id: 'trial-nurse',
    careerTitle: 'Registered Nurse',
    category: 'Healthcare',
    briefing: 'Blend clinical precision with calm human presence on a busy ward.',
    salaryRange: '$65,000–$100,000',
    marketNote: 'An aging population keeps nursing among the most dependable careers.',
    tasks: [
      {
        prompt: 'A patient says pain jumped from 4 to 8. First action?',
        timeLimitSec: 60,
        options: [
          { label: 'Recheck vitals now and follow the pain escalation protocol.', correct: true },
          { label: 'Explain that soreness is normal after surgery.', correct: false },
          { label: 'Wait for the next scheduled medication round.', correct: false }
        ]
      },
      {
        prompt: 'One patient feels dizzy, another asks for water. You…',
        timeLimitSec: 60,
        options: [
          { label: 'Assess the dizzy patient first; it may be a safety issue.', correct: true },
          { label: 'Go in room-number order regardless of symptoms.', correct: false },
          { label: 'Ask the charge nurse to take over both calls.', correct: false }
        ]
      },
      {
        prompt: 'A confused patient keeps reaching for their IV line. You…',
        timeLimitSec: 60,
        options: [
          { label: 'Stay calm, redirect them, and try the least restrictive option.', correct: true },
          { label: 'Secure both arms with restraints right away.', correct: false },
          { label: 'Ignore it; the line has a safety valve anyway.', correct: false }
        ]
      }
    ]
  },
  {
    id: 'trial-sdr',
    careerTitle: 'Sales Development Rep',
    category: 'Sales',
    briefing: 'Open doors with curiosity and resilience, one honest conversation at a time.',
    salaryRange: '$45,000–$75,000 + commission',
    marketNote: 'Growing companies hire SDRs early; rejection tolerance is the real skill.',
    tasks: [
      {
        prompt: 'A prospect says "not interested" within five seconds. You say…',
        timeLimitSec: 60,
        options: [
          { label: '"Fair enough — one quick question before I let you go?"', correct: true },
          { label: 'Deliver the full pitch louder and faster.', correct: false },
          { label: 'Hang up and blacklist the account forever.', correct: false }
        ]
      },
      {
        prompt: 'Your best-performing email template suddenly stops working. You…',
        timeLimitSec: 60,
        options: [
          { label: 'Rewrite it around a fresh trigger event or insight.', correct: true },
          { label: 'Send it twice as often to compensate.', correct: false },
          { label: 'Blame spam filters and wait for luck.', correct: false }
        ]
      },
      {
        prompt: 'A lead goes quiet after a great demo. The best follow-up is…',
        timeLimitSec: 60,
        options: [
          { label: 'A short note tying the demo to their goal plus a proposed date.', correct: true },
          { label: 'Daily calls until someone picks up.', correct: false },
          { label: 'Marking them lost and moving on instantly.', correct: false }
        ]
      }
    ]
  },
  {
    id: 'trial-field-tech',
    careerTitle: 'Field Service Technician',
    category: 'Skilled Trades',
    briefing: 'Keep the physical world running with diagnostics, tools, and steady hands.',
    salaryRange: '$50,000–$80,000',
    marketNote: 'Renewables and smart buildings keep pulling technicians into growth installs.',
    tasks: [
      {
        prompt: 'A rooftop unit trips its breaker again after you reset it. You…',
        timeLimitSec: 60,
        options: [
          { label: 'Measure current draw to find the real fault first.', correct: true },
          { label: 'Reset it several more times and hope it holds.', correct: false },
          { label: 'Install a bigger breaker to stop the tripping.', correct: false }
        ]
      },
      {
        prompt: 'The customer hovers and asks constant questions. You…',
        timeLimitSec: 60,
        options: [
          { label: 'Explain each step simply; informed customers call back less.', correct: true },
          { label: 'Ask them to stay out of the room until you finish.', correct: false },
          { label: 'Give vague answers so you can work faster.', correct: false }
        ]
      },
      {
        prompt: 'You spot a serious hazard outside your job scope. The safest call?',
        timeLimitSec: 60,
        options: [
          { label: 'Tag it, document it, and notify the responsible owner.', correct: true },
          { label: 'Fix it yourself despite lacking the training.', correct: false },
          { label: 'Leave quietly; not your job, not your problem.', correct: false }
        ]
      }
    ]
  }
];

export const FALLBACK_CONFLICTS: ConflictScenario[] = [
  {
    id: 'conflict-fridge',
    title: 'The Office Fridge Standoff',
    severity: 1,
    setup: 'A teammate keeps eating your labeled lunch. It happened again today.',
    npcName: 'Priya',
    nodes: [
      {
        id: 'fridge-n1',
        prompt: 'How do you open the conversation with Priya?',
        choices: [
          { id: 'fridge-c1a', label: 'Tell her the lunch theft stops today, full stop.', style: 'COMPETING', outcome: '' },
          { id: 'fridge-c1b', label: 'Ask what a fair shared-fridge system looks like to her.', style: 'COLLABORATING', outcome: '' },
          { id: 'fridge-c1c', label: 'Skip it and switch to shelf-stable snacks.', style: 'AVOIDING', outcome: '' }
        ]
      },
      {
        id: 'fridge-n2',
        prompt: 'Priya apologizes but mentions she is drowning in deadlines.',
        choices: [
          { id: 'fridge-c2a', label: 'Let this one go; she is clearly overwhelmed.', style: 'ACCOMMODATING', outcome: '' },
          { id: 'fridge-c2b', label: 'Agree on labeled shelves you both maintain.', style: 'COMPROMISING', outcome: '' },
          { id: 'fridge-c2c', label: 'Push for office policy with real consequences.', style: 'COMPETING', outcome: '' }
        ]
      }
    ]
  },
  {
    id: 'conflict-credit',
    title: 'Stolen Credit at the Sprint Demo',
    severity: 2,
    setup: 'Marcus presented your analysis as his own in front of leadership.',
    npcName: 'Marcus',
    nodes: [
      {
        id: 'credit-n1',
        prompt: 'You run into Marcus minutes after the demo ends.',
        choices: [
          { id: 'credit-c1a', label: 'Tell him plainly that claiming your work is not okay.', style: 'COMPETING', outcome: '' },
          { id: 'credit-c1b', label: 'Say nothing now and avoid him this week.', style: 'AVOIDING', outcome: '' },
          { id: 'credit-c1c', label: 'Ask him to credit you in his follow-up notes.', style: 'COMPROMISING', outcome: '' }
        ]
      },
      {
        id: 'credit-n2',
        prompt: 'Leadership requests follow-up answers "from your team."',
        choices: [
          { id: 'credit-c2a', label: 'Propose co-presenting the next phase with clear roles.', style: 'COLLABORATING', outcome: '' },
          { id: 'credit-c2b', label: 'Feed him the answers and let the moment pass.', style: 'ACCOMMODATING', outcome: '' },
          { id: 'credit-c2c', label: 'Suggest a jointly signed memo naming contributors.', style: 'COMPROMISING', outcome: '' }
        ]
      }
    ]
  },
  {
    id: 'conflict-scope',
    title: 'The Weekend Scope Creep',
    severity: 3,
    setup: 'Dana moved the launch to Monday and expects you to cancel weekend plans.',
    npcName: 'Dana',
    nodes: [
      {
        id: 'scope-n1',
        prompt: 'Dana announces the schedule change in a Friday 5pm meeting.',
        choices: [
          { id: 'scope-c1a', label: 'State clearly that you cannot work this weekend and why.', style: 'COMPETING', outcome: '' },
          { id: 'scope-c1b', label: 'Counter with a slimmed launch you can realistically hit.', style: 'COMPROMISING', outcome: '' },
          { id: 'scope-c1c', label: 'Nod along and decide later whether to resist.', style: 'AVOIDING', outcome: '' }
        ]
      },
      {
        id: 'scope-n2',
        prompt: 'Dana pulls you aside: "Everyone is sacrificing. Be a team player."',
        choices: [
          { id: 'scope-c2a', label: 'Map the must-haves together and spread them across the week.', style: 'COLLABORATING', outcome: '' },
          { id: 'scope-c2b', label: 'Cancel your plans and absorb the extra hours.', style: 'ACCOMMODATING', outcome: '' },
          { id: 'scope-c2c', label: 'Escalate the unrealistic timeline to the program manager.', style: 'COMPETING', outcome: '' }
        ]
      }
    ]
  }
];

export const FALLBACK_KIOSK: KioskBrief = {
  generatedAt: '2026-08-23T08:00:00.000Z',
  headlines: [
    { id: 'news-makerspaces', headline: 'Local Makerspaces Report Record Interest in Hands-On Skills', source: 'Community Wire', hotJob: 'Workshop Instructor' },
    { id: 'news-clinics', headline: 'Neighborhood Clinics Pilot Walk-In Mental Health Checkups', source: 'Health Desk', hotJob: 'Care Coordinator' },
    { id: 'news-solar', headline: 'City Approves Community Solar Grid for Eastside Districts', source: 'Metro Daily', hotJob: 'Solar Installer' },
    { id: 'news-library', headline: 'Libraries Expand Free Coding Nights for Career Switchers', source: 'Metro Daily', hotJob: 'Coding Mentor' }
  ],
  hotJobs: [
    { id: 'job-electrician', headline: 'Apprentice Electrician — paid training, union pathway', source: 'Hiring Hall' },
    { id: 'job-solar', headline: 'Solar Installer Trainees — no experience needed', source: 'Green Jobs Now' },
    { id: 'job-care', headline: 'Elder Care Companions — flexible weekday shifts', source: 'CaringWorks' },
    { id: 'job-data', headline: 'Junior Data Analyst roles with bootcamp sponsorship', source: 'Skills Fund' }
  ],
  isOffline: true
};

export const FALLBACK_WORLD_CARDS: WorldNeedsCard[] = [
  {
    id: 'world-cool-down',
    causeTitle: 'Cool the Neighborhood',
    summary: 'Shade sails, tree wells, and cool roofs for streets that bake every summer.',
    sourceHeadline: 'Heat Islands Put Outdoor Workers at Risk',
    alignedTags: ['Climate', 'Climate Action']
  },
  {
    id: 'world-open-minds',
    causeTitle: 'Open Minds Initiative',
    summary: 'Peer support circles and free counseling slots at community centers.',
    sourceHeadline: 'Waitlists Grow at Youth Counseling Centers',
    alignedTags: ['Mental Health', 'Wellbeing']
  },
  {
    id: 'world-digital-bridge',
    causeTitle: 'Bridge the Digital Divide',
    summary: 'Device repairs, loaner hotspots, and patient tutoring for first-time internet users.',
    sourceHeadline: 'Job Applications Move Online, Leaving Some Behind',
    alignedTags: ['Digital Literacy', 'Tech Access']
  },
  {
    id: 'world-golden-hours',
    causeTitle: 'Golden Hours Program',
    summary: 'Friendly visits, shared rides, and tech help so elders stay independent longer.',
    sourceHeadline: 'Seniors Isolate as Local Services Shrink',
    alignedTags: ['Elder Care', 'Companionship']
  },
  {
    id: 'world-full-tables',
    causeTitle: 'Full Tables Project',
    summary: 'Gleaning crews and community kitchens turning surplus harvest into shared meals.',
    sourceHeadline: 'Food Bank Demand Hits Five-Year High',
    alignedTags: ['Food Security', 'Nutrition Access']
  },
  {
    id: 'world-clean-current',
    causeTitle: 'Clean Current Campaign',
    summary: 'Rooftop solar co-ops and battery backups for clinics and schools.',
    sourceHeadline: 'Blackouts Push Towns Toward Microgrids',
    alignedTags: ['Clean Energy', 'Resilience']
  }
];

export const HOBBY_ACTIVITIES: HobbyActivityDef[] = [
  { id: 'painting', label: 'Painting Easel', description: 'Loosen up with colors and see what emerges.' },
  { id: 'guitar', label: 'Guitar Corner', description: 'Three chords and the truth.' },
  { id: 'gardening', label: 'Garden Plot', description: 'Grow tomatoes and patience.' },
  { id: 'chess', label: 'Chess Table', description: 'Six moves ahead or one honest move.' },
  { id: 'cooking', label: 'Community Kitchen', description: 'Cook a dish for a neighbor.' },
  { id: 'creative-writing', label: 'Writing Bench', description: 'One page, no edits allowed.' }
];


const REFORGE_PILLARS: IkigaiPillar[] = ['LOVE', 'GOOD_AT', 'PAID_FOR', 'WORLD_NEEDS', 'HATE_AVOID'];
const REFORGE_VERDICTS = ['CONFIRMED', 'ADJUSTED', 'CHALLENGED'];

export function validateReforgeVerdicts(v: unknown): ReforgePillarVerdict[] {
  if (!Array.isArray(v) || v.length !== REFORGE_PILLARS.length) throw new Error('reforge verdicts must be an array of 5');
  const seen = new Set<string>();
  return v.map((raw: any, i: number) => {
    if (!REFORGE_PILLARS.includes(raw?.pillar)) throw new Error(`verdict[${i}] invalid pillar`);
    if (seen.has(raw.pillar)) throw new Error(`verdict[${i}] duplicate pillar`);
    seen.add(raw.pillar);
    if (!REFORGE_VERDICTS.includes(raw?.verdict)) throw new Error(`verdict[${i}] invalid verdict`);
    const confidence = typeof raw?.confidence === 'number' && Number.isFinite(raw.confidence)
      ? Math.min(1, Math.max(0, raw.confidence))
      : 0.5;
    return {
      pillar: raw.pillar as IkigaiPillar,
      verdict: raw.verdict,
      confidence,
      reasoning: typeof raw?.reasoning === 'string' ? raw.reasoning.slice(0, 200) : '',
      suggestedTags: Array.isArray(raw?.suggestedTags) ? raw.suggestedTags.map(String).slice(0, 4) : []
    };
  });
}

export function buildEvidenceSummary(state: UserGameState): string {
  const l5 = state.level5SimsData;
  const lines: string[] = [];
  if (l5) {
    const tally: Record<string, string[]> = { LOVED_IT: [], IT_IS_FINE: [], HATED_IT: [] };
    for (const c of l5.careersTried) {
      if (c.rating) tally[c.rating].push(c.title);
    }
    lines.push(`CAREERS: loved=[${tally.LOVED_IT.join(', ')}] fine=[${tally.IT_IS_FINE.join(', ')}] hated=[${tally.HATED_IT.join(', ')}]`);
    lines.push(`HOBBY: ${l5.hobbyAdopted ?? 'none adopted'}`);
    const styleTally: Record<string, number> = {};
    for (const enc of l5.conflictStyles) {
      for (const s of enc.styles) styleTally[s] = (styleTally[s] || 0) + 1;
    }
    lines.push(`CONFLICTS: ${Object.entries(styleTally).map(([k, n]) => `${k}x${n}`).join(', ') || 'none'}`);
    const wouldTake = l5.newsReactions.filter((r) => r.stance === 'WOULD_TAKE').length;
    const notForMe = l5.newsReactions.filter((r) => r.stance === 'NOT_FOR_ME').length;
    lines.push(`NEWS: would_take=${wouldTake} not_for_me=${notForMe}`);
  } else {
    lines.push('L5: no sims session recorded');
  }
  const l6 = state.level6WorldData;
  if (l6) {
    const causes = Object.entries(l6.allocatedHours).sort((a, b) => b[1] - a[1]).map(([id, h]) => `${id}:${h}h`);
    lines.push(`WORLD: allocated=[${causes.join(', ') || 'none'}] rejected=${l6.rejectedIds.length}`);
  } else {
    lines.push('WORLD: no allocation recorded');
  }
  return lines.join('\n');
}
