import {
  PersonalityScores,
  PersonalityTypeInfo,
  UserGameState,
  IdentityResult,
  PivotCareer,
  IkigaiOverlapReport,
  IkigaiOverlapSynergy
} from '../types';
import { PERSONALITY_PROFILES } from '../data/personalityTypes';
import { IDENTITY_DATABASE } from '../data/identities';
import { PIVOT_CAREERS_DB } from '../data/pivotCareers';

export function resolvePersonalityType(scores: PersonalityScores): {
  code: string;
  info: PersonalityTypeInfo;
  percentages: {
    E: number;
    I: number;
    N: number;
    S: number;
    T: number;
    F: number;
    J: number;
    P: number;
  };
} {
  const eVal = scores.E || 0;
  const iVal = scores.I || 0;
  const nVal = scores.N || 0;
  const sVal = scores.S || 0;
  const tVal = scores.T || 0;
  const fVal = scores.F || 0;
  const jVal = scores.J || 0;
  const pVal = scores.P || 0;

  const totalEI = eVal + iVal || 1;
  const totalNS = nVal + sVal || 1;
  const totalTF = tVal + fVal || 1;
  const totalJP = jVal + pVal || 1;

  const E_letter = eVal >= iVal ? 'E' : 'I';
  const N_letter = nVal >= sVal ? 'N' : 'S';
  const T_letter = tVal >= fVal ? 'T' : 'F';
  const J_letter = jVal >= pVal ? 'J' : 'P';

  const code = `${E_letter}${N_letter}${T_letter}${J_letter}`;
  const info = PERSONALITY_PROFILES[code] || PERSONALITY_PROFILES['INTJ'];

  const percentages = {
    E: Math.round((eVal / totalEI) * 100),
    I: Math.round((iVal / totalEI) * 100),
    N: Math.round((nVal / totalNS) * 100),
    S: Math.round((sVal / totalNS) * 100),
    T: Math.round((tVal / totalTF) * 100),
    F: Math.round((fVal / totalTF) * 100),
    J: Math.round((jVal / totalJP) * 100),
    P: Math.round((pVal / totalJP) * 100),
  };

  return { code, info, percentages };
}

export function calculateIkigaiIntersections(ikigai: UserGameState['ikigai']) {
  const love = ikigai.loveTags || [];
  const goodAt = ikigai.goodAtTags || [];
  const paidFor = ikigai.paysTags || [];
  const worldNeeds = ikigai.worldNeedsTags || [];

  return {
    loveCount: love.length,
    goodAtCount: goodAt.length,
    paidForCount: paidFor.length,
    worldNeedsCount: worldNeeds.length,
    totalSelected: love.length + goodAt.length + paidFor.length + worldNeeds.length,
    speedCount: (ikigai.speedTapped || []).length
  };
}

// === ZackBradshaw/ikigAI & joiellantero/Ikigai Overlap Algorithm ===
function extractKeywordRoots(tag: string): string[] {
  return tag
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .split(/\s+/)
    .filter((w) => w.length > 3 && !['with', 'your', 'that', 'from', 'this', 'have'].includes(w));
}

function findTagOverlaps(listA: string[], listB: string[]): string[] {
  const overlapping: Set<string> = new Set();
  const rootsB: { tag: string; roots: string[] }[] = listB.map((t) => ({
    tag: t,
    roots: extractKeywordRoots(t)
  }));

  listA.forEach((tagA) => {
    const rootsA = extractKeywordRoots(tagA);
    rootsB.forEach((itemB) => {
      // Direct substring or shared semantic root check
      if (
        tagA.toLowerCase().includes(itemB.tag.toLowerCase()) ||
        itemB.tag.toLowerCase().includes(tagA.toLowerCase())
      ) {
        overlapping.add(tagA);
        overlapping.add(itemB.tag);
      } else {
        const sharedWord = rootsA.some((rA) =>
          itemB.roots.some(
            (rB) =>
              rA === rB ||
              (rA.length > 4 && rB.startsWith(rA)) ||
              (rB.length > 4 && rA.startsWith(rB))
          )
        );
        if (sharedWord) {
          overlapping.add(tagA);
          overlapping.add(itemB.tag);
        }
      }
    });
  });

  return Array.from(overlapping);
}

export function calculateIkigaiSynergies(state: UserGameState): IkigaiOverlapReport {
  const love = Array.from(new Set([...(state.ikigai.loveTags || []), ...(state.customInputs?.LOVE || [])]));
  const goodAt = Array.from(new Set([...(state.ikigai.goodAtTags || []), ...(state.customInputs?.GOOD_AT || [])]));
  const paidFor = Array.from(new Set([...(state.ikigai.paysTags || []), ...(state.customInputs?.PAID_FOR || [])]));
  const worldNeeds = Array.from(new Set([...(state.ikigai.worldNeedsTags || []), ...(state.customInputs?.WORLD_NEEDS || [])]));
  const hateAvoid = Array.from(new Set([...(state.ikigai.hateAvoidTags || []), ...(state.customInputs?.HATE_AVOID || [])]));

  // 1. Passion Overlaps (Love ∩ Good At)
  const passionOverlaps = findTagOverlaps(love, goodAt);
  const passionScore = Math.min(
    100,
    Math.round(
      (passionOverlaps.length * 18 + Math.min(love.length, goodAt.length) * 12) /
        Math.max(1, (love.length + goodAt.length) * 0.4)
    )
  );

  const passion: IkigaiOverlapSynergy = {
    quadrant: 'PASSION',
    title: 'Passion Quadrant',
    pillarsCombined: ['LOVE', 'GOOD_AT'],
    description: 'The intersection of what you love and what you master.',
    psychologicalState:
      passionScore > 65
        ? 'High Joy & Flow: Full engagement in your craft, but requires economic viability.'
        : 'Latent Passion: Explore bringing your natural joys closer to your daily skills.',
    overlappingTags: passionOverlaps,
    synergyScore: Math.min(100, Math.max(15, passionScore || (love.length && goodAt.length ? 45 : 10))),
    colorClass: 'text-amber-400',
    badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/40'
  };

  // 2. Profession Overlaps (Good At ∩ Paid For)
  const professionOverlaps = findTagOverlaps(goodAt, paidFor);
  const professionScore = Math.min(
    100,
    Math.round(
      (professionOverlaps.length * 18 + Math.min(goodAt.length, paidFor.length) * 12) /
        Math.max(1, (goodAt.length + paidFor.length) * 0.4)
    )
  );

  const profession: IkigaiOverlapSynergy = {
    quadrant: 'PROFESSION',
    title: 'Profession Quadrant',
    pillarsCombined: ['GOOD_AT', 'PAID_FOR'],
    description: 'The intersection of your technical craft and market demand.',
    psychologicalState:
      professionScore > 65
        ? 'High Competence & Security: Financially rewarding, but guard against feeling empty.'
        : 'Developing Profession: Focus on packaging existing strengths for higher market value.',
    overlappingTags: professionOverlaps,
    synergyScore: Math.min(100, Math.max(15, professionScore || (goodAt.length && paidFor.length ? 45 : 10))),
    colorClass: 'text-emerald-400',
    badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
  };

  // 3. Vocation Overlaps (Paid For ∩ World Needs)
  const vocationOverlaps = findTagOverlaps(paidFor, worldNeeds);
  const vocationScore = Math.min(
    100,
    Math.round(
      (vocationOverlaps.length * 18 + Math.min(paidFor.length, worldNeeds.length) * 12) /
        Math.max(1, (paidFor.length + worldNeeds.length) * 0.4)
    )
  );

  const vocation: IkigaiOverlapSynergy = {
    quadrant: 'VOCATION',
    title: 'Vocation Quadrant',
    pillarsCombined: ['PAID_FOR', 'WORLD_NEEDS'],
    description: 'The intersection of economic viability and societal needs.',
    psychologicalState:
      vocationScore > 65
        ? 'High Societal Impact: Funded missions driving change, but ensure personal craft alignment.'
        : 'Emerging Vocation: Connect commercial capabilities directly to urgent societal challenges.',
    overlappingTags: vocationOverlaps,
    synergyScore: Math.min(100, Math.max(15, vocationScore || (paidFor.length && worldNeeds.length ? 45 : 10))),
    colorClass: 'text-cyan-400',
    badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
  };

  // 4. Mission Overlaps (Love ∩ World Needs)
  const missionOverlaps = findTagOverlaps(love, worldNeeds);
  const missionScore = Math.min(
    100,
    Math.round(
      (missionOverlaps.length * 18 + Math.min(love.length, worldNeeds.length) * 12) /
        Math.max(1, (love.length + worldNeeds.length) * 0.4)
    )
  );

  const mission: IkigaiOverlapSynergy = {
    quadrant: 'MISSION',
    title: 'Mission Quadrant',
    pillarsCombined: ['LOVE', 'WORLD_NEEDS'],
    description: 'The intersection of personal heart and altruistic impact.',
    psychologicalState:
      missionScore > 65
        ? 'Deep Purpose: High idealism and inspiration, but must construct sustainable revenue.'
        : 'Aspiring Mission: Anchor personal passion in tangible, measurable causes.',
    overlappingTags: missionOverlaps,
    synergyScore: Math.min(100, Math.max(15, missionScore || (love.length && worldNeeds.length ? 45 : 10))),
    colorClass: 'text-rose-400',
    badgeClass: 'bg-rose-500/20 text-rose-300 border-rose-500/40'
  };

  // Overall Ikigai Alignment Score
  const baseAvg = (passion.synergyScore + profession.synergyScore + vocation.synergyScore + mission.synergyScore) / 4;
  const convergenceBonus = Math.min(
    15,
    (passionOverlaps.length + professionOverlaps.length + vocationOverlaps.length + missionOverlaps.length) * 2
  );
  const overallIkigaiScore = Math.min(99, Math.max(20, Math.round(baseAvg * 0.85 + convergenceBonus)));

  const totalUniqueSelected = Array.from(new Set([...love, ...goodAt, ...paidFor, ...worldNeeds])).length;
  const totalOverlapsCount =
    passionOverlaps.length + professionOverlaps.length + vocationOverlaps.length + missionOverlaps.length;

  // Automated Career Recommendations via 4-Pillar Overlaps (ikigAI Engine)
  const resolvedType = state.personality?.resolvedType || 'INTJ';
  const allUserSkills = [...goodAt, ...paidFor];
  const allUserPassions = [...love, ...worldNeeds];

  const recommendedCareers = PIVOT_CAREERS_DB.map((career) => {
    const passionMatches = career.passionTags.filter((t) =>
      love.some((l) => l.toLowerCase().includes(t.toLowerCase()) || t.toLowerCase().includes(l.toLowerCase()))
    );
    const professionMatches = career.requiredTags.filter((t) =>
      goodAt.some((g) => g.toLowerCase().includes(t.toLowerCase()) || t.toLowerCase().includes(g.toLowerCase())) &&
      paidFor.some((p) => p.toLowerCase().includes(t.toLowerCase()) || t.toLowerCase().includes(p.toLowerCase()))
    );
    const vocationMatches = career.requiredTags.concat(career.passionTags).filter((t) =>
      paidFor.some((p) => p.toLowerCase().includes(t.toLowerCase())) &&
      worldNeeds.some((w) => w.toLowerCase().includes(t.toLowerCase()))
    );
    const missionMatches = career.passionTags.filter((t) =>
      worldNeeds.some((w) => w.toLowerCase().includes(t.toLowerCase()) || t.toLowerCase().includes(w.toLowerCase()))
    );

    // MBTI compatibility
    let mbtiScore = career.mbtiMatch.includes(resolvedType) ? 30 : 15;

    // Skill + Passion Overlaps Score
    const skillCount = career.requiredTags.filter((req) =>
      allUserSkills.some((s) => s.toLowerCase().includes(req.toLowerCase()) || req.toLowerCase().includes(s.toLowerCase()))
    ).length;
    const passionCount = career.passionTags.filter((pas) =>
      allUserPassions.some((p) => p.toLowerCase().includes(pas.toLowerCase()) || pas.toLowerCase().includes(p.toLowerCase()))
    ).length;

    const overlapScore = Math.min(
      99,
      Math.max(
        65,
        Math.round(
          mbtiScore +
            (skillCount / (career.requiredTags.length || 1)) * 35 +
            (passionCount / (career.passionTags.length || 1)) * 25 +
            (passionMatches.length + professionMatches.length + missionMatches.length) * 4
        )
      )
    );

    const reasons: string[] = [];
    if (passionMatches.length > 0) reasons.push(`Passion in ${passionMatches[0]}`);
    if (professionMatches.length > 0) reasons.push(`Profession in ${professionMatches[0]}`);
    if (missionMatches.length > 0) reasons.push(`Mission in ${missionMatches[0]}`);
    if (reasons.length === 0) reasons.push('High general 4-pillar balance & archetype resonance');

    return {
      ...career,
      matchScore: overlapScore,
      overlapReason: reasons.join(' • '),
      quadrantMatches: {
        passion: passionMatches,
        profession: professionMatches,
        vocation: vocationMatches,
        mission: missionMatches
      }
    };
  })
    .sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0))
    .slice(0, 6);

  return {
    passion,
    profession,
    vocation,
    mission,
    overallIkigaiScore,
    totalUniqueSelected,
    totalOverlapsCount,
    dealbreakersTriggered: hateAvoid,
    recommendedCareers
  };
}

export function calculateTopIdentities(state: UserGameState): IdentityResult[] {
  const allUserLabels = [
    ...(state.ikigai.loveTags || []),
    ...(state.ikigai.goodAtTags || []),
    ...(state.ikigai.paysTags || []),
    ...(state.ikigai.worldNeedsTags || []),
    ...(state.ikigai.speedTapped || []),
    ...Object.values(state.customInputs || {}).flat()
  ].map((s) => s.toLowerCase());

  const scored = IDENTITY_DATABASE.map((template) => {
    let matchCount = 0;
    template.requiredKeywords.forEach((kw) => {
      const lowerKw = kw.toLowerCase();
      if (allUserLabels.some((label) => label.includes(lowerKw))) {
        matchCount += 3;
      }
    });

    // Check pillar presence
    template.primaryPillars.forEach((pillar) => {
      if (pillar === 'LOVE' && state.ikigai.loveTags.length > 0) matchCount += 2;
      if (pillar === 'GOOD_AT' && state.ikigai.goodAtTags.length > 0) matchCount += 2;
      if (pillar === 'PAID_FOR' && state.ikigai.paysTags.length > 0) matchCount += 2;
      if (pillar === 'WORLD_NEEDS' && state.ikigai.worldNeedsTags.length > 0) matchCount += 2;
    });

    const matchScore = Math.min(99, Math.max(72, 60 + matchCount * 3));

    const pillarBreakdown = {
      love: state.ikigai.loveTags.slice(0, 4),
      goodAt: state.ikigai.goodAtTags.slice(0, 4),
      paidFor: state.ikigai.paysTags.slice(0, 4),
      worldNeeds: state.ikigai.worldNeedsTags.slice(0, 4)
    };

    return {
      id: template.id,
      title: template.title,
      tagline: template.tagline,
      summary: template.summary,
      primaryPillars: template.primaryPillars,
      requiredKeywords: template.requiredKeywords,
      recommendedActions: template.recommendedActions,
      matchScore,
      pillarBreakdown
    };
  });

  return scored.sort((a, b) => b.matchScore - a.matchScore).slice(0, 5);
}

export function calculateTopCareers(state: UserGameState): PivotCareer[] {
  const report = calculateIkigaiSynergies(state);
  return report.recommendedCareers;
}
