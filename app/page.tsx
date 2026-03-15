"use client";

import { useMemo, useState } from "react";

const PUBLIC_ID = "eid-card-2026"; // change this to your uploaded image public ID

function encodeOverlayText(text: string) {
  return encodeURIComponent(text.trim()).replace(/%20/g, "%2520");
}

export default function Home() {
  const [name, setName] = useState("");

  const imageUrl = useMemo(() => {
    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const trimmed = name.trim();

    if (!cloudName || !trimmed) return "";

    // Change these values to match your design:
    const fontFamily = "Cairo";
    const fontSize = 110;
    const fontWeight = "bold";
    const textColor = "14634f"; // no #
    const yOffset = 880;

    const encodedName = encodeOverlayText(trimmed);

    return `https://res.cloudinary.com/${cloudName}/image/upload/` +
      `l_text:${fontFamily}_${fontSize}_${fontWeight}:${encodedName},` +
      `co_rgb:${textColor},g_south,y_${yOffset}/` +
      `${PUBLIC_ID}.png`;
  }, [name]);

  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: "40px 20px", fontFamily: "sans-serif" }}>
      <h1 style={{ fontSize: 32, marginBottom: 12 }}>عيدكم مبارك</h1>
      <p style={{ marginBottom: 24 }}>
        اكتب الاسم ثم أنشئ البطاقة.
      </p>

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 24 }}>
        <input
          type="text"
          placeholder="اكتب الاسم هنا"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{
            flex: "1 1 300px",
            padding: "14px 16px",
            fontSize: 18,
            border: "1px solid #ccc",
            borderRadius: 12
          }}
        />
      </div>

      {imageUrl ? (
        <div>
          <img
            src={imageUrl}
            alt="Generated Eid card"
            style={{
              width: "100%",
              maxWidth: 700,
              borderRadius: 18,
              display: "block",
              marginBottom: 16
            }}
          />
          <a
            href={imageUrl}
            download="eid-card.png"
            style={{
              display: "inline-block",
              padding: "12px 18px",
              borderRadius: 12,
              textDecoration: "none",
              border: "1px solid #111"
            }}
          >
            Download image
          </a>
        </div>
      ) : (
        <div
          style={{
            padding: 24,
            border: "1px dashed #ccc",
            borderRadius: 18
          }}
        >
          Preview will appear here
        </div>
      )}
    </main>
  );
}

