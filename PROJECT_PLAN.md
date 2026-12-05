# RRSWO Website Redesign & Rebuild Plan

> **December 2026 update — public blog integration:** The Home carousel, Blog archive and shared-slug article pages now read published posts from the public Laravel Blog API. Posts dated in the future and drafts are excluded. Each language shows only its own available translation; untranslated category names are omitted. The current single administrator's profile name is used for attribution. Body documents are rendered as allowlisted React elements and card excerpts are plain text. WordPress import and historical redirects remain separate launch decisions.

> **December 2026 decision — dashboard blog simplification:** Blog posts use server-generated stable slugs, a Kabul-local default publication date, a category, shared featured media, and localized title, body and reading time. Publication dates are calendar dates, and published posts become visible at the start of that day in Asia/Kabul. The current administrator profile supplies the author name. Legacy fields remain stored, with introduction and quote merged into the body by a non-destructive migration. Historical WordPress migration and redirects remain separate decisions.

> **December 2026 decision — single administrator:** The dashboard will have one administrator role. A roles-and-permissions management system and permissions package are not required. Future authentication and server-side protection remain required, but are deferred until the backend implementation phase.

> **December 2026 decision — dynamic production direction:** The public React/Tailwind website is now intended to become fully dynamic through a future dashboard and Laravel/MySQL integration. Earlier frontend-preview and static-content assumptions remain historical context for the completed review build, but are superseded for the intended production direction. “Fully dynamic” means approved website content will be managed through the system; it does not mean every UI label, design setting, or component must become a database record. Exact editable fields, the single-administrator workflow, editorial workflows, translation rules, contact delivery, media handling, and job-application workflow remain unconfirmed. See [REUSABILITY_PLAN.md](REUSABILITY_PLAN.md) for the agreed planning guidance before implementation begins.

**Status:** Planning and foundation setup complete — a standalone React/Tailwind frontend and separate Laravel API/MySQL backend are configured. Laravel's baseline framework/API migrations are applied; no RRSWO page, content model, or feature implementation has been created yet.  
**Prepared:** 2 December 2026 (Asia/Kabul)  
**Source reviewed:** public pages, navigation, sitemap, and public WordPress REST API at [rrswo.org](https://rrswo.org/). Findings below are limited to what was publicly accessible at review time.

> **December 2026 decision — dashboard navigation shell:** The frontend-only dashboard shell uses one shared navigation configuration for desktop and mobile: Overview; Home; About Us; Services; Activities; Blog; Jobs; Contact Us; Media Library; and Settings with Branding and Footer. Related sections remain grouped within their future management pages. Media Library and Site Settings are approved navigation areas, while their exact editable fields remain deferred. There is one administrator and no roles/permissions management. The shell is intentionally unprotected and all destinations are clearly labelled placeholders until authentication and feature editors are implemented.

> **December 2026 decision — administrator authentication:** The React dashboard now uses Laravel Sanctum's first-party, CSRF-protected cookie/session flow for one administrator. Login, current-session lookup, logout, neutral password-reset requests, reset-token consumption, rate limits, frontend dashboard guards, and Gmail SMTP configuration are implemented. Public pages remain unprotected; all future dashboard API endpoints must use `auth:sanctum`. The deployment must place the frontend and API under one top-level domain (or use a same-origin reverse proxy) and configure the documented stateful domains, CORS origins, secure session cookies, frontend reset URL, and scheduler. No registration, roles, or permissions system is included.

> **December 2026 decision — dashboard overview:** The Overview route now presents frontend-only sample content summaries, publishing volume, attention items, and recent-content records. Its mock snapshot is kept separate from presentation so a future Laravel dashboard endpoint can replace the data shape. The Recharts publishing chart represents editorial content only, never website analytics or organizational impact.

## 1. Project overview

Rah-e-Rahnaward Social Welfare Organization (RRSWO) is an Afghan non-governmental, non-profit organization. Its public site describes the organization as established in 2011 and presents work in education, human rights, food sovereignty, social services, women’s rights, child protection, and health.

The project is to replace the current WordPress website with a modern custom-coded site that retains approved organizational information and relevant historical content, while improving clarity, accessibility, responsive behavior, multilingual presentation, and maintainability. The intended result is a polished public-facing NGO website that can first be reviewed as a realistic frontend and, only after approval, gain narrowly scoped backend capabilities where they are genuinely needed.

## 2. Goals and scope

### Agreed goals

- Produce a professional, trustworthy, responsive NGO website.
- Preserve and improve access to relevant existing information and media.
- Prepare for English, Dari, and Pashto, pending confirmation of language/content ownership.
- Support LTR English and RTL Dari/Pashto consistently.
- Build a React + Tailwind CSS frontend first for client review.
- Keep the frontend ready to consume a later Laravel API without requiring a visual rebuild.
- Avoid making all content dynamic by default for now.

### Phase 1 — frontend client-review scope

The review build should include the approved pages, shared header/footer/navigation, language selector, responsive layouts, representative approved or clearly labelled placeholder content, client-side routes, article/activity cards and detail-page treatment, and meaningful loading/empty/hover/focus states.

It will **not** provide live editorial publishing, authenticated administration, durable form delivery, real search, media uploads, or database storage. A contact form may be shown as a visual/interaction prototype but must state that submission is not live until a delivery decision and backend/service are approved.

### Deferred until approval

Laravel, MySQL, an API, an administrative interface, authentication, contact-message processing, uploads, live filtering/search, and any WordPress data import are Phase 2 decisions. Their inclusion depends on the client’s operational requirements.

## 3. Current website review

### Verified public navigation and languages

The public English header links to Home, Services, Activities, Blog, About Us, and Contact Us. Its language selector links to English root (`/`), Dari (`/fa/`), and Pashto (`/ps/`). Dari and Pashto navigation have equivalent sections but localized path names. The public site uses a WordPress/Polylang-style language structure; a one-to-one translation is not evident for every record.

| Area                        | What was verified                                                                                                                                                                                                             | Relevant live URL                           |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| English public landing/root | Currently renders a paginated recent-post listing, not a clear organization-first home page.                                                                                                                                  | [English root](https://rrswo.org/)          |
| Dari home                   | A separate Dari home page and Dari post stream are public.                                                                                                                                                                    | [Dari home](https://rrswo.org/fa/)          |
| Pashto home                 | A separate Pashto home/page route is public.                                                                                                                                                                                  | [Pashto home](https://rrswo.org/ps/)        |
| Service/program areas       | English page lists Education, Human Rights, Food Sovereignty, Social Services, Women Rights, and Health. Education content specifically mentions literacy/numeracy, CBE, TVET, awareness/civic education, and support topics. | [Services](https://rrswo.org/services/)     |
| Activities                  | Public activity feed with category filters/labels for the program areas and article excerpts.                                                                                                                                 | [Activities](https://rrswo.org/activities/) |
| News/blog                   | A post listing with pagination, recent-post sidebar, category links, and individual article URLs.                                                                                                                             | [Blog](https://rrswo.org/blog/)             |
| About                       | Organizational narrative about Afghanistan, RRSWO’s context, and purpose.                                                                                                                                                     | [About Us](https://rrswo.org/about-us/)     |
| Contact                     | Phone, two email addresses, a Kabul address, and a “Send Us A Message” section.                                                                                                                                               | [Contact Us](https://rrswo.org/contact-us/) |

### Content types and inventory evidence

- The public WordPress API returned **18 page records**, which include English/Dari/Pashto variants, a Dari article-like page, duplicate-looking home records, and `elementor-1931`, which appears to be an implementation/utility page rather than a public information page.
- The public API returned **89 post records**. This includes English, Dari, and Pashto records, so it is not safe to describe this as 89 distinct stories or translations without a migration audit.
- Public categories include English Education (28), General/Uncategorized (17), Social Services (5), Blog (2), Women Rights (2), Health (1), plus empty English Human Rights and Food Sovereignty categories. Dari categories have separate counts, including Education (29), General (19), Social Services (6), Child/Women Protection (5), Food Security (2), Blog (2), and Health (1). Pashto has at least an Education category with one post. Counts are current public category counts, not a confirmed migration scope.
- Individual posts use dated WordPress paths, for example [World Vision partnership](https://rrswo.org/2026/12/01/rrswo-and-world-vision-strengthen-partnership-to-improve-educational-services/). Recent posts show education partnerships, teacher training, CBE monitoring, community action, and organizational meetings. The sitemap indicates many associated WordPress uploads, including program images, galleries, logo assets, and an Afghanistan map graphic.
- Footer content identifies RRSWO as founded in 2011, includes a Facebook link, and repeats useful links. The active visible branding includes an RRSWO logo/favicon and program imagery. Exact brand rules, source logo files, ownership, and image permissions were not verified.

### Observed UX/content opportunities (recommendations, not confirmed defects)

- Make the primary landing page organization-led (mission, focus areas, impact, recent updates, partner/contact call-to-action) rather than beginning with a dense post feed.
- Separate “what we do,” “activities/news,” and article archives more clearly; show a readable hierarchy, summaries, dates, categories, and pagination.
- Replace repeated page chrome/sidebars with page-specific layouts and a compact, accessible footer.
- Use coherent page titles and metadata; several visible pages return the generic title “RRSWO - NGO.”
- Audit and normalize translated equivalents, category naming, dates, spelling, author/date policy, and incomplete/duplicate pages before launch.

### Review limitations

This was a public-content review only. The visual browser inspection and some requests were unreliable: several static pages expose their content through the API but little semantic heading structure in the fetched HTML. I did not log in, inspect WordPress administration, download assets, enumerate the media library, test the contact form, or verify analytics, hosting, plugins, accessibility, image licenses, SEO configuration, redirects, or email delivery. No claim is made that every post/page or translation has been individually reviewed.

## 4. Proposed page and feature inventory

| Page or feature        | Purpose and expected content                                                                                                                     | Status                                                                                                                        |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| Home                   | Mission/introduction, priority focus areas, selected impact or geographic coverage (only when approved), latest updates, partner/engagement CTA. | Proposed improvement; current language-specific home routes confirmed, English root behavior needs decision.                  |
| About RRSWO            | Background, mission/vision/values, governance/team/locations only where approved.                                                                | Core page confirmed; exact sections need confirmation.                                                                        |
| What We Do / Services  | Program-area overview: Education, Human Rights, Food Sovereignty, Social Services, Women’s Rights/Child Protection, Health.                      | Confirmed current page/categories; names and all copy need audit.                                                             |
| Program/service detail | Clear detailed pages or expandable sections for approved areas.                                                                                  | Proposed; current site has one service page, not verified as separate details.                                                |
| Activities             | Curated activity/project updates with date, topic, location where appropriate, image, and archive/filter controls.                               | Confirmed current page; data model/filters need confirmation.                                                                 |
| News / Blog archive    | News and informational articles, category filters, pagination, cards.                                                                            | Confirmed.                                                                                                                    |
| Article detail         | Full article, date, category, share metadata, image gallery where approved, related items.                                                       | Confirmed by public dated post URLs.                                                                                          |
| Contact                | Approved phone, email, address, social links; map only with consent; contact form presentation.                                                  | Confirmed; live form behavior needs confirmation.                                                                             |
| Jobs                   | Public job-opportunity archive with filters/search presentation, localized role details, and future application guidance.                        | Approved for the frontend preview; listings, filters, search, and applications remain static until backend scope is approved. |
| Search                 | Search across news/activities.                                                                                                                   | Proposed; should wait for scope/backend decision.                                                                             |
| Language switcher      | English/Dari/Pashto selection, equivalent content links where available, clear unavailable-translation behavior.                                 | Existing three-language selector confirmed; redesigned behavior recommended.                                                  |
| Footer/social links    | Contact details, legal/copyright text, social profiles, useful navigation.                                                                       | Confirmed in principle; exact links/text need audit.                                                                          |
| 404 and empty states   | Helpful recovery UI for missing routes, no results, and unavailable translations.                                                                | Proposed improvement.                                                                                                         |

## 5. Design direction

**Recommendation:** retain recognizable RRSWO identity and use the organization’s approved logo, established colors, and authentic program photography. Do not create a new identity or claim impact statistics without approval.

The visual system should feel calm, credible, human, and field-appropriate: a clear content container, generous but efficient vertical spacing, high-contrast text, restrained cards, purposeful images, and one consistent action style. Use a compact header that becomes an accessible mobile menu; make the language selector visible without competing with primary navigation. The home page should place the organization’s purpose and focus areas before a curated set of current updates.

Choose readable Latin and Arabic-script font families after testing actual Dari/Pashto text. Use logical CSS properties (`margin-inline`, `padding-inline`, `text-align: start`) and direction-aware component behavior instead of merely right-aligning pages. Maintain keyboard focus states, semantic headings, alt text, sufficient color contrast, scalable text, clear error states, and large touch targets. Design desktop, tablet, and mobile deliberately; do not treat mobile as a compressed desktop layout.

## 6. Three-language support

### Recommended frontend approach

- Store UI strings, navigation labels, metadata labels, and static-page copy in locale files or a typed content layer keyed by `en`, `fa`, and `ps`.
- Model each translated content item with a stable internal key and per-locale values/availability. Do not assume translated slugs, articles, or media exist.
- Route by locale, for example `/en/...`, `/fa/...`, and `/ps/...`, **only after** confirming the preferred URL strategy and redirect map. The existing site uses `/`, `/fa/`, and `/ps/`; preserving or intentionally replacing it affects SEO.
- Set document `lang` and `dir` per route (`ltr` for English; `rtl` for Dari and Pashto) and test every shared component in both directions.
- Use tested fonts that render Arabic script clearly; test numbers, dates, punctuation, card alignment, icons, menus, forms, and carousels in RTL.
- When a translation is unavailable, either show the approved fallback language with a clear notice or hide the unavailable equivalent—never silently present invented/AI translations as approved copy.

### Needs confirmation

The client must confirm that all three languages are in scope, which language is default, who supplies/reviews translations, whether article translations must be paired, preferred language names/script, locale URL policy, and the fallback behavior. Current public evidence shows limited Pashto content compared with English/Dari; this is not proof of the intended future scope.

## 7. Content and data strategy

Keep content distinct from UI. During Phase 1, static pages can be locale-specific content modules/JSON/MDX-like records, while repeatable preview data (articles, activities, categories) lives in a dedicated data layer with stable IDs, image metadata, localization state, and publish dates. Components should receive normalized view data, not directly depend on WordPress or future Laravel responses.

Organize assets with a reviewed manifest: filename/original source, subject, locale relevance, caption/alt text, credit/license, consent status, and approved crop/usage. Use only supplied or explicitly approved existing media. Mark temporary images, impact values, biographies, and text visibly in project notes so they are replaced before launch.

Before migration, create a content audit spreadsheet/export that identifies every page, post, category, translation relation, image/gallery, attachment, external link, and redirect decision. The current site plainly contains more than six main pages’ worth of content; final volume and what should be migrated remain unconfirmed.

## 8. Frontend architecture

**Recommended, intentionally simple structure:**

```text
rrswo.org/
  frontend/          # standalone React + Vite + Tailwind public website
    public/assets/   # approved branding and content media
    src/             # routes, UI, locales, content, and API client boundary
  backend/           # Laravel API and MySQL-facing application
    app/             # future models, controllers, policies, and services
    routes/api.php   # versioned public/admin API routes as needed
    database/        # future RRSWO migrations and seeders
  PROJECT_PLAN.md
```

- Use React routing with route-level pages and a shared public layout.
- Use Tailwind for a small documented design token system (color, type scale, spacing, radii, breakpoints) rather than unstructured utility repetition.
- Build reusable, accessible primitives such as section headings, image cards, article cards, filters, buttons, form fields, and rich-text/article rendering.
- Keep an explicit repository/adapter boundary: `contentRepository` can return local preview data in Phase 1 and later call the separate Laravel API without changing presentation components. The frontend environment variable `VITE_API_BASE_URL` identifies the API base URL.
- Make loading, empty, error, focus, hover, and reduced-motion states part of the components from the first pass.
- Avoid early global state, database abstractions, authentication code, or backend mocks that obscure a small brochure/news site.

## 9. Future backend considerations

These are possibilities, not requirements.

Static candidates include About, stable program descriptions, core contact details, legal text, and navigation. Client-managed candidates may include news/articles, activities/projects, categories, translations, contact-message delivery, staff/partner listings, media, and downloadable reports.

If the client needs editorial management, Laravel + MySQL could provide a small JSON API such as `/api/articles`, `/api/activities`, `/api/categories`, `/api/pages`, `/api/jobs`, and `/api/contact`. Add an authenticated admin interface only if the named administrator needs to create/update/publish content; define the single-administrator workflow, approval needs, backup ownership, and translated-content workflow first. Contact messages may be emailed, stored, or both only after privacy, spam protection, recipient, retention, and hosting decisions are approved. Upload/media management is similarly optional.

## 10. Content migration and launch considerations

Before replacing WordPress, review and sign off on:

- Page, post, category, translation, image, gallery, document, and attachment inventory.
- A URL inventory and redirect map for existing public paths, including dated posts, `/fa/`, `/ps/`, category archives, pagination, and any agreed new URLs. Use permanent redirects where appropriate.
- Page title, description, canonical, language/alternate, Open Graph, sitemap, robots, structured-data, and analytics requirements.
- Current contact details, form behavior, email recipients, external/social links, downloads, map embeds, and consent/privacy content.
- Hosting/domain/DNS/SSL, build/deployment ownership, backups, monitoring, email configuration, and access handover.
- Responsive, RTL, accessibility, link, form, SEO, performance, browser/device, translation, and redirect testing; preserve a verified backup/export of the WordPress site before cutover.

No change to the live website is part of this plan.

## 11. Proposed workflow

| Phase                                            | Outcome                                                                                                                      | Approval/information required                                                                |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| 0. Discovery and content audit                   | Signed-off inventory, priorities, assets, languages, and migration decisions.                                                | Client validates pages/content, brand assets, translations, rights, and first-preview scope. |
| 1. Information architecture and visual direction | Sitemap, content hierarchy, wireframe/design direction, RTL approach.                                                        | Client approves direction before broad frontend build.                                       |
| 2. Frontend review build                         | Responsive React/Tailwind prototype with approved routes, locale structure, representative data, and no live backend claims. | Client reviews content, design, pages, language behavior, and required changes.              |
| 3. Frontend refinement                           | Approved frontend ready for deployment/demo.                                                                                 | Formal approval plus decision on dynamic features.                                           |
| 4. Backend discovery                             | Minimal Laravel/MySQL/admin/contact requirements defined if needed.                                                          | Client confirms editors, workflows, hosting, privacy, forms, and data that must be dynamic.  |
| 5. Backend and integration (conditional)         | API/admin/form/media capabilities needed by approved scope.                                                                  | Staging review and acceptance criteria.                                                      |
| 6. Migration, QA, and launch                     | Content imported/entered, redirects/SEO tested, backup retained, production deployment complete.                             | Client signs off on final content, redirects, hosting, and launch window.                    |

## 12. Five-hour first-version plan

Five hours can produce a convincing, bounded **client-preview frontend**, not a production-complete multilingual migration.

### Must-have preview work (if approved assets and copy are available)

1. Project shell and responsive design tokens; header, mobile menu, footer, and language-switcher prototype.
2. English review routes for Home, About, What We Do, Activities/News archive, article detail, and Contact; use compact approved/review data.
3. One validated RTL layout pass for Dari/Pashto structure and representative text, plus direction-aware navigation/components.
4. Reusable program, article, CTA, and contact components; navigation and interactive states work locally.
5. Basic responsive/keyboard check and a clear list of placeholders/non-live features.

### Later work

- Full 89-record/asset/translation audit and all migration work.
- Complete human-approved Dari/Pashto copy and full article translation pairing.
- Every historical article/gallery/detail route, search/filter refinement, data import, backend/admin, real contact delivery, analytics, SEO/redirect implementation, and production QA.

The five-hour result depends heavily on receiving the selected logo, approved colors/fonts, a small set of images, exact page priority, and ready/approved copy. If all historic content or all translations must appear in the preview, the estimate must be expanded.

## 13. Questions and decisions

1. Which pages, program areas, posts, galleries, downloads, and legacy content must appear in the first preview and final launch?
2. Are English, Dari, and Pashto confirmed? Which is the default, and who provides/approves each translation?
3. Should the current `/`, `/fa/`, and `/ps/` URL convention be preserved, or should a new locale route strategy be used with redirects?
4. Which content must the client edit after launch: none, only news/activities, contact details, program pages, media, or all content?
5. Must all existing blog posts/images be migrated, or should the public archive be curated/archived differently?
6. Is the contact form required to send email, retain messages, or both? Who receives messages and what privacy/anti-spam requirements apply?
7. What React/Laravel/MySQL-compatible hosting, domain/DNS access, SMTP/email service, and deployment ownership are available?
8. What exactly must be present in the first client review versus final launch?
9. Are there approved logo sources, brand guidelines, colors, fonts, photography permissions/consent, impact figures, partner logos, and design references?
10. Who owns the WordPress export, media archive, analytics, existing SEO/redirect records, and the final content sign-off?

## Planning conclusion

The public site confirms a six-item main navigation but not a six-page content estate. The first build should focus on an approved organization-led information architecture and a reusable multilingual frontend, while preserving the option to migrate an audited news/activity archive and add only the backend functions the client actually needs.

## Development Guidelines and Working Rules

The purpose of this section is to guide the RRSWO website project throughout its development. It should keep the code, design, content, and future backend integration consistent as the website is built step by step.

### 1. Before starting any task

- Read `PROJECT_PLAN.md` and the relevant existing files before making changes.
- Understand the current project structure and reuse existing patterns where they make sense.
- Follow the agreed project scope and the specific task I give you.
- If an important requirement is unclear, ask me before making a decision that would significantly affect the project.
- Do not invent organizational facts, statistics, translations, or client requirements.
- Do not make unrelated changes.

### 2. Clean project structure

- Organize files and folders by their purpose, using clear and consistent names.
- Keep pages, layouts, reusable components, content, assets, translations, and utility functions organized.
- Avoid putting the entire website or all page sections in one large file.
- Avoid creating unnecessary folders, abstractions, or files for a simple feature.
- Keep the structure easy for another developer to understand and maintain.

### 3. Reusable components

- Reuse shared components such as the header, footer, buttons, section headings, cards, and form fields where appropriate.
- Build components that are focused and easy to understand.
- Avoid duplicating the same UI or logic across multiple pages.
- Do not force unrelated sections into one overly complicated reusable component.
- Keep components flexible enough for different content and languages.

### 4. UI and UX quality

- Build a modern, polished, professional website appropriate for an Afghan nonprofit organization.
- Use the existing RRSWO identity and approved branding as the starting point.
- Maintain consistent typography, colors, spacing, buttons, cards, and layouts.
- Make the design visually engaging and distinctive without making it feel crowded or overly decorative.
- Use meaningful visual hierarchy so visitors can easily understand each page.
- Ensure layouts work well on mobile, tablet, laptop, and large screens.
- Handle hover, focus, active, loading, empty, and error states where relevant.
- Use subtle animations only when they improve the experience; support reduced-motion preferences.
- Do not add fake statistics, partner logos, claims, or content just to make the design look impressive.

### 5. Accessibility

- Use semantic HTML and a clear heading structure.
- Make navigation, menus, forms, and interactive controls usable with a keyboard.
- Provide visible focus states, suitable contrast, meaningful labels, and appropriate image alt text.
- Use accessible names for icon-only buttons.
- Test accessibility in both LTR and RTL layouts.

### 6. Three-language and RTL support

- Prepare the website for English, Dari, and Pashto.
- Keep translated text organized outside page components where practical.
- Set the correct page language and text direction for each locale.
- Make sure the entire interface works correctly in both LTR and RTL, including navigation, icons, spacing, cards, forms, and mobile menus.
- Use CSS logical properties and direction-aware styling where practical.
- Test with real Dari and Pashto text because their length and layout can differ from English.
- Do not silently present missing or machine-generated translations as approved content. Clearly identify content that needs review.

### 7. Content and data

- Keep organizational content and sample data separate from presentation components where practical.
- Use a clear and consistent structure for repeatable content such as articles and activities.
- Use stable IDs and account for translations and missing content.
- Clearly document placeholder content and replace it before launch.
- Preserve the meaning of existing content; do not make unsupported claims.
- Use approved logos, images, and other assets, and keep their source and approval status clear.

### 8. Frontend logic and maintainability

- Keep business logic, data access, and presentation reasonably separated.
- Write clear, readable code with consistent naming.
- Avoid unnecessary dependencies and overly complex solutions.
- Handle errors and edge cases that are relevant to each feature.
- Avoid adding comments that merely repeat what the code already says; explain non-obvious decisions when necessary.
- Do not add features that were not requested without discussing significant scope changes with me.

### 9. Future Laravel and MySQL integration

- The current phase is frontend-first. Do not build a backend until I ask for it.
- Organize local or sample data so it can later be replaced by Laravel API responses without rebuilding the UI.
- Keep a simple and consistent data-access boundary; do not overengineer it.
- Do not hardcode assumptions that every page needs to be dynamic.
- Clearly distinguish a frontend demonstration from features that are connected to a real backend.
- Do not claim that a form sends messages, content is saved, or an admin feature works when it is only a prototype.

### 10. Performance and SEO

- Optimize images and avoid unnecessarily large assets or libraries.
- Consider loading performance, particularly on mobile connections.
- Use meaningful page titles, descriptions, URLs, and semantic markup where supported by the chosen architecture.
- Keep the existing website’s URLs and future redirects in mind.
- Do not claim that client-side React alone solves all indexing or SEO needs; raise rendering and SEO decisions before production launch.

### 11. Verification

After completing each implementation task:

- Run the relevant available checks, such as build, lint, or tests, when appropriate.
- Check the affected pages or features at relevant screen sizes and in both directions when applicable.
- Verify navigation, interactions, and language switching for the changes you made.
- Fix issues caused by your changes.
- Tell me what you changed, how you verified it, and any remaining issues or limitations.
- Be honest if you could not run a check or visually inspect the result.

### 12. Working together

- Work step by step based on my requests.
- Before implementing each new feature or page, refer to `PROJECT_PLAN.md` and follow its applicable guidelines.
- Update the plan when I approve a significant decision or change in project scope.
- Do not treat suggestions or unanswered questions in the plan as confirmed decisions.
- Do not modify the live WordPress website or deploy anything unless I explicitly ask you to.

> **December 2026 — Footer settings:** The Footer editor uses one shared public settings record. Existing footer descriptions and Contact page phone, email and addresses are defaults until the first save; social URLs begin empty because the existing links were placeholders. Descriptions are limited to 100 Unicode characters (the current English description is 70), leaving room for a few extra words. The configured international phone number also supplies both existing WhatsApp actions; the organization must use a separate WhatsApp setting if its WhatsApp number differs. The contact form continues to open a prefilled WhatsApp conversation and does not store messages.
