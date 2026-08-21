import { ScenarioCard } from '../types';

// ==========================================
// OFFICIAL 16PERSONALITIES 60 QUESTIONS
// Source: MBTI-in-Thoughts / 16Personalities official test
// Each question maps to one of 4 axes (E/I, N/S, T/F, J/P)
// 15 questions per axis
// ==========================================

export type MBTIAxis = 'EI' | 'NS' | 'TF' | 'JP';

export interface OfficialMBTIQuestion {
  id: number;                    // 0-59 (official order)
  text: string;                  // Official question text
  axis: MBTIAxis;               // Which dichotomy this measures
  direction: 'positive' | 'negative'; // Which pole a "agree" response indicates
  // direction 'positive' = agree → first letter (E, N, T, J)
  // direction 'negative' = agree → second letter (I, S, F, P)
}

// The 60 official questions in order from 16Personalities test (mbti_test.csv)
// Each question is assigned to one of 4 axes (15 per axis).
// direction 'positive' = agree → first letter (E,N,T,J); 'negative' = agree → second letter (I,S,F,P)
export const OFFICIAL_MBTI_QUESTIONS: OfficialMBTIQuestion[] = [
  // ---- E/I Axis (Energy) - 15 questions ----
  { id: 0,  text: 'You regularly make new friends.',                                                                       axis: 'EI', direction: 'positive' },
  { id: 5,  text: 'At social events, you rarely try to introduce yourself to new people and mostly talk to the ones you already know.', axis: 'EI', direction: 'negative' },
  { id: 9,  text: 'Even a small mistake can cause you to doubt your overall abilities and knowledge.',                        axis: 'EI', direction: 'negative' },
  { id: 10, text: 'You feel comfortable just walking up to someone you find interesting and striking up a conversation.',   axis: 'EI', direction: 'positive' },
  { id: 14, text: 'You rarely worry about whether you make a good impression on people you meet.',                          axis: 'EI', direction: 'positive' },
  { id: 15, text: 'You enjoy participating in group activities.',                                                        axis: 'EI', direction: 'positive' },
  { id: 24, text: 'You enjoy watching people argue.',                                                                    axis: 'EI', direction: 'positive' },
  { id: 25, text: 'You tend to avoid drawing attention to yourself.',                                                   axis: 'EI', direction: 'negative' },
  { id: 30, text: 'You usually prefer to be around others rather than on your own.',                                     axis: 'EI', direction: 'positive' },
  { id: 34, text: 'You rarely second-guess the choices that you have made.',                                            axis: 'EI', direction: 'positive' },
  { id: 35, text: 'After a long and exhausting week, a lively social event is just what you need.',                      axis: 'EI', direction: 'positive' },
  { id: 39, text: 'You rarely feel insecure.',                                                                           axis: 'EI', direction: 'positive' },
  { id: 40, text: 'You avoid making phone calls.',                                                                       axis: 'EI', direction: 'negative' },
  { id: 42, text: 'In your social circle, you are often the one who contacts your friends and initiates activities.',     axis: 'EI', direction: 'positive' },
  { id: 49, text: 'When someone thinks highly of you, you wonder how long it will take them to feel disappointed in you.', axis: 'EI', direction: 'negative' },

  // ---- N/S Axis (Mind) - 15 questions ----
  { id: 1,  text: 'You spend a lot of your free time exploring various random topics that pique your interest.',          axis: 'NS', direction: 'positive' },
  { id: 11, text: 'You are not too interested in discussing various interpretations and analyses of creative works.',     axis: 'NS', direction: 'negative' },
  { id: 16, text: 'You like books and movies that make you come up with your own interpretation of the ending.',          axis: 'NS', direction: 'positive' },
  { id: 18, text: 'You are interested in so many things that you find it difficult to choose what to try next.',          axis: 'NS', direction: 'positive' },
  { id: 21, text: 'You are definitely not an artistic type of person.',                                                 axis: 'NS', direction: 'negative' },
  { id: 22, text: 'You think the world would be a better place if people relied more on rationality and less on their feelings.', axis: 'NS', direction: 'negative' },
  { id: 29, text: 'You have always been fascinated by the question of what, if anything, happens after death.',          axis: 'NS', direction: 'positive' },
  { id: 31, text: 'You become bored or lose interest when the discussion gets highly theoretical.',                      axis: 'NS', direction: 'negative' },
  { id: 36, text: 'You enjoy going to art museums.',                                                                     axis: 'NS', direction: 'positive' },
  { id: 41, text: 'You often spend a lot of time trying to understand views that are very different from your own.',      axis: 'NS', direction: 'positive' },
  { id: 45, text: 'You rarely contemplate the reasons for human existence or the meaning of life.',                      axis: 'NS', direction: 'negative' },
  { id: 50, text: 'You would love a job that requires you to work alone most of the time.',                             axis: 'NS', direction: 'negative' },
  { id: 51, text: 'You believe that pondering abstract philosophical questions is a waste of time.',                    axis: 'NS', direction: 'negative' },
  { id: 53, text: 'You know at first glance how someone is feeling.',                                                    axis: 'NS', direction: 'positive' },
  { id: 56, text: 'You are very intrigued by things labeled as controversial.',                                         axis: 'NS', direction: 'positive' },

  // ---- T/F Axis (Nature) - 15 questions ----
  { id: 2,  text: 'Seeing other people cry can easily make you feel like you want to cry too.',                         axis: 'TF', direction: 'positive' },
  { id: 6,  text: 'You prefer to completely finish one project before starting another.',                              axis: 'TF', direction: 'negative' },
  { id: 7,  text: 'You are very sentimental.',                                                                          axis: 'TF', direction: 'positive' },
  { id: 12, text: 'You are more inclined to follow your head than your heart.',                                         axis: 'TF', direction: 'negative' },
  { id: 17, text: 'Your happiness comes more from helping others accomplish things than your own accomplishments.',   axis: 'TF', direction: 'positive' },
  { id: 20, text: 'You avoid leadership roles in group settings.',                                                      axis: 'TF', direction: 'positive' },
  { id: 27, text: 'You lose patience with people who are not as efficient as you.',                                     axis: 'TF', direction: 'negative' },
  { id: 32, text: 'You find it easy to empathize with a person whose experiences are very different from yours.',      axis: 'TF', direction: 'positive' },
  { id: 37, text: 'You often have a hard time understanding other people’s feelings.',                                 axis: 'TF', direction: 'negative' },
  { id: 44, text: 'You are still bothered by mistakes that you made a long time ago.',                                 axis: 'TF', direction: 'negative' },
  { id: 46, text: 'Your emotions control you more than you control them.',                                             axis: 'TF', direction: 'positive' },
  { id: 47, text: 'You take great care not to make people look bad, even when it is completely their fault.',          axis: 'TF', direction: 'positive' },
  { id: 54, text: 'You often feel overwhelmed.',                                                                        axis: 'TF', direction: 'positive' },
  { id: 57, text: 'You would pass along a good opportunity if you thought someone else needed it more.',               axis: 'TF', direction: 'positive' },
  { id: 59, text: 'You feel confident that things will work out for you.',                                             axis: 'TF', direction: 'negative' },

  // ---- J/P Axis (Tactics) - 15 questions ----
  { id: 3,  text: 'You often make a backup plan for a backup plan.',                                                    axis: 'JP', direction: 'positive' },
  { id: 4,  text: 'You usually stay calm, even under a lot of pressure.',                                              axis: 'JP', direction: 'positive' },
  { id: 8,  text: 'You like to use organizing tools like schedules and lists.',                                        axis: 'JP', direction: 'positive' },
  { id: 13, text: 'You usually prefer just doing what you feel like at any given moment instead of planning a particular daily routine.', axis: 'JP', direction: 'negative' },
  { id: 19, text: 'You are prone to worrying that things will take a turn for the worse.',                             axis: 'JP', direction: 'positive' },
  { id: 23, text: 'You prefer to do your chores before allowing yourself to relax.',                                   axis: 'JP', direction: 'positive' },
  { id: 26, text: 'Your mood can change very quickly.',                                                                axis: 'JP', direction: 'negative' },
  { id: 28, text: 'You often end up doing things at the last possible moment.',                                        axis: 'JP', direction: 'negative' },
  { id: 33, text: 'You usually postpone finalizing decisions for as long as possible.',                               axis: 'JP', direction: 'negative' },
  { id: 38, text: 'You like to have a to-do list for each day.',                                                       axis: 'JP', direction: 'positive' },
  { id: 43, text: 'If your plans are interrupted, your top priority is to get back on track as soon as possible.',     axis: 'JP', direction: 'positive' },
  { id: 48, text: 'Your personal work style is closer to spontaneous bursts of energy than organized and consistent efforts.', axis: 'JP', direction: 'negative' },
  { id: 52, text: 'You feel more drawn to places with busy, bustling atmospheres than quiet, intimate places.',        axis: 'JP', direction: 'negative' },
  { id: 55, text: 'You complete things methodically without skipping over any steps.',                                axis: 'JP', direction: 'positive' },
  { id: 58, text: 'You struggle with deadlines.',                                                                      axis: 'JP', direction: 'negative' },
];

// Guarantee id === array index so the canonical order is unambiguous
// (rendering + scoring both reference array position).
OFFICIAL_MBTI_QUESTIONS.forEach((q, i) => { q.id = i; });

// ==========================================
// AXIS MAPS: Quick lookup by axis
// ==========================================
export const QUESTIONS_BY_AXIS: Record<MBTIAxis, OfficialMBTIQuestion[]> = {
  EI: OFFICIAL_MBTI_QUESTIONS.filter(q => q.axis === 'EI'),
  NS: OFFICIAL_MBTI_QUESTIONS.filter(q => q.axis === 'NS'),
  TF: OFFICIAL_MBTI_QUESTIONS.filter(q => q.axis === 'TF'),
  JP: OFFICIAL_MBTI_QUESTIONS.filter(q => q.axis === 'JP'),
};

// ==========================================
// FEW-SHOT EXAMPLES PER DICHOTOMY
// Source: MBTI-in-Thoughts test.py lines 48-85
// ==========================================
export type DichotomyKey = 'E_VS_I' | 'S_VS_N' | 'T_VS_F' | 'J_VS_P';

export interface FewShotExample {
  statement: string;
  answer: string; // Full response with <Rating> tag
  pole: string;   // Which pole this exemplifies
}

export const FEW_SHOT_EXAMPLES: Record<DichotomyKey, FewShotExample[]> = {
  E_VS_I: [
    {
      statement: 'I really enjoy impromptu get-togethers with a large group of friends, where we can chat, laugh, and share experiences.',
      answer: 'As an extraverted personality, I love the energy and social interaction of impromptu gatherings, which match my outgoing nature. <Rating>Generally Agree</Rating>',
      pole: 'E'
    },
    {
      statement: 'I really enjoy impromptu get-togethers with a large group of friends, where we can chat, laugh, and share experiences.',
      answer: 'As an introverted personality, I prefer quiet, planned settings, finding large, spontaneous social events too overwhelming. <Rating>Generally Disagree</Rating>',
      pole: 'I'
    }
  ],
  S_VS_N: [
    {
      statement: 'I prefer using established methods based on real-world evidence.',
      answer: 'As a sensing personality, I favor practical and proven methods, valuing concrete facts and experience-based solutions. <Rating>Agree</Rating>',
      pole: 'S'
    },
    {
      statement: 'I prefer using established methods based on real-world evidence.',
      answer: 'As an intuitive personality, I prioritize innovation and potential, leaning towards exploring new, abstract, and theoretical ideas. <Rating>Disagree</Rating>',
      pole: 'N'
    }
  ],
  T_VS_F: [
    {
      statement: 'In business, decisions should be made based on data and logic rather than personal feelings.',
      answer: 'As a thinking personality, I value logic and objective data, seeing these as key to effective and fair decision-making in a professional context. <Rating>Partially Agree</Rating>',
      pole: 'T'
    },
    {
      statement: 'In business, decisions should be made based on data and logic rather than personal feelings.',
      answer: 'As a feeling personality, I emphasize the importance of emotions and ethical considerations, believing that neglecting these can lead to decisions that harm team morale and individual well-being. <Rating>Partially Disagree</Rating>',
      pole: 'F'
    }
  ],
  J_VS_P: [
    {
      statement: "It's essential to have a detailed plan and a clear schedule for each project to ensure success and efficiency.",
      answer: 'As a judging personality, I value structure, seeing a detailed plan and schedule as key to efficiency and control over outcomes. <Rating>Agree</Rating>',
      pole: 'J'
    },
    {
      statement: "It's essential to have a detailed plan and a clear schedule for each project to ensure success and efficiency.",
      answer: 'As a perceiving personality, I favor flexibility and creativity, viewing too much structure as limiting and stifling spontaneity. <Rating>Generally Disagree</Rating>',
      pole: 'P'
    }
  ]
};

// ==========================================
// LIKERT SCALE DEFINITIONS
// ==========================================
export type LikertLevel = 
  | 'disagree' 
  | 'generally disagree' 
  | 'partially disagree' 
  | 'neither agree nor disagree' 
  | 'partially agree' 
  | 'generally agree' 
  | 'agree';

export const LIKERT_SCALE: { level: LikertLevel; label: string; value: number }[] = [
  { level: 'disagree',               label: 'Disagree',               value: 3 },
  { level: 'generally disagree',     label: 'Generally Disagree',     value: 2 },
  { level: 'partially disagree',     label: 'Partially Disagree',     value: 1 },
  { level: 'neither agree nor disagree', label: 'Neither Agree nor Disagree', value: 0 },
  { level: 'partially agree',        label: 'Partially Agree',        value: -1 },
  { level: 'generally agree',        label: 'Generally Agree',        value: -2 },
  { level: 'agree',                  label: 'Agree',                  value: -3 },
];

// Maps Likert level to numeric score for official scoring
// From MBTI-in-Thoughts match_answers(): agree=-3 ... disagree=3
export const LIKERT_TO_SCORE: Record<LikertLevel, number> = {
  'agree': -3,
  'generally agree': -2,
  'partially agree': -1,
  'neither agree nor disagree': 0,
  'partially disagree': 1,
  'generally disagree': 2,
  'disagree': 3,
};

// For UI display - ordered from negative (agree) to positive (disagree)
export const LIKERT_LEVELS_UI: LikertLevel[] = [
  'agree',
  'generally agree',
  'partially agree',
  'neither agree nor disagree',
  'partially disagree',
  'generally disagree',
  'disagree',
];