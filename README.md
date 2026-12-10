# Sathya R V — Portfolio

Personal portfolio for Sathya R V — B.E. Computer Science and Engineering undergraduate at KPR Institute of Engineering and Technology (KPRIET), Coimbatore.

**Live Site:** [https://sathyarv-portfolio.pages.dev](https://sathyarv-portfolio.pages.dev)

## Tech Stack

- **Framework:** React 19, TypeScript
- **Build Tooling:** Vite 6
- **Styling & Motion:** Tailwind CSS, custom CSS custom-property theming (Light / Dark), custom 3D CSS motion and scroll-driven interactions
- **Hosting:** Cloudflare Pages

## Local Development

```bash
npm install
npm run dev
```

Additional verification and build commands:

```bash
npm run typecheck
npm run build
```

## Deployment

This site is built as a static bundle via Vite (`npm run build` outputting to `./dist`) and deployed directly with **Cloudflare Pages** (serving `public/404.html`, `public/_headers`, `robots.txt`, and `sitemap.xml` directly from the build output).

Cloudflare Pages build settings:

- **Build command:** `npm run build`
- **Build output directory:** `dist`
- **Production URL:** [https://sathyarv-portfolio.pages.dev](https://sathyarv-portfolio.pages.dev)
