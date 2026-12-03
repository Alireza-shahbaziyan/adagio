import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const dynamic = "force-static";
export const revalidate = false;

export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background:
            "linear-gradient(135deg, #090909 0%, #171717 55%, #262626 100%)",
          color: "#f5f5f5",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            fontSize: 148,
            fontStyle: "italic",
            letterSpacing: "-0.04em",
            lineHeight: 1,
          }}
        >
          Adagio
        </div>
        <div
          style={{
            marginTop: 42,
            fontSize: 28,
            letterSpacing: "0.55em",
            textTransform: "uppercase",
            color: "#9a9a9a",
          }}
        >
          Music / Minimal / Nostalgia
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    },
  );
}
