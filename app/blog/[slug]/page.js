import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import {
  blogPosts,
  getBlogPost,
  getRelatedPosts,
  getAdjacentPosts,
  getAllTagsWithCounts,
  slugifyTag,
} from "@/lib/blogData";
import {
  SITE_URL,
  SITE_NAME,
  NGO_PUBLISHER_SCHEMA,
  buildBreadcrumbSchema,
  toAbsoluteUrl,
  countWords,
  estimateReadingMinutes,
  safeJsonLd,
} from "@/lib/blogSeo";
import MarkdownRenderer, { extractHeadings } from "../_components/MarkdownRenderer";
import ShareButtons from "../_components/ShareButtons";

export async function generateStaticParams() {
  return blogPosts.map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) {
    return { title: "Post Not Found" };
  }

  const canonicalUrl = `/blog/${post.slug}`;
  const fullUrl = toAbsoluteUrl(canonicalUrl);

  return {
    title: post.title,
    description: post.excerpt,
    keywords: post.tags,
    authors: [{ name: post.author, url: SITE_URL }],
    category: post.category,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      url: fullUrl,
      siteName: SITE_NAME,
      locale: "en_IN",
      type: "article",
      publishedTime: post.date,
      modifiedTime: post.dateModified || post.date,
      authors: [post.author],
      section: post.category,
      tags: post.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
    },
  };
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const post = getBlogPost(slug);

  if (!post) {
    notFound();
  }

  const relatedPosts = getRelatedPosts(post, 3);
  const { newer, older } = getAdjacentPosts(post.slug);
  const headings = extractHeadings(post.content);
  const wordCount = countWords(post.content);
  const readingMinutes = estimateReadingMinutes(post.content);
  const indexedTagSlugs = new Set(getAllTagsWithCounts(2).map((t) => t.slug));
  const canonicalFullUrl = toAbsoluteUrl(`/blog/${post.slug}`);

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${canonicalFullUrl}#article`,
    headline: post.title,
    alternativeHeadline: post.titleMr,
    description: post.excerpt,
    image: [toAbsoluteUrl(post.image)],
    datePublished: post.date,
    dateModified: post.dateModified || post.date,
    wordCount,
    timeRequired: `PT${readingMinutes}M`,
    articleSection: post.category,
    inLanguage: "en-IN",
    keywords: (post.tags || []).join(", "),
    author: {
      "@type": "Organization",
      name: post.author,
      url: SITE_URL,
    },
    publisher: NGO_PUBLISHER_SCHEMA,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalFullUrl,
    },
  };

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
    { name: post.category, path: `/blog/category/${post.categorySlug}` },
    { name: post.title, path: `/blog/${post.slug}` },
  ]);

  const faqSchema =
    post.faqs && post.faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: post.faqs.map((faq) => ({
            "@type": "Question",
            name: faq.q,
            acceptedAnswer: {
              "@type": "Answer",
              text: faq.a,
            },
          })),
        }
      : null;

  return (
    <>
      {/* ============================================================
          ARTICLE HERO
      ============================================================ */}
      <section className="post-hero">
        <div className="post-hero__img-wrap">
          <Image
            src={post.image}
            alt={post.imageAlt}
            fill
            sizes="100vw"
            style={{ objectFit: "cover", objectPosition: "center 40%" }}
            priority
          />
          <div className="post-hero__scrim" />
        </div>
        <div className="wrap post-hero__inner">
          <nav className="blog-breadcrumb blog-breadcrumb--light" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span className="blog-breadcrumb__sep" aria-hidden="true">/</span>
            <Link href="/blog">Blog</Link>
            <span className="blog-breadcrumb__sep" aria-hidden="true">/</span>
            <Link href={`/blog/category/${post.categorySlug}`}>{post.category}</Link>
          </nav>

          <Link href={`/blog/category/${post.categorySlug}`} className="post-hero__category">
            {post.category}
          </Link>
          <h1 className="post-hero__title">{post.title}</h1>
          <p className="post-hero__mr mr">{post.titleMr}</p>
          <div className="post-hero__meta">
            <time dateTime={post.date}>{post.displayDate}</time>
            <span className="post-hero__sep">·</span>
            <span>{readingMinutes} min read ({wordCount} words)</span>
            <span className="post-hero__sep">·</span>
            <span>{post.author}</span>
          </div>
        </div>
      </section>

      {/* ============================================================
          ARTICLE BODY
      ============================================================ */}
      <article className="section section--white post-body-section">
        <div className="wrap post-body">
          {/* Table of Contents for quick navigation & SERP sitelinks */}
          {headings.length >= 2 && (
            <nav className="post-toc" aria-label="Table of contents">
              <p className="post-toc__title">In This Article</p>
              <ol className="post-toc__list">
                {headings.map((h) => (
                  <li key={h.id}>
                    <a href={`#${h.id}`}>{h.text}</a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <MarkdownRenderer content={post.content} />

          {/* Visible FAQ Section matching FAQPage JSON-LD */}
          {post.faqs && post.faqs.length > 0 && (
            <section className="post-faq" aria-labelledby="post-faq-heading">
              <h2 id="post-faq-heading" className="post-faq__heading">
                Frequently Asked Questions
              </h2>
              <div className="post-faq__list">
                {post.faqs.map((item, idx) => (
                  <details key={idx} className="post-faq__item" open={idx === 0}>
                    <summary className="post-faq__q">{item.q}</summary>
                    <p className="post-faq__a">{item.a}</p>
                  </details>
                ))}
              </div>
            </section>
          )}

          {/* Contextual NGO Action Box (internal link equity) */}
          {post.ctaLink && (
            <div className="post-action-box">
              <div>
                <h3>See This Work in Action</h3>
                <p>
                  Learn how {SITE_NAME} puts these ideas into practice across Shiroli &amp; Ghatanji taluka.
                </p>
              </div>
              <Link href={post.ctaLink.href} className="btn btn--primary">
                {post.ctaLink.label} →
              </Link>
            </div>
          )}

          {/* Social Share */}
          <ShareButtons title={post.title} url={canonicalFullUrl} />

          {/* Tags (clickable for high-value multi-post topics) */}
          <div className="post-tags">
            {(post.tags || []).map((tag) => {
              const tSlug = slugifyTag(tag);
              if (indexedTagSlugs.has(tSlug)) {
                return (
                  <Link
                    key={tag}
                    href={`/blog/topic/${tSlug}`}
                    className="post-tag"
                  >
                    #{tag}
                  </Link>
                );
              }
              return (
                <span key={tag} className="post-tag">
                  #{tag}
                </span>
              );
            })}
          </div>

          {/* Previous / Next Navigation */}
          {(newer || older) && (
            <nav className="post-adjacent" aria-label="Adjacent articles">
              {newer ? (
                <Link href={`/blog/${newer.slug}`} className="post-adjacent__card">
                  <span className="post-adjacent__dir">← Newer Article</span>
                  <span className="post-adjacent__title">{newer.title}</span>
                </Link>
              ) : (
                <div />
              )}
              {older && (
                <Link
                  href={`/blog/${older.slug}`}
                  className="post-adjacent__card post-adjacent__card--next"
                >
                  <span className="post-adjacent__dir">Older Article →</span>
                  <span className="post-adjacent__title">{older.title}</span>
                </Link>
              )}
            </nav>
          )}
        </div>
      </article>

      {/* ============================================================
          RELATED POSTS
      ============================================================ */}
      {relatedPosts.length > 0 && (
        <section className="section section--parchment">
          <div className="wrap">
            <div style={{ textAlign: "center", marginBottom: 42 }}>
              <span className="eyebrow">Keep Reading</span>
              <h2>Related Articles</h2>
            </div>
            <div className="post-related-grid">
              {relatedPosts.map((rp) => (
                <Link key={rp.slug} href={`/blog/${rp.slug}`} className="post-related-card">
                  <div className="post-related-card__img-wrap">
                    <Image
                      src={rp.image}
                      alt={rp.imageAlt}
                      width={420}
                      height={260}
                      className="post-related-card__img"
                    />
                    <div className="post-related-card__overlay" />
                  </div>
                  <div className="post-related-card__body">
                    <span className="post-related-card__cat">{rp.category}</span>
                    <h3 className="post-related-card__title">{rp.title}</h3>
                    <span className="post-related-card__cta">Read article →</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ============================================================
          CTA
      ============================================================ */}
      <section className="section section--emerald">
        <div className="wrap" style={{ textAlign: "center" }}>
          <span className="eyebrow">Take Action</span>
          <h2 style={{ marginTop: 8, fontSize: "clamp(1.8rem, 3.2vw, 2.5rem)" }}>
            Inspired by what you read?
          </h2>
          <p className="kicker" style={{ margin: "16px auto 0", textAlign: "center" }}>
            Join us on the ground — volunteer, donate, or start a conservation initiative in your own village.
          </p>
          <div style={{ display: "flex", gap: 16, justifyContent: "center", marginTop: 36, flexWrap: "wrap" }}>
            <Link href="/involved#volunteer" className="btn btn--primary">
              Volunteer with Us
            </Link>
            <Link href="/involved#donate" className="btn btn--ghost-light">
              Ways to Donate
            </Link>
          </div>
        </div>
      </section>

      {/* ============================================================
          STRUCTURED DATA (JSON-LD)
      ============================================================ */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(faqSchema) }}
        />
      )}
    </>
  );
}
