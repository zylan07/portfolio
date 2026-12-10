# Sathya R V — Portfolio

Personal portfolio for Sathya R V — B.E. Computer Science and Engineering undergraduate at KPR Institute of Engineering and Technology (KPRIET), Coimbatore.

## Tech Stack

- **Framework:** React 19, TypeScript
- **Build Tooling:** Vite 6
- **Styling & Motion:** Tailwind CSS, custom CSS custom-property theming (Light / Dark), custom 3D CSS motion and scroll-driven interactions
- **Hosting:** Cloudflare Workers Static Assets (`wrangler.jsonc`)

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

Production assets are built into `./dist` via `npm run build` and served using Cloudflare Workers Static Assets configured in `wrangler.jsonc` (`directory: "./dist"`, `not_found_handling: "404-page"`). Before deploying to your live Cloudflare Workers route, replace `<YOUR_PRODUCTION_URL>` in `index.html`, `public/robots.txt`, `public/sitemap.xml`, and `src/data/portfolioData.ts`.

Deploy with Wrangler after building:

```bash
npx wrangler deploy
```
