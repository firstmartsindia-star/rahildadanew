import "./blog.css";
import { SITE_URL, SITE_NAME } from "@/lib/blogSeo";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `Blog — ${SITE_NAME} | Water, Birds & Rural Development, Yavatmal`,
    template: `%s | ${SITE_NAME} Blog`,
  },
  description:
    "Field stories, guides, and rural impact updates on Paanpoi bird water stations, Mati Nala Bandh water conservation, tree plantation, organic farming, and community work across Ghatanji, Yavatmal, Vidarbha.",
  alternates: {
    types: {
      "application/rss+xml": `${SITE_URL}/feed.xml`,
    },
  },
  openGraph: {
    siteName: SITE_NAME,
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function BlogLayout({ children }) {
  return <>{children}</>;
}
