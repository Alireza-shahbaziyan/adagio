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
          background: "#0B0D14",
          color: "#F4F4F6",
          padding: 64,
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(circle at 82% 18%, rgba(166,95,72,0.35), transparent 42%), radial-gradient(circle at 12% 90%, rgba(73,20,38,0.85), transparent 45%)",
          }}
        />
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            border: "2px solid rgba(199,202,210,0.28)",
            borderRadius: 36,
            padding: 56,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 18,
                background: "#C7CAD2",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#111522",
                fontSize: 26,
                fontWeight: 700,
              }}
            >
              JC
            </div>
            <div style={{ fontSize: 30, letterSpacing: -0.5, color: "#C7CAD2" }}>
              jolfa-coffee.com
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div
              style={{
                fontSize: 132,
                lineHeight: 0.95,
                letterSpacing: -5,
                fontWeight: 700,
                color: "#F4F4F6",
              }}
            >
              Jolfa Coffee
            </div>
            <div style={{ fontSize: 38, lineHeight: 1.25, color: "#C1846E", maxWidth: 880 }}>
              From a quiet cup to long conversations.
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: 24,
              color: "#C7CAD2",
              borderTop: "2px solid rgba(199,202,210,0.22)",
              paddingTop: 24,
            }}
          >
            <span>Coffee</span>
            <div style={{ width: 14, height: 14, borderRadius: 999, background: "#A65F48", display: "flex" }} />
            <span>Instagram: @jolfa_coffee</span>
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
