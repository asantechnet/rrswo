# RRSWO Laravel backend

## Administrator authentication

The React dashboard uses Laravel Sanctum's first-party, cookie-based SPA authentication. It does not issue browser bearer tokens. The browser first requests `/sanctum/csrf-cookie`, then sends credentialed requests to the `/api/auth/*` endpoints with the `X-XSRF-TOKEN` header managed by Axios.

This requires the frontend and API to share one top-level domain. Local development uses `http://localhost:5173` for Vite and `http://localhost:8000` for Laravel. In production, host them on sibling subdomains such as `www.rrswo.org` and `api.rrswo.org`, configure HTTPS, and use a shared session-cookie domain such as `.rrswo.org`.

## Environment configuration

Copy `.env.example` to `.env` and set these local values. Do not commit `.env`.

```dotenv
APP_URL=http://localhost:8000
FRONTEND_URL=http://localhost:5173
SANCTUM_STATEFUL_DOMAINS=localhost:5173
CORS_ALLOWED_ORIGINS=http://localhost:5173
SESSION_DOMAIN=null
SESSION_SECURE_COOKIE=false
SESSION_SAME_SITE=lax

MAIL_MAILER=smtp
MAIL_SCHEME=smtps
MAIL_HOST=smtp.gmail.com
MAIL_PORT=465
MAIL_USERNAME=
MAIL_PASSWORD=
MAIL_FROM_ADDRESS=
MAIL_FROM_NAME="RRSWO"

AUTH_PASSWORD_RESET_EXPIRE=60
AUTH_PASSWORD_RESET_THROTTLE=60
```

Laravel 13 reads the `MAIL_*` names above. Map the supplied SMTP details to `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM_ADDRESS`, and `MAIL_FROM_NAME`; do not add SMTP credentials to source files, examples, logs, or shell history.

For production, use HTTPS URLs, set `SESSION_DOMAIN=.rrswo.org`, `SESSION_SECURE_COOKIE=true`, and list every frontend origin (without a scheme) in `SANCTUM_STATEFUL_DOMAINS`, including its port when applicable. List the corresponding full origins in `CORS_ALLOWED_ORIGINS`. Run the scheduler so `auth:clear-resets` removes expired password-reset tokens.

## Administrator profile

The authenticated administrator profile is available from the dashboard at `/dashboard/profile` (Dari and Pashto use `/fa/dashboard/profile` and `/ps/dashboard/profile`). It updates only the current Sanctum-authenticated user; no profile endpoint accepts a browser-supplied user ID.

New profile photos are Media Library items on Laravel's `public` disk below `storage/app/public/media`. Existing `profile-photos/` paths remain supported as a legacy fallback until they are backfilled; neither replacing nor removing a profile photo deletes the old file. Before a server can display images, create the storage link once during deployment:

```powershell
php artisan storage:link
```

Ensure that the web server can serve `public/storage`, that `APP_URL` is the externally reachable HTTPS API URL, and that the process can write to `storage/app/public`. Profile fields accept JPG, PNG, and WebP images up to 5 MB. Selecting or removing a photo changes only the current user's association; it never accepts a browser-supplied filesystem path or deletes a Media Library item.

An email change creates a pending record and emails a temporary Laravel-signed verification URL to the new address. The old address remains the active login address until the link is used successfully. The link is valid for `AUTH_EMAIL_CHANGE_EXPIRE` minutes (60 by default), is invalid after replacement, expiry, or use, and is not returned by the API. Set both URLs correctly: `APP_URL` signs the backend verification route, while `FRONTEND_URL` receives the browser after verification. The scheduler also clears expired pending email-change records every fifteen minutes.

```dotenv
AUTH_EMAIL_CHANGE_EXPIRE=60
```

The profile page uses the existing `MAIL_*` configuration. To test real delivery after deployment, sign in, request an email change from the profile page, then open the received link before it expires. Automated tests use Laravel's array mailer/notification fake and do not send email.

Changing a password requires the current password. The current browser session remains signed in and Laravel invalidates all other authenticated sessions.

## Branding settings

The authenticated Branding page is available at `/dashboard/branding` (with the equivalent `/fa/dashboard/branding` and `/ps/dashboard/branding` routes). The former `settings/branding` frontend route redirects for compatibility. It saves one site-wide settings record containing the primary and secondary colors plus optional dark-logo, white-logo, and favicon files.

`GET /api/branding` is intentionally public and returns only browser-safe colors and public asset URLs. When no row exists it returns the built-in values (`#0e2366` and `#6688ee`) with `null` asset URLs; the React provider immediately uses its bundled logo/favicon fallbacks. `POST /api/branding` is protected by `auth:sanctum` and uses multipart form data. POST is intentional because PHP reliably parses multipart file uploads for POST across supported web-server runtimes.

Branding assets selected through the dashboard are Media Library items under `storage/app/public/media`; direct legacy API uploads are registered there as well. Replacing or removing an association never deletes the selected library item. Existing `branding/` paths remain valid until backfilled, and bundled frontend fallbacks are never imported or deleted.

- Dark logo and white logo: JPG, PNG, or WebP, maximum 2 MB each.
- Favicon: PNG or ICO, maximum 1 MB. A square 32×32 or 48×48 PNG is recommended; ICO is retained for browser compatibility.
- SVG is not accepted because it requires a separately reviewed sanitization pipeline before public uploads can safely use it.

Run the migration and create the public-storage symlink before using custom assets:

```powershell
php artisan migrate
php artisan storage:link
```

The deployment process must make `public/storage` web-accessible, set `APP_URL` to the externally reachable backend URL, and grant the PHP process write access to `storage/app/public`. Without the link or permissions, the API can save the settings but browsers cannot load their assets.

## Media Library

The authenticated Media Library is available at `/dashboard/media` (or `/fa/dashboard/media` and `/ps/dashboard/media`). It is intentionally image-focused: administrators can upload, search, inspect, reuse, and safely delete public images. The Branding logo/favicon fields and the current administrator's profile-photo field open the same picker.

`media_items` stores a generated public-disk path, original filename, verified MIME type, size, dimensions, and upload time. The upload endpoint accepts verified JPG, PNG, WebP, and ICO files up to 5 MB. SVG is deliberately excluded because no SVG sanitization pipeline is present. Branding applies stricter field rules: logos are JPG/PNG/WebP up to 2 MB, and favicons are PNG/ICO up to 1 MB.

Deleting a media item is blocked while it is referenced by the implemented Branding or profile-photo integrations. The database foreign keys and a transaction-time usage check protect those associations. Deletion removes only a generated `media/` file; backfilled legacy files are deliberately left in place. Future content modules must store a media ID and add their own usage check before they are allowed to reference or delete library media.

Future content modules should store a media ID and their own context-specific alternative text where that is needed.

### Backfilling existing files

The migration does not alter existing files or associations. After reviewing a backup and after the database migration has completed, run a dry run first:

```powershell
php artisan migrate
php artisan storage:link
php artisan media:backfill-legacy-assets --dry-run
```

The dry run creates no records and changes no associations. It reports missing or unsupported paths. When its output is correct, run:

```powershell
php artisan media:backfill-legacy-assets
```

The command registers existing supported public-disk paths without moving, copying, or deleting them, then attaches the resulting media IDs to Branding and profile records. It is repeatable: records already associated with a media ID are skipped. Do not import bundled frontend fallback logos or historical WordPress media with this command.

## Initial administrator

The initial administrator email defaults to `irfan.noorzada123@gmail.com`. Create it after migrations using:

```powershell
php artisan rrswo:admin:create
```

The command asks for the password through a hidden prompt when `INITIAL_ADMIN_PASSWORD` is empty. A deployment can provide `INITIAL_ADMIN_PASSWORD` through its secret manager instead. The command hashes the password, does not display it, and leaves an existing account with the same email unchanged. The default database seeder intentionally does not create a fake user.

## Password reset

`POST /api/auth/forgot-password` always returns the same neutral success response for known and unknown email addresses. For a known account, Laravel's password broker creates a hashed, expiring token and sends the RRSWO-branded notification. The email links to:

```text
{FRONTEND_URL}/{locale}/dashboard/reset-password/{token}?email={email}
```

English omits the locale prefix. If `FRONTEND_URL` is not configured, the email safely omits the actionable link and asks the administrator to contact RRSWO instead.

## Endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/login` | Creates an authenticated Laravel session; rate limited. |
| `GET` | `/api/auth/me` | Returns the current authenticated administrator. |
| `POST` | `/api/auth/logout` | Logs out, invalidates the session, and regenerates the CSRF token. |
| `POST` | `/api/auth/forgot-password` | Requests a neutral password-reset response; rate limited. |
| `POST` | `/api/auth/reset-password` | Resets a password with a valid unused reset token; rate limited. |
| `GET` | `/api/branding` | Returns public colors and branding asset URLs, with defaults when no settings exist. |
| `POST` | `/api/branding` | Saves all branding values and optional multipart assets; requires Sanctum authentication. |
| `GET` | `/api/media` | Lists authenticated Media Library images with search and pagination. |
| `POST` | `/api/media` | Uploads a verified image to the authenticated Media Library. |
| `DELETE` | `/api/media/{medium}` | Deletes an unused Media Library image; requires Sanctum authentication. |
| `POST` | `/api/profile` | Updates the current administrator's name and optional profile photo. Send `multipart/form-data`. |
| `POST` | `/api/profile/email-change` | Sends a verification link for a pending email change; rate limited. |
| `PUT` | `/api/profile/password` | Changes the current administrator's password and invalidates other sessions. |
| `GET` | `/api/profile/email-change/verify/{pendingEmailChange}` | Consumes a valid temporary signed email-change link and redirects to the profile page. |

Dashboard content APIs should use `auth:sanctum` independently of React route guards. There are no roles or permission APIs in the single-administrator model.
