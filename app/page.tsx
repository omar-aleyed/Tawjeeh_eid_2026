"use client";

import { useEffect, useMemo, useState } from "react";

const PUBLIC_ID = "eid-card-2026";

const fontFamily = "Cairo";
const fontSize = 110;
const fontWeight = "bold";
const textColor = "14634f";
const yOffset = 880;

function encodeOverlayText(text: string) {
  return encodeURIComponent(text.trim()).replace(/%20/g, "%2520");
}

function normalizeArabicName(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

export default function Home() {
  const [name, setName] = useState("");
  const [submittedName, setSubmittedName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [error, setError] = useState("");
  const [pageUrl, setPageUrl] = useState("");

  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

  useEffect(() => {
    if (typeof window !== "undefined") {
      setPageUrl(window.location.href);
    }
  }, []);

  const imageUrl = useMemo(() => {
    const trimmed = normalizeArabicName(submittedName);

    if (!cloudName || !trimmed || !PUBLIC_ID || PUBLIC_ID.includes("PUT_YOUR_REAL")) {
      return "";
    }

    const encodedName = encodeOverlayText(trimmed);

    return (
      `https://res.cloudinary.com/${cloudName}/image/upload/` +
      `l_text:${fontFamily}_${fontSize}_${fontWeight}:${encodedName},` +
      `co_rgb:${textColor},g_south,y_${yOffset}/` +
      `${PUBLIC_ID}.png`
    );
  }, [cloudName, submittedName]);

  function handleGenerate() {
    const trimmed = normalizeArabicName(name);

    if (!trimmed) {
      setError("الرجاء كتابة الاسم أولًا.");
      return;
    }

    if (trimmed.length > 24) {
      setError("الاسم طويل جدًا، فضلاً اختصره قليلًا.");
      return;
    }

    setError("");
    setImageLoaded(false);
    setIsLoading(true);
    setHasGenerated(true);
    setSubmittedName(trimmed);
  }

  function handleReset() {
    setName("");
    setSubmittedName("");
    setIsLoading(false);
    setHasGenerated(false);
    setImageLoaded(false);
    setError("");
  }

  async function handleNativeShare() {
    const shareText = "أنشئ بطاقة معايدة باسمك";
    const shareUrl = pageUrl || imageUrl;

    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: "بطاقة معايدة | لجنة التوجيه الديني",
          text: shareText,
          url: shareUrl,
        });
      } catch {
        // ignore user cancel
      }
      return;
    }

    if (shareUrl) {
      window.open(
        `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`,
        "_blank"
      );
    }
  }

  function handleWhatsappShare() {
    const shareText = "أنشئ بطاقة معايدة باسمك";
    const shareUrl = pageUrl || imageUrl;

    if (!shareUrl) return;

    window.open(
      `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`,
      "_blank"
    );
  }

  function handleXShare() {
    const shareText = "أنشئ بطاقة معايدة باسمك";
    const shareUrl = pageUrl || imageUrl;

    if (!shareUrl) return;

    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`,
      "_blank"
    );
  }

  return (
    <main className="page-shell" dir="rtl">
      <section className="hero-card">
        <div className="brand-mark-wrap">
          <img
            src="/logo.png"
            alt="شعار  التوجيه الديني"
            className="brand-mark"
          />
        </div>

        <div className="hero-copy">
          <h1>عيدكم مبارك</h1>
          <p>اكتب الاسم ثم أنشئ البطاقة.</p>
        </div>

        <div className="form-block">
          <label htmlFor="name" className="input-label">
            الاسم
          </label>

          <div className="input-row">
            <input
              id="name"
              type="text"
              inputMode="text"
              autoComplete="off"
              placeholder="اكتب الاسم هنا"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="name-input"
              maxLength={24}
            />

            <button
              onClick={handleGenerate}
              disabled={isLoading}
              className="primary-button"
              type="button"
            >
              {isLoading ? "جارٍ إنشاء البطاقة..." : "أنشئ البطاقة"}
            </button>
          </div>

          <div className="helper-row">
            <span className="helper-text">الحد الأقصى: 24 حرفًا</span>
            {hasGenerated && (
              <button
                type="button"
                className="text-button"
                onClick={handleReset}
              >
                جرّب اسمًا آخر
              </button>
            )}
          </div>

          {error ? <p className="error-text">{error}</p> : null}
        </div>
      </section>

      <section className="preview-section">
        <div className="preview-card">
          {!hasGenerated && (
            <div className="empty-state">
              <div className="empty-state-icon">✨</div>
              <h2>المعاينة ستظهر هنا</h2>
              <p>بعد كتابة الاسم والضغط على زر إنشاء البطاقة.</p>
            </div>
          )}

          {hasGenerated && isLoading && (
            <div className="loading-state">
              <div className="shimmer-box" />
              <p>نجهّز البطاقة الآن...</p>
            </div>
          )}

          {imageUrl && (
            <div className={imageLoaded && !isLoading ? "result-wrap visible" : "result-wrap"}>
              <img
                src={imageUrl}
                alt={`بطاقة معايدة باسم ${submittedName}`}
                className="result-image"
                onLoad={() => {
                  setImageLoaded(true);
                  setIsLoading(false);
                }}
                onError={() => {
                  setIsLoading(false);
                  setError("تعذر إنشاء الصورة. تأكد من Public ID في Cloudinary.");
                }}
              />

              {imageLoaded && !isLoading && (
                <>
                  <div className="result-actions">
                    <a
                      href={imageUrl}
                      download="eid-card.png"
                      className="primary-button download-link"
                    >
                      حمّل الصورة
                    </a>

                    <button
                      type="button"
                      className="secondary-button"
                      onClick={handleReset}
                    >
                      إنشاء بطاقة جديدة
                    </button>
                  </div>

                  <div className="share-block">
                    <p className="share-title">مشاركة الصفحة</p>

                    <div className="share-actions">
                      <button
                        type="button"
                        className="secondary-button share-button"
                        onClick={handleWhatsappShare}
                      >
                        واتساب
                      </button>

                      <button
                        type="button"
                        className="secondary-button share-button"
                        onClick={handleNativeShare}
                      >
                        مشاركة
                      </button>

                      <button
                        type="button"
                        className="secondary-button share-button"
                        onClick={handleXShare}
                      >
                        X
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </section>
      <footer className="page-footer">
 صُنع بحب من الشعبة الإعلامية ❤️
      </footer>
    </main>
  );
}