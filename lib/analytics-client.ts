import { toolBySlug } from "./tools/registry";
declare global {
  interface Window { plausible?: (event: string, options?: { props?: Record<string, string | number | boolean> }) => void }
}

export type ScanAttribution = { path: string; source?: string; medium?: string; campaign?: string };
const clean = (value: unknown) => typeof value === "string" ? value.replace(/[^a-zA-Z0-9_.-]/g, "").slice(0, 80) : undefined;
export function readScanAttribution(value: unknown): ScanAttribution | undefined {
  if (!value || typeof value !== "object") return undefined;
  const data = value as Record<string, unknown>;
  const path = typeof data.path === "string" && /^\/(?!\/)[a-zA-Z0-9/_-]{0,120}$/.test(data.path) && !data.path.startsWith("/r/") ? data.path : undefined;
  if (!path) return undefined;
  if (path.startsWith("/tools/")) {
    const tool = toolBySlug(path.slice(7));
    return tool ? { path: `/tools/${tool.slug}`, source: "free_tools" } : undefined;
  }
  return { path, source: clean(data.source), medium: clean(data.medium), campaign: clean(data.campaign) };
}

export function toolAnalyticsAllowed() {
  if (typeof navigator === "undefined") return false;
  return navigator.doNotTrack !== "1" && !(navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl;
}

export function track(event: "scan_started" | "scan_done" | "share_clicked" | "checkout_started" | "purchased" | "free_tool_started" | "free_tool_completed" | "free_tool_saved_clicked" | "free_tool_saved_imported" | "landing_cta_clicked" | "tool_view" | "tool_started" | "tool_completed" | "tool_failed" | "tool_result_copied" | "tool_exported" | "related_tool_clicked" | "tool_cta_clicked" | "full_scan_started_from_tool" | "full_scan_completed_from_tool", props?: Record<string, string | number | boolean>) {
  if (typeof window === "undefined") return;
  if ((event.startsWith("tool_") || event.endsWith("_from_tool") || event === "related_tool_clicked") && !toolAnalyticsAllowed()) return;
  try { window.plausible?.(event, props ? { props } : undefined); }
  catch { /* Optional analytics must not interrupt the user action. */ }
}
