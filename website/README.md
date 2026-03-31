# Pace Website

This is the standalone Pace marketing site. It is intentionally separate from the Expo mobile app and is designed for a cleaner launch surface on the web.

## Stack

- Next.js App Router
- TypeScript
- Framer Motion
- CSS with glass-style surfaces and editorial layout

## Local development

From the `website` folder:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production build

```bash
npm run build
npm start
```

## Vercel

When importing this repo into Vercel:

1. Set the Root Directory to `website`.
2. Framework Preset should auto-detect as `Next.js`.
3. Build Command: `npm run build`
4. Output Directory: leave empty

No environment variables are required for the current marketing site.
