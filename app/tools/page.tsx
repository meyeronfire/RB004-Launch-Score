import { ToolsDirectory } from "@/components/tools-directory";
import { publishedTools } from "@/lib/tools/registry";
import type {Metadata} from "next";import Link from "next/link";
import {ScoreEstimator} from "@/components/score-estimator";
import {ChecklistGenerator} from "@/components/checklist-generator";
const description = "Free tools for AI app launches. Generate metadata, check crawler files, validate JSON, and plan launch tasks in your browser.";
export const metadata:Metadata={title:"Free Launch Tools | Ready for Real",description,alternates:{canonical:"/tools"},robots:{index:process.env.VERCEL_ENV!=="preview",follow:true},openGraph:{title:"Free Launch Tools | Ready for Real",description,url:"/tools",type:"website",images:[{url:"/opengraph-image",width:1200,height:630,alt:"Ready for Real launch readiness check"}]},twitter:{card:"summary_large_image",title:"Free Launch Tools | Ready for Real",description,images:["/opengraph-image"]}};
export default function Tools() {
  return <main className="wrap tool-page">
    <nav aria-label="Breadcrumb"><Link href="/">Home</Link> / <span aria-current="page">Free tools</span></nav>
    <header className="tool-heading"><h1>Free tools for a better launch.</h1><p>Build your launch checklist, generate page metadata, and validate JSON in your browser.</p></header>
    <ToolsDirectory tools={publishedTools()} />
    <section className="tool-context"><h2>Prepare the whole launch</h2><ul>
      <li><Link href="/checklists">Launch checklist library</Link></li>
      <li><Link href="/">Public launch readiness scan</Link></li>
      <li><Link href="/methodology">How Ready for Real measures readiness</Link></li>
    </ul><ScoreEstimator /><ChecklistGenerator /></section>
  </main>;
}
