# Security Specification — Portfolio CMS

## 1. Data Invariants
1. All portfolio collections (`/portfolio/site`, `/skills`, `/projects`, `/experience`, `/education`, `/credentials`) are **publicly readable** so visitors can view the portfolio without logging in.
2. Every **write operation** (`create`, `update`, `delete`) on portfolio collections is restricted **exclusively** to an authorized admin authenticated via Firebase Authentication:
   - Either `exists(/databases/$(database)/documents/admins/$(request.auth.uid))` where `active == true`, **or**
   - `request.auth.token.email == 'sshajinkareem@gmail.com' && request.auth.token.email_verified == true`.
3. Client SDKs can **never** create, modify, or delete documents in `/admins/{adminUid}`. Admin UID records are managed strictly inside the Firebase Console.
4. No base64 binary blobs (images/PDFs) are stored inside Firestore documents; uploads go exclusively to Firebase Storage under `portfolio/...` and Firestore stores bounded HTTPS URLs.
5. Every document write enforces strict key allowlists (`hasAll` + `hasOnly`), type validation, string `.size()` limits, bounded list sizes, valid document ID regex (`^[a-zA-Z0-9_\-]+$`), server timestamp equality (`updatedAt == request.time`), and `updatedBy == request.auth.uid`.
6. Safe URL checks restrict external links (`githubUrl`, `liveDemoUrl`, `linkedinUrl`, `formEndpoint`, `certificateUrl`, `image`, `resume.url`) to prevent `javascript:` or `data:` script injection.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Write**: Anonymous visitor attempts `setDoc('/projects/hacked', ...)` -> **DENIED**.
2. **Non-Admin Authenticated Write**: Random signed-in user attempts `updateDoc('/portfolio/site', ...)` -> **DENIED**.
3. **Unverified Admin Email Spoof**: User with email `sshajinkareem@gmail.com` and `email_verified: false` attempts write -> **DENIED**.
4. **Self-Promotion to Admin**: Signed-in user attempts `setDoc('/admins/{theirUid}', { email: 'evil@x.com', active: true })` -> **DENIED**.
5. **Shadow / Ghost Field Injection**: Admin sends `{ ...validProject, isAdmin: true }` -> **DENIED** via `keys().hasOnly(...)`.
6. **ID Poisoning Attack**: Admin attempts `setDoc('/projects/' + 'a'.repeat(500), ...)` or ID containing spaces/`$` -> **DENIED** via `isValidId()`.
7. **Identity Spoofing on `updatedBy`**: Admin writes `{ ...validProject, updatedBy: 'other-uid' }` -> **DENIED** (`incoming().updatedBy == request.auth.uid`).
8. **Timestamp Forgery**: Admin writes `{ ...validProject, updatedAt: '2020-01-01T00:00:00Z' }` -> **DENIED** (`incoming().updatedAt == request.time`).
9. **Resource Exhaustion String**: Admin sends a 500 KB `description` or `title` -> **DENIED** via `.size() <= max`.
10. **Unbounded Array Attack**: Admin sends 100 items in `technologies` or `skill.items` -> **DENIED** via `.size() <= MAX`.
11. **Value Poisoning on Update**: Admin updates `title` with a boolean `true` instead of string -> **DENIED** via `isValidProject()`.
12. **Admin Enumeration by Non-Admin**: Non-admin attempts `list` on `/admins` or `get` on another user's `/admins/{otherUid}` -> **DENIED**.

## 3. Storage Invariants (`storage.rules`)
- Public read on `/portfolio/{allPaths=**}`.
- Write (`create`, `update`, `delete`) restricted exclusively to authorized admin (`email_verified == true && email == 'sshajinkareem@gmail.com'`).
- Profile/project images restricted to `image/.*` and `<= 5 MB`.
- Resume PDF restricted to `application/pdf` and `<= 10 MB`.
- Certificates restricted to `(image/.*|application/pdf)` and `<= 10 MB`.
