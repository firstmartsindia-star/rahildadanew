import Link from "next/link";
import {
  getAllPosts,
  getCategoriesWithCounts,
  getAllTagsWithCounts,
} from "@/lib/blogData";
import {
  SITE_URL,
  SITE_NAME,
  NGO_PUBLISHER_SCHEMA,
  buildBreadcrumbSchema,
  toAbsoluteUrl,
  safeJsonLd,
} from "@/lib/blogSeo";
import BlogExplorer from "./_components/BlogExplorer";

export const metadata = {
  title: "Blog — Stories on Water, Birds & Villages in Vidarbha",
  description:
    "Read field guides and grassroots impact stories from Navchaitanya Yuva Mandal on Mati Nala Bandh water conservation, Paanpoi bird water stations, recycled nurseries, organic farming, women SHGs, and rural health in Yavatmal, Maharashtra.",
  keywords: [
    "NGO blog Maharashtra",
    "water conservation Vidarbha",
    "Mati Nala Bandh Yavatmal",
    "paanpoi bird water stations",
    "tree plantation Shiroli",
    "rural development Ghatanji",
    "Navchaitanya Yuva Mandal blog",
    "organic farming Vidarbha",
  ],
  alternates: {
    canonical: "/blog",
    types: {
      "application/rss+xml": `${SITE_URL}/feed.xml`,
    },
  },
  openGraph: {
    title: `Blog — ${SITE_NAME}`,
    description:
      "Grassroots stories and practical guides on water conservation, bird protection, tree plantation, and rural development in Vidarbha, Maharashtra.",
    url: `${SITE_URL}/blog`,
    type: "website",
  },
};

export default function BlogPage() {
  const posts = getAllPosts();
  const categories = getCategoriesWithCounts();
  const popularTopics = getAllTagsWithCounts(2);

  const blogSchema = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": `${SITE_URL}/blog#blog`,
    name: `${SITE_NAME} Blog`,
    description: metadata.description,
    url: `${SITE_URL}/blog`,
    inLanguage: ["en-IN", "mr-IN"],
    publisher: NGO_PUBLISHER_SCHEMA,
    blogPost: posts.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      url: toAbsoluteUrl(`/blog/${post.slug}`),
      datePublished: post.date,
      image: toAbsoluteUrl(post.image),
      articleSection: post.category,
      author: {
        "@type": "Organization",
        name: post.author,
      },
    })),
  };

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
  ]);

  return (
    <>
      {/* ============================================================
          HERO
      ============================================================ */}
      <section className="blog-hero">
        <div className="wrap blog-hero__inner">
          <nav className="blog-breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span className="blog-breadcrumb__sep" aria-hidden="true">/</span>
            <span aria-current="page">Blog</span>
          </nav>
          <span className="eyebrow">Blog · ब्लॉग</span>
          <h1 className="blog-hero__title">
            Stories from the{" "}
            <span className="text-gradient">Ground</span>
          </h1>
          <p className="kicker blog-hero__kicker">
            Field guides, impact updates, and practical insights on water conservation,
            Paanpoi bird water stations, tree plantation, organic farming, and rural
            community work across Shiroli, Ghatanji, and Yavatmal.
          </p>
          <div className="blog-hero__actions">
            <a href="/feed.xml" className="blog-rss-link">
              RSS Feed (XML)
            </a>
            <Link href="/work" className="blog-rss-link">
              Explore Our 6 Focus Areas →
            </Link>
          </div>
        </div>
      </section>

      {/* ============================================================
          SEARCH, CATEGORIES & BLOG GRID
      ============================================================ */}
      <section className="section section--white">
        <div className="wrap">
          <BlogExplorer posts={posts} categories={categories} activeCategory="all" />
        </div>
      </section>

      {/* ============================================================
          POPULAR TOPICS (Internal Topic Hub for Crawlers & Users)
      ============================================================ */}
      {popularTopics.length > 0 && (
        <section className="section section--tint blog-topics-section">
          <div className="wrap">
            <div className="blog-topics-header">
              <span className="eyebrow">Browse by Topic</span>
              <h2>Popular Topics Across Vidarbha</h2>
            </div>
            <div className="blog-topics-cloud">
              {popularTopics.map((topic) => (
                <Link
                  key={topic.slug}
                  href={`/blog/topic/${topic.slug}`}
                  className="blog-topic-pill"
                >
                  #{topic.label} <span>({topic.count})</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ============================================================
          SEO OVERVIEW & SITE-WIDE INTERNAL LINKS
      ============================================================ */}
      <section className="section section--parchment">
        <div className="wrap blog-seo__inner">
          <h2>About the {SITE_NAME} Blog</h2>
          <p>
            Published from At Post Shiroli, Taluka Ghatanji, District Yavatmal,
            the {SITE_NAME} blog documents two decades of grassroots environmental
            and social work in rural Maharashtra — from conserving 86,216+ litres
            of rainwater with community-built Mati Nala Bandh check dams to
            maintaining 8 summer Paanpoi bird water points and raising saplings in
            recycled household containers.
          </p>
          <p>
            Every bilingual English and Marathi guide is written for rural
            practitioners, students, researchers, volunteers, and CSR partners
            looking to understand or support village-led conservation in Vidarbha.
          </p>
          <div className="blog-internal-links">
            <Link href="/about" className="btn btn--outline">About Us</Link>
            <Link href="/work" className="btn btn--outline">Our Work</Link>
            <Link href="/involved" className="btn btn--primary">Volunteer or Donate</Link>
            <Link href="/compliances" className="btn btn--outline">Compliances &amp; Audits</Link>
            <Link href="/contact" className="btn btn--outline">Contact Us</Link>
          </div>
        </div>
      </section>

      {/* ============================================================
          STRUCTURED DATA (JSON-LD)
      ============================================================ */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(blogSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbSchema) }}
      />
    </>
  );
}
