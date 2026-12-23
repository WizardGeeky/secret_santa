import { ImageResponse } from "next/og";

export const alt = "Secret Santa — A Magical Christmas Surprise Experience";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background:
            "radial-gradient(circle at 82% 24%, #45217c 0%, #241044 45%, #120624 100%)",
          color: "#FFF9F2",
          fontFamily: "Georgia, serif",
        }}
      >
        {/* Top brand badge */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
          }}
        >
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "#16092B",
              border: "2px solid rgba(234,203,131,0.55)",
            }}
          >
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 2.2l1.65 4.2L17.9 8l-4.25 1.6L12 13.8l-1.65-4.2L6.1 8l4.25-1.6L12 2.2z"
                fill="#EACB83"
              />
              <circle cx="12" cy="17.5" r="4.1" stroke="#F47B32" strokeWidth="1.9" />
            </svg>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span
              style={{
                fontSize: "26px",
                fontWeight: 700,
                color: "#FFF9F2",
              }}
            >
              Secret Santa
            </span>
            <span
              style={{
                fontSize: "13px",
                letterSpacing: "4px",
                textTransform: "uppercase",
                color: "#EACB83",
                fontFamily: "sans-serif",
              }}
            >
              Christmas Surprise Experience
            </span>
          </div>
        </div>

        {/* Center headline */}
        <div style={{ display: "flex", flexDirection: "column", maxWidth: "880px" }}>
          <div
            style={{
              fontSize: "68px",
              lineHeight: 1.08,
              fontWeight: 700,
              color: "#FFF9F2",
            }}
          >
            Every Christmas Has a Secret.
          </div>
          <div
            style={{
              marginTop: "8px",
              fontSize: "68px",
              lineHeight: 1.08,
              fontWeight: 700,
              color: "#EACB83",
            }}
          >
            Let&apos;s Reveal Yours.
          </div>
          <div
            style={{
              marginTop: "26px",
              fontSize: "24px",
              lineHeight: 1.45,
              color: "#E8DFFF",
              fontFamily: "sans-serif",
            }}
          >
            Write a handwritten secret letter, upload a photo, and share an
            encrypted link with a magical photo reconstruction reveal.
          </div>
        </div>

        {/* Bottom pills */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", gap: "16px", fontFamily: "sans-serif" }}>
            <span
              style={{
                padding: "12px 26px",
                borderRadius: "999px",
                background: "#F47B32",
                color: "#FFF9F2",
                fontSize: "18px",
                fontWeight: 600,
              }}
            >
              Create Your Surprise
            </span>
            <span
              style={{
                padding: "12px 24px",
                borderRadius: "999px",
                border: "1px solid rgba(234,203,131,0.45)",
                color: "#EACB83",
                fontSize: "18px",
              }}
            >
              Encrypted Link · No Sign-Up
            </span>
          </div>
          <span
            style={{
              fontSize: "16px",
              color: "rgba(232,223,255,0.65)",
              fontFamily: "sans-serif",
            }}
          >
            Christmas 2026
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
