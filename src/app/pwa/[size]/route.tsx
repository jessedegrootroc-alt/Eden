import { ImageResponse } from "next/og";

const SIZES = new Set(["180", "192", "512"]);

export async function GET(_req: Request, { params }: { params: Promise<{ size: string }> }) {
  const { size } = await params;
  if (!SIZES.has(size)) return new Response("Not found", { status: 404 });
  const px = Number(size);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#F3EFEA", position: "relative" }}>
        <div style={{ display: "flex", fontSize: px * 0.5, fontWeight: 900, color: "#1A1A1A", letterSpacing: -px * 0.02 }}>
          W<span style={{ color: "#FF864A" }}>e</span>
        </div>
        <div style={{ position: "absolute", bottom: px * 0.2, width: px * 0.22, height: px * 0.07, borderBottom: `${Math.max(3, px * 0.03)}px solid #4BAAE8`, borderRadius: "0 0 999px 999px" }} />
      </div>
    ),
    { width: px, height: px },
  );
}
