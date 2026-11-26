import {
  blogPosts,
  getCategoriesWithCounts,
  getAllTagsWithCounts,
} from "@/lib/blogData";
import { SITE_URL, toAbsoluteUrl } from "@/lib/blogSeo";

export default function sitemap() {
  const staticPages = [
    { url: `${SITE_URL}/`, lastModified: new Date(), changeFrequency: "weekly", priority: 1.0 },
    { url: `${SITE_URL}/about`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/work`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.85 },
    { url: `${SITE_URL}/gallery`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/involved`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.85 },
    { url: `${SITE_URL}/news`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.65 },
    { url: `${SITE_URL}/news/press-release`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.65 },
    { url: `${SITE_URL}/news/media-coverage`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.65 },
    { url: `${SITE_URL}/contact`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.6 },
    { url: `${SITE_URL}/award`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.6 },
    { url: `${SITE_URL}/compliances`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.5 },
    { url: `${SITE_URL}/blog`, lastModified: new Date(blogPosts[0]?.date || Date.now()), changeFrequency: "weekly", priority: 0.9 },
  ];

  // Category landing pages
  const categoryPages = getCategoriesWithCounts()
    .filter((c) => c.slug !== "all")
    .map((c) => ({
      url: `${SITE_URL}/blog/category/${c.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.75,
    }));

  // Multi-post topic pages
  const topicPages = getAllTagsWithCounts(2).map((t) => ({
    url: `${SITE_URL}/blog/topic/${t.slug}`,
    lastModified: new Date(),
    changeFrequency: "weekly",
    priority: 0.65,
  }));

  // Individual blog posts with Image Sitemap tags
  const blogPages = blogPosts.map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    lastModified: new Date(post.dateModified || post.date),
    changeFrequency: "monthly",
    priority: 0.8,
    images: [toAbsoluteUrl(post.image)],
  }));

  return [...staticPages, ...categoryPages, ...topicPages, ...blogPages];
}
