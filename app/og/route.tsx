import { ImageResponse } from "next/og";

import { BRAND_PALETTE, withBrandAlpha } from "@/lib/brand";

export const runtime = "nodejs";
export const dynamic = "force-static";
export const revalidate = false;

export function GET() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: BRAND_PALETTE.obsidian,
        color: "#F4F4F6",
        padding: 64,
        position: "relative",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(circle at 82% 18%, ${withBrandAlpha(BRAND_PALETTE.orange, 0.38)}, transparent 42%), radial-gradient(circle at 12% 90%, ${withBrandAlpha(BRAND_PALETTE.orangeActive, 0.85)}, transparent 45%)`,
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
              background: BRAND_PALETTE.platinum,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: BRAND_PALETTE.navy,
              fontSize: 26,
              fontWeight: 700,
            }}
          >
            JC
          </div>
          <div style={{ fontSize: 30, letterSpacing: -0.5, color: BRAND_PALETTE.platinum }}>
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
          <div
            style={{
              fontSize: 38,
              lineHeight: 1.25,
              color: BRAND_PALETTE.orangeLight,
              maxWidth: 880,
            }}
          >
            From a quiet cup to long conversations.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 24,
            color: BRAND_PALETTE.platinum,
            borderTop: `2px solid ${withBrandAlpha(BRAND_PALETTE.platinum, 0.22)}`,
            paddingTop: 24,
          }}
        >
          <span>Coffee</span>
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: 999,
              background: BRAND_PALETTE.orange,
              display: "flex",
            }}
          />
          <span>Instagram: @jolfa_coffee</span>
        </div>
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
