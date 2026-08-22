import { PERSONALITY_PROFILES } from '../data/personalityTypes';
import { UserGameState } from '../types';
import { normalizePersonalityType, getBasePersonalityType } from './level2ResultVideo';

export interface DossierCareer {
  title: string;
  description: string;
}

export interface DossierPage {
  id: string;
  title: string;
  eyebrow: string;
  body: string[];
}

export interface PersonalityDossierRequest {
  playerName: string;
  playerTitle: string;
  avatarLabel: string;
  characterImagePath?: string;
  personalityType: string;
  baseType: string;
  personalityRole: string;
  questDetails: string;
}

export interface PersonalityDossier {
  playerName: string;
  playerTitle: string;
  avatarLabel: string;
  characterImagePath?: string;
  personalityType: string;
  baseType: string;
  personalityRole: string;
  sourceUrl: string;
  questDetails: string;
  pages: DossierPage[];
  fallbackCareers: DossierCareer[];
  createdAt: string;
}

const TYPE_SLUGS: Record<string, string> = {
  INTJ: 'intj',
  INTP: 'intp',
  ENTJ: 'entj',
  ENTP: 'entp',
  INFJ: 'infj',
  INFP: 'infp',
  ENFJ: 'enfj',
  ENFP: 'enfp',
  ISTJ: 'istj',
  ISFJ: 'isfj',
  ESTJ: 'estj',
  ESFJ: 'esfj',
  ISTP: 'istp',
  ISFP: 'isfp',
  ESTP: 'estp',
  ESFP: 'esfp'
};

const FALLBACK_CAREERS: Record<string, DossierCareer[]> = {
  INTJ: [
    { title: 'Systems Architect', description: 'Design complex products, platforms, or workflows where long-range logic and clean structure matter.' },
    { title: 'Strategy Consultant', description: 'Turn ambiguous business problems into researched options, clear tradeoffs, and executable plans.' }
  ],
  INTP: [
    { title: 'Research Engineer', description: 'Explore hard technical questions, prototype new ideas, and translate theory into useful tools.' },
    { title: 'Data Scientist', description: 'Find hidden patterns in messy information and build models that explain what is really happening.' }
  ],
  ENTJ: [
    { title: 'Operations Director', description: 'Set standards, remove bottlenecks, and align people around measurable results at scale.' },
    { title: 'Founder / Venture Lead', description: 'Build ambitious products or services by combining vision, pressure tolerance, and decisive execution.' }
  ],
  ENTP: [
    { title: 'Product Strategist', description: 'Stress-test ideas, spot market openings, and shape products before the path is obvious.' },
    { title: 'Innovation Consultant', description: 'Challenge stale assumptions and help teams create sharper options for new growth.' }
  ],
  INFJ: [
    { title: 'Organizational Psychologist', description: 'Decode human systems and help teams build healthier, more purposeful ways of working.' },
    { title: 'Mission-Led Program Designer', description: 'Create thoughtful services, learning paths, or support systems around a meaningful cause.' }
  ],
  INFP: [
    { title: 'Content Strategist', description: 'Shape honest stories, learning material, or brand messages around values people can feel.' },
    { title: 'UX Researcher', description: 'Listen deeply to users, interpret emotional needs, and turn insight into humane product direction.' }
  ],
  ENFJ: [
    { title: 'Leadership Development Manager', description: 'Coach people, run programs, and turn group potential into shared momentum.' },
    { title: 'Community Director', description: 'Build trust, rituals, and communication systems that make a group feel active and supported.' }
  ],
  ENFP: [
    { title: 'Creative Director', description: 'Connect ideas, people, and campaigns into energetic work that opens new possibilities.' },
    { title: 'Brand Strategist', description: 'Translate enthusiasm and human insight into stories that audiences remember and share.' }
  ],
  ISTJ: [
    { title: 'Compliance Manager', description: 'Protect quality and trust by making rules, records, and risk controls clear and dependable.' },
    { title: 'Project Controls Analyst', description: 'Track scope, timing, cost, and delivery details so complex work stays grounded.' }
  ],
  ISFJ: [
    { title: 'Customer Success Specialist', description: 'Support people with patience, practical follow-through, and careful attention to what they need.' },
    { title: 'Healthcare Operations Coordinator', description: 'Keep sensitive services organized, humane, and reliable for the people depending on them.' }
  ],
  ESTJ: [
    { title: 'Program Manager', description: 'Drive schedules, ownership, and standards across teams that need disciplined execution.' },
    { title: 'Supply Chain Manager', description: 'Coordinate practical systems, vendors, and processes where reliability directly affects outcomes.' }
  ],
  ESFJ: [
    { title: 'People Operations Partner', description: 'Support team culture, onboarding, and daily systems with warmth and structure.' },
    { title: 'Event Operations Lead', description: 'Bring people together through organized experiences where timing and hospitality both matter.' }
  ],
  ISTP: [
    { title: 'Security Analyst', description: 'Investigate live issues, isolate root causes, and act calmly when systems are under pressure.' },
    { title: 'Field Engineer', description: 'Solve practical technical problems hands-on where fast diagnosis and independent judgment matter.' }
  ],
  ISFP: [
    { title: 'UX/UI Designer', description: 'Create interfaces with visual sensitivity, practical usability, and a strong sense of human feel.' },
    { title: 'Visual Content Producer', description: 'Turn atmosphere, story, and aesthetics into concrete images, videos, or experiences.' }
  ],
  ESTP: [
    { title: 'Business Development Manager', description: 'Read the room, move quickly, and turn live opportunities into signed deals.' },
    { title: 'Crisis Response Lead', description: 'Make fast practical calls in changing conditions where action beats long theory.' }
  ],
  ESFP: [
    { title: 'Experiential Marketing Lead', description: 'Create memorable live moments that make people feel connected to a brand or cause.' },
    { title: 'Talent Host / Facilitator', description: 'Bring energy, presence, and quick human reading to workshops, events, or media.' }
  ]
};

const STRENGTH_WORDS: Record<string, string[]> = {
  INTJ: ['Strategic', 'Independent', 'Rational', 'Determined'],
  INTP: ['Analytical', 'Original', 'Curious', 'Flexible'],
  ENTJ: ['Commanding', 'Efficient', 'Ambitious', 'Decisive'],
  ENTP: ['Inventive', 'Quick', 'Persuasive', 'Adaptable'],
  INFJ: ['Insightful', 'Principled', 'Patient', 'Purposeful'],
  INFP: ['Empathetic', 'Creative', 'Authentic', 'Idealistic'],
  ENFJ: ['Inspiring', 'Organized', 'Supportive', 'Diplomatic'],
  ENFP: ['Energetic', 'Imaginative', 'People-Smart', 'Open'],
  ISTJ: ['Reliable', 'Precise', 'Responsible', 'Steady'],
  ISFJ: ['Loyal', 'Protective', 'Detailed', 'Caring'],
  ESTJ: ['Practical', 'Direct', 'Structured', 'Accountable'],
  ESFJ: ['Warm', 'Cooperative', 'Organized', 'Attentive'],
  ISTP: ['Calm', 'Practical', 'Resourceful', 'Independent'],
  ISFP: ['Observant', 'Artistic', 'Gentle', 'Adaptable'],
  ESTP: ['Bold', 'Tactical', 'Socially Sharp', 'Action-Ready'],
  ESFP: ['Expressive', 'Present', 'Encouraging', 'Spontaneous']
};

const WEAKNESS_WORDS: Record<string, string[]> = {
  INTJ: ['Can dismiss slow process', 'May over-isolate', 'Can sound blunt', 'May expect too much too fast'],
  INTP: ['May overthink', 'Can postpone decisions', 'May detach emotionally', 'Can leave details unfinished'],
  ENTJ: ['Can overrun softer voices', 'May rush reflection', 'Can seem impatient', 'May undervalue rest'],
  ENTP: ['Can chase novelty', 'May debate too much', 'Can resist routine', 'May leave follow-through thin'],
  INFJ: ['Can carry too much', 'May avoid direct conflict', 'Can become perfectionistic', 'May disappear to recharge'],
  INFP: ['Can personalize criticism', 'May avoid hard tradeoffs', 'Can drift without structure', 'May delay practical action'],
  ENFJ: ['Can overcommit', 'May absorb group pressure', 'Can smooth over problems', 'May neglect private needs'],
  ENFP: ['Can scatter focus', 'May resist admin', 'Can overpromise', 'May need help finishing'],
  ISTJ: ['Can resist ambiguity', 'May distrust experiments', 'Can seem rigid', 'May under-share feelings'],
  ISFJ: ['Can avoid asking for credit', 'May carry silent resentment', 'Can over-serve', 'May fear sudden change'],
  ESTJ: ['Can become rigid', 'May push too hard', 'Can miss emotional context', 'May overvalue proven methods'],
  ESFJ: ['Can need approval', 'May take tension personally', 'Can over-manage harmony', 'May avoid unpopular calls'],
  ISTP: ['Can seem detached', 'May resist planning', 'Can get bored with theory', 'May under-explain decisions'],
  ISFP: ['Can avoid confrontation', 'May resist rigid structure', 'Can be hard to read', 'May delay long-term planning'],
  ESTP: ['Can act before reflecting', 'May dismiss slow analysis', 'Can chase risk', 'May resist long commitments'],
  ESFP: ['Can avoid dry details', 'May seek too much stimulation', 'Can delay planning', 'May take criticism hard']
};

export const getPersonalitySourceUrl = (type?: string): string => {
  const baseType = getBasePersonalityType(type);
  return `https://www.16personalities.com/${TYPE_SLUGS[baseType] || 'intj'}-personality`;
};

export const getFallbackDossierCareers = (type?: string): DossierCareer[] => {
  const baseType = getBasePersonalityType(type);
  return FALLBACK_CAREERS[baseType] || FALLBACK_CAREERS.INTJ;
};

export const buildPersonalityDossierRequest = (state: UserGameState): PersonalityDossierRequest => {
  const profile = state.characterProfile;
  const result = state.level2AssessmentData?.verificationResult || state.level1VerificationResult;
  const personalityType = normalizePersonalityType(result?.type || state.personality?.resolvedType);
  const baseType = getBasePersonalityType(personalityType);
  const relicNames = (state.level1StoryData?.relics || [])
    .map((relic: any) => relic?.name)
    .filter(Boolean)
    .slice(0, 3);

  const questDetails = [
    `${Object.keys(state.level1StoryData?.choices || state.personality?.answers || {}).length} story choices archived`,
    `${state.level2AssessmentData?.likertAnswers?.length || state.level1LikertAnswers?.length || 0} calibration answers received`,
    relicNames.length ? `Relics recovered: ${relicNames.join(', ')}` : 'No relic archive attached'
  ].join(' | ');

  return {
    playerName: profile?.name?.trim() || 'Seeker',
    playerTitle: profile?.title?.trim() || 'Explorer',
    avatarLabel: profile?.characterArchetype || profile?.selectedCharacterId || 'Unknown avatar',
    characterImagePath: profile?.characterImagePath,
    personalityType,
    baseType,
    personalityRole: result?.role || PERSONALITY_PROFILES[baseType]?.archetype?.replace(/^The\s+/i, '') || 'Explorer',
    questDetails
  };
};

const lineItems = (items: string[], suffix: string) => items.map((item) => `${item} - ${suffix}`);

export const buildPersonalityDossier = (request: PersonalityDossierRequest, careers?: DossierCareer[]): PersonalityDossier => {
  const profile = PERSONALITY_PROFILES[request.baseType] || PERSONALITY_PROFILES.INTJ;
  const role = request.personalityRole || profile.archetype.replace(/^The\s+/i, '');
  const strengths = STRENGTH_WORDS[request.baseType] || STRENGTH_WORDS.INTJ;
  const weaknesses = WEAKNESS_WORDS[request.baseType] || WEAKNESS_WORDS.INTJ;

  return {
    ...request,
    personalityRole: role,
    sourceUrl: getPersonalitySourceUrl(request.personalityType),
    fallbackCareers: careers?.length ? careers : getFallbackDossierCareers(request.personalityType),
    createdAt: new Date().toISOString(),
    pages: [
      {
        id: 'summary',
        title: 'Summary',
        eyebrow: `${request.personalityType} / ${role}`,
        body: [
          `${request.personalityType} (${role}) points to a player who reads patterns, protects their natural energy, and approaches choices through ${profile.coreSuperpower.toLowerCase()}`,
          profile.description,
          `Quest file: ${request.questDetails}`
        ]
      },
      {
        id: 'strengths',
        title: 'Strengths',
        eyebrow: 'Confirmed Assets',
        body: lineItems(strengths, `this pattern helps ${request.playerName} convert pressure into clearer action.`)
      },
      {
        id: 'weaknesses',
        title: 'Weaknesses',
        eyebrow: 'Watch Points',
        body: lineItems(weaknesses, 'flag this early so the mission stays balanced under stress.')
      },
      {
        id: 'romance',
        title: 'Romantic Relationships',
        eyebrow: 'Connection Pattern',
        body: [
          `${role} energy usually needs trust, respect, and enough room to stay honest rather than perform a role.`,
          `The strongest bond for ${request.playerName} is likely one where direct communication and personal growth are treated as shared work.`
        ]
      },
      {
        id: 'friendships',
        title: 'Friendships',
        eyebrow: 'Alliance Pattern',
        body: [
          `${request.playerName} may prefer fewer, stronger alliances over shallow noise.`,
          `The best friends will respect the ${request.baseType} operating style: ${profile.workStyle.toLowerCase()}`
        ]
      },
      {
        id: 'career-paths',
        title: 'Career Paths',
        eyebrow: 'Work Signal',
        body: [
          `Best-fit paths should use ${profile.coreSuperpower.toLowerCase()}`,
          `Avoid environments where the main demand is ${profile.blindspot.toLowerCase()}`,
          `Ideal mission field: ${profile.idealEnvironment}`
        ]
      },
      {
        id: 'careers',
        title: 'Careers',
        eyebrow: 'AI Career Picks',
        body: (careers?.length ? careers : getFallbackDossierCareers(request.personalityType)).map(
          (career) => `${career.title} - ${career.description}`
        )
      }
    ]
  };
};

export const buildDossierCareerPrompt = (request: PersonalityDossierRequest): string =>
  `Player name: ${request.playerName}
Current role/title: ${request.playerTitle}
Personality: ${request.personalityType} (${request.personalityRole})
Avatar/archetype: ${request.avatarLabel}
Quest details: ${request.questDetails}

Return exactly two career matches for this personality as JSON:
{"careers":[{"title":"Job title","description":"Two short lines max, practical and specific."}]}`;

export const parseDossierCareers = (raw: string, fallbackType: string): DossierCareer[] => {
  try {
    const jsonText = raw.trim().replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
    const parsed = JSON.parse(jsonText);
    const careers = Array.isArray(parsed?.careers) ? parsed.careers : [];
    const cleaned = careers
      .map((career: any) => ({
        title: String(career?.title || '').trim(),
        description: String(career?.description || '').trim()
      }))
      .filter((career: DossierCareer) => career.title && career.description)
      .slice(0, 2);
    return cleaned.length === 2 ? cleaned : getFallbackDossierCareers(fallbackType);
  } catch {
    return getFallbackDossierCareers(fallbackType);
  }
};
