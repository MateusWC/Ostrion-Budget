"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export default function CookieConsent() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const consent = document.cookie
      .split("; ")
      .find((row) => row.startsWith("cookie-consent="));

    if (!consent) {
      setShow(true);
    } else if (consent.split("=")[1] === "accepted") {
      window.fbq?.("consent", "grant");
    }
  }, []);

  function accept() {
    document.cookie = "cookie-consent=accepted; path=/; max-age=31536000; SameSite=Lax";
    window.fbq?.("consent", "grant");
    window.fbq?.("track", "PageView");
    setShow(false);
  }

  function reject() {
    document.cookie = "cookie-consent=rejected; path=/; max-age=31536000; SameSite=Lax";
    setShow(false);
  }

  if (!show) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-2xl border border-gray-200 p-6 flex flex-col sm:flex-row items-center gap-4">
        <div className="flex-1 text-center sm:text-left">
          <p className="text-sm text-gray-600">
            Usamos cookies essenciais para o funcionamento da plataforma e cookies de
            marketing para melhorar nossos anuncios. Leia nossa{" "}
            <Link href="/legal" className="text-blue-600 font-semibold hover:underline">
              Politica de Cookies
            </Link>
            .
          </p>
        </div>
        <div className="flex gap-3 shrink-0">
          <button
            onClick={reject}
            className="px-4 py-2 text-sm font-semibold text-gray-600 border-2 border-gray-200 rounded-lg hover:bg-gray-50 transition"
          >
            Rejeitar
          </button>
          <button
            onClick={accept}
            className="px-4 py-2 text-sm font-semibold text-white bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg hover:shadow-lg transition"
          >
            Aceitar
          </button>
        </div>
      </div>
    </div>
  );
}
