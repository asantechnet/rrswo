import { Newspaper } from "lucide-react";
import BlogCard from "../components/blog/BlogCard";
import { blogPageContent } from "../content/blogsContent";
import { blogRepository } from "../content/blogRepository";

export default function BlogPage({ locale }) {
  const content = blogPageContent[locale] ?? blogPageContent.en;
  const blogs = blogRepository.list();
  return (
    <main className="bg-white px-5 py-16 sm:px-8 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-7xl">
        <header className="mx-auto max-w-3xl text-center">
          <p className="flex items-center justify-center gap-2 text-sm font-bold uppercase tracking-[0.14em] text-brand-secondary"><Newspaper aria-hidden="true" className="size-5" />{content.eyebrow}</p>
          <h1 className="mt-4 font-heading text-h2 font-extrabold leading-tight tracking-tight text-brand-primary">{content.title}</h1>
        </header>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3">
          {blogs.map((blog) => <BlogCard blog={blog} key={blog.id} label={content.readMore} locale={locale} minutesLabel={content.minutes} />)}
        </div>
      </div>
    </main>
  );
}
