"use client";

import { useEffect, useState, type FormEvent } from "react";
import { generateLocal, launchTasks, localFields } from "@/lib/tools/local";
import { CATEGORY, type Tool } from "@/lib/tools/registry";
import { track } from "@/lib/analytics-client";
import { ScanForm } from "./scan-form";
import type { Row } from "@/lib/tools/evidence";

const recentKey = "r4r-recent-tools";
export function recentTools(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(recentKey) ?? "[]");
    return Array.isArray(value) ? value.filter((slug): slug is string => typeof slug === "string").slice(0, 5) : [];
  } catch { return []; }
}
function remember(slug: string) {
  try { localStorage.setItem(recentKey, JSON.stringify([slug, ...recentTools().filter(item => item !== slug)].slice(0, 5))); } catch {}
}
function properties(tool: Tool) {
  return { tool_slug: tool.slug, category: tool.category, tier: tool.mode, entry_page: `/tools/${tool.slug}` };
}
function Export({ value, filename, tool }: { value: string; filename: string; tool: Tool }) {
  const [message, setMessage] = useState("");
  return <div className="tool-actions">
    <button type="button" onClick={async () => {
      try { await navigator.clipboard.writeText(value); setMessage("Copied."); track("tool_result_copied", properties(tool)); }
      catch { setMessage("Clipboard unavailable. Select the text to copy it."); }
    }}>Copy</button>
    <button type="button" onClick={() => {
      const href = URL.createObjectURL(new Blob([value], { type: "text/plain;charset=utf-8" }));
      const link = document.createElement("a");
      link.href = href; link.download = filename; link.click();
      window.setTimeout(() => URL.revokeObjectURL(href), 1000);
      setMessage("Download started."); track("tool_exported", properties(tool));
    }}>Download</button>
    <span role="status">{message}</span>
  </div>;
}

function Checklist({ tool }: { tool: Tool }) {
  const [checked, setChecked] = useState<number[]>([]);
  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(tool.slug) ?? "[]");
      if (Array.isArray(saved)) setChecked([...new Set(saved.filter((item): item is number => Number.isInteger(item) && item >= 0 && item < launchTasks.length))]);
    } catch {}
  }, [tool.slug]);
  function update(items: number[]) {
    setChecked(items);
    remember(tool.slug);
    try { localStorage.setItem(tool.slug, JSON.stringify(items)); } catch {}
  }
  return <section className="tool-panel" aria-label="Launch checklist">
    <p role="status">{checked.length} of {launchTasks.length} completed</p>
    <progress max={launchTasks.length} value={checked.length} aria-label="Checklist progress" />
    {launchTasks.map(([title, detail], i) => <label className="tool-task" key={title}>
      <input type="checkbox" checked={checked.includes(i)} onChange={event => update(event.target.checked ? [...checked, i] : checked.filter(x => x !== i))} />
      <span><strong>{title}</strong><br />{detail}</span>
    </label>)}
    <div className="tool-actions"><button type="button" onClick={() => update([])}>Reset progress</button><button type="button" onClick={() => window.print()}>Print</button></div>
    <Export tool={tool} value={launchTasks.map(([title, detail], i) => `- [${checked.includes(i) ? "x" : " "}] ${title}: ${detail}`).join("\n")} filename="launch-checklist.md" />
  </section>;
}

type Fields = Record<string, string>;
function Generator({ tool }: { tool: Tool }) {
  const [values, setValues] = useState<Fields>({});
  const [groups, setGroups] = useState<Fields[]>([]);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const fields = localFields[tool.slug] ?? [];
  const isJson = tool.slug === "json-formatter";
  const [socialImage, setSocialImage] = useState("");
  useEffect(() => () => { if (socialImage) URL.revokeObjectURL(socialImage); }, [socialImage]);
  function draw(field: (typeof fields)[number], data: Fields, update: (value: string) => void) {
    const value = data[field.key] ?? field.options?.[0] ?? "";
    return <label className="tool-field" key={field.key}>
      <strong>{field.label}</strong>{field.hint && <span>{field.hint}</span>}
      {field.options ? <select value={value} onChange={e => update(e.target.value)}>{field.options.map(option => <option key={option}>{option}</option>)}</select>
        : field.multiline ? <textarea maxLength={isJson ? 250_000 : 5000} rows={isJson ? 9 : 3} value={value} onChange={e => update(e.target.value)} spellCheck={!isJson} />
        : <input maxLength={2048} value={value} onChange={e => update(e.target.value)} />}
    </label>;
  }
  return <form className="tool-panel" onSubmit={event => {
    event.preventDefault();
    remember(tool.slug);
    track("tool_started", properties(tool));
    try { setResult(generateLocal(tool.slug, values, groups)); setError(""); track("tool_completed", properties(tool)); }
    catch (failure) { track("tool_failed", properties(tool)); setResult(""); setError(failure instanceof SyntaxError ? "Invalid JSON. Check your syntax and try again." : failure instanceof Error ? failure.message : "Check your inputs and try again."); }
  }}>
    <div className="tool-fields">{fields.map(field => draw(field, values, value => setValues(old => ({ ...old, [field.key]: value }))))}</div>
    {groups.map((group, i) => <fieldset key={i}><legend>Crawler group {i + 2}</legend>
      {fields.slice(0, 3).map(field => draw(field, group, value => setGroups(old => old.map((item, index) => index === i ? { ...item, [field.key]: value } : item))))}
      <button type="button" onClick={() => setGroups(old => old.filter((_, index) => index !== i))}>Remove group {i + 2}</button>
    </fieldset>)}
    {tool.slug === "meta-tag-generator" && <label className="tool-field">
      <strong>Social image preview file</strong>
      <span>Optional. Choose the same raster image you plan to publish at the social image URL. It stays in your browser.</span>
      <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={event => {
        const file = event.target.files?.[0];
        if (!file) { setSocialImage(""); return; }
        if (!/^image\/(png|jpeg|webp|gif)$/.test(file.type) || file.size > 5_000_000) {
          setSocialImage(""); setError("Choose a PNG, JPEG, WebP or GIF under 5 MB."); return;
        }
        setError(""); setSocialImage(URL.createObjectURL(file));
      }} />
    </label>}
    <div className="tool-actions">
      <button className="tool-primary" type="submit">{isJson ? "Validate and format" : "Generate preview"}</button>
      {tool.slug === "robots-txt-generator" && groups.length < 9 && <button type="button" onClick={() => setGroups(old => [...old, {}])}>Add a crawler group</button>}
    </div>
    {error && <p role="alert">{error}</p>}
    {result && <section aria-label="Generated result"><h2>{isJson ? "Valid JSON" : "Generated output"}</h2>
      {tool.slug === "meta-tag-generator" && <>
        <h3>Search snippet preview</h3><Preview title={values.name} description={values.description} site={values.url} />
        <h3>Social preview</h3><Preview title={values.name} description={values.description} site={values.site || values.url} image={socialImage} />
      </>}
      <pre tabIndex={0}>{result}</pre>
      <Export tool={tool} value={result} filename={({ "robots-txt-generator": "robots.txt", "llms-txt-generator": "llms.txt", "json-formatter": "formatted.json" } as Record<string, string>)[tool.slug] ?? "metadata.html"} />
    </section>}
  </form>;
}

function Preview({ title, description, site, image }: { title?: string; description?: string; site?: string; image?: string }) {
  return <section className="tool-preview">{image && <PreviewImage image={image} />}<p>{site || "example.com"}</p><h3>{title || "No title"}</h3><p>{description || "No description"}</p></section>;
}

function PreviewImage({ image }: { image: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- Local blob or bounded, validated raster evidence.
  return <img src={image} alt="Social or icon image preview" className="tool-image-preview" />;
}

function Check({ tool }: { tool: Tool }) {
  const [url, setUrl] = useState("");
  const [agent, setAgent] = useState("Googlebot");
  const [busy, setBusy] = useState(false);
  const [response, setResponse] = useState<{ rows: Row[]; scannedAt: string | null; delivery: string }>();
  const [error, setError] = useState("");
  const [preview, setPreview] = useState({ title: "", description: "", site: "" });
  const [showHandoff, setShowHandoff] = useState(false);
  const [platform, setPlatform] = useState("LinkedIn");
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    remember(tool.slug);
    track("tool_started", properties(tool));
    setBusy(true); setError(""); setResponse(undefined); setShowHandoff(false);
    try {
      const result = await fetch("/api/tools", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug: tool.slug, url, agent }) });
      const data = await result.json();
      if (!result.ok) throw new Error(data.error);
      setResponse(data);
      track("tool_completed", { ...properties(tool), delivery: data.delivery });
      const field = (name: string) => (data.rows as Row[]).find(row => row.label === name && row.state !== "missing")?.value ?? "";
      setPreview({ title: field(tool.slug === "open-graph-preview" ? "og:title" : "title"), description: field(tool.slug === "open-graph-preview" ? "og:description" : "description"), site: field("og:site_name") || field("Final URL") });
    } catch (failure) { track("tool_failed", properties(tool)); setError(failure instanceof Error ? failure.message : "The check did not finish. Try again."); }
    finally { setBusy(false); }
  }
  const submitted = response?.rows.find(row => row.label === "Submitted URL")?.value;
  return <section className="tool-panel" aria-label={CATEGORY[tool.category]}>
    <form onSubmit={submit} className="tool-fields">
      <label className="tool-field"><strong>Public website URL</strong><input type="text" inputMode="url" required maxLength={2048} placeholder="https://example.com" value={url} onChange={event => setUrl(event.target.value)} /></label>
      {tool.slug === "website-speed-test" && <label className="tool-field"><strong>Device simulation</strong><select value={agent === "desktop" ? "desktop" : "mobile"} onChange={event => setAgent(event.target.value)}><option value="mobile">Mobile</option><option value="desktop">Desktop</option></select></label>}
      {tool.slug === "robots-txt-checker" && <label className="tool-field"><strong>Crawler</strong><select value={agent} onChange={event => setAgent(event.target.value)}>
        {["Googlebot", "Bingbot", "OAI-SearchBot", "GPTBot", "Claude-SearchBot", "ClaudeBot", "PerplexityBot"].map(name => <option key={name}>{name}</option>)}
      </select></label>}
      <div className="tool-actions"><button className="tool-primary" disabled={busy}>{busy ? "Checking…" : "Check website"}</button></div>
    </form>
    <p role="status">{busy ? "Requesting public evidence…" : response ? "Check complete." : ""}</p>
    {error && <p role="alert">{error}</p>}
    {response && <section>
      <h2>Results</h2>
      <p>{response.delivery === "cached" ? "Cached result" : response.delivery === "shared" ? "Shared check" : "Fresh check"}{response.scannedAt ? ` · ${new Date(response.scannedAt).toLocaleString()}` : ""}</p>
      {tool.slug === "meta-tag-checker" && <Preview {...preview} />}
      {tool.slug === "open-graph-preview" && <section>
        <label className="tool-field"><strong>Representative preview</strong><select value={platform} onChange={event => setPlatform(event.target.value)}>{["LinkedIn", "X", "Facebook", "Messaging"].map(name => <option key={name}>{name}</option>)}</select></label>
        <div className={`tool-social tool-social-${platform.toLowerCase()}`}><Preview {...preview} image={response.rows.find(row => row.imagePreview)?.imagePreview} /></div>
        <div className="tool-fields">{(["title", "description", "site"] as const).map(key => <label className="tool-field" key={key}><strong>Preview {key}</strong><input value={preview[key]} maxLength={1000} onChange={event => setPreview(old => ({ ...old, [key]: event.target.value }))} /></label>)}</div>
      </section>}
      <dl className="tool-results">{response.rows.map((row, i) => <div key={i}><dt>{row.label}{row.state === "review" && <small>Review</small>}{row.state === "missing" && <small>Missing</small>}</dt><dd>{row.value || "—"}{tool.slug === "favicon-checker" && row.imagePreview && <PreviewImage image={row.imagePreview} />}</dd></div>)}</dl>
      <Export tool={tool} value={response.rows.map(row => `${row.label}: ${row.value}`).join("\n")} filename={`${tool.slug}.txt`} />
      {submitted && (showHandoff ? <ScanForm initialUrl={submitted} submitLabel="Run full launch scan" /> : <button type="button" className="tool-link" onClick={() => {
        track("tool_cta_clicked", { ...properties(tool), cta: "full-scan" });
        setShowHandoff(true);
      }}>{tool.cta}</button>)}
    </section>}
  </section>;
}

export function FreeTool({ tool }: { tool: Tool }) {
  useEffect(() => { track("tool_view", properties(tool)); }, [tool]);
  if (tool.slug === "website-launch-checklist") return <Checklist tool={tool} />;
  return tool.mode === "local" ? <Generator tool={tool} /> : <Check tool={tool} />;
}
