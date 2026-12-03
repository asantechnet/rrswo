import { CalendarDays, Clock3, UserRound } from "lucide-react";
import { assetUrl } from "../config/site";
import { blogPageContent, formatBlogDate } from "../content/blogsContent";
import { blogRepository } from "../content/blogRepository";
import BlogsCarousel from "../components/home/BlogsCarousel";

export default function BlogPostPage({ blog, locale }) {
  const page = blogPageContent[locale] ?? blogPageContent.en;
  const content = blog.content[locale] ?? blog.content.en;
  const related = blogRepository.list().filter((item) => item.id !== blog.id).slice(0, 3);
  return (
    <main className="bg-white pb-24 pt-12 sm:pt-16 lg:pb-28 lg:pt-20">
      <article className="mx-auto max-w-7xl px-5 sm:px-8">
        <figure className="relative overflow-hidden rounded-xl"><img alt={content.imageAlt} className="aspect-[16/9] w-full object-cover lg:aspect-[2.35]" src={assetUrl(blog.image)} />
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

        <p className="mx-auto mt-10 max-w-7xl text-center text-body-lg leading-8 text-muted sm:mt-12">{content.introduction}</p>

        <div className="mx-auto mt-10 max-w-7xl text-justify text-base leading-8 text-ink sm:mt-12 sm:text-body-lg sm:leading-9">
            {content.body.slice(0, 2).map((paragraph) => <p className="mb-6" key={paragraph}>{paragraph}</p>)}
            <blockquote className="my-9 border-s-4 border-brand-secondary bg-surface-muted px-6 py-6 font-heading text-h4 font-bold leading-relaxed text-brand-primary sm:px-8">“{content.pullQuote}”</blockquote>
            {content.body.slice(2).map((paragraph) => <p className="mb-6" key={paragraph}>{paragraph}</p>)}
        </div>
      </article>

      <div className="mt-12 sm:mt-14"><BlogsCarousel compact items={related} locale={locale} title={page.related} /></div>
    </main>
  );
}
