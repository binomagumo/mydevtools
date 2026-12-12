"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

const measurementId = process.env.NEXT_PUBLIC_GA_ID ?? "";
const analyticsEnabled = /^G-[A-Z0-9]+$/.test(measurementId);
const consentStorageKey = "devstoolbox-analytics-consent";
const openPreferencesEvent = "devstoolbox:open-analytics-preferences";

type ConsentChoice = "unknown" | "accepted" | "declined";

declare global {
  interface Window {
    dataLayer?: unknown[][];
    gtag?: (...args: unknown[]) => void;
  }
}

export function AnalyticsConsent() {
  const pathname = usePathname();
  const [choice, setChoice] = useState<ConsentChoice>("unknown");
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [loadGoogleTag, setLoadGoogleTag] = useState(false);
  const initialized = useRef(false);

  const saveChoice = useCallback((nextChoice: Exclude<ConsentChoice, "unknown">) => {
    window.localStorage.setItem(consentStorageKey, nextChoice);

    if (nextChoice === "accepted") {
      if (!initialized.current) {
        const dataLayer = (window.dataLayer ??= []);
        window.gtag = (...args: unknown[]) => dataLayer.push(args);
        window.gtag("js", new Date());
        window.gtag("config", measurementId, {
          send_page_view: false,
          page_location: window.location.origin + window.location.pathname,
        });
        initialized.current = true;
      } else {
        window.gtag?.("consent", "update", { analytics_storage: "granted" });
      }
      setLoadGoogleTag(true);
    } else {
      if (initialized.current) {
        window.gtag?.("consent", "update", { analytics_storage: "denied" });
      }
      setLoadGoogleTag(false);
    }

    setChoice(nextChoice);
    setPreferencesOpen(false);
  }, []);

  useEffect(() => {
    if (!analyticsEnabled) return;
    const savedChoice = window.localStorage.getItem(consentStorageKey);
    if (savedChoice === "accepted" || savedChoice === "declined") {
      saveChoice(savedChoice);
    } else {
      setPreferencesOpen(true);
    }
  }, [saveChoice]);

  useEffect(() => {
    const openPreferences = () => setPreferencesOpen(true);
    window.addEventListener(openPreferencesEvent, openPreferences);
    return () => window.removeEventListener(openPreferencesEvent, openPreferences);
  }, []);

  useEffect(() => {
    if (!loadGoogleTag || choice !== "accepted" || !pathname) return;
    window.gtag?.("event", "page_view", {
      page_path: pathname,
      page_location: window.location.origin + pathname,
      page_title: document.title,
    });
  }, [choice, loadGoogleTag, pathname]);

  if (!analyticsEnabled) return null;

  return (
    <>
      {loadGoogleTag && (
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
          strategy="afterInteractive"
        />
      )}
      {preferencesOpen ? (
        <section
          aria-labelledby="analytics-consent-title"
          aria-modal="false"
          className="fixed inset-x-4 bottom-4 z-[100] mx-auto max-w-xl rounded-xl border border-border bg-panel p-5 shadow-2xl"
          role="dialog"
        >
          <h2
            className="text-base font-semibold text-foreground"
            id="analytics-consent-title"
          >
            Optional analytics
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-secondary">
            Allow Google Analytics to collect page views and basic browser
            information. Tool inputs and results are not sent to analytics.
            Google Analytics loads only after you accept.
          </p>
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <button
              className="rounded-lg border border-border px-3 py-2 text-sm text-foreground hover:bg-muted"
              onClick={() => saveChoice("declined")}
              type="button"
            >
              Decline
            </button>
            <button
              className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
              onClick={() => saveChoice("accepted")}
              type="button"
            >
              Accept analytics
            </button>
          </div>
        </section>
      ) : (
        choice !== "unknown" && (
          <button
            className="fixed bottom-4 right-4 z-[100] rounded-full border border-border bg-panel px-3 py-2 text-xs text-secondary shadow-lg hover:text-foreground"
            onClick={() => setPreferencesOpen(true)}
            type="button"
          >
            Privacy settings
          </button>
        )
      )}
    </>
  );
}
