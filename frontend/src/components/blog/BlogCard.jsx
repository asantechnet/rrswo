import { ArrowRight, Clock3 } from "lucide-react";
import { Link } from "react-router-dom";
import { assetUrl } from "../../config/site";
import { formatBlogDate } from "../../content/blogsContent";
import { localizedPath } from "../../lib/localizedPath";

export default function BlogCard({ blog, locale, label, minutesLabel, featured = false, compact = false }) {
  const content = blog.content[locale] ?? blog.content.en;

  return (
    <article className={`group h-full ${featured ? "blog-card-featured" : "blog-card"}`}>
      <Link className="flex h-full flex-col focus-visible:outline-offset-4" to={localizedPath(locale, `blog/${blog.slug}`)}>
        <div className={`overflow-hidden bg-brand-primary/10 ${featured ? "aspect-[16/8] rounded-xl" : "aspect-[1.55] rounded-lg"}`}>
          <img alt={content.imageAlt} className="size-full object-cover transition duration-700 motion-reduce:transition-none group-hover:scale-[1.04]" src={assetUrl(blog.image)} />
        </div>
        <div className={`flex flex-1 flex-col ${featured ? "pt-5 sm:pt-6" : "px-3 pb-3 pt-4"}`}>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold uppercase tracking-[0.11em] text-brand-secondary">
            <span>{content.category}</span>
            <span aria-hidden="true" className="size-1 rounded-full bg-brand-secondary/60" />
            <time className="normal-case tracking-normal text-muted/65" dateTime={blog.publishedAt}>{formatBlogDate(blog.publishedAt, locale)}</time>
          </div>
          <h2 className={`font-heading font-extrabold leading-snug tracking-tight text-ink transition-colors group-hover:text-brand-primary ${featured ? "mt-3 text-h2" : `mt-2.5 line-clamp-2 ${compact ? "text-base" : "text-h4"}`}`}>{content.title}</h2>
          <p className={`text-muted ${featured ? "mt-3 max-w-3xl text-body-lg leading-8" : `mt-2 line-clamp-2 ${compact ? "text-xs leading-5" : "text-sm leading-6"}`}`}>{content.excerpt}</p>
          <div className={`mt-auto flex items-center justify-between gap-3 pt-5 font-bold ${compact ? "text-xs" : "text-sm"}`}>
            <span className="inline-flex items-center gap-1.5 text-brand-primary transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1"><span>{label}</span><ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" /></span>
            <span className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-muted"><Clock3 aria-hidden="true" className="size-3.5 text-brand-secondary" />{content.readMinutes} {minutesLabel}</span>
          </div>
        </div>
      </Link>
    </article>
  );
}
