// ---------------------------------------------------------------------------
// SHARED SEO UTILITIES & STRUCTURED DATA FOR BLOG
// ---------------------------------------------------------------------------

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://navchaitanya.org"
).replace(/\/+$/, "");

export const SITE_NAME = "Navchaitanya Yuva Mandal";
export const ORG_FULL_NAME = "Navchaitanya Bahuuddeshiya Vikas Yuva Mandal";

export function toAbsoluteUrl(path = "/") {
  if (!path) return SITE_URL;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

export function safeJsonLd(data) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function countWords(text = "") {
  return text
    .replace(/[#>*_`[\]()-]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

export function estimateReadingMinutes(text = "") {
  const words = countWords(text);
  return Math.max(1, Math.ceil(words / 200));
}

export const NGO_PUBLISHER_SCHEMA = {
  "@type": "NGO",
  "@id": `${SITE_URL}/#organization`,
  name: ORG_FULL_NAME,
  alternateName: SITE_NAME,
  url: SITE_URL,
  logo: {
    "@type": "ImageObject",
    url: `${SITE_URL}/images/logo.jpeg`,
  },
  foundingDate: "2003",
  email: "navchaitanys@gmail.com",
  telephone: "+91-9403955764",
  address: {
    "@type": "PostalAddress",
    streetAddress: "At Post Shiroli, Taluka Ghatanji",
    addressLocality: "Ghatanji",
    addressRegion: "Maharashtra",
    postalCode: "445301",
    addressCountry: "IN",
  },
  areaServed: [
    "Shiroli",
    "Ghatanji",
    "Yavatmal",
    "Vidarbha",
    "Maharashtra",
  ],
};

export function buildBreadcrumbSchema(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: toAbsoluteUrl(item.path),
    })),
  };
}
