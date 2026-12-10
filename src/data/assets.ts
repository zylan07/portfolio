export type AssetStatus = 'Pending' | 'Uploaded';

export interface AssetSlot {
  id: AssetId;
  label: string;
  section: string;
  filePath: string;
  expectedRatio: string;
  maxSizeKb: number;
  status: AssetStatus;
}

export type AssetId =
  | 'footerIdPhotoLight'
  | 'footerIdPhotoDark'
  | 'ogImage'
  | 'project01'
  | 'project02'
  | 'project03'
  | 'project04'
  | 'project05'
  | 'project06'
  | 'archive01'
  | 'archive02'
  | 'archive03'
  | 'archive04'
  | 'archive05'
  | 'archive06'
  | 'intern01Pdf'
  | 'intern02Pdf'
  | 'intern03Pdf'
  | 'cert01Preview'
  | 'cert02Preview'
  | 'cert03Preview'
  | 'cert04Preview'
  | 'cert04Slide2'
  | 'cert04Slide3'
  | 'cert04Slide4'
  | 'cert05Preview'
  | 'cert06Preview'
  | 'cert07Preview'
  | 'cert01Pdf'
  | 'cert03Pdf'
  | 'cert07Pdf'
  | 'reportClimatePdf'
  | 'algoHandbookPdf'
  | 'resumePdf';

export const ASSETS: Record<AssetId, AssetSlot> = {
  footerIdPhotoLight: {
    id: 'footerIdPhotoLight',
    label: 'Footer Lanyard ID Photo (Light Mode)',
    section: 'Section 08 (#contact)',
    filePath: '/assets/identity/contact-id-light.png',
    expectedRatio: '1:1',
    maxSizeKb: 400,
    status: 'Uploaded',
  },
  footerIdPhotoDark: {
    id: 'footerIdPhotoDark',
    label: 'Footer Lanyard ID Photo (Dark Mode)',
    section: 'Section 08 (#contact)',
    filePath: '/assets/identity/contact-id-dark.png',
    expectedRatio: '1:1',
    maxSizeKb: 400,
    status: 'Uploaded',
  },
  ogImage: {
    id: 'ogImage',
    label: 'Open Graph Social Share Card',
    section: 'Document Head (OG / Twitter)',
    filePath: '/assets/og-image.png',
    expectedRatio: '1200x630',
    maxSizeKb: 200,
    status: 'Uploaded',
  },
  project01: {
    id: 'project01',
    label: "TechByte Summit '26 — Event Platform & Code Vault",
    section: 'Section 04 (#projects)',
    filePath: '/assets/projects/techbyte-web.webp',
    expectedRatio: '1200:659',
    maxSizeKb: 250,
    status: 'Uploaded',
  },
  project02: {
    id: 'project02',
    label: "TechByte Summit '26 — Team Registration",
    section: 'Section 04 (#projects)',
    filePath: '/assets/projects/techbyte-registration.png',
    expectedRatio: '1855:1018',
    maxSizeKb: 500,
    status: 'Uploaded',
  },
  project03: {
    id: 'project03',
    label: "TechByte Summit '26 — Certificate Engine",
    section: 'Section 04 (#projects)',
    filePath: '/assets/projects/techbyte-certificates.webp',
    expectedRatio: '1200:659',
    maxSizeKb: 250,
    status: 'Uploaded',
  },
  project04: {
    id: 'project04',
    label: 'MSME Stock Management System',
    section: 'Section 04 (#projects)',
    filePath: '/assets/projects/msme-inventory.png',
    expectedRatio: '1855:1018',
    maxSizeKb: 500,
    status: 'Uploaded',
  },
  project05: {
    id: 'project05',
    label: 'CitySafe — AI Infrastructure Monitor',
    section: 'Section 04 (#projects)',
    filePath: '/assets/projects/citysafe.png',
    expectedRatio: '1855:1018',
    maxSizeKb: 500,
    status: 'Uploaded',
  },
  project06: {
    id: 'project06',
    label: 'ASCEND — AI Course Recommender',
    section: 'Section 04 (#projects)',
    filePath: '/assets/projects/ascend.png',
    expectedRatio: '1855:1018',
    maxSizeKb: 500,
    status: 'Uploaded',
  },
  archive01: {
    id: 'archive01',
    label: 'Modern AI Systems — Handbook & Product Intelligence (Archive)',
    section: 'Section 04 (#projects Archive)',
    filePath: '/assets/projects/algo-workshop.webp',
    expectedRatio: '1200:659',
    maxSizeKb: 300,
    status: 'Uploaded',
  },
  archive02: {
    id: 'archive02',
    label: 'Global Climate Trends Analysis 2000–2025 (Archive)',
    section: 'Section 04 (#projects Archive)',
    filePath: '/assets/projects/climate-trends.webp',
    expectedRatio: '1200:659',
    maxSizeKb: 250,
    status: 'Uploaded',
  },
  archive03: {
    id: 'archive03',
    label: "Z's Toolboxxx Engineering Suite (Archive)",
    section: 'Section 04 (#projects Archive)',
    filePath: '/assets/projects/z-toolbox.webp',
    expectedRatio: '1200:659',
    maxSizeKb: 250,
    status: 'Uploaded',
  },
  archive04: {
    id: 'archive04',
    label: 'Pokédex Studio Web App (Archive)',
    section: 'Section 04 (#projects Archive)',
    filePath: '/assets/projects/pokedex.webp',
    expectedRatio: '1200:659',
    maxSizeKb: 250,
    status: 'Uploaded',
  },
  archive05: {
    id: 'archive05',
    label: 'SIH26129 Interoperability Middleware (Archive)',
    section: 'Section 04 (#projects Archive)',
    filePath: '/assets/projects/sih-129.webp',
    expectedRatio: '1200:659',
    maxSizeKb: 250,
    status: 'Uploaded',
  },
  archive06: {
    id: 'archive06',
    label: 'CampusCalc Offline Academic Companion (Archive)',
    section: 'Section 04 (#projects Archive)',
    filePath: '/assets/projects/archive-06-campuscalc.webp',
    expectedRatio: '1855:1018',
    maxSizeKb: 250,
    status: 'Pending',
  },
  intern01Pdf: {
    id: 'intern01Pdf',
    label: 'NITTTR Chennai Internship Certificate PDF',
    section: 'Section 02 (#experience)',
    filePath: '/assets/internships/nitttr-intern-cert.pdf',
    expectedRatio: 'Document PDF',
    maxSizeKb: 500,
    status: 'Uploaded',
  },
  intern02Pdf: {
    id: 'intern02Pdf',
    label: 'Infosys Virtual Internship 6.0 Certificate PDF',
    section: 'Section 02 (#experience)',
    filePath: '/assets/internships/infosys-intern-cert.pdf',
    expectedRatio: 'Document PDF',
    maxSizeKb: 500,
    status: 'Uploaded',
  },
  intern03Pdf: {
    id: 'intern03Pdf',
    label: 'Kanavu Startup Village Internship Certificate PDF',
    section: 'Section 02 (#experience)',
    filePath: '/assets/internships/kanavu-intern-cert.pdf',
    expectedRatio: 'Document PDF',
    maxSizeKb: 500,
    status: 'Uploaded',
  },
  cert01Preview: {
    id: 'cert01Preview',
    label: 'Samsung Innovation Campus Artificial Intelligence Preview',
    section: 'Section 07 (#certificates)',
    filePath: '/assets/certificates/samsung-ai-preview.webp',
    expectedRatio: '4:3',
    maxSizeKb: 250,
    status: 'Uploaded',
  },
  cert02Preview: {
    id: 'cert02Preview',
    label: 'Udacity AWS AI Practitioner Challenge Preview',
    section: 'Section 07 (#certificates)',
    filePath: '/assets/certificates/aws-ai-practitioner-challenge.jpeg',
    expectedRatio: '4:3',
    maxSizeKb: 300,
    status: 'Uploaded',
  },
  cert03Preview: {
    id: 'cert03Preview',
    label: 'AWS Cloud Practitioner Essentials Preview',
    section: 'Section 07 (#certificates)',
    filePath: '/assets/certificates/aws-cloud-preview.png',
    expectedRatio: '4:3',
    maxSizeKb: 300,
    status: 'Uploaded',
  },
  cert04Preview: {
    id: 'cert04Preview',
    label: 'MongoDB Skill Badges — Module 01 Preview',
    section: 'Section 07 (#certificates)',
    filePath: '/assets/certificates/mongodb-1.jpeg',
    expectedRatio: '4:3',
    maxSizeKb: 300,
    status: 'Uploaded',
  },
  cert04Slide2: {
    id: 'cert04Slide2',
    label: 'MongoDB Skill Badges — Module 02 Preview',
    section: 'Section 07 (#certificates)',
    filePath: '/assets/certificates/mongodb-2.jpeg',
    expectedRatio: '4:3',
    maxSizeKb: 300,
    status: 'Uploaded',
  },
  cert04Slide3: {
    id: 'cert04Slide3',
    label: 'MongoDB Skill Badges — Module 03 Preview',
    section: 'Section 07 (#certificates)',
    filePath: '/assets/certificates/mongodb-3.jpeg',
    expectedRatio: '4:3',
    maxSizeKb: 300,
    status: 'Uploaded',
  },
  cert04Slide4: {
    id: 'cert04Slide4',
    label: 'MongoDB Skill Badges — Module 04 Preview',
    section: 'Section 07 (#certificates)',
    filePath: '/assets/certificates/mongodb-4.jpeg',
    expectedRatio: '4:3',
    maxSizeKb: 300,
    status: 'Uploaded',
  },
  cert05Preview: {
    id: 'cert05Preview',
    label: 'AlgoUniversity Gen-AI Camp Preview',
    section: 'Section 07 (#certificates)',
    filePath: '/assets/certificates/algo-genai-cert.jpeg',
    expectedRatio: '4:3',
    maxSizeKb: 400,
    status: 'Uploaded',
  },
  cert06Preview: {
    id: 'cert06Preview',
    label: 'Indian Data Club 21-Day SQL Challenge Preview',
    section: 'Section 07 (#certificates)',
    filePath: '/assets/certificates/21-day-sql-challenge.jpeg',
    expectedRatio: '4:3',
    maxSizeKb: 300,
    status: 'Uploaded',
  },
  cert07Preview: {
    id: 'cert07Preview',
    label: 'AWS Solutions Architecture Job Simulation Preview',
    section: 'Section 07 (#certificates)',
    filePath: '/assets/certificates/solutions-arch-preview.png',
    expectedRatio: '4:3',
    maxSizeKb: 500,
    status: 'Uploaded',
  },
  cert01Pdf: {
    id: 'cert01Pdf',
    label: 'Samsung Innovation Campus Artificial Intelligence PDF',
    section: 'Section 07 (#certificates)',
    filePath: '/assets/certificates/samsung-ai-cert.pdf',
    expectedRatio: 'Document PDF',
    maxSizeKb: 400,
    status: 'Uploaded',
  },
  cert03Pdf: {
    id: 'cert03Pdf',
    label: 'AWS Cloud Practitioner Essentials PDF',
    section: 'Section 07 (#certificates)',
    filePath: '/assets/certificates/aws-cloud-practitioner-essentials.pdf',
    expectedRatio: 'Document PDF',
    maxSizeKb: 400,
    status: 'Uploaded',
  },
  cert07Pdf: {
    id: 'cert07Pdf',
    label: 'AWS Solutions Architecture Job Simulation PDF',
    section: 'Section 07 (#certificates)',
    filePath: '/assets/certificates/solutions-architecture-job-simulation.pdf',
    expectedRatio: 'Document PDF',
    maxSizeKb: 500,
    status: 'Uploaded',
  },
  reportClimatePdf: {
    id: 'reportClimatePdf',
    label: 'Global Climate Trends Analysis Report PDF',
    section: 'Section 04 (#projects Archive)',
    filePath: '/assets/documents/Global_Climate_Trends_Analysis_Report.pdf',
    expectedRatio: 'Document PDF',
    maxSizeKb: 2200,
    status: 'Uploaded',
  },
  algoHandbookPdf: {
    id: 'algoHandbookPdf',
    label: 'Modern AI Systems Visual Handbook PDF',
    section: 'Section 04 (#projects Archive) & Section 07 (#certificates)',
    filePath: '/assets/documents/Algo_workshop_handbook.pdf',
    expectedRatio: 'Document PDF',
    maxSizeKb: 2200,
    status: 'Uploaded',
  },
  resumePdf: {
    id: 'resumePdf',
    label: 'Sathya R V Resume PDF',
    section: 'Hero (#home) & Section 08 (#contact)',
    filePath: '/assets/documents/Sathya_R_V_Resume.pdf',
    expectedRatio: 'Document PDF',
    maxSizeKb: 300,
    status: 'Uploaded',
  },
};

export function getActiveAssetUrl(slot: AssetSlot): string | null {
  return slot.status === 'Uploaded' ? slot.filePath : null;
}
