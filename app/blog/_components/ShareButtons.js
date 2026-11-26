"use client";

import { useState } from "react";

export default function ShareButtons({ title, url }) {
  const [copied, setCopied] = useState(false);

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored if clipboard unavailable
    }
  };

  return (
    <div className="post-share">
      <span className="post-share__label">Share this story:</span>
      <div className="post-share__buttons">
        <a
          href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="post-share__btn post-share__btn--wa"
          aria-label="Share on WhatsApp"
        >
          WhatsApp
        </a>
        <a
          href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="post-share__btn"
          aria-label="Share on Facebook"
        >
          Facebook
        </a>
        <a
          href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="post-share__btn"
          aria-label="Share on X"
        >
          X / Twitter
        </a>
        <button
          type="button"
          onClick={handleCopy}
          className="post-share__btn"
        >
          {copied ? "Link Copied ✓" : "Copy Link"}
        </button>
      </div>
    </div>
  );
}
