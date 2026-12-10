import type { AssetId } from './assets';

export const PORTFOLIO_URL = 'https://sathyarv-portfolio.pages.dev';

export type SectionId =
  | 'home'
  | 'about'
  | 'experience'
  | 'skills'
  | 'projects'
  | 'leadership'
  | 'achievements'
  | 'certificates'
  | 'contact';

export interface NavItem {
  id: SectionId;
  label: string;
  href: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'experience', label: 'Experience', href: '#experience' },
  { id: 'skills', label: 'Skills', href: '#skills' },
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'leadership', label: 'Leadership', href: '#leadership' },
  { id: 'achievements', label: 'Achievements', href: '#achievements' },
  { id: 'certificates', label: 'Certificates', href: '#certificates' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

export interface ExperienceStat {
  val: string;
  lbl: string;
  sub: string;
}

export interface ExperienceCardData {
  id: number;
  pillLabel: string;
  codeLabel: string;
  orgName: string;
  dateBadge: string;
  hasLeadingDot?: boolean;
  roleTitle: string;
  projectSub: string;
  description: string;
  tags: string[];
  linkLabel?: string;
  linkHref?: string;
  certPdfAssetId?: AssetId;
  mobileStats: Array<{ val: string; lbl: string; coralAccent?: boolean }>;
  telemetryStats: [ExperienceStat, ExperienceStat, ExperienceStat];
}

export const EXPERIENCE_CARDS: ExperienceCardData[] = [
  {
    id: 0,
    pillLabel: '01 NITTTR',
    codeLabel: '01 \u00b7 NITTTR CHENNAI',
    orgName: 'NITTTR Chennai',
    dateBadge: '3\u201325 JUN 2026',
    hasLeadingDot: true,
    roleTitle: 'WEB DEVELOPMENT INTERN',
    projectSub: 'ORL Website: Public Site and Admin Dashboard',
    description:
      'With one teammate, renovated 8+ pages, added 4+, and built a Supabase admin dashboard that syncs live with the public site.',
    tags: ['HTML', 'CSS', 'JavaScript', 'Supabase'],
    linkLabel: 'GITHUB \u2197',
    linkHref: 'https://github.com/zylan07/ORL_Website',
    certPdfAssetId: 'intern01Pdf',
    mobileStats: [
      { val: '8+ / 4+', lbl: 'Pages Renovated' },
      { val: '3 Buckets', lbl: 'Supabase Live' },
      { val: '10 / 10', lbl: 'Reqs Met', coralAccent: true },
    ],
    telemetryStats: [
      { val: '8+ / 4+', lbl: 'Pages Renovated & Added', sub: 'Public site & admin portal' },
      { val: '3 Buckets', lbl: 'Supabase Backend', sub: 'Live sync across interfaces' },
      { val: '10 / 10', lbl: 'Client Requirements Met', sub: 'Delivered in 2-member team' },
    ],
  },
  {
    id: 1,
    pillLabel: '02 INFOSYS',
    codeLabel: '02 \u00b7 INFOSYS VIRTUAL INTERNSHIP 6.0',
    orgName: 'Infosys Springboard 6.0',
    dateBadge: 'FEB \u2013 APR 2026',
    roleTitle: 'ARTIFICIAL INTELLIGENCE INTERN',
    projectSub: 'AI Knowledge Graph Builder, Batch 13',
    description:
      'Four-member team building a knowledge graph tool across four milestones, with documentation and presentation work alongside the build.',
    tags: ['Python', 'NLP', 'Knowledge Graphs'],
    linkLabel: 'GITHUB \u2197',
    linkHref: 'https://github.com/zylan07/AI-Knowledge-Graph-Builder-Sathya-R-V',
    certPdfAssetId: 'intern02Pdf',
    mobileStats: [
      { val: '4 / 4', lbl: 'Milestones' },
      { val: '4-Member', lbl: 'AI Team' },
      { val: 'Certified', lbl: 'Springboard', coralAccent: true },
    ],
    telemetryStats: [
      { val: '4 / 4', lbl: 'Milestones Completed', sub: 'End-to-end project delivery' },
      { val: '4-Member', lbl: 'Collaborative AI Team', sub: 'Knowledge graph workflows' },
      { val: 'Certified', lbl: 'Infosys Springboard', sub: 'Virtual Internship 6.0' },
    ],
  },
  {
    id: 2,
    pillLabel: '03 KANAVU',
    codeLabel: '03 \u00b7 KANAVU STARTUP VILLAGE',
    orgName: 'Kanavu Startup Village',
    dateBadge: 'DEC 2025 \u2013 JAN 2026',
    roleTitle: 'WEB DEVELOPMENT INTERN',
    projectSub: 'Digital Village India Pvt Ltd: Startup Frontend',
    description:
      'Built responsive UI in HTML, CSS and JavaScript across four startup web apps, deploying 5+ UI features with 15% higher engagement and 20% faster loads.',
    tags: ['HTML', 'CSS', 'JavaScript', 'Responsive UI'],
    certPdfAssetId: 'intern03Pdf',
    mobileStats: [
      { val: '5+ UI', lbl: '4 Web Apps' },
      { val: '+15%', lbl: 'Engagement' },
      { val: '+20%', lbl: 'Load Speed', coralAccent: true },
    ],
    telemetryStats: [
      { val: '5+ UI', lbl: 'Features Across 4 Apps', sub: 'Startup web frontend' },
      { val: '+15%', lbl: 'Engagement Lift', sub: 'Responsive UI rollout' },
      { val: '+20%', lbl: 'Faster Page Loads', sub: 'Frontend optimization' },
    ],
  },
];

export type SkillIconId =
  | 'python'
  | 'typescript'
  | 'javascript'
  | 'java'
  | 'c'
  | 'dart'
  | 'html5'
  | 'css3'
  | 'sql'
  | 'react'
  | 'nextjs'
  | 'vite'
  | 'tailwind'
  | 'flutter'
  | 'streamlit'
  | 'fastapi'
  | 'flask'
  | 'nodejs'
  | 'supabase'
  | 'sqlite'
  | 'mongodb'
  | 'reportlab'
  | 'gsheets'
  | 'sklearn'
  | 'sbert'
  | 'openclip'
  | 'blip'
  | 'faiss'
  | 'nlp'
  | 'kg'
  | 'gemini'
  | 'cloudflare'
  | 'aws'
  | 'render'
  | 'git'
  | 'github';

export interface SkillItemData {
  name: string;
  icon: SkillIconId;
  note: string;
}

export interface SkillDomainData {
  num: string;
  title: string;
  focus: string;
  count: string;
  outcome: string;
  items: SkillItemData[];
}

export const SKILL_DOMAINS: SkillDomainData[] = [
  {
    num: '01',
    title: 'Core Languages',
    focus: 'Typed web foundations, systems logic & Python engineering',
    count: '09',
    outcome:
      "Powers CitySafe, TechByte '26 systems, CampusCalc, DSA workflows, and internships across Python, Java, TypeScript, JS, and SQL.",
    items: [
      { name: 'Python', icon: 'python', note: 'AI & Backend \u2014 CitySafe \u2022 ASCEND' },
      { name: 'TypeScript', icon: 'typescript', note: "Typed UI \u2014 TechByte '26" },
      { name: 'JavaScript', icon: 'javascript', note: 'Web Logic \u2014 Kanavu Apps' },
      { name: 'Java', icon: 'java', note: 'DSA, OOP & backend logic' },
      { name: 'C', icon: 'c', note: 'Systems & DSA \u2014 HackerRank Bronze' },
      { name: 'Dart', icon: 'dart', note: 'Mobile Apps \u2014 CampusCalc' },
      { name: 'HTML5', icon: 'html5', note: 'Markup \u2014 Kanavu \u2022 NITTTR' },
      { name: 'CSS3', icon: 'css3', note: 'Styling \u2014 Design Systems' },
      { name: 'SQL', icon: 'sql', note: 'Queries \u2014 MySQL \u2022 SQLite' },
    ],
  },
  {
    num: '02',
    title: 'Frontend & UI',
    focus: 'Bespoke interfaces & cross-platform apps',
    count: '06',
    outcome:
      "Delivered TechByte '26 (Best UI Website), ASCEND web interface, and responsive mobile/web apps.",
    items: [
      { name: 'React', icon: 'react', note: "Web UI \u2014 TechByte '26 (Best UI)" },
      { name: 'Next.js', icon: 'nextjs', note: 'App Router \u2014 ASCEND \u2022 Stock' },
      { name: 'Vite', icon: 'vite', note: 'Build Tool \u2014 TechByte Portal' },
      { name: 'Tailwind CSS', icon: 'tailwind', note: "Design Tokens \u2014 TechByte '26" },
      { name: 'Flutter', icon: 'flutter', note: 'Mobile UI \u2014 CampusCalc' },
      { name: 'Streamlit', icon: 'streamlit', note: 'Data Apps & AI Prototypes' },
    ],
  },
  {
    num: '03',
    title: 'Backend & Data',
    focus: 'APIs, databases, live sync & document pipelines',
    count: '08',
    outcome:
      'Built automated PDF certificate pipelines, MongoDB document schemas, live Supabase sync, and multi-event registration flows.',
    items: [
      { name: 'FastAPI', icon: 'fastapi', note: 'Python APIs \u2014 CitySafe \u2022 ASCEND' },
      { name: 'Flask', icon: 'flask', note: 'Micro-APIs \u2014 Python Services' },
      { name: 'Node.js', icon: 'nodejs', note: 'Gateways \u2014 Express \u2022 SIH26129' },
      { name: 'Supabase', icon: 'supabase', note: 'Auth & DB \u2014 NITTTR ORL' },
      { name: 'SQLite', icon: 'sqlite', note: 'Local Store \u2014 Audit Ledgers' },
      { name: 'MongoDB', icon: 'mongodb', note: 'NoSQL schemas, CRUD & Atlas' },
      { name: 'ReportLab', icon: 'reportlab', note: 'PDF Engine \u2014 Certificate Portal' },
      {
        name: 'Google Sheets & Drive',
        icon: 'gsheets',
        note: 'Cloud Sync \u2014 Registration Portal',
      },
    ],
  },
  {
    num: '04',
    title: 'AI, ML & Retrieval',
    focus: 'Classification, embeddings & multimodal search',
    count: '08',
    outcome:
      'Implemented KNN infrastructure risk classification (90%+ test accuracy), semantic search, and multimodal retrieval.',
    items: [
      { name: 'scikit-learn', icon: 'sklearn', note: 'ML Models \u2014 CitySafe KNN' },
      { name: 'Sentence-BERT', icon: 'sbert', note: 'Embeddings \u2014 ASCEND \u2022 SIH26129' },
      { name: 'OpenCLIP', icon: 'openclip', note: 'Multimodal \u2014 Product Intelligence' },
      { name: 'BLIP', icon: 'blip', note: 'Vision-Lang \u2014 Product Intelligence' },
      { name: 'FAISS', icon: 'faiss', note: 'Vector Search \u2014 Product Intelligence' },
      { name: 'NLP', icon: 'nlp', note: 'Text Pipelines \u2014 Infosys KG Builder' },
      { name: 'Knowledge Graphs', icon: 'kg', note: 'Entity Graphs \u2014 Infosys Batch 13' },
      { name: 'Gemini API', icon: 'gemini', note: "Generative AI \u2014 Z's Toolboxxx" },
    ],
  },
  {
    num: '05',
    title: 'Cloud & Workflow',
    focus: 'Edge deploys, cloud foundations & version control',
    count: '05',
    outcome:
      'Shipped production frontends and APIs via Cloudflare Workers, AWS, Render, and structured Git workflows.',
    items: [
      { name: 'Cloudflare Workers', icon: 'cloudflare', note: "Edge Deploy \u2014 TechByte '26" },
      { name: 'AWS', icon: 'aws', note: 'Cloud Arch \u2014 Essentials \u2022 Scholars' },
      { name: 'Render', icon: 'render', note: 'API Hosting \u2014 Full-Stack Builds' },
      { name: 'Git', icon: 'git', note: 'Version Ctrl \u2014 All Repositories' },
      { name: 'GitHub', icon: 'github', note: 'Collaboration \u2014 github.com/zylan07' },
    ],
  },
];

export interface FeaturedProjectData {
  num: string;
  cat: string;
  badge: string;
  coral: boolean;
  title: string;
  sub: string;
  devSlot: string;
  assetId: AssetId;
  mobileSummary: string;
  summary: string;
  stack: string[];
  actions: Array<{ label: string; href: string; primary: boolean }>;
  dockBadge?: string;
}

export const FEATURED_PROJECTS: FeaturedProjectData[] = [
  {
    num: '01',
    cat: 'FRONTEND & UI/UX',
    badge: 'BEST UI WEBSITE',
    coral: true,
    title: "TechByte Summit '26 \u2014 Web Platform",
    sub: 'Official symposium platform & Code Vault UI',
    devSlot: 'SCREENSHOT 01 \u2014 16:10 (TECHBYTE WEB PLATFORM)',
    assetId: 'project01',
    mobileSummary:
      "Official symposium web platform and Code Vault experience built on a custom Obsidian Redact UI system.",
    summary:
      "Official symposium web platform showcasing six technical tracks and an interactive Code Vault experience in a custom red-and-black Obsidian Redact design system. Recognized as Best UI Website.",
    stack: ['React', 'Vite', 'Tailwind CSS', 'Cloudflare Workers'],
    actions: [
      { label: 'Live Demo \u2197', href: 'https://techbytesummit26.kprcse.workers.dev/', primary: true },
      { label: 'GitHub \u2197', href: 'https://github.com/zylan07/money_heist_symposium_web', primary: false },
    ],
  },
  {
    num: '02',
    cat: 'FULL-STACK AUTOMATION',
    badge: 'LIVE ON CLOUDFLARE',
    coral: false,
    title: "TechByte Summit '26 \u2014 Team Registration",
    sub: 'Multi-event registration & deduplication engine',
    devSlot: 'SCREENSHOT 02 \u2014 16:10 (REGISTRATION PLATFORM)',
    assetId: 'project02',
    mobileSummary:
      'Multi-event registration carrying shared team state across Google Sheets, Drive receipts and duplicate checks.',
    summary:
      'Multi-event registration platform carrying shared team details across four events while writing per-event Google Sheets records, Drive screenshot uploads, unique IDs and duplicate-submission protection.',
    stack: ['React', 'Vite', 'Google Apps Script', 'Sheets & Drive', 'Cloudflare Workers'],
    actions: [
      { label: 'Live Demo \u2197', href: 'https://registration--tech-byte-summit-26.kprcse.workers.dev/', primary: true },
      { label: 'GitHub \u2197', href: 'https://github.com/zylan07/Registration--Tech-Byte-Summit-26', primary: false },
    ],
  },
  {
    num: '03',
    cat: 'WORKFLOW AUTOMATION',
    badge: 'LIVE ON RENDER',
    coral: false,
    title: "TechByte Summit '26 \u2014 Certificate Engine",
    sub: 'Roster validation, PDF build, ZIP & SMTP delivery',
    devSlot: 'SCREENSHOT 03 \u2014 16:10 (CERTIFICATE ENGINE)',
    assetId: 'project03',
    mobileSummary:
      'End-to-end certificate pipeline with data ingestion, live previews, PDF generation, ZIP export and email delivery.',
    summary:
      'End-to-end certificate automation pipeline handling Excel/CSV roster ingestion, validation, live previews, PDF generation, ZIP packaging and automated Gmail SMTP delivery via React + FastAPI.',
    stack: ['React', 'TypeScript', 'FastAPI', 'Pandas', 'ReportLab', 'Pillow', 'Render'],
    actions: [
      { label: 'Live Demo \u2197', href: 'https://techbyte-certificate-portal.onrender.com', primary: true },
      { label: 'GitHub \u2197', href: 'https://github.com/zylan07/techbyte-certificate-portal', primary: false },
    ],
  },
  {
    num: '04',
    cat: 'INDUSTRY TEAM SOLUTION',
    badge: 'CIA RECOGNIZED',
    coral: true,
    title: 'MSME Stock Management System',
    sub: 'Inward/outward stock tracking, partners & reports',
    devSlot: 'SCREENSHOT 04 \u2014 16:10 (STOCK MANAGEMENT SYSTEM)',
    assetId: 'project04',
    mobileSummary:
      'Inward/outward stock tracking, partner records, dashboards, PDF/Excel reports and notifications. CIA recognized.',
    summary:
      'Four-member team build handling inward/outward stock tracking, business partner management, role-based dashboards, PDF/Excel reporting and notifications. Walkthrough presented to and recognized by CIA Coimbatore.',
    stack: ['Next.js', 'React', 'Node.js', 'Express', 'MySQL', 'JWT'],
    actions: [
      { label: 'GitHub Repo \u2197', href: 'https://github.com/zylan07/inventory-system-v2', primary: false },
    ],
    dockBadge: 'CIA Recognized',
  },
  {
    num: '05',
    cat: 'AI / ML & FULL-STACK',
    badge: '90%+ TEST ACCURACY',
    coral: false,
    title: 'CitySafe \u2014 AI Infrastructure Monitor',
    sub: 'KNN damage detection, risk scoring & live alerts',
    devSlot: 'SCREENSHOT 05 \u2014 16:10 (CITYSAFE MAP & AI)',
    assetId: 'project05',
    mobileSummary:
      'Team project: KNN classifier (90%+ reported test accuracy), FastAPI risk scoring, risk map and alerts.',
    summary:
      'Collaborative team project: a KNN classifier (90%+ reported test accuracy) labels infrastructure Damaged or Safe. FastAPI scores risk from damage, rainfall and traffic, shown on a risk map with alerts.',
    stack: ['Python', 'scikit-learn (KNN)', 'FastAPI', 'REST API', 'Risk Map', 'Vercel'],
    actions: [
      { label: 'Live Demo \u2197', href: 'https://city-safe-ai-smart-infrastructure-m.vercel.app/', primary: true },
      { label: 'GitHub \u2197', href: 'https://github.com/zylan07/CitySafe-AI-Smart-Infrastructure-Monitoring', primary: false },
    ],
  },
  {
    num: '06',
    cat: 'AI / ML & FULL-STACK',
    badge: '1,000+ COURSES',
    coral: true,
    title: 'ASCEND: AI Course Recommender',
    sub: 'Semantic course matching from skills and goals',
    devSlot: 'SCREENSHOT 06 \u2014 16:10 (ASCEND RECOMMENDER)',
    assetId: 'project06',
    mobileSummary:
      'Team project: semantic course recommendations over 1,000+ courses with price, duration and level filters.',
    summary:
      "Four-member team project matching a user's skills and interests to a 1,000+ course dataset with semantic similarity (SentenceTransformers, scikit-learn), plus price, duration and level filters. Next.js frontend, FastAPI backend.",
    stack: ['Next.js', 'React', 'FastAPI', 'SentenceTransformers', 'scikit-learn'],
    actions: [
      { label: 'GitHub Repo \u2197', href: 'https://github.com/zylan07/ascend-app', primary: false },
    ],
    dockBadge: '1,000+ Courses',
  },
];

export interface ArchiveProjectData {
  code: string;
  title: string;
  desc: string;
  assetId: AssetId;
  devSlot: string;
  githubHref?: string;
  documentPdfAssetId?: AssetId;
  documentLabel?: string;
}

export const ARCHIVE_PROJECTS: ArchiveProjectData[] = [
  {
    code: '01 \u00b7 MULTIMODAL AI & HANDBOOK',
    title: 'Modern AI Systems \u2014 Handbook & Product Intelligence',
    desc: 'Authored 9-page visual engineering handbook and live AlgoUniversity workshop paired with OpenCLIP/BLIP embeddings and FAISS vector search for multimodal product discovery, duplicate detection, and RAG pipelines.',
    assetId: 'archive01',
    devSlot: 'ARCHIVE 01 \u2014 HANDBOOK & PRODUCT INTELLIGENCE',
    documentPdfAssetId: 'algoHandbookPdf',
    documentLabel: 'HANDBOOK PDF',
  },
  {
    code: '02 \u00b7 ANALYTICS & GEOSPATIAL',
    title: 'Global Climate Trends Analysis (2000\u20132025)',
    desc: 'Multi-platform diagnostic analytics and geospatial visualization across Power BI (custom 7-visual DAX Report Page Tooltip, Risk-Resilience Quadrant Plot), Tableau, QGIS (Choropleth Map) and D3.js (Color-Graded Bubble Plot).',
    assetId: 'archive02',
    devSlot: 'ARCHIVE 02 \u2014 16:10 (GLOBAL CLIMATE TRENDS)',
    documentPdfAssetId: 'reportClimatePdf',
    documentLabel: 'REPORT PDF',
  },
  {
    code: '03 \u00b7 ENGINEERING UTILITIES',
    title: "Z's Toolboxxx",
    desc: 'Vanilla JS engineering utility suite integrating Gemini AI, Math.js matrix operations (determinant, inverse, transpose), Boolean truth table validator, real-time Morse code DSP, unit/currency converters, QR encoder and jsPDF export.',
    assetId: 'archive03',
    devSlot: "ARCHIVE 03 \u2014 16:10 (Z'S TOOLBOXXX SUITE)",
  },
  {
    code: '04 \u00b7 INTERACTIVE WEB APP',
    title: 'Pok\u00e9dex Studio',
    desc: 'Interactive Pok\u00e9API web app with Kanto\u2013Paldea region filters, full evolution chains, drag-and-drop Team Builder with battle simulation, Chart.js stats modal, mini-game and html2canvas one-click PNG export.',
    assetId: 'archive04',
    devSlot: 'ARCHIVE 04 \u2014 16:10 (POKEDEX STUDIO)',
  },
  {
    code: '05 \u00b7 SEMANTIC MIDDLEWARE',
    title: 'SIH26129 Interoperability Middleware',
    desc: 'Prototype Sentence-BERT field mapping that routes uncertain matches to human review behind a Node.js consent gateway.',
    assetId: 'archive05',
    devSlot: 'ARCHIVE 05 \u2014 16:10 (SIH26129 MIDDLEWARE)',
  },
  {
    code: '06 \u00b7 FLUTTER MOBILE APP',
    title: 'CampusCalc \u2014 Offline Academic Companion',
    desc: 'Offline Flutter app for GPA, CGPA and attendance planning. Team of three; 27/27 tests passed at checkpoint.',
    assetId: 'archive06',
    devSlot: 'ARCHIVE 06 \u2014 CAMPUSCALC FLUTTER',
  },
];

export interface LeadershipRoleEntry {
  subDate?: string;
  title: string;
  desc: string;
}

export interface LeadershipTimelineSlot {
  num: string;
  period: string;
  roles: LeadershipRoleEntry[];
}

export const LEADERSHIP_TIMELINE: LeadershipTimelineSlot[] = [
  {
    num: '01',
    period: 'JAN \u2013 NOV 2025',
    roles: [
      {
        subDate: 'Jan \u2013 Sep 2025',
        title: 'Executive Member \u2014 KPRIET Radio Club',
        desc: "Explored RJ-style speaking, hosted campus events as emcee (including ACM-W's AI in Healthcare conclave), and assisted major club event planning.",
      },
      {
        subDate: 'Aug \u2013 Nov 2025',
        title: 'Executive Member \u2014 KPRIET Graffio Club',
        desc: 'Supported early student creative club initiatives and KPRIET Sangamam campus coordination.',
      },
    ],
  },
  {
    num: '02',
    period: 'SEP 2025 \u2013 JUN 2026',
    roles: [
      {
        subDate: 'Sep 2025 \u2013 Jun 2026',
        title: 'Club Coordinator \u2014 KPRIET Radio Club',
        desc: 'Planned semester programming, directed executive members, launched the Dialogue Dubs event, and emceed flagship college events.',
      },
      {
        subDate: 'Nov 2025 \u2013 Apr 2026',
        title: 'Club Coordinator \u2014 KPRIET Graffio Club',
        desc: 'Led creative event planning, logistics, and design execution across KPRIET Sangamam activities.',
      },
    ],
  },
  {
    num: '03',
    period: '2025 \u2013 APR 2026',
    roles: [
      {
        subDate: '2025 \u2013 2026',
        title: 'Class Representative \u2014 B.E. CSE (3rd Sem)',
        desc: 'Recognized by Student Affairs for coordinating academic communication and class initiatives between students and faculty.',
      },
      {
        subDate: 'Mar \u2013 Apr 2026',
        title: 'AI Panelist & Technical Seminar Speaker',
        desc: 'Served as student panelist alongside industry founders at the CSE Freelancing Industry Conclave (Mar 2026) and delivered a Theory of Computation seminar on CFLs (Apr 2026).',
      },
    ],
  },
  {
    num: '04',
    period: 'JUN \u2013 DEC 2026',
    roles: [
      {
        subDate: 'Jun \u2013 Dec 2026',
        title: 'Campus Mantri \u2014 GeeksforGeeks (KPRIET)',
        desc: "Official 6-month campus representative promoting student developer programs and bringing GeeksforGeeks backing to TechByte '26 contests.",
      },
      {
        subDate: 'Jul 2026',
        title: "Industry Conclave Volunteer \u2014 Synergy '26",
        desc: "Coordinated corporate guest interaction and student Q&A for KPRIET CDC's flagship industry event (5,100+ students, 35+ partners).",
      },
    ],
  },
  {
    num: '05',
    period: 'JUL \u2013 OCT 2026',
    roles: [
      {
        subDate: 'Jul 2026 \u2013 Present',
        title: "Documentation Head & Fest Lead \u2014 IGNITRRON '26",
        desc: "Leads fest documentation, led the decoration committee's overnight 4:30 AM finish, handled stall coordination, and built on the official website team.",
      },
      {
        subDate: 'Oct 2026',
        title: "Overall Coordinator \u2014 TechByte Summit '26",
        desc: 'Directed two-day national symposium operations across six events, a 12-hour Code Vault hackathon, student teams, and 700+ participants.',
      },
    ],
  },
];

export interface HonorRibbonItem {
  num: string;
  tag: string;
  badge: string;
  coral: boolean;
  title: string;
  sub: string;
}

export const HONORS_RIBBON: HonorRibbonItem[] = [
  { num: '01', tag: 'INDUSTRY HONOR', badge: 'CIA COIMBATORE', coral: true, title: 'CIA Industry Recognition', sub: 'MSME Stock Management System' },
  { num: '02', tag: 'UI / FRONTEND', badge: 'BEST UI WEBSITE', coral: true, title: "TechByte Summit '26 Web", sub: 'Event Website Recognition' },
  { num: '03', tag: 'NATIONAL IDEATHON', badge: 'TOP 15 / 246 TEAMS', coral: true, title: 'Varchasva 2026', sub: 'Bits&Bytes Noida \u2022 WebWorkers' },
  { num: '04', tag: 'SDG IDEATHON', badge: '2ND PRIZE', coral: true, title: 'SDG Conclave 2026', sub: 'AI Tools for Quality Education' },
  { num: '05', tag: 'INNOVATION', badge: 'TOP 20 + SEED FUNDING', coral: true, title: 'Campus Innovation 2026', sub: 'Round 2 & Seed Grant \u2022 KPRIET' },
  { num: '06', tag: 'SKILL CONTEST', badge: '94.27 PERCENTILE', coral: true, title: 'Young Turks 2025', sub: 'Naukri Campus Certificate of Merit' },
  { num: '07', tag: 'DATA SCIENCE', badge: 'TOP PERFORMER', coral: false, title: 'Nunnari Bootcamp', sub: '5-Day EDA & Classification (~81%)' },
  { num: '08', tag: 'PROJECT EXPO', badge: 'PRIZE WINNER', coral: true, title: 'STEM Project Expo', sub: 'Arduino Radar \u2022 INNOVSENSE 2025' },
  { num: '09', tag: 'COURSE HONORS', badge: 'BEST PROJECT & INTERACTION', coral: false, title: 'AI Essentials Course', sub: 'Dual Awards \u2022 Product & Demo' },
  { num: '10', tag: 'CULTURAL PODIUMS', badge: '3RD & 2ND PLACE', coral: false, title: 'Cultural Podiums', sub: "KANAM '26 & Let's Dance '25" },
];

export interface SpotlightItem {
  num: string;
  badge: string;
  date: string;
  eyebrow: string;
  title: string;
  sub: string;
  stats: [[string, string], [string, string], [string, string]];
  mobileStats: [[string, string], [string, string], [string, string]];
  desc: string;
  tags: string[];
}

export const SPOTLIGHT_DATA: SpotlightItem[] = [
  {
    num: '01',
    badge: 'INDUSTRY RECOGNITION',
    date: 'AUG 2026',
    eyebrow: 'CIA COIMBATORE RECOGNITION',
    title: 'MSME STOCK SYSTEM HONOR',
    sub: 'Chinnavedambatti Industrial Association (CIA), Coimbatore',
    stats: [['CIA Honor', 'Industry Body'], ['4-Member', 'KPRIET Team'], ['MSME Demo', 'Walkthrough']],
    mobileStats: [['CIA Honor', 'Industry Body'], ['4-Member', 'CSE Team'], ['MSME Scope', 'Walkthrough']],
    desc: 'Recognized by Chinnavedambatti Industrial Association (CIA), Coimbatore after presenting the MSME Stock Management walkthrough to CIA members and industry representatives.',
    tags: ['Industry Recognition', 'MSME Impact'],
  },
  {
    num: '02',
    badge: 'UI / FRONTEND RECOGNITION',
    date: 'OCT 2026',
    eyebrow: 'EVENT WEBSITE RECOGNITION',
    title: 'BEST UI WEBSITE',
    sub: "TechByte Summit '26 \u2014 Event Platform",
    stats: [['Best UI', 'Website Recognition'], ['Obsidian', 'Redact Design System'], ['6 Tracks', '+ Code Vault']],
    mobileStats: [['Best UI', 'Recognition'], ['Obsidian', 'Redact UI'], ['6 Tracks', '+ Code Vault']],
    desc: "Recognized as Best UI Website for the official TechByte Summit '26 site built on an Obsidian Redact identity in React, Vite and Tailwind CSS.",
    tags: ['UI/UX Craft', 'React & Vite'],
  },
  {
    num: '03',
    badge: 'NATIONAL IDEATHON',
    date: 'AUG 2026',
    eyebrow: 'TOP 15 OF 246 TEAMS',
    title: 'VARCHASVA 2026',
    sub: 'Bits&Bytes Noida \u2022 Team The WebWorkers',
    stats: [['Top 15', 'of 246 Teams'], ['Final Round', 'Presented'], ['National', 'Bits&Bytes Noida']],
    mobileStats: [['Top 15', 'of 246 Teams'], ['Final Round', 'Presented'], ['National', 'Bits&Bytes']],
    desc: 'Placed among the Top 15 teams nationally out of 246 teams with Team The WebWorkers at Varchasva 2026, organized by Bits&Bytes Noida.',
    tags: ['National Ideathon', 'Top 15 Finish'],
  },
  {
    num: '04',
    badge: 'IDEATHON PODIUM',
    date: 'APR 2026',
    eyebrow: 'SDG 4 IDEATHON \u2022 KPRIET',
    title: 'SDG CONCLAVE \u2014 2ND PRIZE',
    sub: 'AI Tools for Quality Education \u2022 Sustainability Conclave',
    stats: [['2nd Prize', 'SDG 4 Track'], ['18 Apr 2026', 'Award Date'], ['AI Education', 'Ideathon Pitch']],
    mobileStats: [['2nd Prize', 'SDG 4 Track'], ['Apr 2026', 'Conclave'], ['AI Tools', 'Quality Ed']],
    desc: 'Secured 2nd Prize in the SDG 4 Ideathon ("AI Tools for Quality Education") at KPRIET Sustainability / SDG Conclave on April 18, 2026.',
    tags: ['2nd Prize', 'AI in Education'],
  },
  {
    num: '05',
    badge: 'INNOVATION HONOR',
    date: '2026',
    eyebrow: 'TOP 20 TEAMS \u2022 SEED FUNDING',
    title: 'CAMPUS INNOVATION 2026',
    sub: 'KPR Institute of Engineering and Technology',
    stats: [['Top 20', 'Teams Selected'], ['Round 2', 'Qualified'], ['Seed Fund', 'Received']],
    mobileStats: [['Top 20', 'Selected'], ['Round 2', 'Qualified'], ['Seed Fund', 'Awarded']],
    desc: "Qualified for Round 2 and placed in the Top 20 teams in KPRIET's problem-statement competition, earning seed funding for the build.",
    tags: ['Top 20 Finalist', 'Seed Funded'],
  },
  {
    num: '06',
    badge: 'NATIONAL SKILL CONTEST',
    date: 'SEP 2025',
    eyebrow: 'CERTIFICATE OF MERIT',
    title: 'YOUNG TURKS \u2014 94.27%ILE',
    sub: 'Naukri Campus Young Turks 2025',
    stats: [['94.27%ile', 'National Score'], ['Merit Cert', 'Awarded'], ['29 Sep 2025', 'Issue Date']],
    mobileStats: [['94.27%ile', 'National'], ['Merit Cert', 'Awarded'], ['Sep 2025', 'Result']],
    desc: "Awarded Certificate of Merit for scoring in the 94.27 percentile at Naukri Campus Young Turks 2025, India's largest student skill contest.",
    tags: ['94.27 Percentile', 'Certificate of Merit'],
  },
  {
    num: '07',
    badge: 'DATA SCIENCE BOOTCAMP',
    date: '2025',
    eyebrow: 'TOP PERFORMER SELECTION',
    title: 'NUNNARI DATA SCIENCE',
    sub: '5-Day EDA, Regression & Classification Bootcamp',
    stats: [['Top Perf.', 'Selected Cohort'], ['~81% Acc', 'Titanic Model'], ['5-Day', 'ML Sprint']],
    mobileStats: [['Top Perf.', 'Cohort'], ['~81% Acc', 'Classification'], ['5-Day', 'ML Bootcamp']],
    desc: 'Selected as one of the Top Performers across a 5-day EDA, regression and classification bootcamp after building a ~81% accuracy Titanic classifier.',
    tags: ['Top Performer', 'Supervised ML'],
  },
  {
    num: '08',
    badge: 'EXPO PRIZE WINNER',
    date: 'FEB 2025',
    eyebrow: 'STEM EXPO & INNOVSENSE 2025',
    title: 'STEM EXPO \u2014 ARDUINO RADAR',
    sub: 'Winner, KPRIET STEM Project Expo \u2022 INNOVSENSE 2025',
    stats: [['Winner', 'STEM Expo'], ['Arduino', 'Processing IDE'], ['CIIED Expo', 'INNOVSENSE']],
    mobileStats: [['Winner', 'STEM Expo'], ['Arduino', 'Processing IDE'], ['CIIED', 'Showcased']],
    desc: "Won a prize at KPRIET's STEM Project Expo and showcased at INNOVSENSE 2025 (CIIED) for building a real-time Radar using Arduino and Processing IDE.",
    tags: ['Expo Winner', 'Embedded Radar'],
  },
  {
    num: '09',
    badge: 'ACADEMIC EXCELLENCE',
    date: '2025',
    eyebrow: 'DUAL COURSE AWARDS',
    title: 'AI ESSENTIALS \u2014 DUAL HONORS',
    sub: 'One-Credit AI Essentials Course \u2022 KPRIET',
    stats: [['Best Proj.', 'Engineering'], ['Best Demo', 'Live Pitch'], ['Dual Honor', '1-Credit Course']],
    mobileStats: [['Best Project', 'Engineering'], ['Best Demo', 'Interaction'], ['Dual Honor', 'Course']],
    desc: 'Earned dual awards for Best Project and Best Interaction recognizing iterative product engineering and live technical presentation in AI Essentials.',
    tags: ['Best Project', 'Best Interaction'],
  },
  {
    num: '10',
    badge: 'STAGE PODIUMS',
    date: '2025\u20132026',
    eyebrow: 'INTERCOLLEGIATE & CAMPUS FINALS',
    title: 'CULTURAL PODIUM FINISHES',
    sub: "KANAM '26 (Dr. N.G.P.) & Let's Dance '25",
    stats: [['3rd Prize', "KANAM '26 Cash"], ['2nd Place', "Let's Dance '25"], ['2 Podiums', 'Stage Finishes']],
    mobileStats: [['3rd Prize', "KANAM '26"], ['2nd Place', "Let's Dance '25"], ['2 Podiums', 'Campus']],
    desc: "Won 3rd Prize with cash award in Beat the Street at KANAM '26 (Dr. N.G.P. National Fest, Jan 2026) and the 2nd Place Trophy at Let's Dance '25.",
    tags: ["KANAM '26 3rd", "Let's Dance '25"],
  },
];

export interface CredentialData {
  num: string;
  indexLabel: string;
  jumpLabel: string;
  badge: string;
  title: string;
  issuer: string;
  summary: string;
  devSlotLabel: string;
  visitorSlotLabel: string;
  verifyUrl?: string;
  previewAssetId: AssetId;
  pdfAssetId?: AssetId;
  galleryAssetIds?: AssetId[];
  handbookAssetId?: AssetId;
}

export const CREDENTIALS: CredentialData[] = [
  {
    num: '01',
    indexLabel: '01 \u00b7 SAMSUNG INNOVATION CAMPUS',
    jumpLabel: '01 SAMSUNG AI',
    badge: 'AI PROGRAM',
    title: 'Artificial Intelligence Program',
    issuer: 'Samsung Innovation Campus & ESSCI, Jan\u2013Mar 2026',
    summary:
      'Completed multi-month structured AI program covering core machine learning concepts and applied workflows.',
    devSlotLabel: '01 \u00b7 SAMSUNG INNOVATION CAMPUS \u2014 4:3 SLOT',
    visitorSlotLabel: '01 \u00b7 SAMSUNG INNOVATION CAMPUS \u2014 CREDENTIAL RECORD',
    previewAssetId: 'cert01Preview',
    pdfAssetId: 'cert01Pdf',
  },
  {
    num: '02',
    indexLabel: '02 \u00b7 UDACITY \u2022 AWS AI & ML SCHOLARS',
    jumpLabel: '02 AWS AI',
    badge: 'UDACITY VERIFIED',
    title: 'AWS AI Practitioner Challenge',
    issuer: 'Udacity, Apr 5, 2026',
    summary:
      'Verified completion via AWS AI & ML Scholars; built an AI productivity app and data analysis workflows.',
    devSlotLabel: '02 \u00b7 UDACITY \u2022 AWS AI SCHOLARS \u2014 4:3 SLOT',
    visitorSlotLabel: '02 \u00b7 UDACITY \u2022 AWS AI SCHOLARS \u2014 VERIFIED RECORD',
    verifyUrl: 'https://www.udacity.com/certificate/e/c4c68ac8-2b6c-11f1-9160-1700b745065d',
    previewAssetId: 'cert02Preview',
  },
  {
    num: '03',
    indexLabel: '03 \u00b7 AWS TRAINING & CERTIFICATION',
    jumpLabel: '03 AWS CLOUD',
    badge: 'CLOUD ESSENTIALS',
    title: 'AWS Cloud Practitioner Essentials',
    issuer: 'Amazon Web Services, Jul 29, 2026',
    summary:
      'Completed official AWS cloud architecture, core services, security, and pricing fundamentals.',
    devSlotLabel: '03 \u00b7 AWS TRAINING \u2014 4:3 SLOT',
    visitorSlotLabel: '03 \u00b7 AWS TRAINING \u2014 CREDENTIAL RECORD',
    previewAssetId: 'cert03Preview',
    pdfAssetId: 'cert03Pdf',
  },
  {
    num: '04',
    indexLabel: '04 \u00b7 MONGODB',
    jumpLabel: '04 MONGODB',
    badge: '4 CERTIFICATES',
    title: 'MongoDB Skill Badges (4 Modules)',
    issuer: 'MongoDB, 2026',
    summary:
      'Earned verified badges in Core Architecture, Relational SQL to Document Model, CRUD Operations, and Schema Design Patterns & Anti-patterns.',
    devSlotLabel: '04 \u00b7 MONGODB \u2014 4:3 SLOT',
    visitorSlotLabel: '04 \u00b7 MONGODB \u2014 CREDENTIAL RECORD',
    previewAssetId: 'cert04Preview',
    galleryAssetIds: ['cert04Preview', 'cert04Slide2', 'cert04Slide3', 'cert04Slide4'],
  },
  {
    num: '05',
    indexLabel: '05 \u00b7 ALGOUNIVERSITY',
    jumpLabel: '05 GEN-AI CAMP',
    badge: 'GENERATIVE AI',
    title: 'Gen-AI Camp: Modern AI Systems',
    issuer: 'AlgoUniversity, 2026',
    summary:
      'Intensive covering NLP, Transformers, Computer Vision, CLIP, BLIP, RAG, and fine-tuning; paired with an authored 9-page Visual AI Handbook.',
    devSlotLabel: '05 \u00b7 ALGOUNIVERSITY GEN-AI CAMP \u2014 4:3 SLOT',
    visitorSlotLabel: '05 \u00b7 ALGOUNIVERSITY GEN-AI CAMP \u2014 CREDENTIAL RECORD',
    previewAssetId: 'cert05Preview',
    handbookAssetId: 'algoHandbookPdf',
  },
  {
    num: '06',
    indexLabel: '06 \u00b7 INDIAN DATA CLUB & DPDZERO',
    jumpLabel: '06 21-DAY SQL',
    badge: '21-DAY STREAK',
    title: '21-Day SQL Challenge',
    issuer: 'Indian Data Club, 2025',
    summary:
      'Completed 21-day streak and applied analytics capstones using CTEs, Window Functions, and multi-table JOINs.',
    devSlotLabel: '06 \u00b7 INDIAN DATA CLUB \u2014 4:3 SLOT',
    visitorSlotLabel: '06 \u00b7 INDIAN DATA CLUB \u2014 CREDENTIAL RECORD',
    previewAssetId: 'cert06Preview',
  },
  {
    num: '07',
    indexLabel: '07 \u00b7 AWS \u2022 FORAGE JOB SIMULATION',
    jumpLabel: '07 AWS ARCH',
    badge: 'SOLUTIONS ARCH',
    title: 'AWS Solutions Architecture Job Simulation',
    issuer: 'AWS & Forage, Sep 6, 2025',
    summary:
      'Completed practical cloud engineering tasks designing a simple, scalable, and cost-effective hosting architecture on AWS.',
    devSlotLabel: '07 \u00b7 AWS SOLUTIONS ARCHITECTURE \u2014 4:3 SLOT',
    visitorSlotLabel: '07 \u00b7 AWS SOLUTIONS ARCHITECTURE \u2014 CREDENTIAL RECORD',
    previewAssetId: 'cert07Preview',
    pdfAssetId: 'cert07Pdf',
  },
];

export interface CodingHighlight {
  platform: string;
  stat: string;
  compactStat: string;
  label: string;
  compactLabel: string;
  url: string;
}

export const CONTACT_INFO: {
  email: string;
  phoneDisplay: string;
  phoneHref: string;
  githubUrl: string;
  githubDisplay: string;
  linkedinUrl: string;
  linkedinDisplay: string;
  codechefUrl: string;
  hackerrankUrl: string;
  locations: string;
  focusAreas: string;
  institution: string;
  cgpa: string;
  codingHighlights: {
    codechef: CodingHighlight;
    hackerrank: CodingHighlight;
  };
} = {
  email: 'sathya07rv@gmail.com',
  phoneDisplay: '+91 7604903115',
  phoneHref: 'tel:+917604903115',
  githubUrl: 'https://github.com/zylan07',
  githubDisplay: 'github.com/zylan07',
  linkedinUrl: 'https://www.linkedin.com/in/sathya-07-r-v/',
  linkedinDisplay: 'linkedin.com/in/sathya-07-r-v',
  codechefUrl: 'https://www.codechef.com/users/kpr24cs192',
  hackerrankUrl: 'https://www.hackerrank.com/profile/sathya07rv',
  locations: 'Coimbatore \u2022 Bengaluru \u2022 Chennai',
  focusAreas: 'Full-Stack \u2022 Frontend / UI \u2022 AI / ML',
  institution: 'KPRIET \u2022 B.E. CSE (2024\u20132028)',
  cgpa: 'CGPA 9.06',
  codingHighlights: {
    codechef: {
      platform: 'CodeChef',
      stat: '719+ Problems Solved (Gold)',
      compactStat: '719+',
      label: 'CodeChef Gold Badge',
      compactLabel: '719+ Problems Solved \u2022 Gold',
      url: 'https://www.codechef.com/users/kpr24cs192',
    },
    hackerrank: {
      platform: 'HackerRank',
      stat: 'Silver (Python) \u2022 Bronze (C)',
      compactStat: 'Silver \u2022 Bronze',
      label: 'HackerRank Profile',
      compactLabel: 'HackerRank (Python / C)',
      url: 'https://www.hackerrank.com/profile/sathya07rv',
    },
  },
};
