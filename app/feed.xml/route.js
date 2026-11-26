import { blogPosts } from "@/lib/blogData";
import { SITE_URL, SITE_NAME, toAbsoluteUrl } from "@/lib/blogSeo";

function escapeXml(str = "") {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const latestDate = blogPosts[0]?.date
    ? new Date(blogPosts[0].date).toUTCString()
    : new Date().toUTCString();

  const feedItems = blogPosts
    .map(
      (post) => `    <item>
      <title><![CDATA[${post.title}]]></title>
      <link>${SITE_URL}/blog/${post.slug}</link>
      <guid isPermaLink="true">${SITE_URL}/blog/${post.slug}</guid>
      <pubDate>${new Date(post.date).toUTCString()}</pubDate>
      <description><![CDATA[${post.excerpt}]]></description>
      <category>${escapeXml(post.category)}</category>
      <author>navchaitanys@gmail.com (${escapeXml(post.author)})</author>
      <enclosure url="${toAbsoluteUrl(post.image)}" type="image/jpeg" />
    </item>`
    )
    .join("\n");

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_NAME)} Blog</title>
    <link>${SITE_URL}/blog</link>
    <description>Stories from the ground — water conservation, bird protection, tree plantation and rural development in Vidarbha, Maharashtra by ${escapeXml(SITE_NAME)}.</description>
    <language>en-in</language>
    <lastBuildDate>${latestDate}</lastBuildDate>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
    <image>
      <url>${SITE_URL}/images/logo.jpeg</url>
      <title>${escapeXml(SITE_NAME)}</title>
      <link>${SITE_URL}</link>
    </image>
${feedItems}
  </channel>
</rss>`;

  return new Response(rss, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
