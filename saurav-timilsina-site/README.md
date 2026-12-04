# Saurav Timilsina: personal website

Static site for https://sauravtimilsina.com.np on Cloudflare Pages, with one small Pages Function
(`functions/api/contact.js`) that keeps the email address and phone number out of the code.
No build step, no frameworks, no third-party scripts.

## Folder layout

```
saurav-timilsina-site/
  public/                   THE WEBSITE (this folder is published)
    index.html              home page (content comes from data.js)
    data.js                 EDIT THIS to change almost everything
    style.css, script.js    home page design and behaviour
    labs.html               hub listing all labs
    network-lab / soc-lab / subnet-lab / crypto-lab / packet-lab   (.html + .js each)
    labs.js, lab.css        shared code and styles for lab pages
    _headers                security headers (CSP, HSTS and more). Do not delete.
    404.html, robots.txt, sitemap.xml, .well-known/security.txt
  functions/api/contact.js  serves email/phone from Cloudflare secrets (not published as a page)
  .dev.vars.example         template for local secrets
  README.md, package.json, .vscode/   project files
```

## Keeping personal details out of GitHub

- Your email address and phone number are **not in any file**. They live in Cloudflare as encrypted secrets.
- `.dev.vars` (your local copy of the secrets) is in `.gitignore`, so Git will never upload it.
- Do not add your original CV PDF to this folder: it contains your phone number and email.
  If you add a CV for the download button, save a version without them.
- Before every push, run `git status` and check that only the files you expect are listed.

### Set the secrets on Cloudflare (once)

Cloudflare dashboard > Workers & Pages > your project > **Settings** > **Variables and Secrets** > Add:

| Name | Type | Value |
|---|---|---|
| `CONTACT_EMAIL` | Secret | your email address |
| `CONTACT_PHONE` | Secret | your number in international format, e.g. `+97798XXXXXXXX` |

Add them for **Production** (and Preview if you want them there), then redeploy once.
Or from the terminal: `npx wrangler pages secret put CONTACT_EMAIL --project-name=saurav-timilsina`

### Be honest about the limit

A visitor who clicks "Email me" must receive your address to open their mail app, so a determined human can
always get it. What this setup stops is **scrapers reading your page or your GitHub repository**. Add a
Cloudflare rate-limiting rule for `/api/contact` (for example, 5 requests per minute per IP) to slow down bots.

## Edit in VS Code

1. File > Open Folder > `saurav-timilsina-site`.
2. Install the recommended extensions when offered (Live Server is the key one).
3. Right-click `public/index.html` > **Open with Live Server**. The page reloads when you save.
   (On Live Server the Email/Call buttons say they work on the live site, because the function only runs on Cloudflare
   or with `npm run dev`.)

### Common changes (`public/data.js`)

| I want to... | Change |
|---|---|
| Add a project / certificate / job | add an entry to `projects` / `certs` / `experience` |
| Post news | add an entry at the top of `news` |
| Add a write-up | add an entry to `posts` (`title`, `date`, `summary`, `url`) |
| Add a TryHackMe link | fill `links.tryhackme` |
| Show a CV download | put a CV **without phone and email** in `public/` and set `cv: "/YourCV.pdf"` |
| Add a lab to the lists | add an entry to `labs` |

New SOC cases go in `CASES` in `soc-lab.js`. New network scenarios go in `SC` in `network-lab.js`.
New packet captures go in `CAPS` in `packet-lab.js`.

## Test locally with real headers and the contact function

```
npm install
copy .dev.vars.example to .dev.vars and put your real values in it
npm run dev
```

Open the address it prints. `npm run dev` applies `_headers` and runs `/api/contact`, so you test exactly what
visitors get. If something is blocked, the browser console shows a CSP error. Rules: no inline `<script>`,
no inline `style="..."`, no external scripts or fonts.

## Deploy to Cloudflare Pages

**Important:** drag-and-drop upload in the dashboard does **not** support the `functions` folder. Use Git or Wrangler.

### Option A: GitHub (recommended, deploys on every push)

1. Push this folder to a GitHub repository (private is fine).
2. Cloudflare > Workers & Pages > Create > Pages > **Connect to Git** > pick the repo.
3. Build command: leave empty. **Build output directory: `public`**. Root directory: leave empty.
4. Add the two secrets (above), then redeploy.
5. Custom domains > add `sauravtimilsina.com.np`.

### Option B: Wrangler from your computer

```
npm install
npx wrangler login
npm run deploy
```

## After the first deploy

- SSL/TLS: Full (strict), minimum TLS 1.2, Always Use HTTPS, HSTS on.
- DNSSEC on (add the DS record at your .np registrar).
- Security: Bot Fight Mode on, WAF managed rules on, rate limit on `/api/contact`.
- DNS: TXT on `@` = `v=spf1 -all`, TXT on `_dmarc` = `v=DMARC1; p=reject`, plus a CAA record.
- Two-factor login (passkey if possible) on Cloudflare, GitHub, your registrar and your email.
- GitHub: turn on 2FA, secret scanning and Dependabot alerts.
- Pages: redirect `*.pages.dev` to your custom domain.
- Check the result at https://securityheaders.com and https://observatory.mozilla.org.
