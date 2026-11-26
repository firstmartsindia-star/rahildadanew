import { ImageResponse } from "next/og";
import { blogPosts, getBlogPost } from "@/lib/blogData";
import { SITE_NAME } from "@/lib/blogSeo";

export const alt = `${SITE_NAME} Blog Article`;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export async function generateStaticParams() {
  return blogPosts.map((post) => ({
    slug: post.slug,
  }));
}

export default async function Image({ params }) {
  const { slug } = await params;
  const post = getBlogPost(slug);

  const title = post ? post.title : `${SITE_NAME} Blog`;
  const category = post ? post.category : "Grassroots Impact";
  const dateText = post ? `${post.displayDate} · ${post.readTime}` : "Yavatmal, Maharashtra";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "60px 68px",
          background:
            "linear-gradient(135deg, #18132B 0%, #4C1D95 52%, #065F46 100%)",
          color: "#FFFFFF",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              padding: "10px 24px",
              borderRadius: "999px",
              background: "rgba(16, 185, 129, 0.22)",
              border: "1px solid rgba(52, 211, 153, 0.55)",
              color: "#6EE7B7",
              fontSize: 22,
              fontWeight: 700,
            }}
          >
            {category.toUpperCase()}
          </div>
          <div style={{ fontSize: 22, color: "#E9D5FF" }}>{dateText}</div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "16px",
          }}
        >
          <div
            style={{
              fontSize: title.length > 78 ? 46 : 54,
              fontWeight: 800,
              lineHeight: 1.18,
              letterSpacing: "-0.02em",
            }}
          >
            {title}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255, 255, 255, 0.18)",
            paddingTop: "24px",
            fontSize: 24,
            color: "#DDD6FE",
          }}
        >
          <div>{SITE_NAME}</div>
          <div>Shiroli · Ghatanji · Yavatmal</div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
