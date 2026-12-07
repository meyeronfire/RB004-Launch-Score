import Link from "next/link";

const resources = [
  ["/checklists", "Use the complete launch checklist"],
  ["/methodology", "See how the public scan works"],
  ["/guides/ready-to-launch", "Read the ready-to-launch guide"],
  ["/guides/vibe-coding-checklist", "Review the vibe-coding guide"],
  ["/guides/ai-app-security", "Learn about AI app security checks"],
  ["/guides/launch-lovable-app", "Prepare a Lovable app for launch"],
  ["/guides/bolt-prototype-production", "Move a Bolt prototype toward production"],
  ["/guides/supabase-checklist", "Review Supabase access policies"],
  ["/for/lovable", "Use the Lovable launch workflow"],
  ["/for/bolt", "Use the Bolt launch workflow"],
  ["/for/cursor", "Use the Cursor launch workflow"],
  ["/for/replit", "Use the Replit launch workflow"],
  ["/for/v0", "Use the v0 launch workflow"],
  ["/for/base44", "Use the Base44 launch workflow"],
  ["/tools", "Explore the free launch tools"],
] as const;

export function RelatedLaunchLinks({ matchingBuilder }: { matchingBuilder?: string } = {}) {
  const ordered = matchingBuilder
    ? [...resources].sort(([hrefA], [hrefB]) => {
        const target = `/for/${matchingBuilder}`;
        return Number(hrefB === target) - Number(hrefA === target);
      })
    : resources;

  return (
    <nav aria-label="Related launch resources" className="related-launch-resources">
      <h2>Related launch resources</h2>
      <ul>
        {ordered.map(([href, label]) => (
          <li key={href}><Link href={href}>{label}</Link></li>
        ))}
        <li><Link href="/">Run a free public launch scan</Link></li>
      </ul>
    </nav>
  );
}
