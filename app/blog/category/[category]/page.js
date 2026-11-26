import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  blogCategories,
  getCategoryBySlug,
  getPostsByCategory,
  getCategoriesWithCounts,
} from "@/lib/blogData";
import {
  SITE_URL,
  SITE_NAME,
  NGO_PUBLISHER_SCHEMA,
  buildBreadcrumbSchema,
  toAbsoluteUrl,
  safeJsonLd,
} from "@/lib/blogSeo";

export async function generateStaticParams() {
  return blogCategories
    .filter((c) => c.slug !== "all")
    .map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }) {
  const { category } = await params;
  const cat = getCategoryBySlug(category);
  if (!cat || cat.slug === "all") {
    return { title: "Category Not Found" };
  }

  const canonical = `/blog/category/${cat.slug}`;
  return {
    title: `${cat.label} Articles`,
    description: cat.description,
    alternates: {
      canonical,
    },
    openGraph: {
      title: `${cat.label} — ${SITE_NAME} Blog`,
      description: cat.description,
      url: toAbsoluteUrl(canonical),
      type: "website",
    },
  };
}

export default async function BlogCategoryPage({ params }) {
  const { category } = await params;
  const cat = getCategoryBySlug(category);

  if (!cat || cat.slug === "all") {
    notFound();
  }

  const filteredPosts = getPostsByCategory(category);
  const categories = getCategoriesWithCounts();
  const canonicalUrl = toAbsoluteUrl(`/blog/category/${category}`);

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${cat.label} — ${SITE_NAME} Blog`,
    description: cat.description,
    url: canonicalUrl,
    publisher: NGO_PUBLISHER_SCHEMA,
    isPartOf: {
      "@type": "Blog",
      name: `${SITE_NAME} Blog`,
      url: `${SITE_URL}/blog`,
    },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: filteredPosts.map((post, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: toAbsoluteUrl(`/blog/${post.slug}`),
        name: post.title,
      })),
    },
  };

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
    { name: cat.label, path: `/blog/category/${category}` },
  ]);

  return (
    <>
      <section className="blog-hero">
        <div className="wrap blog-hero__inner">
          <nav className="blog-breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span className="blog-breadcrumb__sep" aria-hidden="true">/</span>
            <Link href="/blog">Blog</Link>
            <span className="blog-breadcrumb__sep" aria-hidden="true">/</span>
            <span aria-current="page">{cat.label}</span>
          </nav>
          <span className="eyebrow">Category · {cat.label}</span>
          <h1 className="blog-hero__title">
            <span className="text-gradient">{cat.label}</span>
          </h1>
          <p className="kicker blog-hero__kicker">{cat.description}</p>
        </div>
      </section>

      <section className="section section--white">
        <div className="wrap">
          <nav className="blog-categories" aria-label="Blog categories">
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={c.slug === "all" ? "/blog" : `/blog/category/${c.slug}`}
                className={`blog-cat-pill ${c.slug === category ? "blog-cat-pill--active" : ""}`}
              >
                <span>{c.label}</span>
                <span className="blog-cat-count">{c.count}</span>
              </Link>
            ))}
          </nav>

          <div className="blog-grid">
            {filteredPosts.map((post) => (
              <article key={post.slug} className="blog-card">
                <Link href={`/blog/${post.slug}`} className="blog-card__link">
                  <div className="blog-card__img-wrap">
                    <Image
                      src={post.image}
                      alt={post.imageAlt}
                      width={420}
                      height={260}
                      className="blog-card__img"
                    />
                    <div className="blog-card__overlay" />
                    <span className="blog-card__category">{post.category}</span>
                  </div>
                  <div className="blog-card__body">
                    <div className="blog-card__meta">
                      <time dateTime={post.date} className="blog-card__date">
                        {post.displayDate}
                      </time>
                      <span className="blog-card__dot">·</span>
                      <span className="blog-card__read">{post.readTime}</span>
                    </div>
                    <h2 className="blog-card__title">{post.title}</h2>
                    <p className="blog-card__mr mr">{post.titleMr}</p>
                    <p className="blog-card__excerpt">{post.excerpt}</p>
                    <span className="blog-card__cta">Read article →</span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(collectionSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbSchema) }}
      />
    </>
  );
}
