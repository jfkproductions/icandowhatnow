import { IkigaiPillar } from '../types';

export interface IdentityTemplate {
  id: string;
  title: string;
  tagline: string;
  summary: string;
  primaryPillars: IkigaiPillar[];
  requiredKeywords: string[];
  recommendedActions: string[];
  icon: string;
  color: string;
}

export const IDENTITY_DATABASE: IdentityTemplate[] = [
  {
    id: 'digital_community_architect',
    title: 'Digital Community Architect',
    tagline: 'Uniting passionate people across modern digital ecosystems.',
    summary: 'You thrive at the intersection of human connection, cultural empathy, and online platforms. You build safe, vibrant spaces where people collaborate, learn, and flourish.',
    primaryPillars: ['LOVE', 'WORLD_NEEDS'],
    requiredKeywords: ['Community', 'Mentoring', 'Empathetic', 'Writing', 'Facilitation', 'People', 'Social'],
    recommendedActions: [
      'Launch a niche community on Discord, Slack, or Circle around an emerging interest.',
      'Explore Community & Developer Relations (DevRel) roles in high-growth companies.',
      'Host monthly virtual masterminds or peer-mentorship roundtables.'
    ],
    icon: 'Users',
    color: 'from-rose-500 to-indigo-500'
  },
  {
    id: 'creative_systems_optimizer',
    title: 'Creative Systems Optimizer',
    tagline: 'Transforming chaotic workflows into elegant, automated engines.',
    summary: 'You combine analytical rigor with creative problem solving to eliminate bottlenecks, automate repetitive tasks, and empower teams to do their best work.',
    primaryPillars: ['GOOD_AT', 'PAID_FOR'],
    requiredKeywords: ['Process', 'Optimization', 'Pipelines', 'Architecture', 'Detail', 'Operations', 'Data'],
    recommendedActions: [
      'Master modern No-Code toolchains (Make.com, Airtable, Zapier, Python scripts).',
      'Offer fractional operations audits to small businesses or agencies.',
      'Position yourself for Product Operations or Operations Lead positions.'
    ],
    icon: 'Cpu',
    color: 'from-emerald-500 to-teal-500'
  },
  {
    id: 'sustainable_innovation_lead',
    title: 'Sustainable Innovation Lead',
    tagline: 'Pioneering regenerative business and eco-conscious solutions.',
    summary: 'Driven by acute planetary and societal awareness, you align market incentives with circular sustainability, ethical stewardship, and long-term vitality.',
    primaryPillars: ['WORLD_NEEDS', 'PAID_FOR'],
    requiredKeywords: ['Sustainability', 'Climate', 'Circular', 'Renewable', 'Global', 'Agriculture', 'Supply'],
    recommendedActions: [
      'Earn recognized sustainability certifications (LEED, ISSP, or GHG accounting).',
      'Audit your existing sector for green-tech and circular economy pivot vectors.',
      'Publish case studies on sustainable supply chains and decarbonization.'
    ],
    icon: 'Leaf',
    color: 'from-green-500 to-emerald-600'
  },
  {
    id: 'human_centered_mentor',
    title: 'Human-Centered Growth Coach',
    tagline: 'Unlocking latent potential and guiding career breakthroughs.',
    summary: 'Your natural empathy, psychological insight, and active listening make you a transformative sounding board for individuals navigating pivotal transitions.',
    primaryPillars: ['LOVE', 'GOOD_AT'],
    requiredKeywords: ['Coaching', 'Mentoring', 'Psychology', 'Listening', 'Empathy', 'Emotional', 'Learning'],
    recommendedActions: [
      'Pursue International Coaching Federation (ICF) accreditation.',
      'Offer pro-bono career clarity sessions to build your proprietary framework.',
      'Publish actionable insights on career resilience, burnout recovery, and focus.'
    ],
    icon: 'HeartHandshake',
    color: 'from-pink-500 to-rose-500'
  },
  {
    id: 'agile_product_storyteller',
    title: 'Agile Product Storyteller',
    tagline: 'Translating complex technology into compelling human narratives.',
    summary: 'You connect the dots between engineering capabilities, customer desires, and market positioning. You craft narratives that inspire teams and captivate customers.',
    primaryPillars: ['LOVE', 'PAID_FOR'],
    requiredKeywords: ['Storytelling', 'Copywriting', 'Design', 'Marketing', 'Product', 'Branding', 'Visual'],
    recommendedActions: [
      'Build a public portfolio dissecting product onboarding flows and brand positioning.',
      'Explore Product Marketing Manager (PMM) and UX Writing career tracks.',
      'Launch a Substack newsletter deconstructing what makes software intuitive.'
    ],
    icon: 'Sparkles',
    color: 'from-amber-500 to-orange-500'
  },
  {
    id: 'impact_venture_creator',
    title: 'Impact-Driven Venture Creator',
    tagline: 'Building financially sustainable solutions for acute human needs.',
    summary: 'You embody the true intersection of Ikigai: you identify critical societal challenges, build viable economic models around them, and execute with passion and skill.',
    primaryPillars: ['LOVE', 'GOOD_AT', 'PAID_FOR', 'WORLD_NEEDS'],
    requiredKeywords: ['Strategic', 'Venture', 'Persuasion', 'Education', 'Justice', 'Building', 'Negotiation'],
    recommendedActions: [
      'Validate a lean MVP addressing a specific underserved community need in 30 days.',
      'Apply to social-impact incubator programs or pitch angel syndicates.',
      'Form an advisory circle of mentors in ethical enterprise building.'
    ],
    icon: 'Compass',
    color: 'from-amber-400 via-rose-500 to-indigo-600'
  }
];
