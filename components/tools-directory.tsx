"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { recentTools } from "./free-tool";
import { CATEGORY, type Tool } from "@/lib/tools/registry";

export function ToolsDirectory({ tools }: { tools: Tool[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [recent, setRecent] = useState<string[]>([]);
  useEffect(() => { setRecent(recentTools()); }, []);
  const visible = tools.filter(tool => (category === "all" || (category === "featured" ? tool.featured : tool.category === category))
    && `${tool.title} ${tool.description} ${CATEGORY[tool.category]}`.toLowerCase().includes(query.trim().toLowerCase()));
  const recentlyUsed = recent.flatMap(slug => tools.find(tool => tool.slug === slug) ?? []);
  return <>
    {recentlyUsed.length > 0 && <section aria-label="Recently used tools"><p>Recently used</p><div className="tool-actions">{recentlyUsed.map(tool => <Link key={tool.slug} href={`/tools/${tool.slug}`}>{tool.title}</Link>)}</div></section>}
    <div className="tool-fields tool-search">
      <label className="tool-field"><strong>Find a tool</strong><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Try metadata or JSON" /></label>
      <label className="tool-field"><strong>Category</strong><select value={category} onChange={event => setCategory(event.target.value)}><option value="all">All tools</option><option value="featured">Featured</option>{Object.entries(CATEGORY).map(([id, label]) => <option value={id} key={id}>{label}</option>)}</select></label>
    </div>
    <p role="status">{visible.length} {visible.length === 1 ? "tool" : "tools"}</p>
    <ul className="tool-directory">{visible.map(tool => <li key={tool.slug}>
      <div><p>{CATEGORY[tool.category]}{tool.featured ? " · Featured" : ""}</p><h2><Link href={`/tools/${tool.slug}`}>{tool.title}</Link></h2></div>
      <p>{tool.description}</p>
    </li>)}</ul>
    {!visible.length && <button type="button" onClick={() => { setQuery(""); setCategory("all"); }}>Clear filters</button>}
  </>;
}
