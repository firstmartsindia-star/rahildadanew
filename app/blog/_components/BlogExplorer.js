"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";

/**
 * Interactive blog search + grid that renders all cards directly in initial HTML
 * so search crawlers index every article URL, headline, and excerpt immediately.
 */
export default function BlogExplorer({ posts, categories, activeCategory = "all" }) {
  const [query, setQuery] = useState("");
  const [selectedCat, setSelectedCat] = useState(activeCategory);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesCat =
        selectedCat === "all" || post.categorySlug === selectedCat;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.titleMr.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        (post.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [posts, query, selectedCat]);

  return (
    <>
      {/* ---- Search & Filter Bar ---- */}
      <div className="blog-toolbar">
        <div className="blog-search-wrap">
          <svg
            className="blog-search-icon"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles (e.g. paanpoi, water, Vidarbha, farming, women)..."
            aria-label="Search blog articles"
            className="blog-search-input"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="blog-search-clear"
              aria-label="Clear search"
            >
              Clear
            </button>
          )}
        </div>
        <p className="blog-count-label" aria-live="polite">
          Showing <strong>{filteredPosts.length}</strong> of {posts.length} articles
        </p>
      </div>

      {/* ---- Real Link Category Pills (SEO internal linking + client filter) ---- */}
      <nav className="blog-categories" aria-label="Blog categories">
        {categories.map((cat) => {
          const href = cat.slug === "all" ? "/blog" : `/blog/category/${cat.slug}`;
          const isActive = selectedCat === cat.slug;
          return (
            <Link
              key={cat.slug}
              href={href}
              onClick={(e) => {
                // Allow instant filtering on /blog while still preserving real crawlable <Link href>
                if (activeCategory === "all") {
                  e.preventDefault();
                  setSelectedCat(cat.slug);
                }
              }}
              className={`blog-cat-pill ${isActive ? "blog-cat-pill--active" : ""}`}
            >
              <span>{cat.label}</span>
              <span className="blog-cat-count">{cat.count}</span>
            </Link>
          );
        })}
      </nav>

      {/* ---- Posts Grid ---- */}
      {filteredPosts.length > 0 ? (
        <div className="blog-grid">
          {filteredPosts.map((post, i) => {
            const isFeatured = i === 0 && !query.trim() && selectedCat === "all";
            return (
              <article
                key={post.slug}
                className={`blog-card ${isFeatured ? "blog-card--featured" : ""}`}
              >
                <Link href={`/blog/${post.slug}`} className="blog-card__link">
                  <div className="blog-card__img-wrap">
                    <Image
                      src={post.image}
                      alt={post.imageAlt}
                      width={isFeatured ? 800 : 420}
                      height={isFeatured ? 440 : 260}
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
            );
          })}
        </div>
      ) : (
        <div className="blog-empty">
          <p>No articles match &ldquo;{query}&rdquo; in this category.</p>
          <button
            type="button"
            className="btn btn--outline"
            onClick={() => {
              setQuery("");
              setSelectedCat("all");
            }}
          >
            Reset Filters
          </button>
        </div>
      )}
    </>
  );
}
