# Asset & Document Upload Tracker

This file tracks all media and PDF document slots referenced by `src/data/assets.ts`.
When a slot has status `Pending`, the UI renders the exact upload-ready placeholder slot (or built-in default portrait cutouts in the Hero section) with zero broken asset requests.

## Upload Workflow

Whenever a new image or PDF is provided in future prompts:

1. Place the file in the exact destination path under `public/assets/`.
2. Verify the target aspect ratio and file size budget listed below.
3. Update the matching slot's `status` from `'Pending'` to `'Uploaded'` in `src/data/assets.ts`.
4. Mark the matching row as `Uploaded` in this `ASSET_TRACKER.md` table.

## Asset Inventory

| Slot ID | Section | Label | Destination Path | Expected Ratio | Max Size | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `heroPortrait` | Hero (`#home`) | Hero Portrait Transparent Cutout (3:4) | `public/assets/portrait/hero-cutout.webp` | 3:4 | < 250 KB | Pending |
| `footerIdPhoto` | Section 08 (`#contact`) | Footer Lanyard ID Card Portrait (1:1) | `public/assets/portrait/id-photo.webp` | 1:1 | < 120 KB | Pending |
| `ogImage` | Document Head (`OG / Twitter`) | Open Graph Social Share Card (1200x630) | `public/assets/og-image.png` | 1200x630 | < 200 KB | Uploaded |
| `project01` | Section 04 (`#projects`) | TechByte Summit '26 — Web Platform & Code Vault | `public/assets/projects/01-techbyte-overview.webp` | 16:10 | < 250 KB | Pending |
| `project02` | Section 04 (`#projects`) | TechByte Summit '26 — Team Registration | `public/assets/projects/02-techbyte-registration.webp` | 16:10 | < 250 KB | Pending |
| `project03` | Section 04 (`#projects`) | TechByte Summit '26 — Certificate Engine | `public/assets/projects/03-certificate-portal.webp` | 16:10 | < 250 KB | Pending |
| `project04` | Section 04 (`#projects`) | MSME Stock Management System | `public/assets/projects/04-inventory-system.webp` | 16:10 | < 250 KB | Pending |
| `project05` | Section 04 (`#projects`) | CitySafe — AI Infrastructure Monitor | `public/assets/projects/05-citysafe.webp` | 16:10 | < 250 KB | Pending |
| `project06` | Section 04 (`#projects`) | ASCEND — AI Course Recommender | `public/assets/projects/06-ascend.webp` | 16:10 | < 250 KB | Pending |
| `archive01` | Section 04 (`#projects` Archive) | AI Product Intelligence System (16:10) | `public/assets/projects/archive-01-product-intelligence.webp` | 16:10 | < 250 KB | Pending |
| `archive02` | Section 04 (`#projects` Archive) | Global Climate Trends Analysis 2000–2025 (16:10) | `public/assets/projects/archive-02-global-climate.webp` | 16:10 | < 250 KB | Pending |
| `archive03` | Section 04 (`#projects` Archive) | Z's Toolboxxx Engineering Suite (16:10) | `public/assets/projects/archive-03-zs-toolboxxx.webp` | 16:10 | < 250 KB | Pending |
| `archive04` | Section 04 (`#projects` Archive) | Pokédex Studio Web App (16:10) | `public/assets/projects/archive-04-pokedex-studio.webp` | 16:10 | < 250 KB | Pending |
| `archive05` | Section 04 (`#projects` Archive) | SIH26129 Interoperability Middleware (16:10) | `public/assets/projects/archive-05-sih26129.webp` | 16:10 | < 250 KB | Pending |
| `archive06` | Section 04 (`#projects` Archive) | CampusCalc Offline Academic Companion (16:10) | `public/assets/projects/archive-06-campuscalc.webp` | 16:10 | < 250 KB | Pending |
| `cert01Preview` | Section 07 (`#certificates`) | Samsung Innovation Campus Artificial Intelligence Preview (4:3) | `public/assets/certificates/01-samsung-ai.webp` | 4:3 | < 150 KB | Pending |
| `cert02Preview` | Section 07 (`#certificates`) | Udacity AWS AI Practitioner Challenge Preview (4:3) | `public/assets/certificates/02-aws-ai-practitioner.webp` | 4:3 | < 150 KB | Pending |
| `cert03Preview` | Section 07 (`#certificates`) | AWS Cloud Practitioner Essentials Preview (4:3) | `public/assets/certificates/03-aws-cloud-essentials.webp` | 4:3 | < 150 KB | Pending |
| `cert04Preview` | Section 07 (`#certificates`) | MongoDB Skill Badges (4 Modules) Preview (4:3) | `public/assets/certificates/04-mongodb-badges.webp` | 4:3 | < 150 KB | Pending |
| `cert05Preview` | Section 07 (`#certificates`) | AlgoUniversity Gen-AI Camp Preview (4:3) | `public/assets/certificates/05-genai-camp.webp` | 4:3 | < 150 KB | Pending |
| `cert06Preview` | Section 07 (`#certificates`) | Indian Data Club 21-Day SQL Challenge Preview (4:3) | `public/assets/certificates/06-21day-sql.webp` | 4:3 | < 150 KB | Pending |
| `cert01Pdf` | Section 07 (`#certificates`) | Samsung Innovation Campus Artificial Intelligence PDF | `public/assets/certificates/01-samsung-ai.pdf` | Document PDF | < 400 KB | Pending |
| `cert02Pdf` | Section 07 (`#certificates`) | Udacity AWS AI Practitioner Challenge PDF | `public/assets/certificates/02-aws-ai-practitioner.pdf` | Document PDF | < 400 KB | Pending |
| `cert03Pdf` | Section 07 (`#certificates`) | AWS Cloud Practitioner Essentials PDF | `public/assets/certificates/03-aws-cloud-essentials.pdf` | Document PDF | < 400 KB | Pending |
| `cert04Pdf` | Section 07 (`#certificates`) | MongoDB Skill Badges (4 Modules) PDF | `public/assets/certificates/04-mongodb-badges.pdf` | Document PDF | < 400 KB | Pending |
| `cert05Pdf` | Section 07 (`#certificates`) | AlgoUniversity Gen-AI Camp PDF | `public/assets/certificates/05-genai-camp.pdf` | Document PDF | < 400 KB | Pending |
| `cert06Pdf` | Section 07 (`#certificates`) | Indian Data Club 21-Day SQL Challenge PDF | `public/assets/certificates/06-21day-sql.pdf` | Document PDF | < 400 KB | Pending |
| `resumePdf` | Hero & Section 08 | Sathya R V Resume PDF | `public/assets/documents/Sathya_RV_Resume.pdf` | Document PDF | < 300 KB | Pending |
