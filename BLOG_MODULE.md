# Dashboard blog module

The authenticated dashboard routes are `/dashboard/blog`, `/dashboard/blog/new`, and `/dashboard/blog/{id}/edit`, with `/fa/` and `/ps/` prefixes. The admin API uses `/api/blog-posts` and `/api/blog-categories`; no public API or public UI connection is enabled.

Each post has a stable numeric ID, shared slug, draft/published status, publication date, category and optional featured Media Library reference. Translation rows contain the title, TipTap JSON body and manually entered reading minutes for `en`, `fa` and `ps`. Drafts may be incomplete. Publishing requires category, featured image, date, and English title, nonempty body and reading time; an absent Dari or Pashto translation is allowed, but a started translation must be complete. Text is never translated automatically. Featured media remains shared, cannot be deleted while referenced, and is not deleted when removed from a post.

On creation the server generates a unique ASCII slug from the English title, appending `-1`, `-2`, etc. for collisions. When the English title is missing or produces no usable slug, the server assigns a unique `post-` plus ULID placeholder. The slug never changes automatically, including when the title is later entered or edited. Category slugs are also generated on creation and remain stable when renamed. Creating another category with the same English name assigns a numeric suffix to its English name and slug; the same number is appended to any supplied Dari or Pashto name, while an absent name remains absent. Category slug/name allocation and post slug allocation use a database row lock within the insert transaction, backed by unique database indexes. SQLite can reject a competing writer as busy; it cannot silently accept a duplicate slug.

The form defaults a **new** post's date to the administrator's browser-local calendar date. The shared date picker displays a Gregorian or Afghan Jalali calendar as appropriate, but always saves the selected date as Gregorian `YYYY-MM-DD`. There is no time component or timezone instant. Editing loads the stored date without substituting today.

The admin resource returns a plain-text excerpt derived from body text nodes, limited to roughly 180 characters, and `image_alt` from that translation's title. When the title is missing, alt text is the empty string; the future public integration must hide unavailable translations or provide an explicitly labelled approved fallback, rather than invent a translation. Excerpt text is **plain text**, not HTML: consumers must render it as a text node (React's normal text interpolation), never through `innerHTML`. The resource reports the currently authenticated single administrator's profile name as `author`; a later public endpoint must resolve the single administrator's current profile name server-side. Renaming that profile changes the displayed author for older posts too.

## Preserving older content

The `2026_12_05_110000_simplify_blog_content` migration retains all old translation columns and does not change existing post or category slugs, dates, media or categories. For each stored document with a valid `doc` root and content list, it prepends the old introduction and appends the old pull quote as a blockquote if the normalized full text is not already present in the body. Original introduction, pull quote, excerpt, author and image-alt values remain in their original columns for review or recovery. An absent body is initialized when there is legacy text; a malformed document root is left untouched, together with its legacy fields, for manual review. Edits through the simplified API do not overwrite the retained legacy columns. The migration rollback removes the lock table but deliberately leaves the merged body intact; restoring pre-migration bodies requires a backup.

Before applying migrations to any database with content, take a database backup and review the migration. Then run:

```powershell
cd C:\Projects\rrswo.org\backend
php artisan migrate:status
php artisan migrate
```

These commands have not been run against the local database by this task. Tests use the in-memory SQLite database configured in `phpunit.xml`.

## Future public connection

The public Blog and Home carousel still use the preview repository and retain their existing design. A later integration must map the derived plain-text excerpt to the existing two-line card, render the full validated TipTap body with a strict node and mark allowlist and escaped text, use the translated title for image alt text, resolve the current administrator name, and remove the separate introduction and pull-quote presentation. Related posts can continue to be derived from the published list. The current React public route shape (`/blog/{slug}`, `/fa/blog/{slug}`, `/ps/blog/{slug}`) remains unchanged. Existing WordPress dated URLs need an audited migration and redirect map; they cannot be assumed to map automatically.

BrowserRouter currently warns on browser unload and the editor's explicit Cancel action, but cannot block every in-app navigation. Dashboard overview metrics remain sample data.
