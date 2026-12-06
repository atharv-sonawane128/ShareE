# ShareE Web

Web version of **ShareE**, an auto-rickshaw fare-sharing app built with Next.js (App Router, static export), Tailwind CSS, and Firebase (Email/Password Auth + Cloud Firestore).

## Features
- **Welcome, Log In & Create Account**: Firebase Email/Password authentication, password reset, Indian `+91` phone validation, and `users/{uid}` profile creation.
- **Find a Buddy (`/home`)**: Pick route (`lib/places.js`), travel date, and earliest/latest time window, then auto-match with another rider on the same route and overlapping time using a Firestore transaction.
- **Live Updates**: Real-time `onSnapshot` listeners switch both riders to the matched state automatically and notify if a buddy cancels.
- **My Rides (`/rides`)**: View waiting, matched, and cancelled requests newest first (supports `?match=<id>` query parameter for static export compatibility).
- **Profile (`/profile`)**: View your profile from `users/{uid}` and log out.

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure Firebase environment variables
Copy `.env.example` to `.env.local` and fill in the credentials from your Firebase Console (Project Settings -> General -> Your apps -> Web app):

```bash
cp .env.example .env.local
```

Required variables in `.env.local`:
```env
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
```

### 3. Deploy Firestore Security Rules
Deploy `firestore.rules` to your Firebase project using the Firebase CLI or paste its contents into **Firestore Database -> Rules** in the Firebase Console:

```bash
firebase deploy --only firestore:rules
```

### 4. Run locally
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

## Build for Static Shared Hosting (cPanel / Apache)

Run the production static build:

```bash
npm run build
```

Because `next.config.js` sets `output: "export"`, `trailingSlash: true`, and `images: { unoptimized: true }`, Next.js generates a static `out/` folder containing HTML, CSS, JS, and assets.

### Uploading to `public_html`
1. Open your hosting File Manager (cPanel) or connect via SFTP/FTP.
2. Upload the **contents** of the `out/` directory (not the `out` folder itself) into `public_html/` (or your subdomain's document root).
3. Ensure `DirectoryIndex index.html` is enabled. If your Apache host needs clean URL routing or fallback handling, place a `.htaccess` file in `public_html/` with:

```apache
Options -MultiViews
RewriteEngine On
RewriteBase /

# Serve existing files and directories directly
RewriteCond %{REQUEST_FILENAME} -f [OR]
RewriteCond %{REQUEST_FILENAME} -d
RewriteRule ^ - [L]

# Redirect extensionless paths to trailing-slash folders (e.g. /home -> /home/)
RewriteCond %{REQUEST_FILENAME}.html -f
RewriteRule ^(.+)$ $1.html [L]

# Fallback to index.html
RewriteRule ^ /index.html [L]
```

> **Note:** Make sure `.env.local` is present **before** running `npm run build`, because `NEXT_PUBLIC_*` values are embedded into the static bundle at build time.
