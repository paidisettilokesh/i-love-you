# BLOOM — A Personalized 3D Romantic Experience

**BLOOM** is an interactive, personalized 3D romantic web experience built with React, TypeScript, Vite, Tailwind CSS, Three.js, React Three Fiber, Framer Motion, and GSAP.

A visitor receives a mysterious invitation, enters their name, and watches 3,000 personalized romantic messages swirl into a realistic, interactive 3D typographic rose—complete with curved text-woven petals, stem and leaves, floating particles, generative ambient piano music, and a personalized final message.

---

## Configuration

All primary personalization settings live in [`src/config/siteConfig.ts`](src/config/siteConfig.ts) and [`src/config/messages.ts`](src/config/messages.ts):

- `SENDER_NAME`: Sender signature (default: `"Lokesh"`)
- `PROJECT_NAME`: Experience title (default: `"BLOOM"`)
- `MESSAGE_COUNT`: Target 3D text fragment count (default: `3000`, automatically scaled on mobile/tablet)
- `ENABLE_BACKGROUND_MUSIC`: Toggle generative Web Audio piano & ambient pad
- `ENABLE_PARTICLE_EFFECTS`: Toggle glowing stardust & falling rose petals
- `ENABLE_ROSE_INTERACTION`: Toggle tap/hover petal whispers
- `ENABLE_HIDDEN_SURPRISE`: Toggle the optional hidden note in the final reveal

Visitor names are kept strictly in temporary in-memory state—never persisted, transmitted, or exposed in shared URLs.

---

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

---

## Deploying to Vercel

1. Push this repository to GitHub, GitLab, or Bitbucket (or run `npx vercel` from the project root).
2. Import the project in the [Vercel Dashboard](https://vercel.com/new):
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. [`vercel.json`](vercel.json) is already configured with SPA rewrites and immutable asset caching headers.
4. Deploy—the resulting public URL can be shared directly with anyone.
