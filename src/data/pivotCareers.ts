import { PivotCareer } from '../types';

export const PIVOT_CAREERS_DB: PivotCareer[] = [
  {
    id: 'c1',
    title: 'UX Researcher & Strategy Lead',
    category: 'Product & Design',
    pivotFrom: ['Teaching', 'Customer Service', 'Hospitality', 'Academic Research', 'Administrative'],
    mbtiMatch: ['INFJ', 'INTJ', 'INFP', 'ENFP', 'INTP'],
    requiredTags: ['Active Empathetic Listening', 'UX User Interviews & Field Research', 'Product Design & UX/UI', 'Rapid Self-Directed Learning'],
    passionTags: ['Reading Human Psychology', 'Designing Visual Interfaces', 'Accessible Web Design for Disabilities', 'Affordable Mental Health Access'],
    salaryRange: '$85,000 - $145,000',
    whyFits: 'Leverages your innate empathy and observation skills to unblock product friction for millions.',
    roadmap: [
      'Master qualitative research frameworks & synthesis in Miro / Figma.',
      'Conduct 3 recorded user teardowns on popular web tools and build a case study.',
      'Network with Senior Researchers and publish a UX breakdown on LinkedIn or Substack.'
    ]
  },
  {
    id: 'c2',
    title: 'Data Analyst & Insights Translator',
    category: 'Analytics & Tech',
    pivotFrom: ['Accounting', 'Banking', 'Admin Operations', 'Nursing', 'Retail Management'],
    mbtiMatch: ['ISTJ', 'INTJ', 'INTP', 'ESTJ', 'ISTP'],
    requiredTags: ['Pattern Recognition & Synthesis', 'Python, SQL & Scripting', 'Data Science & Predictive Analytics', 'Extreme Detail & Quality Control'],
    passionTags: ['Analyzing Data & Trends', 'Data Visualization & Infographics', 'Data Science for Social Impact', 'Universal Financial Literacy'],
    salaryRange: '$75,000 - $130,000',
    whyFits: 'Combines analytical rigor with visual storytelling to turn raw numbers into high-value business decisions.',
    roadmap: [
      'Learn SQL querying fundamentals & Tableau / PowerBI dashboard design.',
      'Clean a public Kaggle dataset (e.g. clean energy or local transit) and document key findings.',
      'Build a GitHub portfolio highlighting 2 interactive visual dashboard case studies.'
    ]
  },
  {
    id: 'c3',
    title: 'Product Marketing Manager (PMM)',
    category: 'Marketing & Strategy',
    pivotFrom: ['Direct Sales', 'Journalism', 'High School Teaching', 'PR & Communications'],
    mbtiMatch: ['ENTP', 'ENFP', 'ENTJ', 'INTJ', 'ENFJ'],
    requiredTags: ['Positioning & Go-To-Market Strategy', 'Compelling Copywriting', 'Content Strategy & Editorial Lead', 'Translating Tech to Non-Techies'],
    passionTags: ['Marketing Psychology', 'Writing & Storytelling', 'Open Educational Resources (OER)', 'Pitching Ideas & Persuasion'],
    salaryRange: '$95,000 - $160,000',
    whyFits: 'Bridges creative storytelling with market psychology to position products that people love.',
    roadmap: [
      'Study core Product Marketing Alliance launch frameworks (ICP, battlecards, positioning).',
      'Write 2 in-depth product teardowns dissecting messaging of fast-growing SaaS apps.',
      'Partner with an indie founder to launch their Product Hunt campaign pro-bono.'
    ]
  },
  {
    id: 'c4',
    title: 'Agile Coach & Scrum Master',
    category: 'Operations & Leadership',
    pivotFrom: ['Project Management', 'Classroom Teaching', 'Event Planning', 'Healthcare Administration'],
    mbtiMatch: ['ENFJ', 'ESFJ', 'ISFJ', 'INFJ', 'ESTJ'],
    requiredTags: ['Workshop & Meeting Facilitation', 'Project Management & Roadmaps', 'Agile Coach & Scrum Master', 'Mediation & Conflict Resolution'],
    passionTags: ['Mentoring & Coaching', 'Neurodiverse Inclusive Workplaces', 'Facilitating Masterminds', 'Volunteering in Communities'],
    salaryRange: '$85,000 - $140,000',
    whyFits: 'Removes operational friction, shields engineering teams, and builds high-trust collaborative cultures.',
    roadmap: [
      'Earn PSM I (Professional Scrum Master) or CSM certification.',
      'Practice running mock sprint retrospectives and agile estimations in Jira / Linear.',
      'Attend local Agile meetups and shadow an existing Scrum Master on modern ceremonies.'
    ]
  },
  {
    id: 'c5',
    title: 'Technical Writer & API Documentarian',
    category: 'Content & Tech',
    pivotFrom: ['Language Teaching', 'Journalism', 'Legal Admin', 'Customer Support'],
    mbtiMatch: ['ISTJ', 'ISFJ', 'INTJ', 'INTP', 'INFJ'],
    requiredTags: ['Editorial Copy Editing & Proofing', 'API & Technical Documentation Writing', 'Extreme Detail & Quality Control', 'Translating Tech to Non-Techies'],
    passionTags: ['Writing & Storytelling', 'Open-Source Public Goods Software', 'Equitable Quality Education', 'Learning Foreign Languages'],
    salaryRange: '$80,000 - $135,000',
    whyFits: 'Transforms confusing engineering code into clean, accessible guides that developers and customers celebrate.',
    roadmap: [
      'Learn Markdown, Git GitHub workflows, and docs-as-code platforms (Docusaurus/Mintlify).',
      'Contribute improved documentation to 2 trending open-source GitHub repositories.',
      'Publish a sample API reference guide with endpoints, code samples, and troubleshooting.'
    ]
  },
  {
    id: 'c6',
    title: 'Customer Success Manager (CSM)',
    category: 'Client Services & Growth',
    pivotFrom: ['Retail Hospitality', 'Flight Attendant', 'Recruiting', 'Real Estate'],
    mbtiMatch: ['ESFJ', 'ENFJ', 'ISFJ', 'ESFP', 'ENFP'],
    requiredTags: ['Customer Retention & Success', 'Customer Success Management (CSM)', 'Active Empathetic Listening', 'Remaining Calm in Crisis'],
    passionTags: ['Mentoring & Coaching', 'Building Online Communities', 'At-Risk Youth Mentorship Programs', 'Pitching Ideas & Persuasion'],
    salaryRange: '$70,000 - $120,000',
    whyFits: 'Combines high emotional intelligence with structured client advocacy in high-retention software companies.',
    roadmap: [
      'Learn key SaaS retention metrics (NRR, Gross Churn, Health Scores, ARR expansion).',
      'Complete Gainsight or HubSpot Customer Success onboarding courses.',
      'Craft a proactive 90-day client onboarding playbook template.'
    ]
  },
  {
    id: 'c7',
    title: 'Sustainability & ESG Consultant',
    category: 'Impact & Business',
    pivotFrom: ['Supply Chain Logistics', 'Environmental Science', 'Corporate Procurement', 'Legal Compliance'],
    mbtiMatch: ['INTJ', 'INFJ', 'ENTJ', 'ENFJ', 'INTP'],
    requiredTags: ['Strategic Planning & Vision', 'Risk Assessment & Mitigation', 'Competitor & Market Research', 'Process Optimization & Lean Workflows'],
    passionTags: ['Sustainability & Circular Economy', 'Climate Action & Decarbonization', 'Eliminating Single-Use Plastics', 'Regenerative Agriculture & Soil Health'],
    salaryRange: '$85,000 - $150,000',
    whyFits: 'Directly helps corporations and municipalities reduce carbon footprints and comply with circular economy standards.',
    roadmap: [
      'Study GHG Protocol scopes 1-3 and international ESG reporting standards (CSRD, GRI).',
      'Conduct a mock carbon/waste audit for a local business and deliver an action plan.',
      'Publish thought leadership on LinkedIn breaking down circular economy business models.'
    ]
  },
  {
    id: 'c8',
    title: 'Frontend UI/UX Engineer',
    category: 'Product & Engineering',
    pivotFrom: ['Graphic Design', 'Architectural Drafting', 'Marketing Automation', 'Admin'],
    mbtiMatch: ['INFP', 'INTP', 'ENFP', 'ISFP', 'ISTP'],
    requiredTags: ['Full-Stack Web Development', 'Visual Branding & UI Design', 'Rapid Self-Directed Learning', 'REST/GraphQL API Integrations'],
    passionTags: ['Coding & Building Tech', 'UI/UX Interaction Tinkering', 'Accessible Web Design for Disabilities', 'Open-Source Public Goods Software'],
    salaryRange: '$90,000 - $155,000',
    whyFits: 'Brings visual aesthetics to life with clean TypeScript, modern web animations, and responsive accessibility.',
    roadmap: [
      'Master modern React 19, TypeScript, and Tailwind CSS utility architectures.',
      'Build and deploy 3 responsive, polished web applications with smooth motion interactions.',
      'Publish code to GitHub with detailed READMEs and live hosted demo URLs.'
    ]
  },
  {
    id: 'c9',
    title: 'Executive & Leadership Coach',
    category: 'Coaching & People',
    pivotFrom: ['Senior HR Management', 'Corporate Law', 'School Principal', 'Non-Profit Management'],
    mbtiMatch: ['ENFJ', 'ENTJ', 'INFJ', 'ENTP', 'ESFJ'],
    requiredTags: ['1-on-1 Mentorship & Career Guidance', 'Executive Leadership Coaching', 'Emotional Intelligence (EQ)', 'Active Empathetic Listening'],
    passionTags: ['Mentoring & Coaching', 'Reading Human Psychology', 'Neurodiverse Inclusive Workplaces', 'Facilitating Masterminds'],
    salaryRange: '$90,000 - $200,000',
    whyFits: 'Guides ambitious leaders through high-stakes career transitions, burnout recovery, and team scaling.',
    roadmap: [
      'Enroll in an ICF-accredited coach training program (e.g., Co-Active or iPEC).',
      'Coach 5 beta executives/managers pro-bono to hone your proprietary framework.',
      'Launch a weekly newsletter on leadership emotional intelligence and strategic alignment.'
    ]
  },
  {
    id: 'c10',
    title: 'Cybersecurity Threat & Governance Analyst',
    category: 'Security & Infrastructure',
    pivotFrom: ['IT Support / Helpdesk', 'Military Intelligence', 'Compliance Auditing', 'Network Admin'],
    mbtiMatch: ['INTJ', 'INTP', 'ISTJ', 'ESTJ', 'ISTP'],
    requiredTags: ['Cybersecurity Hygiene & Auditing', 'Cybersecurity Threat Analysis', 'Risk Assessment & Mitigation', 'Pattern Recognition & Synthesis'],
    passionTags: ['Digital Privacy & Human Rights', 'Cybersecurity for Non-Profits', 'Investigative Research & Sleuthing', 'Strategy Games & Chess'],
    salaryRange: '$85,000 - $145,000',
    whyFits: 'Protects critical digital infrastructure, user privacy, and organizational data from malicious vectors.',
    roadmap: [
      'Earn CompTIA Security+ or Google Cybersecurity Professional Certificate.',
      'Set up a home virtual lab and complete active capture-the-flag exercises on TryHackMe.',
      'Specialize in cloud security posture management (AWS / Azure IAM & SIEM).'
    ]
  },
  {
    id: 'c11',
    title: 'Instructional Designer & EdTech Creator',
    category: 'Education & Design',
    pivotFrom: ['K-12 Teaching', 'University Lecturing', 'Corporate HR Training', 'Curriculum Design'],
    mbtiMatch: ['INFJ', 'ENFJ', 'ISFJ', 'INTJ', 'INFP'],
    requiredTags: ['Creative Brainstorming & Lateral Ideas', 'Instructional Design & E-Learning', 'Visual Branding & UI Design', 'Rapid Self-Directed Learning'],
    passionTags: ['Teaching & Youth Development', 'Equitable Quality Education', 'EdTech Tools for Developing Regions', 'Designing Visual Interfaces'],
    salaryRange: '$75,000 - $125,000',
    whyFits: 'Converts complex curriculum into interactive, engaging digital courses and modern micro-learning journeys.',
    roadmap: [
      'Master modern instructional design models (ADDIE, SAM) and tools (Articulate 360 / Canvas).',
      'Build a portfolio showcasing 3 distinct interactive learning modules.',
      'Consult with edtech startups or online academies on student retention and course design.'
    ]
  },
  {
    id: 'c12',
    title: 'Fractional Operations & No-Code Architect',
    category: 'Operations & Systems',
    pivotFrom: ['Executive Assistant', 'Office Management', 'Logistics Coordinator', 'Bookkeeping'],
    mbtiMatch: ['ISTJ', 'INTJ', 'ESTJ', 'ENTJ', 'ISTP'],
    requiredTags: ['Process Optimization & Lean Workflows', 'Zapier/Make No-Code Pipelines', 'Fractional COO / Operations Lead', 'Extreme Detail & Quality Control'],
    passionTags: ['Organizing Spaces & Systems', 'AI Tools & Automation Flow', 'Zero-Waste Supply Chains', 'Financial Markets & Investing'],
    salaryRange: '$80,000 - $150,000',
    whyFits: 'Saves companies hundreds of manual hours every week by building automated workflows with zero coding bloat.',
    roadmap: [
      'Master Make.com, Airtable, Zapier, and Notion API database automations.',
      'Automate an entire mock business pipeline from client lead capture to invoice generation.',
      'Offer free workflow audits to 3 local agencies to earn glowing client testimonials.'
    ]
  }
];
