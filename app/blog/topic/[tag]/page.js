import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getAllTagsWithCounts, getPostsByTag } from "@/lib/blogData";
import {
  SITE_URL,
  SITE_NAME,
  NGO_PUBLISHER_SCHEMA,
  buildBreadcrumbSchema,
  toAbsoluteUrl,
  safeJsonLd,
} from "@/lib/blogSeo";

export async function generateStaticParams() {
  return getAllTagsWithCounts(2).map((t) => ({ tag: t.slug }));
}

export async function generateMetadata({ params }) {
  const { tag } = await params;
  const allTopics = getAllTagsWithCounts(2);
  const topic = allTopics.find((t) => t.slug === tag);
  if (!topic) {
    return { title: "Topic Not Found" };
  }

  const title = `${topic.label} — Articles & Guides`;
  const description = `Explore ${topic.count} articles tagged #${topic.label} from ${SITE_NAME}, covering grassroots conservation and rural development in Shiroli, Ghatanji, Yavatmal, Maharashtra.`;
  const canonical = `/blog/topic/${tag}`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title: `${title} | ${SITE_NAME} Blog`,
      description,
      url: toAbsoluteUrl(canonical),
      type: "website",
    },
  };
}

export default async function BlogTopicPage({ params }) {
  const { tag } = await params;
  const allTopics = getAllTagsWithCounts(2);
  const topic = allTopics.find((t) => t.slug === tag);
  const posts = getPostsByTag(tag);

  if (!topic || posts.length === 0) {
    notFound();
  }

  const canonicalUrl = toAbsoluteUrl(`/blog/topic/${tag}`);

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${topic.label} — ${SITE_NAME} Blog`,
    description: `Articles on ${topic.label} by ${SITE_NAME} in Yavatmal, Maharashtra.`,
    url: canonicalUrl,
    publisher: NGO_PUBLISHER_SCHEMA,
    isPartOf: {
      "@type": "Blog",
      name: `${SITE_NAME} Blog`,
      url: `${SITE_URL}/blog`,
    },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: posts.map((post, idx) => ({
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
    { name: `#${topic.label}`, path: `/blog/topic/${tag}` },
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
            <span aria-current="page">#{topic.label}</span>
          </nav>
          <span className="eyebrow">Topic · #{topic.label}</span>
          <h1 className="blog-hero__title">
            Articles on <span className="text-gradient">{topic.label}</span>
          </h1>
          <p className="kicker blog-hero__kicker">
            {posts.length} grassroots stories and field guides related to {topic.label} from
            Navchaitanya Yuva Mandal, Yavatmal.
          </p>
        </div>
      </section>

      <section className="section section--white">
        <div className="wrap">
          <div className="blog-grid">
            {posts.map((post) => (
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

          <div style={{ textAlign: "center", marginTop: 48 }}>
            <Link href="/blog" className="btn btn--outline">
              ← Browse All Blog Articles
            </Link>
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
