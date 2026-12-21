# Sprinkle & Crumb website

A responsive Next.js website with the flyer’s six products and a persistent customer-to-baker chat inbox.

## Stack
- Next.js App Router
- Neon Postgres database
- Vercel hosting
- GitHub source control

## Setup

1. Create a Neon project at https://neon.tech and copy its connection string.
2. In the project root, copy `.env.example` to `.env.local`.
3. Set `DATABASE_URL` to the Neon connection string.
4. Set `BAKER_PASSWORD` to a long private password.
5. Install and run locally:

   ```bash
   npm install
   npm run dev
   ```

6. Open http://localhost:3000. The chat tables are created automatically the first time the chat API is used.
7. Open http://localhost:3000/baker and sign in with `BAKER_PASSWORD` to view and reply to customer messages.

## Deploy with GitHub + Vercel

1. Upload these source files to a GitHub repository (the contents of this folder, not the ZIP file).
2. In Vercel, import that GitHub repository as a new project.
3. Add these Environment Variables in Vercel Project Settings:
   - `DATABASE_URL` — Neon connection string
   - `BAKER_PASSWORD` — private baker inbox password
4. Deploy. If you change environment variables later, redeploy the project.

## Important notes
- The public chat uses a browser-generated conversation ID stored in local storage. Customers should use the same browser/device to continue their chat.
- The baker inbox is at `/baker`; keep the password private.
- The phone number from the flyer is linked as `sms:+18474458448`.
- The flyer does not list prices, so the site invites customers to ask the baker instead of inventing prices.
- Add rate limiting / CAPTCHA before promoting the site publicly to reduce spam. For a production launch, consider adding a separate signed session for each customer conversation and a password hashing/session library for the baker login.
