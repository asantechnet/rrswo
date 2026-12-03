import { blogs, getBlogBySlug } from "./blogsContent";

// Single content boundary for the preview build. Replace these local reads with
// Laravel API calls later without coupling pages and components to transport.
export const blogRepository = {
  list: () => blogs,
  getBySlug: (slug) => getBlogBySlug(slug),
};
