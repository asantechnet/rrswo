# RRSWO Implementation Inventory

**Purpose:** a factual map of the current codebase before the public website is connected to a Laravel/MySQL backend and an editorial dashboard. This describes the implementation currently present in the repository; it is not a statement that all displayed content, forms, or links are live.

**Reviewed:** 3 December 2026 (Asia/Kabul)

## 1. Current architecture

| Area           | Current implementation                                                       | Status                           |
| -------------- | ---------------------------------------------------------------------------- | -------------------------------- |
| Public website | Separate React 19 + Vite frontend in `frontend/`                             | Implemented                      |
| Styling        | Tailwind CSS 4 and custom global styles                                      | Implemented                      |
| Routing        | React Router with a locale-aware path parser                                 | Implemented                      |
| Languages      | English (`en`), Dari (`fa`), Pashto (`ps`); Dari and Pashto render RTL       | Implemented with local text/data |
| Content data   | JavaScript content modules in `frontend/src/content/`                        | Local preview data only          |
| Backend        | Separate Laravel 13 application in `backend/`                                | Framework baseline only          |
| Database       | Laravel baseline migrations for users, cache, queue jobs, and Sanctum tokens | No RRSWO content tables yet      |
| Public API     | Default authenticated `/api/user` endpoint only                              | No RRSWO API yet                 |
| Dashboard      | None                                                                         | Not implemented                  |

The frontend includes `VITE_API_BASE_URL` in `.env.example`, set to `http://localhost:8000/api`, but no frontend API client uses it yet. `blogRepository.js` is the current adapter boundary: it reads local blog data and is the most direct starting point for replacing preview data with API requests.

## 2. Public URLs and routing

English uses the root path. Dari and Pashto add a locale prefix. For example, `/jobs` is English, `/fa/jobs` is Dari, and `/ps/jobs` is Pashto.

| Route pattern         | Page               | Detail routes             |
| --------------------- | ------------------ | ------------------------- |
| `/`                   | Home               | —                         |
| `/about-us`           | About Us           | —                         |
| `/services`           | Services           | —                         |
| `/activities`         | Activities archive | `/activities/:activityId` |
| `/blog`               | Blog archive       | `/blog/:slug`             |
| `/jobs`               | Jobs archive       | `/jobs/:jobId`            |
| `/contact-us`         | Contact Us         | —                         |
| any unrecognized path | 404 page           | —                         |

The app does not use a route declaration per page. `App.jsx` reads the browser path with `parseLocalizedPath`, determines the locale and content item, then chooses the page component. A valid activity, blog, or job detail URL is therefore limited to IDs/slugs in its local content module.

## 3. Shared site framework

### Header

- Fixed header that is transparent above the home hero and becomes white after scrolling or on all non-home routes.
- Desktop primary navigation: Home, About Us, Services, Activities, Blog, Jobs, Contact Us.
- Responsive slide-in mobile navigation with background overlay and scroll locking.
- Language menu for English, Dari, and Pashto. It preserves the same route suffix when changing locale; it does not yet check whether that record has an approved translation.
- Quick-contact popover with social icons.
- RRSWO dark and white logo variants.

### Breadcrumb

- Shared image-backed breadcrumb for every non-home page.
- Detail pages add a link back to the archive and display the item title or activity category.

### Footer

- Newsletter visual form, navigation link groups, logo/tagline, social icons, copyright, and Asan Tech credit.
- Newsletter submission is deliberately prevented and does not store or send email.
- Social destinations are currently `#`, so footer and quick-contact social links are not connected to real profiles.

### Global behavior

- `PublicLayout` sets the document language, text direction, locale class, and resets scroll position on a route/locale change.
- Arabic-script languages use RTL direction; many components use logical Tailwind properties and RTL icon transforms.
- The site includes visible focus treatment, mobile layouts, reduced-motion handling for carousels, and semantic labels in many controls.

## 4. Page-by-page inventory

### Home (`/`)

The home page is assembled in this exact order:

1. **Hero** — background photo, RRSWO introductory text, “our services” and “contact” calls to action.
2. **About preview** — organization summary, benefit list, and feature image.
3. **Services preview** — six service cards with icon, description, and ordinal number.
4. **Testimonial** — one localized testimonial card with five-star visual rating.
5. **Activities carousel** — local activity cards in an autoplaying, navigable Swiper carousel.
6. **Community banner** — informational image-and-text banner.
7. **Blogs carousel** — local blog cards in an autoplaying, navigable Swiper carousel.

All home text is currently loaded from i18n messages or local content modules. The activity and blog carousels reuse the archive/detail card data.

### About Us (`/about-us`)

- Two alternating image-and-text rows.
- Sections: organizational overview and organizational approach.
- Locale-specific content comes from `aboutPageContent.js`.
- Images: `about-us-1.jpg` and `about-us-2.png`.

### Services (`/services`)

- Six alternating information cards, each with a numbered icon panel, service description, and intended outcome.
- Service areas represented in the local data: Education, Human Rights, Food Sovereignty, Social Services, Women’s Rights / Child Protection, and Health.
- Used both on this page and as the source for the home services preview.

### Activities archive (`/activities`)

- Introductory heading, description, and a three-column responsive activity-card grid.
- Current local dataset: **6 activities**.
- Each card shows image, category, localized date, location, title, summary, and detail link.
- There are no archive filters, pagination, server query, loading state, or empty state yet.

### Activity detail (`/activities/:activityId`)

- Hero image, category/date/location metadata, title, summary, rich text body, category-specific closing paragraph, visual search box, and three related activities.
- The search form is visual only: submission is prevented and it does not filter or search.
- Related items are simply the first three other local activity records; they are not category-aware.

### Blog archive (`/blog`)

- Responsive three-column grid of article cards.
- Current local dataset: **4 posts**.
- Cards show image, category, localized date, title, excerpt, reading time, and detail link.
- `blogRepository.js` is used as the current local-content access layer.
- There is no search, category filter, pagination, loading state, or empty state yet.

### Blog detail (`/blog/:slug`)

- Feature image, category, title, author, publish date, reading time, introduction, body paragraphs, pull quote, and related-post carousel.
- Related posts are the first three other local records; they are not based on category or tags.

### Jobs archive (`/jobs`)

- Header and a local sample-jobs notice stating that listings are not accepting applications yet.
- Search input, filters popover, openings count, job-card grid, and community banner.
- Current local dataset: **3 sample jobs**.
- Filter choices are generated from job department, employment type, and location. The filter popover opens, selections can be toggled, and selections can be cleared.
- **Important current limitation:** neither search nor selected filters are applied to the displayed jobs; the grid always shows all three records and the count stays at three.

### Job detail (`/jobs/:jobId`)

- Job department, title, summary, overview, responsibilities, qualifications, how-to-apply notice, employment type, location, deadline, and two related jobs.
- The how-to-apply block is informational only. There is no apply form, email action, file upload, or application storage.
- Related jobs are the first two other local job records.

### Contact Us (`/contact-us`)

- Contact form, phone/email/address cards, social section, and floating WhatsApp button.
- Form client-side validation is provided by React Hook Form.
- On submit, the form opens a prefilled WhatsApp conversation to `+93 79 433 0304`; it does not call Laravel or store a contact message.
- Contact cards expose a phone `tel:` link and `info@rrswo.org` email link. Address text is localised in i18n messages.
- The floating WhatsApp action opens a prefilled WhatsApp message.

### 404

- Simple “404” message and a link back to the current locale’s home page.

## 5. Reusable UI and interaction components

| Component            | Used for                                           | Current behavior                                                       |
| -------------------- | -------------------------------------------------- | ---------------------------------------------------------------------- |
| `ActivityCard`       | Activity archive and home carousel                 | Detail link, image hover, date/location/category metadata              |
| `BlogCard`           | Blog archive, home carousel, related blog carousel | Detail link, date/reading-time metadata                                |
| `JobCard`            | Jobs archive                                       | Detail link, job metadata                                              |
| `ActivitiesCarousel` | Home                                               | Swiper autoplay, arrows, dots, RTL direction, reduced-motion support   |
| `BlogsCarousel`      | Home and blog detail                               | Same carousel behavior; accepts an optional list/title/compact variant |
| `CommunityBanner`    | Home and Jobs                                      | Reusable two-column content banner                                     |
| `ContactForm`        | Contact                                            | Validates and starts WhatsApp message; no backend request              |
| `LanguageSwitcher`   | Header                                             | Changes locale path; no translation-availability handling              |
| `QuickContact`       | Header                                             | Opens/ closes popover; social URLs are placeholders                    |

## 6. Content, translations, and assets

### Local content files

| File                       | Content it provides                                                      |
| -------------------------- | ------------------------------------------------------------------------ |
| `aboutPageContent.js`      | About page’s two sections                                                |
| `activitiesContent.js`     | Activity archive labels, 6 activity records, dates, and closing content  |
| `blogsContent.js`          | Blog labels and 4 post records                                           |
| `blogRepository.js`        | Local abstraction for listing/finding blogs                              |
| `jobsContent.js`           | Jobs labels and 3 sample job records                                     |
| `servicesContent.js`       | Home and services-page text and six services                             |
| `testimonialContent.js`    | One testimonial per locale                                               |
| `homeActivitiesContent.js` | Home activities-carousel labels                                          |
| `homeBannerContent.js`     | Community banner                                                         |
| `footerContent.js`         | Footer text                                                              |
| `i18n/messages.js`         | Shared UI labels, navigation, hero, contact, and other interface strings |

Every repeatable record currently contains locale-specific content in an object keyed by `en`, `fa`, and `ps`, with English used as a fallback in components. This gives a useful shape for a future translation-aware API, but it does not yet distinguish approved translations from fallback text.

### Assets

- Public images and logos are stored in `frontend/public/assets/media/`.
- The current directory contains **39 image files**, including logos, hero/breadcrumb imagery, program images, contact imagery, and article/activity photos.
- Image metadata, media ownership, captions, alt-text governance, upload workflow, and permission status are not managed in the application yet.

## 7. Backend inventory

`backend/` is a Laravel 13 application with Sanctum installed. It currently has:

- Laravel’s `User` model and default user migration.
- Default cache and queue-jobs migrations. **Laravel’s `jobs` table is a queue table, not a vacancy/job-postings table.**
- Sanctum personal-access-token migration.
- Default `/api/user` route protected by `auth:sanctum`.
- No RRSWO models, migrations, factories, seeders, controllers, API resources, policies, dashboard views, admin routes, content APIs, upload endpoints, or tests for RRSWO features.

## 8. Backend work implied by the current UI

The following is a data map, not a commitment to make every item dynamic.

| Public area           | Minimum dynamic records                                                                    | Dashboard actions needed                                                                  |
| --------------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| Blog                  | Post, category, locale content, author/display attribution, image, publication status/date | Create/edit, draft/publish, unpublish, archive, choose feature image, manage translations |
| Activities            | Activity, category, locale content, image, date, location, status                          | Create/edit, draft/publish, archive, manage translations                                  |
| Jobs                  | Vacancy, department, employment type, location, deadline, locale content, status           | Create/edit, publish, close/archive, filter/search fields, manage translations            |
| Homepage              | Selected/featured blog and activity records; optional editable hero/banner/testimonial     | Curate featured items; edit only approved structured sections                             |
| Static pages/services | Localized structured page sections and service areas                                       | Edit approved fields; avoid an unrestricted page builder initially                        |
| Contact               | Contact details and, if approved, contact messages                                         | Edit details; review/export messages only if form storage is required                     |
| Media                 | File, alt text, attribution/rights, locale relevance, usage                                | Upload, select, replace, delete/archive with access control                               |
| Accounts              | Admin/editor user and role                                                                 | Invite/manage staff and permissions                                                       |

## 9. Known boundaries before backend work begins

- No public page consumes Laravel data today.
- No RRSWO data is stored in MySQL.
- No dashboard exists.
- Footer newsletter is not connected.
- Social links are placeholders.
- Activities search is non-functional.
- Jobs search and filter controls are non-functional as filtering; they currently change local UI state only.
- No archive pagination, query parameters, server-side search, or API error/loading/empty states exist.
- No public job application workflow exists.
- No CMS-style media manager or upload protection exists.
- Locale switching can land on the same record path in another language without confirming that a reviewed translation exists.
- Content shown in local data must be reviewed/approved before it is treated as production content.

## 10. Suggested backend implementation order

1. Define editor roles, approval workflow, which fields must be multilingual, and which content should remain static.
2. Build authentication/authorization and the dashboard shell.
3. Create the media strategy and structured translation schema.
4. Implement jobs first if vacancies are the immediate priority, including real search/filtering and publish/close status.
5. Add activities and blogs with public APIs, admin CRUD, status controls, and frontend loading/empty/error states.
6. Connect homepage curation and selected static content.
7. Decide separately whether the contact form stores messages, emails recipients, or continues to direct visitors to WhatsApp.
8. Audit/import approved WordPress content only after its scope, translations, media rights, and redirect policy are confirmed.

## 11. Key source locations

```text
frontend/
  src/App.jsx                         # page selection and route parsing
  src/config/site.js                  # locales, navigation, page slugs
  src/lib/localizedPath.js            # locale-aware URL handling
  src/layouts/PublicLayout.jsx        # header/footer/document locale setup
  src/pages/                          # archive and detail page components
  src/components/                     # shared sections, cards, contact/layout UI
  src/content/                        # current local preview content
  src/i18n/messages.js                # shared translated UI strings
  public/assets/media/                # current public images/logos

backend/
  routes/api.php                      # only the default authenticated user route
  app/Models/User.php                 # only current application model
  database/migrations/                # only Laravel/Sanctum baseline tables
```
# Services module (December 2026)

Services are shared records consumed by the Home section and Services page. Each record has an allowed Lucide icon identifier and title, description and focus text per locale. English is required; Dari and Pashto are optional as complete translations. A missing translation is identified publicly, without substituting another language. Records are displayed in creation order (ascending ID); Home displays the first six and both pages number the ordered records automatically, closing gaps after deletion. The focus text is shown only on the Services page. Saved services are immediately public, so the dashboard shows their status as Published. Creation dates use the Kabul calendar date and the dashboard's locale-aware calendar formatting.

The authenticated dashboard provides `/dashboard/services`, `/dashboard/services/new` and `/dashboard/services/{id}/edit` (also under `/fa` and `/ps`). Icon choices are restricted by the backend allowlist. The one-time `ServiceSeeder` imports the six former static records and their three translations; its transaction and initialization marker make subsequent runs no-ops, including after edits or deletion. The regular `DatabaseSeeder` does not run it automatically.

After reviewing the target database, run `php artisan migrate` from `backend` to create the service tables, then `php artisan db:seed --class=ServiceSeeder` to import the initial records. These commands are deliberately not run automatically by the implementation.
