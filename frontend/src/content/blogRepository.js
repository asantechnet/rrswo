import { httpClient } from "../api/httpClient";
import { categoryMessages } from "../dashboard/components/categoryMessages";

function mapPost(post, locale) {
  return { id: post.id, slug: post.slug, image: post.image, publishedAt: post.published_at,
    content: { [locale]: { title: post.title, imageAlt: post.title || "", category: post.category || categoryMessages[locale].unavailable,
      excerpt: post.excerpt, body: post.body, author: post.author, readMinutes: post.reading_minutes } } };
}

export const blogRepository = {
  async list(locale, { page = 1, perPage = 12, exclude, search, categories, includeFilters } = {}) {
    const { data } = await httpClient.get("/public/blog-posts", { params: { locale, page, per_page: perPage, exclude, search, categories, include_filters: includeFilters ? 1 : undefined } });
    return { items: data.data.map((post) => mapPost(post, locale)), page: data.current_page, lastPage: data.last_page, total: data.total, categories: data.filters?.categories ?? [] };
  },
  async getBySlug(slug, locale) {
    const { data } = await httpClient.get(`/public/blog-posts/${encodeURIComponent(slug)}`, { params: { locale } });
    return mapPost(data.data, locale);
  },
};
