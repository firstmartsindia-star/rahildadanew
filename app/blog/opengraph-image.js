import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/blogSeo";

export const alt = `${SITE_NAME} Blog — Stories from Shiroli, Ghatanji, Yavatmal`;
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background:
            "linear-gradient(135deg, #18132B 0%, #3B0764 48%, #065F46 100%)",
          color: "#FFFFFF",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div
            style={{
              padding: "10px 24px",
              borderRadius: "999px",
              background: "rgba(16, 185, 129, 0.22)",
              border: "1px solid rgba(52, 211, 153, 0.5)",
              color: "#6EE7B7",
              fontSize: 22,
              fontWeight: 700,
            }}
          >
            GRASSROOTS BLOG · VIDARBHA, MAHARASHTRA
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: 64,
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: "-0.02em",
            }}
          >
            Stories from the Ground
          </div>
          <div
            style={{
              fontSize: 28,
              color: "rgba(255, 255, 255, 0.84)",
              lineHeight: 1.4,
              maxWidth: "960px",
            }}
          >
            Water Conservation · Paanpoi Bird Stations · Recycled Tree
            Nurseries · Rural Awareness
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255, 255, 255, 0.18)",
            paddingTop: "26px",
            fontSize: 24,
            color: "#DDD6FE",
          }}
        >
          <div>{SITE_NAME}</div>
          <div>Shiroli, Taluka Ghatanji, Dist. Yavatmal</div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
