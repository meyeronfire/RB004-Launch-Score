"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

type ConsentChoice = "granted" | "denied";
type PostHogStub = {
  _i: unknown[][];
  __SV?: number;
  init: (key: string, options: Record<string, unknown>) => void;
  capture: (event: string, properties?: Record<string, unknown>) => void;
  register: (properties: Record<string, unknown>) => void;
  opt_out_capturing: () => void;
  opt_in_capturing: () => void;
};
type PostHogArray = PostHogStub & { push: (...args: unknown[]) => number };

declare global {
  interface Window {
    posthog?: PostHogArray;
    clarity?: ((...args: unknown[]) => void) & { q?: IArguments[] };
  }
}

const STORAGE_KEY = "readyforreal_analytics_consent_v1";
const PROJECT_KEY = "phc_uC5HxEvjhNVfVyw6BGAyRvJLHFY2d7sFVH4o6haMfdDB";
const APP_PROPERTY = "ready_for_real";

function getPostHog(): PostHogArray {
  if (window.posthog) return window.posthog;

  const posthog = [] as unknown as PostHogArray;
  posthog._i = [];
  posthog.__SV = 1;
  posthog.init = (key, options) => {
    const script = document.createElement("script");
    script.async = true;
    script.crossOrigin = "anonymous";
    script.src = "https://eu-assets.i.posthog.com/static/array.js";
    const first = document.getElementsByTagName("script")[0];
    if (first?.parentNode) first.parentNode.insertBefore(script, first);
    else document.head.appendChild(script);
    posthog._i.push([key, options]);
  };
  posthog.capture = (event, properties) => posthog.push(["capture", event, properties]);
  posthog.register = (properties) => posthog.push(["register", properties]);
  posthog.opt_out_capturing = () => posthog.push(["opt_out_capturing"]);
  posthog.opt_in_capturing = () => posthog.push(["opt_in_capturing"]);
  window.posthog = posthog;
  return posthog;
}

function safePath(pathname: string) {
  const clean = pathname.split("?")[0].split("#")[0] || "/";
  return clean.replace(/^\/r\/[^/]+$/, "/r/:reportId");
}

function startPostHog(pathname: string) {
  const posthog = getPostHog();
  if (posthog._i.length === 0) {
    posthog.init(PROJECT_KEY, {
      api_host: "https://eu.i.posthog.com",
      defaults: "2026-08-30",
      capture_pageview: false,
      autocapture: false,
      disable_session_recording: true,
      person_profiles: "identified_only",
    });
    posthog.register({ app: APP_PROPERTY });
  } else {
    posthog.opt_in_capturing();
  }

  posthog.capture("$pageview", {
    app: APP_PROPERTY,
    $current_url: window.location.origin + safePath(pathname),
  });
}

function updateClarityConsent(choice: ConsentChoice) {
  if (!window.clarity && choice === "denied") return;
  if (!window.clarity) {
    const clarityFn = function (..._args: unknown[]) {
      const queued = clarityFn as typeof clarityFn & { q?: IArguments[] };
      (queued.q = queued.q || []).push(arguments);
    };
    window.clarity = clarityFn as NonNullable<Window["clarity"]>;
  }

  window.clarity?.("consentv2", {
    analytics_Storage: choice,
    ad_Storage: "denied",
  });

  if (choice !== "granted" || document.getElementById("microsoft-clarity")) return;
  const script = document.createElement("script");
  script.id = "microsoft-clarity";
  script.async = true;
  script.src = "https://www.clarity.ms/tag/zazkvwh7vx";
  document.head.appendChild(script);
}

function loadPlausible() {
  const domain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;
  if (!domain || document.getElementById("plausible-analytics")) return;
  const script = document.createElement("script");
  script.id = "plausible-analytics";
  script.defer = true;
  script.dataset.domain = domain;
  script.src = process.env.NEXT_PUBLIC_PLAUSIBLE_SRC || "https://plausible.io/js/script.js";
  document.head.appendChild(script);
}

export function AnalyticsConsent() {
  const pathname = usePathname() || "/";
  const [choice, setChoice] = useState<ConsentChoice | null>(null);
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const lastPath = useRef("");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      setChoice(saved === "granted" || saved === "denied" ? saved : null);
      setOpen(saved !== "granted" && saved !== "denied");
    } catch {
      setChoice(null);
      setOpen(true);
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (choice === "granted") {
      updateClarityConsent("granted");
      loadPlausible();
      const path = safePath(pathname);
      if (path !== lastPath.current) {
        startPostHog(path);
        lastPath.current = path;
      }
    } else if (choice === "denied") {
      updateClarityConsent("denied");
      window.posthog?.opt_out_capturing();
      document.getElementById("plausible-analytics")?.remove();
    }
  }, [choice, pathname]);

  function choose(next: ConsentChoice) {
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // The current page still applies this choice in memory.
    }
    setChoice(next);
    setOpen(false);
  }

  if (!mounted) return null;
  return (
    <>
      {open ? (
        <aside aria-label="Analytics preferences" className="fixed inset-x-3 bottom-3 z-[100] mx-auto max-w-xl rounded-2xl border border-white/15 bg-[#111318] p-5 text-white shadow-2xl">
          <h2 className="text-base font-semibold">Choose optional analytics</h2>
          <p className="mt-2 text-xs leading-relaxed text-white/65">
            PostHog and Microsoft Clarity help us improve Ready for Real. If enabled for this site, Plausible
            also measures page views. These tools load only if you allow analytics; PostHog records page
            views only, with automatic click capture and session replay disabled. You can change your choice
            at any time.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={() => choose("denied")} className="rounded-full border border-white/25 px-4 py-2 text-xs text-white/80 hover:bg-white/10">
              Essential only
            </button>
            <button type="button" onClick={() => choose("granted")} className="rounded-full bg-[#ff8a2a] px-4 py-2 text-xs font-semibold text-black hover:brightness-105">
              Allow analytics
            </button>
            <a href="/privacy" className="self-center px-2 text-xs text-white/50 underline underline-offset-4">
              Privacy details
            </a>
          </div>
        </aside>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-3 left-3 z-[80] rounded-full border border-white/15 bg-[#111318]/90 px-3 py-1.5 text-[10px] text-white/55 backdrop-blur hover:text-white"
          aria-label={`Analytics preference: ${choice === "granted" ? "allowed" : "denied"}. Change settings`}
        >
          Privacy settings
        </button>
      )}
    </>
  );
}
