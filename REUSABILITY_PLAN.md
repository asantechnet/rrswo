# RRSWO Reusability Plan

> **December 2026 implementation:** The Blog dashboard uses the shared table, filter popover, localized editor, date picker and media picker. Blog slug generation and legacy content preservation are feature-specific; the date picker remains caller-controlled. See [BLOG_MODULE.md](BLOG_MODULE.md).

**Status:** The public frontend foundation, reusable dashboard editor-page foundation, dashboard shell, overview UI, and single-administrator authentication flow are implemented. Authentication uses a shared Axios/Sanctum cookie-session boundary, Laravel password broker, localized reset mail, and React dashboard guards; it has no registration or roles/permissions feature. This plan is based on the existing public frontend, Laravel baseline, [PROJECT_PLAN.md](PROJECT_PLAN.md), and [PROJECT_IMPLEMENTATION_INVENTORY.md](PROJECT_IMPLEMENTATION_INVENTORY.md).

## 1. Purpose and principles

Shared components and backend patterns should make repeated work consistent, accessible, and easier to test. Share something when it has a stable project-wide behavior or is used by more than one feature; keep it feature-specific when it contains meaningful page or module rules.

- Reuse a basic field, dialog, table behavior, API query, status badge, or layout frame.
- Keep an Activity editor, Jobs filter rules, and a Services icon mapping inside their feature until a real cross-feature need appears.
- Prefer well-maintained packages for complex accessibility and data behavior over hand-built replacements.
- Do not create a large generic component system before the dashboard modules prove which variants are needed.
- Public-site and dashboard UI may share low-level primitives, validation, locale behavior, and API clients, but they should not be forced into the same visual components.

**Shared logo and authentication UI:** `components/brand/RrswoLogo.jsx` supplies responsive dark/inverse logo variants, an accessible text fallback for a broken image, and an optional future settings-provided URL. It does not fetch settings; one shared settings loader/cache boundary will be selected when the API is connected. `auth/AuthLayout.jsx`, `AuthProvider`, `authApi`, and their small form/status components serve login, forgot-password, reset-password, session lookup, and logout. `api/httpClient.js` owns credentialed Axios, CSRF-cookie initialization, and error normalization so feature pages do not duplicate session logic.

## 2. Current reusable code

| Existing code              | Location                                                                          | Used by                                                               | Next decision                                                                                         |
| -------------------------- | --------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Public layout              | `frontend/src/layouts/PublicLayout.jsx`                                           | Every public route                                                    | Continue; retain document locale/direction behavior                                                   |
| Header, footer, breadcrumb | `frontend/src/components/layout/`                                                 | Shared public chrome                                                  | Continue; later replace local site data only where approved                                           |
| Locale URLs                | `frontend/src/lib/localizedPath.js`, `config/site.js`                             | Routing, links, language menu                                         | Review before API integration: translation availability must be explicit                              |
| i18n setup                 | `frontend/src/i18n/`                                                              | Shared public labels                                                  | Continue for UI strings; do not put editorial content back into UI message files                      |
| Content cards              | `components/activities/ActivityCard.jsx`, `blog/BlogCard.jsx`, `jobs/JobCard.jsx` | Archives, home carousels, related content                             | Continue as public feature cards; normalize API view models later                                     |
| Carousels                  | `components/home/ActivitiesCarousel.jsx`, `BlogsCarousel.jsx`                     | Home and related posts                                                | Continue; data source should become feature repositories                                              |
| Community banner           | `components/home/CommunityBanner.jsx`                                             | Home and jobs                                                         | Extend only if more approved banner variants emerge                                                   |
| Shared field foundation    | `components/ui/Field.jsx` with input and choice controls                          | Contact form and future dashboard forms                               | Continue; `Field` associates labels, help text, and errors with simple controls and radio groups      |
| Form/validation libraries  | `react-hook-form`, `zod`, `@hookform/resolvers`                                   | React Hook Form is used; Zod/resolvers are installed but not yet used | Use for dashboard forms rather than inventing form state/validation                                   |
| HTTP and notifications     | `axios`, `sonner`                                                                 | Installed but not used                                                | Establish one API client and one toast boundary when dashboard/API work starts                        |
| Blog repository            | `content/blogRepository.js`                                                       | Blog archive/detail/carousels                                         | Model for feature repositories; extend pattern to activities/jobs rather than coupling pages to Axios |
| Laravel/Sanctum baseline   | `backend/`                                                                        | No RRSWO feature uses it yet                                          | Keep Laravel conventions; add modules incrementally                                                   |
| Dashboard editor foundation | `frontend/src/dashboard/components/editor/`                                      | Future dedicated create/edit pages                                    | Implemented; route-free composition for editor frames, sections, locale fields, actions, rich text, file selection, and unload warnings |

The dashboard shell is available at `/dashboard` (and `/fa/dashboard` or `/ps/dashboard`). It is not authenticated or production-ready. Its single navigation configuration supplies both desktop and mobile links: Overview; Home; About Us; Services; Activities; Blog; Jobs; Contact Us; Media Library; and an expandable Settings group with Branding and Footer. Every destination currently renders a labelled placeholder instead of suggesting that management functionality exists. The dashboard uses English LTR and Dari/Pashto RTL interface locales; content-language fields remain a separate editor concern. No roles/permissions, notifications, theme controls, fullscreen control, or administrator identity/actions are included. The Laravel `jobs` migration is for the queue system, not vacancy postings.

**Dashboard overview:** `dashboard/overview/overviewMockData.js` supplies one clearly marked frontend-only snapshot for the Overview presentation. `DashboardOverviewPage` receives that normalized state and includes ready, loading, empty, and error branches that a future Laravel repository can use without rewriting the layout. Its Recharts bar chart is limited to mock blog/activity publishing volume and has a textual summary plus an available data table; it does not represent visitors, analytics, or impact.

**Editor-page behavior:** `frontend/src/dashboard/components/editor/` supplies route-free create/edit building blocks. `LocalizedEditorFields` keeps every language panel mounted while hiding inactive panels, so registered English, Dari, and Pashto values persist during tab switches. `useUnsavedChangesWarning` protects refresh/close with the browser prompt and returns a `confirmDiscard` callback for feature-owned cancel controls. The current `BrowserRouter` is not a data router, so it cannot safely intercept arbitrary in-app navigation yet; add that only when dashboard routing is introduced or migrated deliberately.

**Rich-text and file-field behavior:** `RichTextEditor`, `RichTextField`, and `RichTextController` at `frontend/src/dashboard/components/editor/` use a controlled TipTap/ProseMirror JSON document, not HTML. `emptyRichTextDocument` is the supplied default. A feature owns its validation, storage, and conversion/rendering; JSON and any derived HTML must be validated and sanitized before public rendering. The editor has no image-upload control. `FileField` and `FileFieldController` use `{ file: File | null, removeExisting: boolean }`; a feature passes an optional existing file/image URL and later decides whether and how to upload the selected `File` or honor the removal request. The field visibly distinguishes an existing file, a new selection, and an existing-file removal request, performs only client-side type/size checks, and revokes temporary image object URLs. No media API, deletion, upload, or existing-media picker is implied. The reference UX consulted was `asantech-web/src/components/ui/dashboard/forms/tiptapEditor.js` and `asantech-web/src/components/ui/dashboard/forms/sharedUI/formFields.js`; no reference API/upload behavior was copied.

**Confirmed access decision:** RRSWO will have one administrator role. The future dashboard still needs authentication and server-side protection, but it does not need role/permission management or a permissions package. Authentication is not part of the current UI-foundation work.

**Implemented UI foundation (December 2026):** `frontend/src/components/ui/` now contains `Button`, `IconButton`, `Input`, `Textarea`, native `Select`, `DropdownSelect`, `DatePicker`, `Checkbox`, `Switch`, `RadioGroup`, `Field`, `Badge`, `Skeleton`, `Dialog`, `ConfirmationDialog`, `DropdownMenu`, `SearchField`, `FilterBar`, `FilterPopover`, `DataTable`, `Pagination`, and `TableStates`. The public site’s existing semantic buttons use the Button/IconButton foundation in unstyled mode so their current appearance and behavior remain unchanged; the dashboard can use the provided default variants. The contact form now uses the shared Field/Input/Textarea primitives while retaining its current WhatsApp behavior. `Dialog` and `ConfirmationDialog` use Radix focus, keyboard, and screen-reader behavior; `ConfirmationDialog` is controlled, blocks outside-pointer dismissal, permits Cancel/Escape only while idle, and blocks every dismissal while pending. `DropdownMenu` exports composed root, trigger, content, label, item, and separator primitives for navigation and row actions. `Select` and `Checkbox` are native controls for direct React Hook Form registration; `DropdownSelect`, `Switch`, `RadioGroup`, and `DatePicker` are controlled components suitable for React Hook Form `Controller`. `DatePicker` supports date, date-time, month, and year modes. Exact dates are canonical Gregorian `YYYY-MM-DD`; date-times are `YYYY-MM-DDTHH:mm` local wall time with no offset/time-zone instant implied. English periods are Gregorian `YYYY-MM`/`YYYY`; Dari/Pashto Jalali periods are explicit `jalali:YYYY-MM`/`jalali:YYYY`, avoiding a silent loss of calendar identity. It renders Dari/Pashto Afghan Jalali month names from Unicode CLDR locale data. `SearchField` is controlled and exposes optional caller-owned clearing; `FilterBar` presents filter controls and active-filter feedback; `FilterPopover` uses Radix Popover for an accessible, feature-owned filter panel. `DataTable` uses TanStack Table for local or controlled server-side sorting/pagination, mobile data cards, and composable state views; `Pagination` and `TableStates` remain feature-text driven.

**DatePicker value contract:** `date` emits `YYYY-MM-DD` in the Gregorian calendar. `datetime` emits `YYYY-MM-DDTHH:mm` as a local wall-clock value; consumers must add/interpret a time zone themselves if they need an instant. `month`/`year` emit `YYYY-MM`/`YYYY` in English and `jalali:YYYY-MM`/`jalali:YYYY` for Dari/Pashto. This intentional distinction prevents Afghan calendar periods from being silently converted into a different Gregorian period.

For a Laravel-backed list, the feature owns the `sorting` and `pagination` state, sends those values in its own request format, and passes the returned rows plus `pageCount` to `DataTable` with `manualSorting` and `manualPagination`. The shared table intentionally does not assume an API response shape.

## 3. Future reusable frontend foundations

### Public-site foundations

| Group                     | Reuse plan                                                                                                                                                                                                                                       | State                                            |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------ |
| Public cards and previews | Retain separate `ActivityCard`, `BlogCard`, and `JobCard` because their metadata differs; share only small presentation pieces when repetition becomes real.                                                                                     | Existing; extend carefully                       |
| Archive controls          | `SearchField`, `FilterBar`, `FilterPopover`, and `Pagination` can serve activities, blog, and jobs. Feature-specific filter definitions stay in each feature; add result-count and card-grid state wrappers only when a real archive needs them. | Search/filter/pagination foundations implemented |
| Data states               | Compose local `Skeleton`, `EmptyState`, `ErrorState`, and retry actions into archive/detail layouts. Do not write a unique spinner per page.                                                                                                     | Future                                           |
| Content rendering         | Add one safe public rich-text renderer only if stored rich text is approved. It must render a constrained document format, not arbitrary HTML.                                                                                                   | Proposed; depends on editor decision             |
| Contact/newsletter        | Reuse public form primitives only after the actual contact/newsletter delivery workflows are approved.                                                                                                                                           | Proposed                                         |

### Dashboard foundations

| Group                        | What it provides                                                                                                                                        | Likely use                                                        | State / package guidance                                                                                                                                                |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dashboard layout             | Sidebar, header, responsive navigation, content container, authenticated route guard.                                                                   | Every dashboard page                                              | Future; dashboard-specific design                                                                                                                                       |
| Editor-page frame            | `EditorPage`, `EditorSection`, `EditorActions`, and a route-free breadcrumb/title/action layout.                                                        | Dedicated create/edit pages                                       | Implemented at `frontend/src/dashboard/components/editor/`; feature pages supply their own fields, handlers, labels, and schema                                        |
| Buttons, links, icon buttons | Consistent variants, disabled/loading behavior, accessible names.                                                                                       | All dashboard actions                                             | Future; wrap a small agreed design API, not every possible variation                                                                                                    |
| Overlay primitives           | `Dialog`, `ConfirmationDialog`, and `DropdownMenu`; later popover, tabs, accordion, tooltip.                                                            | Row actions, filters, confirmations, editors                      | Dialog/menu foundations implemented with [Radix Primitives](https://www.radix-ui.com/primitives/docs/overview/introduction); add other wrappers only when needed        |
| Form primitives              | `Field`, text input, textarea, native select/checkbox, Radix `DropdownSelect`, switch/radio group, and custom `DatePicker` (date/date-time/month/year). | All content/settings/auth forms                                   | Foundation implemented; use existing React Hook Form + Zod + resolvers and preserve feature schemas near their forms                                                    |
| Advanced field wrappers      | Localized-field tabs, JSON rich-text field, client-side file/image selection field; searchable select/multiselect and icon picker remain future work. | Only modules that need them                                       | Rich text and basic file selection implemented; keep feature validation, labels, schemas, and submission ownership outside the wrappers                                  |
| Rich-text editor             | TipTap JSON editor with heading, inline/list, quote, link, undo/redo controls and RHF adapter.                                                          | Blog, activities, jobs only if long editable bodies are confirmed | Implemented at `dashboard/components/editor/RichText*.jsx`; no inline image uploads or renderer are provided                                                            |
| File/image field             | Native accessible file selection, type/size feedback, image/object-URL preview, existing-file display, replacement/removal state, and RHF adapter.      | Articles, activities, pages, services                             | Implemented at `dashboard/components/editor/FileField*.jsx`; no upload, deletion, progress, or media library                                                            |
| Confirmations                | Delete, archive, publish/unpublish, discard-unsaved-changes dialogs.                                                                                    | Destructive or status-changing actions                            | `ConfirmationDialog` is Radix Dialog-based; caller owns action/pending state, outside pointers never dismiss, and Escape/Cancel are blocked while pending               |
| Data table                   | `DataTable`, `Pagination`, and `TableStates` provide columns, sort controls, local or controlled server-side pagination, and empty/loading/error views. | Blog, activities, jobs, users, messages                           | Foundation implemented with [TanStack Table](https://tanstack.com/table/latest/docs/overview); feature modules define their own columns, actions, text, and API queries |
| Query controls               | Controlled search, filter bar/popover, active-filter feedback, later debounce/filter chips/URL synchronization where useful.                            | Public archives and dashboard lists                               | Foundation implemented; query rules, timing, and API format remain feature-specific                                                                                     |
| Feedback states              | Composable skeleton blocks, no-results state, error/retry panel, success notice.                                                                        | Tables, forms, cards, media                                       | Future; use existing Sonner for transient toasts; keep persistent errors inline                                                                                         |
| Locale controls              | `LocalizedEditorFields` has English/Dari/Pashto tabs, RTL/LTR panels, and keeps all panels mounted while one is visible.                               | Records with selected translated fields                           | Basic editor foundation implemented; translation availability, source/fallback notices, and backend rules remain feature/workflow decisions                             |
| Administrator-aware UI       | Dashboard actions may rely on the authenticated administrator session; server-side protection remains authoritative.                                    | Dashboard modules                                                 | Future; no role-management UI is needed                                                                                                                                 |
| Auth layouts                 | Shared unauthenticated layout and reusable credentials fields, with distinct login/recovery/reset pages when needed.                                    | Dashboard authentication                                          | Future; exact auth flow is undecided                                                                                                                                    |

### Recommended packages, not installations

#### Dependency decision — dashboard foundations (3 December 2026)

The first dashboard-foundation dependency review is complete. The frontend already had React Hook Form, Zod, the Hook Form Zod resolver, and Sonner, so no duplicate form, validation, or notification package was added. The following two packages are now installed because they cover the immediate planned foundation gaps:

- `radix-ui` `^1.8.1` provides the accessible, unstyled primitives needed later for dialogs, alert dialogs, dropdown menus, popovers, select controls, tabs, checkboxes, switches, and tooltips. One package avoids installing separate overlapping UI libraries.
- `@tanstack/react-table` `^8.21.3` provides headless table state for the future dashboard lists. It is intentionally not a pre-styled table component. Version 9.3.1 was replaced because its installed `@tanstack/table-core` package lacked the JavaScript entry file declared by its package manifest.
- `jalaali-js` `^2.0.1` supplies tested Gregorian/Jalali conversion for the custom `DatePicker`. The component itself owns UI, keyboard behavior, and locale presentation; the package prevents date-conversion logic from being reimplemented incorrectly.
- `@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-link`, `@tiptap/extension-placeholder`, and `@tiptap/extension-underline` `^3.35.1` provide the constrained reusable rich-text editor. They were added only for the implemented JSON editor; no upload or media extension was added.

Both are compatible with the project’s React `^19.3.1`. The UI foundation now uses Radix Dialog, AlertDialog, DropdownMenu, Switch, and RadioGroup, plus TanStack Table for the shared `DataTable`; individual dashboard list pages remain deferred.

| Need                          | Use / consider                                                                                                                                                           | Reason and boundary                                                                                                                                                                     |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Forms and schemas             | Existing `react-hook-form`, `zod`, `@hookform/resolvers`                                                                                                                 | Already installed; use them as the form baseline.                                                                                                                                       |
| HTTP and server-state caching | Existing Axios + proposed [TanStack Query](https://tanstack.com/query/latest/docs/framework/react/overview)                                                              | Axios performs requests; TanStack Query manages fetching, cache invalidation, mutations, loading/error state. Do not replace feature repositories with direct calls in page components. |
| Accessible UI behavior        | Installed `radix-ui`                                                                                                                                                     | Dialogs, select, popover, menus, tabs, switches, etc. are complex to build accessibly. Style through Tailwind and expose only needed local wrappers.                                    |
| Tables                        | Installed `@tanstack/react-table`                                                                                                                                        | Headless sorting/pagination/table state; use only for dashboard list modules.                                                                                                           |
| Rich text                     | Installed Tiptap JSON editor                                                                                                                                             | Constrained editor only; feature code must validate stored documents and sanitize any derived HTML before public rendering.                                                              |
| Date and formatting           | Consider `date-fns` or `dayjs` only when dashboard date input/formatting needs exceed native `Intl`                                                                      | Current public locale formatting may remain with `Intl`; avoid two date libraries.                                                                                                      |
| Upload drop zone              | Consider `react-dropzone` only if drag/drop is required                                                                                                                  | Native file inputs are enough for a basic media flow.                                                                                                                                   |
| Laravel role management       | Excluded                                                                                                                                                                 | The confirmed single-administrator model does not require a roles/permissions package. Use simple server-side administrator protection when authentication is implemented.              |
| Laravel media                 | Consider [spatie/laravel-medialibrary](https://spatie.be/docs/laravel-medialibrary/v11/introduction) if multiple models need managed files, conversions, and collections | Otherwise a small Laravel upload flow may be clearer.                                                                                                                                   |
| Audit history                 | Consider [spatie/laravel-activitylog](https://spatie.be/docs/laravel-activitylog/v5/introduction) only if audit requirements are confirmed                               | Do not add it by default.                                                                                                                                                               |

TanStack Query, upload/drag-and-drop packages, extra date packages, and Laravel media/audit packages remain intentionally deferred until their corresponding feature requirements are approved. A Laravel roles package is excluded by the single-administrator decision.

## 4. Reusable backend patterns

| Pattern                                  | Appropriate use                                                                                                                                                                              |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Form Requests + administrator protection | Validate every write request and protect dashboard writes server-side. Use for all dashboard writes; avoid controller-only validation.                                                       |
| Sanctum authentication                   | Dashboard session/API authentication once the dashboard is implemented. Confirm same-origin versus separate origin before configuration; protect the dashboard for the single administrator. |
| Versioned API resources                  | Provide stable public/admin response shapes and avoid exposing Eloquent models directly. Use separate resources only when audiences differ materially.                                       |
| Query filtering                          | Small feature-specific query/filter classes or scopes for search, permitted filters, sorting, and pagination. Avoid a universal filter engine until repetition proves it useful.             |
| Status lifecycle                         | A shared convention for draft, published, archived, and scheduled/closed only where the module needs it. Jobs may also need `closed`; static settings may not.                               |
| Localized records                        | One explicitly chosen translation model/strategy, locale availability tracking, and fallback rules. It must support English LTR and Dari/Pashto RTL without silently inventing translations. |
| Slug handling                            | A reusable service/trait only if multiple content models share unique localized URL rules. Confirm whether slugs are shared or localized before implementation.                              |
| Media handling                           | Central validation, storage access, file ownership, alt text, attribution/rights, and deletion rules. Make image conversion/optimization a media decision, not a controller copy-paste task. |
| Rich-text storage/rendering              | Store a constrained editor document; validate it, sanitize any HTML output, and use one renderer. Only required for approved rich text.                                                      |
| Shared editorial metadata                | Model creator/editor, timestamps, publication time, and status only for editorial records that need them.                                                                                    |
| Error convention                         | Laravel validation errors plus predictable API error responses; Axios/TanStack Query adapters translate them into inline field errors or user-facing retry states.                           |
| Audit events                             | Apply only if staff, governance, or compliance needs history of publish/change/delete actions.                                                                                               |

## 5. Modules and shared needs

| Module                 | Public/dashboard shared frontend needs                                                         | Backend patterns                                                                        | Status                                                            |
| ---------------------- | ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Website pages/sections | Page frame, localized fields, media picker, rich text only where necessary                     | Localized records, media, publish status if required                                    | Proposed editable scope                                           |
| Services               | Icon picker, localized fields, content preview, ordering control if approved                   | Localized service data, media/icon mapping, ordering                                    | Proposed                                                          |
| Activities             | Archive controls, ActivityCard, dashboard table/editor, media field, rich text field if needed | Status, translation, filters, pagination, slug, media                                   | Intended dynamic                                                  |
| Blog                   | BlogCard, archive controls, dashboard table/editor, rich text field                            | Status, translation, filters, pagination, slug, media                                   | Intended dynamic                                                  |
| Jobs                   | JobCard, search/filter bar, jobs table/editor, status badge                                    | Published/closed/archive lifecycle, translation, search/filter/pagination, slug         | Intended dynamic; application workflow undecided                  |
| Media                  | Media picker, upload preview, metadata form, empty/loading/error views                         | Storage/validation/access/rights and optional conversions                               | Proposed                                                          |
| Contact                | Contact settings form; message table only if messages are stored                               | Contact details; optional message delivery/retention/spam controls                      | Delivery/storage undecided                                        |
| Website settings       | Structured settings forms and preview where useful                                             | Keyed settings with authorization; do not turn all UI labels/design tokens into records | Proposed                                                          |
| Administrator account  | Authentication screens and account settings only if needed                                     | Authentication and simple server-side administrator protection                          | One administrator confirmed; account workflow still to be decided |

## 6. Suggested future structure

These are proposed paths only; do not move current code until a feature is being implemented.

```text
frontend/src/
  app/                       # providers: query, i18n, routing boundaries
  api/                       # Axios client, error normalization, API types/mappers
  components/
    public/                  # existing public shared layout/cards as they mature
    ui/                      # small shared primitives: Button, Field, Dialog wrapper
    states/                  # Skeleton, EmptyState, ErrorState
  features/
    activities/              # public repository, API mapping, feature UI and schemas
    blog/
    jobs/
    services/
    pages/
    media/
  dashboard/
    layouts/                 # DashboardLayout, auth layout
    components/              # dashboard-only navigation/page frame/table wrappers
    pages/                   # route-level dashboard pages
  i18n/                      # interface strings and locale configuration

backend/app/
  Models/                    # Eloquent models by domain
  Http/
    Controllers/Api/         # public and authenticated controllers
    Requests/                # feature write validation
    Resources/               # stable API representation
  Policies/                  # authorization rules
  Actions/                   # only multi-step domain workflows that merit extraction
  Support/                   # small shared domain support, not a miscellaneous dump
```

Put code in a shared folder only when it has stable semantics across features. Keep feature query rules, content schemas, and editor-specific decisions within the feature folder. Keep reusable UI primitives small and composed rather than creating one “universal” form/table/card component.

## 7. Future implementation rules

- Inspect existing shared code before creating a replacement.
- Reuse or extend when behavior is truly shared; extract after a repeated need is visible.
- Keep feature rules close to their feature.
- Preserve distinct public-site and dashboard visual systems while sharing accessible primitives where useful.
- Test English, Dari, Pashto, LTR, RTL, responsive behavior, and keyboard access for shared UI.
- Add validation and focused tests with implementation, especially for administrator protection, status changes, locale fallback, filters, uploads, and shared API behavior.
- Do not call a feature live until it is connected and tested end-to-end.
- Update this plan after any approved architectural decision.

## 8. Suggested implementation order

1. Review and approve the dashboard design, modules, single-administrator account workflow, and translation workflow.
2. Add the minimum dashboard layout and shared UI foundations, using selected packages rather than hand-building complex primitives.
3. Build dashboard modules one at a time, beginning with the highest-priority editorial workflow.
4. Implement Laravel data/API support and connect each frontend module incrementally.
5. Test each completed module across languages, directions, administrator protection, responsive layouts, and relevant error states.

## 9. Decisions still needed

- Which public pages/sections are editable versus code-owned interface content?
- What administrator account, recovery, and access-management workflow is required?
- Which records need English, Dari, and Pashto versions; who approves translations; how should missing translations behave?
- Do articles, activities, jobs, and pages need rich text, embeds, galleries, downloadable files, or only simple fields?
- What media rights, retention, file size/type, storage, and image-conversion requirements apply?
- What is the jobs application workflow: external link, email, WhatsApp, stored application, or none?
- Does the contact form send email, retain messages, or continue to use WhatsApp?
- Are audit history, scheduled publishing, newsletter management, and WordPress import required for the first dynamic release?
