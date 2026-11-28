import { builderPages, guidePages } from "@/lib/content/organic-content";
import { launchPages } from "@/app/launch-pages";
import { groups } from "@/lib/content/interactive-checklist-groups";
import { SITE_URL } from "@/config/release";

function clean(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

export function GET() {
  const guides = Object.entries(guidePages).map(([slug, page]) => {
    const sections = page.sections.map(([heading, body]) => `  - ${clean(heading)}: ${clean(body)}`).join("\n");
    return `### ${page.title}\nURL: ${SITE_URL}/guides/${slug}\nSummary: ${clean(page.description)} ${clean(page.intro)}\n${sections}`;
  });
  const launchChecklists = Object.entries(launchPages).map(([slug, page]) =>
    `### ${page.title}\nURL: ${SITE_URL}/${slug}\nSummary: ${clean(page.intro)}\nChecks: ${page.steps.map(clean).join("; ")}`,
  );
  const builderChecklists = Object.entries(builderPages).map(([slug, page]) =>
    `### ${page.name} launch checklist\nURL: ${SITE_URL}/for/${slug}\nSummary: ${clean(page.emphasis)}\nChecks: ${page.workflow.map(clean).join("; ")}`,
  );

  const content = [
    "# Ready for Real — Full AI and search reference",
    "> A launch-readiness review for publicly accessible apps and websites. Summaries below are derived from the site's published pages.",
    "## Product facts",
    "Ready for Real reviews observable page and technical signals and provides evidence-backed findings. It does not inspect private source code or backend configuration, certify security, or perform a penetration test. The free report and paid options are described on the live site; pricing and terms can change.",
    `Home: ${SITE_URL}/`,
    `Methodology: ${SITE_URL}/methodology`,
    `Interactive checklist: ${SITE_URL}/checklists`,
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    "## Field guides",
    ...guides,
    "## Launch checklists",
    `### AI app launch checklist\nURL: ${SITE_URL}/checklists\nSummary: Owner checks grouped into ${groups.map(([name]) => clean(name)).join(", ")}.\nChecks: ${groups.flatMap(([name, ...checks]) => checks.map((check) => `${clean(name)} — ${clean(check)}`)).join("; ")}`,
    ...launchChecklists,
    ...builderChecklists,
  ].join("\n\n");

  return new Response(`${content}\n`, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
