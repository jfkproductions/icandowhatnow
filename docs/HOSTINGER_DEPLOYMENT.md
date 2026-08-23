# Hostinger Deployment Guide

This guide deploys the `i-can-do-what-now` game from:

```powershell
C:\2.pvt\AIProjects\software\i can do waht now
```

The app is one Node.js server:

- React/Vite frontend is built into `dist/`.
- Express backend is bundled into `dist/server.cjs`.
- Production start command is `npm run start:prod`.
- The server listens on port `3000` in `server.ts`.

For Hostinger Business Web Hosting without a Node.js Web App runtime, use the
PHP deployment in **Option B** below. It includes the PHP mirrors for every
AI endpoint (`ai-reasoning.php`, `generate-story-dilemma.php`,
`personality-dossier-careers.php`, `ai-coach-agentic.php`, and
`sims-director.php` for Levels 5–7) plus `.htaccess` routing.

> **Levels 5–7 note:** The Sims world, World Needs and Re-Forge levels call
> `POST /api/sims-director`. On Node deployments it runs from
> `api/sims-director.ts` (bundled into `dist/server.cjs`, with Gemini Google
> Search grounding + Code Execution); on PHP deployments the
> `api/sims-director.php` mirror serves it. Both fall back to bundled offline
> scenario packs when no AI key is configured — the game is fully playable
> either way.

## Recommended Hosting Option

Use Hostinger **Node.js Web App hosting** if your plan supports it. It is simpler than VPS because Hostinger handles the Node runtime, process management, SSL, and redeployments.

Use **Hostinger VPS** only if the managed Node.js Web App option is unavailable or you need full server control.

Official Hostinger references:

- Node.js Web App setup: https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/
- General Node.js deployment guide: https://www.hostinger.com/tutorials/deploy-node-js-application
- Environment variables during deployment: https://www.hostinger.com/support/how-to-add-environment-variables-during-node-js-application-deployment/
- Editing environment variables after deployment: https://www.hostinger.com/support/how-to-edit-or-add-environment-variables-after-deployment/

## Pre-Deployment Checklist

Run these locally first:

```powershell
cd "C:\2.pvt\AIProjects\software\i can do waht now"
npm install
npm run lint
npm run build
npm run start:prod
```

Open:

```text
http://127.0.0.1:3000/
http://127.0.0.1:3000/api/health
```

Expected health response:

```json
{
  "status": "ok",
  "aiEnabled": true,
  "serverHasGeminiKey": true
}
```

If `aiEnabled` is `false`, the app still opens but AI features fall back or show offline behavior.

## Required Environment Variables

For Node.js Web App or VPS deployments, set these in Hostinger/server. For
Business Web Hosting PHP deployments, use the private key file described in
Option B instead. Do not commit real keys to Git.

```ini
NODE_ENV=production
GEMINI_API_KEY=your_gemini_key_here
APP_URL=https://your-domain.com
```

Optional server-side provider keys:

```ini
OPENAI_API_KEY=your_openai_key_here
CUSTOM_API_KEY=your_custom_provider_key_here
CUSTOM_BASE_URL=https://your-openai-compatible-provider.example/v1
```

The browser Settings screen does not collect or send AI API keys. Keep all provider keys in Hostinger environment variables or the server `.env` file.

Optional aliases supported by the server:

```ini
GOOGLE_API_KEY=your_gemini_key_here
VITE_GEMINI_API_KEY=your_gemini_key_here
```

Only one Gemini key is needed. Prefer `GEMINI_API_KEY`.

## Option A: Deploy With Hostinger Node.js Web App Hosting

### 1. Push the project to GitHub

From the project folder:

```powershell
git status
git add .
git commit -m "Prepare Hostinger deployment"
git push
```

If you are not using GitHub, create a ZIP upload instead, but GitHub deployment is easier to update later.

### 2. Create the Hostinger Node.js app

In Hostinger hPanel:

1. Go to **Websites**.
2. Choose **Add website**.
3. Select **Node.js Web App**.
4. Connect the GitHub repository or upload the project ZIP.
5. Choose the branch you want to deploy, usually `main`.

### 3. Configure build and start commands

Use these commands:

```bash
npm install
npm run build
npm run start:prod
```

If Hostinger asks for a single install/build/start setup:

- Install command: `npm install`
- Build command: `npm run build`
- Start command: `npm run start:prod`
- App entry file, if requested: `dist/server.cjs`
- App port, if requested: `3000`

### 4. Add environment variables

In the Hostinger deployment environment settings, add:

```ini
NODE_ENV=production
GEMINI_API_KEY=your_gemini_key_here
APP_URL=https://your-domain.com
```

After changing environment variables, redeploy the app so they take effect.

### 5. Test production

Open:

```text
https://your-domain.com/
https://your-domain.com/api/health
```

Confirm:

- Game loads and the Hub shows **7 level steps**.
- Levels 1–7 unlock in order; Level 5 (Sims world) loads its 3D scene.
- `/api/health` returns `status: ok`.
- `POST /api/sims-director` with `{"action":"kiosk","userProfile":{},"aiConfig":{}}` returns `ok: true`.
- If a Gemini key is configured, `aiEnabled` is `true`.

## Option B: Deploy on Hostinger Business Web Hosting with PHP

Use this option when hPanel does not show **Node.js** or **Deployment settings**.
The frontend is static and PHP securely calls Gemini from the server.

### Build and upload

Run locally:

```powershell
cd "C:\2.pvt\AIProjects\software\i can do waht now"
npm install
npm run build
```

Upload the **contents of `dist/`**, not the `dist` folder itself, directly into
the domain's `public_html`:

```text
public_html/index.html
public_html/.htaccess
public_html/assets/
public_html/api/ai-reasoning.php
public_html/api/generate-story-dilemma.php
public_html/api/personality-dossier-careers.php
public_html/api/ai-coach-agentic.php
public_html/api/sims-director.php
public_html/api/gemini-key.php
```

The build script (`npm run build`) copies all of these automatically into
`dist/`. If any file is missing from `dist/api/`, re-run the build.

Character images must be directly here:

```text
public_html/assets/Characters/starlight.png
public_html/assets/Characters/vance.png
public_html/assets/Characters/rift.png
public_html/assets/Characters/aria solis.png
public_html/assets/Characters/markus thorne.png
public_html/assets/Characters/evelyn cross.png
```

Linux hosting is case-sensitive. Test this URL after uploading:

```text
https://icandowhatnow.jfkproductionstech.com/assets/Characters/starlight.png
```

### Store the Gemini API key securely

The build creates a safe placeholder at `dist/api/gemini-key.php` and uploads
it to the API folder. After uploading, open this file in Hostinger File Manager:

```text
public_html/api/gemini-key.php
```

Its contents must be:

```php
<?php
return 'YOUR_REAL_GEMINI_API_KEY';
```

The placeholder initially contains `return '';`. Replace it with the real key
only on Hostinger. Do not put the real key in the project source or GitHub.

Expected Hostinger layout:

```text
public_html/
├── index.html
├── .htaccess
├── assets/
└── api/
    ├── ai-reasoning.php
    ├── generate-story-dilemma.php
    ├── personality-dossier-careers.php
    ├── ai-coach-agentic.php
    ├── sims-director.php
    └── gemini-key.php
```

Never put the real key in React source, `public/`, `dist/`, a browser-visible
`.env`, or GitHub. The PHP endpoint loads this file automatically, while
`.htaccess` blocks browsers from downloading it.

### Test the PHP API

The browser should call:

```text
POST https://icandowhatnow.jfkproductionstech.com/api/ai-reasoning
```

Test the Levels 5–7 endpoint too (works with or without a key; without one it
returns `isFallback: true` with offline content):

```powershell
Invoke-RestMethod -Uri "https://icandowhatnow.jfkproductionstech.com/api/sims-director" `
  -Method Post -ContentType "application/json" `
  -Body '{"action":"kiosk","userProfile":{},"aiConfig":{}}'
```

Expected JSON: `ok: true` and either live or fallback data.

If any endpoint returns `404`, confirm the matching `api/*.php` file is
directly under `public_html/api/` and that `.htaccess` is directly under
`public_html/`. The `.htaccess` rewrite rules for each endpoint must sit above
the SPA fallback block. If it reports that the key is not configured, check the
spelling and location of `api/gemini-key.php`. `.htaccess` blocks browsers from
downloading that key.

## Option C: Deploy on Hostinger VPS

Use this if you have a VPS plan and SSH access.

### 1. Connect to the VPS

```bash
ssh root@your-server-ip
```

### 2. Install Node.js, Git, Nginx, and PM2

Use a current LTS Node.js version supported by your VPS image. Node 22 LTS is a good target for this project.

```bash
sudo apt update
sudo apt install -y git nginx
npm install -g pm2
```

If Node.js/npm are not already installed, install them through Hostinger's VPS tools, NodeSource, or your chosen server image package manager.

### 3. Upload or clone the project

Example:

```bash
mkdir -p /var/www
cd /var/www
git clone https://github.com/YOUR-USER/YOUR-REPO.git i-can-do-what-now
cd i-can-do-what-now
```

### 4. Create the production `.env`

```bash
nano .env
```

Add:

```ini
NODE_ENV=production
GEMINI_API_KEY=your_gemini_key_here
APP_URL=https://your-domain.com
```

Save and close.

### 5. Install, build, and start

```bash
npm install
npm run build
pm2 start dist/server.cjs --name i-can-do-what-now
pm2 save
pm2 startup
```

After running `pm2 startup`, PM2 prints one extra command. Copy and run that command so the app restarts after VPS reboot.

Check status:

```bash
pm2 status
pm2 logs i-can-do-what-now
```

### 6. Configure Nginx reverse proxy

Create an Nginx config:

```bash
sudo nano /etc/nginx/sites-available/i-can-do-what-now
```

Use:

```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable it:

```bash
sudo ln -s /etc/nginx/sites-available/i-can-do-what-now /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 7. Add SSL

If using Hostinger's managed SSL tools, enable SSL in hPanel.

If using VPS terminal with Certbot:

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com -d www.your-domain.com
```

Then test:

```text
https://your-domain.com/
https://your-domain.com/api/health
```

## Updating the Live App

### Managed Node.js Web App hosting

Push to GitHub and redeploy from Hostinger, or let automatic deployment run if enabled.

### VPS

```bash
cd /var/www/i-can-do-what-now
git pull
npm install
npm run build
pm2 restart i-can-do-what-now
```

## Common Problems

### Port 3000 already in use

On VPS:

```bash
sudo lsof -i :3000
pm2 status
pm2 restart i-can-do-what-now
```

Only one production process should listen on port `3000`.

### App shows a blank page

Check:

```bash
npm run build
pm2 logs i-can-do-what-now
```

Also confirm `NODE_ENV=production` is set. In production mode, `server.ts` serves static files from `dist/`.

### AI features do not work

Open:

```text
https://your-domain.com/api/health
```

If `aiEnabled` is `false`, add or fix:

```ini
GEMINI_API_KEY=your_gemini_key_here
```

Then redeploy or restart.

### Environment variables changed but app still uses old values

Hostinger requires a redeployment or app restart after environment variable changes.

### Level videos or dossier assets are missing

Make sure these folders are included in the deployment:

```text
public/video/
public/video_assets/
public/classified.png
```

The production build serves these from the app.

## Final Production Commands for This Project

Local or server build:

```bash
npm install
npm run lint
npm run build
```

Production start:

```bash
npm run start:prod
```

Direct production start:

```bash
node dist/server.cjs
```

Local development start:

```bash
npm run start:all
```
