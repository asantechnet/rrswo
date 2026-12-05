import { CalendarDays, Clock3, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { blogPageContent, formatBlogDate } from "../content/blogsContent";
import { blogRepository } from "../content/blogRepository";
import BlogsCarousel from "../components/home/BlogsCarousel";
import BlogBody from "../components/blog/BlogBody";
import { BlogDetailSkeleton } from "../components/blog/BlogLoading";
import { blogPublicMessages } from "../components/blog/blogPublicMessages";
import Button from "../components/ui/Button";
import Breadcrumb from "../components/layout/Breadcrumb";

export default function BlogPostPage({ slug, locale, page: routePage }) {
  const page = blogPageContent[locale] ?? blogPageContent.en;
  const m = blogPublicMessages[locale] ?? blogPublicMessages.en;
  const [state, setState] = useState({ loading: true });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => { let active = true; queueMicrotask(() => { if (active) setState({ loading: true }); }); blogRepository.getBySlug(slug, locale).then(async (blog) => {
    const related = await blogRepository.list(locale, { perPage: 3, exclude: blog.id }).then((data) => data.items).catch(() => null);
    if (active) setState({ blog, related });
  }).catch((error) => { if (active) setState({ error: error.response?.status === 404 ? "missing" : "error" }); }); return () => { active = false; }; }, [slug, locale, attempt]);
  if (state.loading) return <><Breadcrumb locale={locale} page={routePage} /><BlogDetailSkeleton label={m.loading} /></>;
  if (state.error) return <><Breadcrumb locale={locale} page={routePage} /><main className="bg-white px-5 py-24 text-center" role={state.error === "error" ? "alert" : "status"}><p>{m[state.error]}</p>{state.error === "error" && <Button className="mt-4" onClick={() => setAttempt((n) => n + 1)}>{m.retry}</Button>}</main></>;
  const { blog, related } = state;
  const content = blog.content[locale];
  return (
    <><Breadcrumb locale={locale} page={routePage} detailTitle={content.title} detailCategory={content.category || undefined} /><main className="bg-white pb-24 pt-12 sm:pt-16 lg:pb-28 lg:pt-20">
      <article className="mx-auto max-w-7xl px-5 sm:px-8">
        <figure className="relative overflow-hidden rounded-xl">{blog.image && <img alt={content.imageAlt} className="aspect-[16/9] w-full object-cover lg:aspect-[2.35]" src={blog.image} />}
          <figcaption className="relative mx-4 -mt-10 rounded-lg border border-brand-primary/15 bg-white px-5 py-6 text-center sm:-mt-16 sm:mx-auto sm:max-w-5xl sm:px-8">
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-brand-secondary">{content.category}</p>
            <h2 className="mt-3 font-heading text-h3 font-extrabold leading-[1.18] tracking-tight text-brand-primary">{content.title}</h2>
            <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-3">
              <div><dt className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.1em] text-muted"><UserRound aria-hidden="true" className="size-3.5 text-brand-secondary" />{page.by}</dt><dd className="mt-1 font-bold text-ink">{content.author}</dd></div>
              <div><dt className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.1em] text-muted"><CalendarDays aria-hidden="true" className="size-3.5 text-brand-secondary" />{page.published}</dt><dd className="mt-1 font-bold text-ink"><time dateTime={blog.publishedAt}>{formatBlogDate(blog.publishedAt, locale)}</time></dd></div>
              <div><dt className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.1em] text-muted"><Clock3 aria-hidden="true" className="size-3.5 text-brand-secondary" />{page.readingTime}</dt><dd className="mt-1 font-bold text-ink">{content.readMinutes} {page.minutes}</dd></div>
            </dl>
          </figcaption>
        </figure>

        <div className="mx-auto mt-10 max-w-7xl text-justify text-base leading-8 text-ink sm:mt-12 sm:text-body-lg sm:leading-9">
            <BlogBody document={content.body} />
        </div>
      </article>

      {related?.length > 0 && <div className="mt-12 sm:mt-14"><BlogsCarousel compact items={related} locale={locale} title={page.related} /></div>}
      {related === null && <div role="alert" className="mt-12 text-center"><p>{m.error}</p><Button className="mt-4" onClick={() => setAttempt((n) => n + 1)}>{m.retry}</Button></div>}
    </main></>
  );
}
