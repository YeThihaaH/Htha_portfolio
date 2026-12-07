import { ImageResponse } from "next/og";
import { site } from "@/lib/site";
export const alt =
  "Han Thar Htet Aung — Cybersecurity Student | Offensive Security Enthusiast | Security Tool Developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
  return new ImageResponse(
    <div
      style={{
        background: site.palette.dark,
        color: site.palette.offWhite,
        display: "flex",
        flexDirection: "column",
        padding: 80,
        width: "100%",
        height: "100%",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          display: "flex",
          fontSize: 86,
          lineHeight: 1.12,
          letterSpacing: -3,
          marginBottom: 42,
        }}
      >
        {site.name}
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 30,
          lineHeight: 1.5,
          maxWidth: 1000,
        }}
      >
        {site.headline}
      </div>
    </div>,
    size,
  );
}
