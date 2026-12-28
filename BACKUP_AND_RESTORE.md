# Backup, Export & Restore Guide

Your portfolio keeps **source code**, **database content**, and **uploaded files** strictly separated:

1. **Source Code** — React/TypeScript UI files, styles, security rules (`firestore.rules`, `storage.rules`), and schema (`firebase-blueprint.json`).
2. **Database Data (Cloud Firestore)** — Profile, contact links, skills, projects, experience, education, credentials, and resume metadata.
3. **Uploaded Assets (Firebase Storage)** — Profile portrait images, project images, certificate PDFs/images, and your uploaded PDF resume.

## How to Back Up

1. Sign in to `/admin` with your authorized admin account.
2. Open **Backup & Restore**.
3. Click **Export JSON Backup** to download a complete `portfolio-backup-YYYY-MM-DD.json` snapshot of your Firestore data.
4. Optionally click **Export `portfolio.ts`** if you want to commit a static fallback snapshot inside your Git repository or source-code ZIP.
5. Keep your Firebase project (`spiritual-object-03zd3`) intact so uploaded Storage files remain accessible at their URLs.

## How to Restore on Another Computer

1. Copy or unzip the portfolio source code onto the new computer (or clone it from GitHub).
2. Install dependencies:
   ```bash
   npm install
   ```
3. Ensure `firebase-applet-config.json` points to your Firebase project (if using a new Firebase project, update the config and deploy `firestore.rules` and `storage.rules`).
4. Start the app (`npm run dev`) or deploy it to your host (e.g., Firebase Hosting, Cloud Run, Vercel).
5. Open `/admin`, sign in with your authorized Firebase admin account, navigate to **Backup & Restore**, and select **Import JSON Backup**.
6. Confirm the restore preview to write all backed-up records into Cloud Firestore.
7. If you moved to a brand-new Firebase project, re-upload your PDF resume, portrait, project images, and certificates in their respective `/admin` tabs so their URLs point to the new Storage bucket.
