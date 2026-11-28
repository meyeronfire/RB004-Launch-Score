import { ImageResponse } from "next/og";

export const alt = "Ready for Real — Launch readiness for apps and websites";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#080808", color: "#f5f3f0", fontFamily: "Arial, sans-serif" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, color: "#ff2d87", fontSize: 24, letterSpacing: 5 }}>RB004 <span style={{ color: "#777" }}>·</span> REGULAR BASIS</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={{ fontSize: 76, lineHeight: 1.02, fontWeight: 700, maxWidth: 1000 }}>Is your app ready for real users?</div>
        <div style={{ fontSize: 30, color: "#bdb9b5" }}>Evidence-led launch checks for apps and websites.</div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 24 }}><span>Ready for Real<span style={{ color: "#ff2d87" }}>.</span></span><span style={{ color: "#aaa", letterSpacing: 3 }}>READYFORREAL.DEV</span></div>
    </div>,
    size,
  );
}
