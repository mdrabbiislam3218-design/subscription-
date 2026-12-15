# Net Zen Bd — Full Source & cPanel Deployment Guide

Bangladesh's digital products & subscriptions marketplace with Interactive Lamp Login, Firebase Auth & Firestore, Admin Panel, Reseller Portal, and payment gateway integrations.

## Deploying to cPanel (`public_html/`)

Do **not** upload the raw source folder directly to `public_html/` (raw `.tsx` files cannot run on Apache and will show a blank white page).

Instead:
1. Download `netzenbd-production.zip` (either from the preview **Download Package** button / `/download`, inside `netzenbd-full-source.zip`, or by running `make cpanel`).
2. Extract its contents (`index.html`, `.htaccess`, `api/`, `assets/`, `src/assets/`) directly inside your domain's `public_html/` folder.
3. In **Firebase Console → Authentication → Settings → Authorized domains**, add your custom domain so Google Sign-In works on your domain.

## Running Full Source on Node.js / Local PC

```bash
# 1. Install dependencies
make install

# 2. Configure environment variables (optional)
cp .env.example .env

# 3. Run in development mode (port 3000)
make dev

# 4. Build & run production server
make build
make start
```
