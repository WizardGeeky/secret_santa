# Secret Santa — A Magical Christmas Surprise Experience

A zero-database Next.js App Router application for creating personalized Secret Santa surprises with handwritten cream-stationery letters, Cloudinary photograph storage, AES-256-GCM encrypted shareable links, and a cinematic fragment-by-fragment photo reconstruction reveal.

## Architecture

- **Framework**: Next.js (App Router), React, TypeScript, Tailwind CSS v4, Framer Motion, Lucide React, Zod
- **Storage**: **Zero database.** Personalized surprise content is encrypted with **AES-256-GCM** (unique random 12-byte IV, authenticated tag, additional authenticated data) and carried inside the URL: `/s/{encrypted-payload}`.
- **Images**: Uploaded server-side through `POST /api/upload` into Cloudinary under the restricted namespace:
  ```text
  secret_santa/
    2026/
      {random-surprise-id}/
        {unique-image-uuid}
  ```
  Every upload is verified by binary magic bytes (JPEG, PNG, WebP), capped at 5 MB, and bound with a stateless HMAC-SHA256 upload proof before a link can be sealed.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Landing page with hero, how-it-works guide, and interactive fragment reveal demo |
| `/create` | 5-step creation wizard (recipient, handwritten note, crop/upload photo, reveal settings, link + QR) |
| `/preview` | Ephemeral draft preview using the recipient experience (`sessionStorage` only — no `localStorage` persistence) |
| `/s/[payload]` | Isolated server-decrypted recipient experience (Welcome → Wax Envelope → Letter → Photo Reconstruction → Celebration) |
| `/about` | Architecture, privacy, and zero-database trade-offs |

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` (or `.env.local`) and fill in your values:
   ```bash
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   SURPRISE_ENCRYPTION_KEY=<64-hex-characters>
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```
   Generate a secure 32-byte encryption key locally:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

## Security & Zero-Database Limitations

- Anyone with the full shareable link can view the surprise. Encrypted URLs do **not** authenticate recipient identity.
- Links cannot be individually revoked or edited after generation; create a new link to update a surprise.
- View counts and analytics are not available without persistent state.
- Optional expiry dates are enforced server-side using an authenticated timestamp inside the encrypted payload.
- Never commit `.env` or expose `CLOUDINARY_API_SECRET` or `SURPRISE_ENCRYPTION_KEY` in client bundles.

## Deploying to Vercel

1. Push the repository to GitHub/GitLab/Bitbucket and import it in Vercel.
2. Add `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `SURPRISE_ENCRYPTION_KEY`, and optionally `NEXT_PUBLIC_SITE_URL` in **Project Settings → Environment Variables**.
3. Deploy — no database migrations or external data stores required.
