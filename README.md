# The Makers Bazar — Frontend

Next.js storefront and marketplace portals for The Makers Bazar.

## Requirements

- Node.js 22.12 or newer
- npm 10 or newer
- A running Makers Bazar backend with Vendure Shop API, Admin API, and Socket.IO endpoints

## Local setup

```bash
npm install
cp .env.example apps/web/.env.local
npm run dev
```

The frontend runs at `http://localhost:3001` by default.

## Production

Set the values documented in `.env.example`, then run:

```bash
npm ci
npm run build
npm run start
```

On Hostinger, use Node.js 22, the repository root as the application root, `npm run build` as the build command, and `.next` as the output directory.

The backend is intentionally maintained in a separate repository. Do not add API secrets, databases, uploaded private files, or backend source code to this repository.

### Help and support contacts

`/help` is the public Help & Support centre; `/contact` shows the same contact source.
Set `NEXT_PUBLIC_SUPPORT_EMAIL`, `NEXT_PUBLIC_SUPPORT_PHONE`, optional
`NEXT_PUBLIC_SUPPORT_WHATSAPP` (international phone number), and
`NEXT_PUBLIC_SUPPORT_HOURS` in `apps/web/.env.local` or deployment configuration.
Restart the dev server after changing these values, or rebuild for deployment.
Without configured contact channels, previews show a labelled reserved example email
and fictional phone number. The real order-support, tracking and FAQ links remain available.
