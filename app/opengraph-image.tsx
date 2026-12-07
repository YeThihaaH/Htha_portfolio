import { ImageResponse } from "next/og";
export const alt =
  "Han Thar Htet Aung — Cybersecurity Student, Offensive Security Enthusiast, Security Tool Developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
  return new ImageResponse(
    <div
      style={{
        background: "#080808",
        color: "#F1F1EF",
        display: "flex",
        flexDirection: "column",
        padding: 80,
        width: "100%",
        height: "100%",
        justifyContent: "space-between",
      }}
    >
      <div style={{ display: "flex", fontSize: 24, color: "#AAAAAA" }}>
        Yangon, Myanmar · Cybersecurity portfolio
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 90,
          lineHeight: 1.05,
          letterSpacing: -3,
        }}
      >
        Han Thar
        <br />
        Htet Aung.
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 24,
          borderTop: "1px solid #363636",
          paddingTop: 30,
        }}
      >
        Cybersecurity Student · Security Tool Developer
      </div>
    </div>,
    size,
  );
}
