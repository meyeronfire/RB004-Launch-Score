# Free tools growth engine

Baseline: 161 passed, 6 failed. Loopback bind is denied in this sandbox.

## 1. PRODUCT STRATEGY

Status: In Progress

The directory and full scan handoff are in place. Acquisition and funnel performance require real visitor data.

Ready for Real helps founders, indie developers, AI builders and independent businesses determine whether their websites and applications are ready for real users.

The existing product provides website scanning, launch readiness scoring, actionable findings and a paid one-time upgrade for complete fix prompts and launch checklists.

The new strategy is demand-first organic acquisition.

Build genuinely useful free website tools around existing search demand.

Each free tool should solve a specific problem and provide a natural path into the existing comprehensive Ready for Real scan.

The target audience includes:

- Indie founders
- Vibe coders
- AI app builders
- Web developers
- Designers
- Agencies
- Freelancers
- Website owners
- Small businesses

Do not reposition the core product as a generic SEO checker.

Ready for Real remains a launch readiness platform.

Free tools are the acquisition channel.

The comprehensive launch report and actionable fix prompts are the business.

## 2. NON-NEGOTIABLE RULES

Status: In Progress

Existing routes and Stripe pricing remain on the existing flow. Preview only covers available tools.

- Preserve all existing functionality.
- Preserve the existing $12 one-time payment model.
- Preserve existing Stripe checkout functionality.
- Preserve existing scan scoring and findings.
- Preserve existing reports and paid fix prompts.
- Preserve existing routes and SEO equity.
- Reuse existing scan engines.
- Do not introduce paid APIs without approval.
- Do not introduce additional subscriptions.
- Do not require registration for basic free tools.
- Do not introduce advertising.
- Do not generate fake findings or scores.
- Do not deploy incomplete tools.
- Do not silently skip requirements.
- Do not stop after creating a plan or static UI.

Inspect the repository before making architectural decisions.

Use the current production architecture and established design system.

## 3. IMPLEMENTATION TRACKER

Status: Implemented

This document preserves the complete brief. Status applies to the whole numbered section.

Create a persistent implementation tracker:

`docs/free-tools-growth-engine.md`

Include every requirement from this prompt.

Track each requirement as:

- Pending
- In Progress
- Implemented
- Tested
- Blocked

Update the tracker throughout implementation.

For blocked requirements, document the exact blocker and proposed resolution.

If context or execution limits interrupt implementation, resume from this document.

Do not mark features complete unless they are functional and tested.

## 4. AUDIT THE EXISTING PRODUCT

Status: In Progress

Repository audit covered scan submission, worker/lease storage, Chromium transport, PageSpeed, check scoring, paid flow, share cards, sitemap, robots, and Plausible/Clarity. The current branch has no axe-core or Nu engine dependency. Search Console property data and deployed worker versions were not verified.

Inspect the production website and repository.

Audit:

- Existing landing page
- Scan submission flow
- Scan worker
- Queue architecture
- PostgreSQL integration
- Playwright implementation
- Lighthouse and PageSpeed integration
- axe-core accessibility checks
- HTML validation
- Broken link detection
- SEO checks
- Security checks
- Conversion checks
- Scoring logic
- Finding evidence
- Paid fix prompt generation
- Launch checklist
- Stripe checkout
- Report persistence
- Share cards
- Analytics
- Search Console
- Existing SEO metadata
- Sitemap and robots.txt
- Existing deployment architecture

Verify the actual current implementation.

Do not assume historical features or previous development plans are already deployed.

Reuse reliable existing functionality rather than creating duplicate scanners.

Establish baseline regression tests before making changes.

## 5. FREE TOOLS HUB

Status: Implemented

Search, categories, editorial labels and browser history are implemented. The directory uses editorial rows. Icon system remains pending.

Create or upgrade:

`/tools`

Add a Free Tools navigation item to the public website.

Suggested headline:

Free tools to build better websites.

Suggested supporting copy:

Check your SEO, performance, security and accessibility. Find problems before your users do.

Adapt the copy to the existing Ready for Real brand voice.

Categories:

- Featured
- SEO & Discoverability
- Performance
- Security
- Accessibility
- Developer Utilities
- Launch Readiness
- AI Search & GEO

Features:

- Instant tool search
- Category filters
- Featured tools
- Clear descriptions
- Consistent icons
- Related tools
- Recently used tools stored locally
- Responsive layout
- Excellent mobile experience

Use editorially featured tools until actual usage data supports popularity rankings.

The directory must remain scalable as more tools are introduced.

Do not create a visually cluttered dashboard.

## 6. SHARED TOOL ARCHITECTURE

Status: In Progress

Registry, layouts, metadata, input, findings, copy/export, errors and CTAs are present. Cross-tool coverage and fixtures remain incomplete.

Create a centralized tool registry.

Include:

- Tool ID
- Slug
- Category
- Title
- Description
- Search intent
- Primary keyword
- Secondary keywords
- SEO metadata
- Related tools
- Scan capabilities required
- Execution mode
- Expected execution cost
- Conversion CTA
- Featured status
- Indexing eligibility
- Data source
- Last reviewed date
- Implementation status

Create reusable components for:

- Tool page layouts
- URL input
- Local text inputs
- Scan progress
- Result summaries
- Evidence displays
- Finding cards
- Status indicators
- Copy actions
- Export actions
- Code previews
- Contextual CTAs
- Related tools
- Breadcrumbs
- Loading states
- Error states
- Explanatory content

Reuse existing report and finding components where appropriate.

Do not introduce a separate CMS.

Adding future tools should require minimal duplicated code.

## 7. EXECUTION ARCHITECTURE

Status: In Progress

Tier B now reserves three distributed slots using existing PostgreSQL cooldown rows, with 20 seconds per slot for an 11-second execution deadline. Separate PageSpeed cooldown and daily budgets (250 fresh HTTP, 20 fresh speed runs per rolling day) bound work. Cache and in-flight deduplication are still per instance.

Classify tools by actual execution requirements.

### Tier A — Local utilities

Run entirely in the browser where practical.

Examples:

- Meta tag generator
- Robots.txt generator
- Schema markup generator
- JSON formatter
- Launch checklist
- llms.txt generator

These tools should require no scan worker, external API or database write.

### Tier B — Lightweight website checks

Use a lightweight, secure server-side fetch or existing equivalent infrastructure.

Examples:

- Meta tag checker
- Open Graph checker
- Robots.txt checker
- Sitemap checker
- Canonical checker
- Security headers checker
- Redirect checker
- Favicon checker

Do not launch a full Playwright browser or Lighthouse audit for simple HTTP checks.

### Tier C — Rendered and computationally expensive checks

Use the existing scan queue and worker architecture.

Examples:

- Rendered accessibility checks
- Website speed test
- Broken link checking
- Landing page checks
- Rendered SEO checks

Reuse existing scan engines and cached results.

Avoid running the complete launch audit for every individual free tool.

Implement scoped execution only where supported safely by the existing architecture.

If a scoped execution mode is not currently supported, implement it without compromising the existing full scan.

### Shared execution rules

- Deduplicate equivalent in-flight jobs.
- Cache appropriate public scan results.
- Display cache timestamps.
- Distinguish cached results from fresh results.
- Apply sensible expiration policies.
- Use bounded timeouts.
- Limit redirects and response sizes.
- Avoid unbounded crawling.
- Apply rate limits and concurrency limits.
- Prevent free tools from exhausting paid scan capacity.
- Preserve fair access to the existing comprehensive scan.
- Do not store unnecessary anonymous user data.

Never silently replace real checks with simulated results.

## 8. WEBSITE SEO CHECKER

Status: In Progress

Bounded public HTTP implementation behind the preview flag. Hosted verification and remaining tool-specific features are required before publication.

Create:

`/tools/website-seo-checker`

Analyze the submitted public URL using appropriate existing checks.

Include:

- HTTP status
- Page title
- Meta description
- Canonical URL
- Indexing directives
- H1 and heading structure
- Relevant image alt text findings
- Open Graph metadata
- Structured data detection
- Mobile viewport configuration
- Internal links
- Sitemap and robots references where available

Provide:

- Clear results
- Passed checks
- Detected issues
- Evidence
- Practical explanations
- Scan scope and limitations

Only display an SEO score if it is derived from a documented and deterministic scoring model.

Do not reuse the full launch readiness score as a partial SEO score.

CTA:

SEO is only one part of launch readiness. Run a complete Ready for Real scan.

Pass the submitted URL into the existing full scan flow.

## 9. WEBSITE SPEED TEST

Status: In Progress

Scoped PageSpeed integration with mobile/desktop modes, lab score, LCP, CLS, TBT, FCP, Speed Index and opportunities. Field evidence is separate and optional. Fixture tests pass. Needs staging provider key and hosted execution.

Create:

`/tools/website-speed-test`

Reuse existing Lighthouse or PageSpeed infrastructure.

Features:

- Mobile and desktop modes where supported
- Performance score
- Largest Contentful Paint
- Cumulative Layout Shift
- Total Blocking Time
- First Contentful Paint
- Speed Index
- Available performance opportunities
- Scan timestamp
- Data source

Clearly distinguish:

- Lighthouse lab measurements
- Real-user field data
- Unavailable measurements

Do not label Total Blocking Time as Interaction to Next Paint.

Do not claim field Core Web Vitals are available unless they are actually returned by the provider.

Respect existing API quotas and worker capacity.

Cache suitable results.

Do not introduce paid PageSpeed infrastructure.

CTA:

Performance matters, but is your website ready to launch? Run the full audit.

## 10. META TAG CHECKER

Status: In Progress

Bounded public HTTP implementation behind the preview flag. Hosted verification and remaining tool-specific features are required before publication.

Create:

`/tools/meta-tag-checker`

Check:

- Title
- Meta description
- Robots metadata
- Canonical URL
- Viewport
- Open Graph tags
- Social sharing metadata

Provide:

- Extracted values
- Missing tags
- Duplicate tags
- Relevant warnings
- Approximate search snippet preview

Clearly explain that search engines may rewrite titles and descriptions.

Do not treat character count recommendations as absolute ranking rules.

Link to the Meta Tag Generator.

## 11. OPEN GRAPH PREVIEW

Status: In Progress

Bounded public HTTP implementation behind the preview flag. Hosted verification and remaining tool-specific features are required before publication.

Create:

`/tools/open-graph-preview`

Features:

- URL input
- Open Graph metadata extraction
- Social sharing image
- Title
- Description
- Site name
- Image dimensions where safely available
- Missing metadata warnings
- Manual preview editing
- Approximate social preview layouts

Support representative previews for:

- LinkedIn
- X
- Facebook
- Messaging applications

Do not claim pixel-perfect reproduction of third-party platforms.

Do not use third-party logos in a misleading manner.

Provide practical improvement recommendations.

## 12. BROKEN LINK CHECKER

Status: In Progress

Scoped bounded HTML link check attempts up to five internal and three external links with two concurrent probes. HTTP 404/410 are confirmed broken; blocked, rate-limited and unverified outcomes remain inconclusive. Controlled transport fixtures pass.

Create:

`/tools/broken-link-checker`

Reuse the existing link checking engine.

Features:

- Extract links from the submitted page
- Resolve relative URLs
- Identify internal and external links
- Check supported HTTP links
- Report broken links
- Report redirects
- Report timeouts
- Show source URL and destination
- Provide copyable results

Distinguish confirmed broken links from blocked, rate-limited or inconclusive checks.

Do not treat every HTTP 403 as a broken link.

Start with a bounded single-page check.

Do not provide unlimited recursive crawling.

Display the actual number of links checked and any configured limits.

CTA:

Find more launch-blocking issues with a complete website audit.

## 13. SECURITY HEADERS CHECKER

Status: In Progress

Bounded public HTTP implementation behind the preview flag. Hosted verification and remaining tool-specific features are required before publication.

Create:

`/tools/security-headers-checker`

Check applicable headers including:

- Content-Security-Policy
- Strict-Transport-Security
- X-Content-Type-Options
- Referrer-Policy
- Permissions-Policy
- Frame protection
- Relevant cross-origin policies

Display actual header values.

Explain missing or potentially weak configurations.

Consider website context.

Do not automatically classify every absent optional header as a critical vulnerability.

Do not claim that a website is secure based solely on header checks.

Do not perform intrusive security testing.

CTA:

Security headers are only one part of website safety. Run a complete launch readiness scan.

## 14. SSL CERTIFICATE CHECKER

Status: In Progress

Scoped certificate inspection uses the existing DNS-pinned HTTPS transport, explicitly verifies the TLS chain and hostname, and never retries insecurely. Missing certificate evidence is explicit. Hosted certificate handshakes and invalid-chain cases remain to be verified.

Create:

`/tools/ssl-certificate-checker`

Where supported by the deployment architecture, inspect:

- HTTPS availability
- Certificate validity
- Expiration date
- Issuer
- Hostname matching
- Certificate chain validation
- HTTP-to-HTTPS redirects

Use appropriate existing Node or worker capabilities.

Apply the same public-network restrictions as other URL-based tools.

Clearly distinguish certificate inspection from general HTTPS availability checks.

Do not invent certificate details if the deployment environment cannot retrieve them.

Provide useful explanations and expiration information.

## 15. WEBSITE ACCESSIBILITY CHECKER

Status: Blocked

The earlier feat/multi-engine-scanner branch contains axe-core 4.14.1 code that runs in an isolated CDP world, separate from page scripts. Current release branch does not include that engine or a dedicated scoped worker queue. No isolated Linux staging worker is configured. An isolated worker and a tested scoped queue are required to restore the engine safely.

Create:

`/tools/website-accessibility-checker`

Reuse the existing axe-core rendered accessibility engine.

Features:

- Rendered page analysis
- Detected accessibility violations
- Impact levels
- Rule IDs
- Relevant WCAG references
- Affected elements
- Selectors
- Evidence
- Practical explanations

Clearly state that automated testing cannot establish full WCAG compliance.

Do not label a website fully accessible based on automated results.

Preserve existing engine provenance and evidence.

CTA:

Check accessibility alongside SEO, performance, security and launch readiness.

## 16. ROBOTS.TXT CHECKER

Status: In Progress

Bounded public HTTP implementation behind the preview flag. Hosted verification and remaining tool-specific features are required before publication.

Create:

`/tools/robots-txt-checker`

Features:

- Fetch the site's robots.txt
- Display raw contents
- Parse user-agent groups
- Display allow and disallow rules
- Detect sitemap references
- Identify relevant syntax problems
- Test a submitted path against selected crawler rules where supported
- Explain crawl restrictions

Distinguish crawl permission from indexing permission.

Do not claim that robots.txt guarantees a page will be excluded from search results.

Include relevant search and AI crawler checks.

Link to the Robots.txt Generator.

## 17. SITEMAP CHECKER

Status: In Progress

Bounded public HTTP implementation behind the preview flag. Hosted verification and remaining tool-specific features are required before publication.

Create:

`/tools/sitemap-checker`

Features:

- Discover sitemap references
- Support direct sitemap URL input
- Parse XML sitemaps
- Recognize sitemap indexes
- Validate relevant XML structure
- Count discovered URLs
- Identify duplicate entries
- Detect malformed URLs
- Display lastmod values where present
- Perform bounded URL validation where supported

Use secure XML parsing.

Prevent external entity resolution and unsafe expansion.

Limit response sizes, decompression sizes, nested sitemap depth and total URLs processed.

Do not claim every discovered URL was checked unless it actually was.

## 18. WEBSITE LAUNCH CHECKLIST

Status: Tested

Thirteen interactive tasks, local progress, reset, print and Markdown export.

Create:

`/tools/website-launch-checklist`

Build a genuinely useful interactive checklist.

Categories:

- Core functionality
- Mobile experience
- SEO
- Performance
- Accessibility
- Security
- Authentication
- Payments
- Legal and privacy
- Analytics
- Error handling
- Deployment
- Monitoring

Features:

- Interactive checkboxes
- Progress tracking
- Local persistence
- Reset
- Printable version
- Export where practical
- Helpful explanations

This is a generic free checklist.

Preserve the value of the existing paid personalized launch checklist.

The paid checklist should remain specific to the actual scanned website and its findings.

CTA:

Stop guessing. Scan your actual website and get a personalized launch readiness report.

## 19. LANDING PAGE CHECKER

Status: In Progress

Bounded public HTTP implementation behind the preview flag. Hosted verification and remaining tool-specific features are required before publication.

Create:

`/tools/landing-page-checker`

Reuse existing conversion and launch readiness checks where applicable.

Analyze observable signals including:

- Main heading
- Primary CTA presence
- Broken CTA destinations
- Relevant form issues
- Mobile viewport
- Heading structure
- Basic content structure
- Performance signals where available
- Accessibility issues affecting interaction

Distinguish objective findings from heuristic recommendations.

Do not invent conversion rates.

Do not claim to know how well a landing page converts without actual analytics.

Avoid unnecessary AI API calls.

If subjective design analysis is unavailable, clearly describe the scope as technical landing page readiness.

## 20. ROBOTS.TXT GENERATOR

Status: Tested

Local multi-group generator, URL/path validation, copy and download.

Create:

`/tools/robots-txt-generator`

Features:

- User-agent selection
- Allow and disallow paths
- Sitemap URL
- Multiple crawler groups
- Generated robots.txt preview
- Copy
- Download
- Validation
- Clear explanations

Use safe defaults.

Do not block important public website content by default.

Include relevant crawler choices while distinguishing search indexing, AI search retrieval and model training where documented.

Do not invent crawler names or unsupported directives.

Run locally.

## 21. META TAG GENERATOR

Status: Implemented

The generator now shows both search and social text previews with an optional local raster file. The raster file never leaves the browser. The hosted check must verify the generated page and robots metadata.

Create:

`/tools/meta-tag-generator`

Inputs:

- Page title
- Description
- Canonical URL
- Site name
- Social sharing image URL
- Page type
- Indexing preferences

Outputs:

- HTML metadata
- Open Graph tags
- Relevant social metadata
- Copyable code
- Approximate search preview
- Approximate social preview

Escape generated HTML correctly.

Do not execute user-supplied markup.

Run locally.

## 22. SCHEMA MARKUP GENERATOR

Status: Tested

Eight schema types, breadcrumb items, author field, validation, escaped JSON-LD script generation, copy and download. Rich-result eligibility is not inferred.

Create:

`/tools/schema-markup-generator`

Support useful schema types including:

- Organization
- WebSite
- WebApplication
- SoftwareApplication
- Product
- Article
- BreadcrumbList
- LocalBusiness where appropriate

Features:

- Structured form inputs
- Valid JSON-LD generation
- Copy
- Download
- Validation
- Clear field descriptions

Do not generate fake reviews, ratings, prices or availability.

Do not claim structured data guarantees rich search results.

Explain relevant eligibility limitations.

Run locally.

## 23. CANONICAL URL CHECKER

Status: In Progress

Bounded public HTTP implementation behind the preview flag. Hosted verification and remaining tool-specific features are required before publication.

Create:

`/tools/canonical-url-checker`

Check:

- Submitted URL
- Final URL after redirects
- Declared canonical URL
- Multiple canonical declarations
- Relative canonical references
- Canonical target status where safely available
- Relevant inconsistencies

Explain that a declared canonical is a signal, not a guaranteed search engine decision.

Do not claim to know Google's selected canonical without verified Search Console data.

## 24. REDIRECT CHECKER

Status: In Progress

Bounded public HTTP implementation behind the preview flag. Hosted verification and remaining tool-specific features are required before publication.

Create:

`/tools/redirect-checker`

Features:

- HTTP redirect chain
- Status codes
- Destination URLs
- Final destination
- Redirect count
- Redirect loops
- HTTP-to-HTTPS behavior
- Permanent versus temporary redirects

Apply SSRF protection to every redirect hop.

Limit redirect depth.

Clearly distinguish HTTP redirects from client-side redirects.

Only report client-side redirects if actually inspected.

## 25. FAVICON CHECKER

Status: In Progress

Bounded public HTTP implementation behind the preview flag. Hosted verification and remaining tool-specific features are required before publication.

Create:

`/tools/favicon-checker`

Check:

- Declared favicon references
- Default favicon location where appropriate
- Apple touch icons
- Manifest references
- Available icon dimensions and formats
- Broken icon references

Display safe previews where supported.

Do not execute SVG or other active content from untrusted websites in the application origin.

Provide practical recommendations.

## 26. HEADING STRUCTURE CHECKER

Status: In Progress

Bounded public HTTP implementation behind the preview flag. Hosted verification and remaining tool-specific features are required before publication.

Create:

`/tools/heading-structure-checker`

Features:

- Extract H1–H6 headings
- Visual heading hierarchy
- Missing or empty headings
- Relevant skipped levels
- Duplicate headings where useful
- Copyable outline

Avoid treating multiple H1 elements as an automatic SEO penalty.

Explain accessibility and semantic structure implications accurately.

## 27. AI SEARCH READINESS CHECKER

Status: In Progress

Bounded public HTTP implementation behind the preview flag. Hosted verification and remaining tool-specific features are required before publication.

Create:

`/tools/ai-search-readiness-checker`

This tool targets GEO, AI discoverability and AI-assisted search.

Analyze observable technical signals:

- Public crawlability
- Robots directives
- Relevant AI search crawler permissions
- Server-rendered or crawlable content
- Canonical URL
- Structured data
- Clear page title
- Meaningful headings
- Organization and author information where present
- Contact and about information where observable
- Sitemap availability
- llms.txt availability where relevant

Clearly distinguish:

- Verified technical findings
- General recommendations
- Signals with uncertain impact

Do not claim to measure actual visibility inside ChatGPT, Gemini, Claude or Perplexity.

Do not claim that a website will be cited by AI systems.

Do not invent GEO ranking factors.

Do not treat llms.txt as mandatory.

If an overall readiness score is introduced, document the methodology and explicitly label it as a technical heuristic rather than a measured AI ranking.

CTA:

Make your website technically ready for search engines, AI discovery and real users.

## 28. LLMS.TXT GENERATOR

Status: Tested

Local Markdown generator uses the documented llms.txt structure with named sections, copy and download.

Create:

`/tools/llms-txt-generator`

Features:

- Website name
- Short description
- Important pages
- Documentation links
- Product links
- Optional sections
- Markdown preview
- Copy
- Download

Follow the current documented llms.txt proposal.

Explain that adoption varies and that the file does not guarantee AI indexing, citation or ranking.

Do not automatically publish generated files to external websites.

Run locally.

## 29. JSON FORMATTER & VALIDATOR

Status: Tested

Local JSON validation, indentation, minification, copy and download.

Create:

`/tools/json-formatter`

Features:

- Paste JSON
- Format
- Minify
- Validate
- Syntax errors
- Configurable indentation
- Copy
- Download

Run entirely locally.

Do not send pasted JSON to analytics or external services.

This is a lower-priority acquisition tool.

Do not let generic developer utilities distract from the core launch readiness positioning.

## 30. FINDINGS AND SCORE INTEGRITY

Status: In Progress

Partial tools report observed evidence and scope without adding scores. Missing related engine measurements remain open.

Preserve the existing full launch readiness scoring system.

All partial tools must accurately represent their own scope.

Requirements:

- Deterministic calculations where applicable.
- Real findings only.
- Evidence for detected issues.
- Engine attribution.
- Rule identifiers where available.
- Actual scan timestamps.
- Clear scan limitations.
- Explicit unavailable states.
- No fabricated results.
- No artificial urgency.
- No inflated issue counts.
- No duplicate penalties.
- No misleading security or accessibility certifications.

If an engine fails, display that it was unavailable.

Do not convert unavailable checks into passes.

Do not use a partial tool score as a substitute for the comprehensive launch readiness score.

## 31. MONETIZATION STRATEGY

Status: In Progress

Existing scan and checkout paths reused. HTTP results can prefill the existing form after a user action. No new purchase path.

Preserve the existing one-time $12 paid upgrade.

Do not introduce a new pricing model.

Do not require payment for basic free tool results.

The conversion funnel is:

Free individual tool → Free comprehensive scan → Existing paid personalized fix prompts and launch checklist.

### Contextual CTAs

Examples:

SEO Checker:

Your SEO is only one part of launch readiness. Check the rest of your website.

Security Headers Checker:

Find security, accessibility and performance issues before your users do.

Accessibility Checker:

Get a complete picture of your website's launch readiness.

Launch Checklist:

Turn this generic checklist into a personalized action plan for your actual website.

### Full scan handoff

Allow users to continue into the existing full scan with their submitted URL.

Reuse valid existing scan data where technically safe.

Do not require users to re-enter the same URL unnecessarily.

Do not automatically launch expensive scans without a clear user action.

Preserve existing checkout, reports, payment verification and paid entitlements.

### Paid product differentiation

The existing paid report should continue to provide value through:

- Comprehensive findings
- Website-specific evidence
- Complete actionable fix prompts
- Prioritized recommendations
- Personalized launch checklist
- Existing export functionality

Do not artificially degrade free individual tools to create an upsell.

Do not give generic free tools access to existing paid report content.

### Future monetization

Prepare optional architecture for future partner placements or advanced tools only where minimal and appropriate.

Do not implement speculative checkout flows.

Do not add affiliate links without approval.

No display ads.

No AdSense.

No additional subscriptions.

## 32. SEO ARCHITECTURE

Status: In Progress

Functional local pages have canonical, metadata, OG, schema, breadcrumbs and sitemap entries. Preview noindex and crawlable HTML require live verification. HTTP tool landings remain noindex when enabled.

Every indexable tool page must include:

- Unique title
- Unique meta description
- Appropriate H1
- Self-referencing canonical
- Open Graph metadata
- Relevant social sharing metadata
- Breadcrumbs
- Useful explanatory content
- Accurate examples
- Related tools
- Relevant internal links
- Appropriate structured data
- Sitemap inclusion

Important content must be available in crawlable HTML.

The functional tool should appear above lengthy explanatory content.

Avoid:

- Keyword stuffing
- Generic AI-generated articles
- Thin programmatic SEO pages
- Duplicate pages
- Fake testimonials
- Fake ratings
- Excessive FAQs
- Doorway pages
- Automatically generated pages for every scanned domain

### Critical indexing rule

User-submitted scan results must not automatically become indexable public SEO pages.

Preserve existing sharing and report privacy behavior.

Do not expose scanned URLs, reports or sensitive findings in search results without an appropriate explicit publishing mechanism.

Index the actual tool landing pages, not arbitrary scan result combinations.

### Internal linking

Create topical clusters around:

- Website SEO
- Performance
- Security
- Accessibility
- Developer utilities
- AI search readiness
- Website launch readiness

Link relevant tools to each other and to the existing comprehensive scan.

Preserve existing SEO equity.

## 33. GEO FOR READY FOR REAL ITSELF

Status: In Progress

Existing sitemap, robots, organization schema and llms.txt retained. Official llms.txt proposal, Google robots docs and MDN CSP docs referenced in relevant tools. Search Console and crawler-by-crawler policy remain pending.

Improve the technical discoverability of Ready for Real in traditional and AI-assisted search.

Review:

- robots.txt
- Relevant search crawler access
- Relevant AI search crawler access
- Existing privacy and training policies
- Server-rendered content
- Structured data
- Sitemap
- Organization information
- Product descriptions
- Pricing accuracy
- Clear explanations of scan methodology
- Sources for technical checks

Review or optionally add an accurate llms.txt for Ready for Real.

Do not treat it as a guaranteed ranking mechanism.

Create concise, useful and citation-friendly explanations.

Where relevant, reference authoritative documentation such as:

- Google Search Central
- web.dev
- W3C
- WCAG
- MDN
- OWASP
- Lighthouse documentation
- axe-core documentation
- Schema.org

Verify actual sources.

Do not invent citations.

Do not introduce mass-generated SEO articles.

## 34. KEYWORD OPPORTUNITY DATA

Status: In Progress

Registry has intent and keyword fields. Search volume, difficulty, CPC and opportunity scores are unknown.

Prepare the tool registry for demand-first development.

Optional fields:

- Primary keyword
- Secondary keywords
- Target country
- Target language
- Search intent
- Monthly search volume
- Keyword difficulty
- CPC
- Data source
- Collection date
- Opportunity score

Unknown values must remain unknown.

Do not fabricate SEO metrics.

Do not introduce paid keyword research APIs.

Do not block implementation on unavailable keyword data.

Use actual Search Console performance to inform future tool development.

## 35. ANALYTICS AND CONVERSION ATTRIBUTION

Status: In Progress

Tool-origin attribution uses known registry routes, respects browser DNT/GPC, and survives through the existing scan ID, checkout metadata and verified purchase event. Only registry data is attached to tool purchases. Verified purchase analytics test passes locally. Stripe test credentials and a separate staging DB are absent.

Reuse existing analytics infrastructure.

Implement privacy-conscious events where supported:

- tool_view
- tool_started
- tool_completed
- tool_failed
- tool_result_copied
- tool_exported
- related_tool_clicked
- tool_cta_clicked
- full_scan_started_from_tool
- full_scan_completed_from_tool
- paid_report_checkout_started
- paid_report_purchase_completed

Include:

- Tool slug
- Tool category
- Execution tier
- Entry page
- CTA identifier
- Attribution source

Do not send:

- Raw HTML
- Submitted private content
- Sensitive URLs or query parameters
- Credentials
- Pasted JSON
- Security findings containing sensitive information
- Personal information

Respect existing consent mechanisms.

Preserve attribution through the existing scan and checkout flow where appropriate.

Attribution failures must never block scanning or payment.

Verify paid conversions through existing trusted payment confirmation logic.

Do not rely exclusively on a client-side success event.

Avoid double counting.

Prepare metrics for:

- Tool visitors
- Tool completion rate
- Full scan conversion rate
- Paid report conversion rate
- Attributed revenue
- Revenue per 1,000 tool visitors
- Execution cost per tool
- Cache hit rate
- Worker utilization

Use real data only.

## 36. LEO COMMAND CENTER INTEGRATION

Status: Implemented

See the aggregate integration contract below. No separate dashboard or cross-repository changes.

Regular Basis has an internal command center called Leo.

Prepare a documented integration contract for aggregated metrics.

Include:

- Tool inventory
- Published routes
- Indexing eligibility
- Search impressions
- Search clicks
- Organic traffic
- Tool usage
- Full scan conversions
- Paid report conversions
- Attributed revenue
- Worker health
- Queue depth
- Scan duration
- API health
- Error rates
- Estimated execution costs

Use existing authenticated reporting infrastructure where available.

Do not build another standalone dashboard unnecessarily.

Do not expose privileged credentials or private scan data.

If Leo is maintained in another repository, document the integration contract rather than making unauthorized cross-repository changes.

## 37. SECURITY — CRITICAL

Status: In Progress

Remote routes reject production enablement, require a database in hosted preview, apply three distributed slots, per-network limits, global budgets, and use the shared IP-pinned transport with explicit TLS verification and bounded bodies/time. Preview database, limiter configuration and hosted network validation are absent.

Public URL scanning creates a significant attack surface.

Audit existing SSRF protection before exposing additional scanning endpoints.

Enforce public-network-only access.

Reject:

- localhost
- Loopback addresses
- Private network addresses
- Link-local addresses
- Cloud metadata endpoints
- Reserved and non-public address ranges
- Unsupported protocols
- URLs containing embedded credentials

Handle IPv4, IPv6 and alternative address representations.

Validate resolved addresses.

Protect against DNS rebinding.

Validate every redirect destination.

Apply equivalent protections to:

- Browser navigations
- Browser subresource requests
- WebSocket requests
- External link checks
- Image fetches
- Sitemap fetching
- Certificate checks
- Robots.txt requests

Use network-level egress restrictions where available.

Do not rely solely on initial URL validation.

Preserve Chromium sandboxing and worker isolation.

Never disable the browser sandbox as a shortcut.

Apply:

- Request timeouts
- Response size limits
- Concurrency limits
- Queue limits
- Rate limits
- Resource usage limits
- Safe error handling

Do not execute untrusted page scripts in the Ready for Real application origin.

Treat fetched website content as untrusted.

Prevent XSS in report rendering, code previews and extracted metadata.

Do not perform intrusive vulnerability exploitation.

Do not expose secrets, internal network details or privileged endpoints.

Do not ship new remote-fetching tools until the shared security boundary is verified.

## 38. COST CONTROL

Status: In Progress

No new provider service. Local input execution stays in the browser. Cached and in-flight results use bounded in-memory storage, and fresh HTTP and speed runs consume distinct shared budgets. Hosted costs remain unmeasured.

The free tools must not create uncontrolled infrastructure expenses.

Reuse existing infrastructure.

Prefer local processing.

Prefer lightweight HTTP checks over browser execution.

Reuse cached results.

Avoid duplicate scans.

Preserve existing PageSpeed API quotas.

Avoid paid third-party APIs.

Apply stricter resource limits to expensive anonymous tools where necessary.

Document:

- Execution requirements per tool
- Expected resource usage
- External API dependencies
- Cache strategy
- Rate limits
- Worker capacity considerations
- Potential incremental costs

Do not claim remote website scanning has zero operating costs.

The goal is no additional paid subscriptions and minimal incremental operating expenses.

## 39. DESIGN DIRECTION

Status: In Progress

Existing typography and color tokens. Responsive editorial layout. Browser review is required.

Follow the existing Ready for Real design system.

Premium.

Technical.

Minimal.

Confident.

Developer-friendly.

Each tool should feel like a small standalone professional product.

Prioritize:

- High-quality typography
- Clear URL input
- Immediate understanding
- Large readable results
- Useful evidence
- Consistent severity indicators
- Refined spacing
- Thoughtful micro-interactions
- Mobile usability
- Keyboard accessibility
- Fast loading
- Clear errors

Reuse existing score and finding components.

Do not introduce unrelated visual styles.

Do not turn the site into a generic SaaS dashboard.

Do not redesign the main landing page unnecessarily.

Preserve existing product positioning and conversion flow.

## 40. TESTING

Status: In Progress

Existing regression suite and new generator, parser, URL filtering, route and cache fixtures. Full hosted engine and payment tests remain open.

Add automated tests covering:

### Existing product

- Full scan submission
- Scan queue
- Worker execution
- Existing scoring
- Existing findings
- Existing reports
- Existing paid fix prompts
- Existing checkout
- Existing payment verification
- Existing entitlements

### New tools

- Valid URL inputs
- Invalid URL inputs
- HTTP errors
- Missing metadata
- Malformed HTML
- Malformed XML
- Missing certificates
- Redirect chains
- Redirect loops
- Blocked links
- Unavailable engines
- Cache behavior
- Calculation and parsing accuracy
- Local generators
- JSON validation
- Copy and export functionality

### Security

- SSRF protection
- Private network blocking
- IPv6 handling
- Alternative IP representations
- DNS rebinding protections
- Redirect destination validation
- Browser subresource restrictions
- Response size limits
- Rate limits
- Queue exhaustion protections
- Untrusted HTML rendering
- XML parser safety

### Growth

- Tool-to-scan handoff
- Attribution persistence
- Paid conversion attribution
- Analytics consent
- No duplicate payment events
- Attribution failures do not block checkout

### SEO and UI

- Canonical URLs
- Sitemap inclusion
- Production indexing rules
- Preview noindex
- Metadata
- Crawlable HTML
- Mobile responsiveness
- Keyboard accessibility
- Error states
- Loading states

Use controlled fixtures and safe test infrastructure for security testing.

Do not run intrusive tests against unrelated third-party websites.

Manually verify representative tools in a deployed preview.

Capture desktop and mobile screenshots.

Do not mark tools complete based only on successful compilation.

## 41. EXECUTION PHASES

Status: In Progress

Phase 1 local foundation is implemented. Phase 2 scoped engines remain open. Phase 3 and 4 are partial. Phase 5 is in progress.

### Phase 0 — Audit and safety foundation

- Inspect repository.
- Inspect existing production functionality.
- Create implementation tracker.
- Establish baseline tests.
- Audit shared scan engines.
- Audit SSRF and worker isolation.
- Identify execution tiers and cost controls.

### Phase 1 — Shared foundation and core tools

- Tools hub
- Tool registry
- Shared components
- Website SEO Checker
- Meta Tag Checker
- Open Graph Preview
- Security Headers Checker
- Robots.txt Checker
- Sitemap Checker
- Website Launch Checklist
- SEO foundations
- Full scan handoff

### Phase 2 — Advanced scan tools

- Website Speed Test
- Broken Link Checker
- SSL Certificate Checker
- Website Accessibility Checker
- Landing Page Checker
- Scoped scan execution
- Caching and resource controls

### Phase 3 — Generators and additional tools

- Robots.txt Generator
- Meta Tag Generator
- Schema Markup Generator
- Canonical URL Checker
- Redirect Checker
- Favicon Checker
- Heading Structure Checker
- AI Search Readiness Checker
- llms.txt Generator
- JSON Formatter

### Phase 4 — Growth infrastructure

- Conversion tracking
- Paid report attribution
- SEO opportunity data
- GEO improvements
- Search Console compatibility
- Leo integration contract

### Phase 5 — Quality assurance

- Full regression testing
- Security review
- Cost review
- Performance review
- SEO review
- Desktop and mobile verification
- Production readiness report

Complete all phases in logical, tested increments.

Do not interpret the phases as optional alternatives.

If blocked by security, infrastructure or context limitations, document the exact remaining work.

Do not expose unsafe or unfinished tools.

## 42. DEPLOYMENT

Status: Release 1 Tested; Release 2 Blocked on isolated staging

Release 1 (six browser-only tools and the hub) was merged and deployed with the owner's explicit approval. Release 2 remains on the preview branch with remote execution disabled and requires separate approval before production.

Follow the existing repository workflow.

Use a branch and preview or staging environment.

Do not modify production Stripe configuration.

Do not introduce production database changes without reviewing migration safety.

Run relevant tests and builds.

Verify the actual deployed preview.

Preserve preview-level noindex.

Release 2 production deployment requires separate explicit approval after hosted security, cost and conversion verification.

After production approval:

- Verify live routes.
- Verify sitemap.
- Verify canonical URLs.
- Verify production indexing eligibility.
- Verify robots.txt.
- Verify real scan execution.
- Verify existing paid checkout behavior where safe.
- Provide the list of indexable tool URLs for Search Console.

## 43. FINAL IMPLEMENTATION REPORT

Status: In Progress

Use this section breakdown and verification notes.

Provide:

- Existing functionality preserved
- Existing engines reused
- New tools implemented
- New routes
- Indexable routes
- Shared components
- Execution tiers
- Cache behavior
- Security protections
- Worker resource controls
- SEO improvements
- GEO improvements
- Analytics events
- Full scan conversion flows
- Paid report attribution
- Leo integration readiness
- Search Console readiness
- Desktop screenshots
- Mobile screenshots
- Tests passed
- Existing baseline failures
- Estimated operating costs
- Remaining blockers
- Preview URL

Include the completed implementation tracker.

Clearly distinguish:

- Fully implemented and tested
- Implemented but not verified
- Prepared for future integration
- Blocked
- Not implemented

Do not report planned functionality as completed.

## FINAL OBJECTIVE

Turn Ready for Real into a sustainable organic acquisition engine for founders and website owners.

Every free tool must solve a real problem.

Every finding must be based on actual evidence.

Every relevant tool should lead naturally into the comprehensive launch readiness scan.

Preserve the existing $12 one-time purchase.

Keep operating costs controlled.

No unnecessary subscriptions.

No additional domains.

No aggressive advertising.

No compromise on security.

Build useful products first.

SEO amplifies their value.

Free tools attract users.

Comprehensive launch readiness turns them into customers.
## Leo aggregate integration contract

Use an authenticated internal consumer, scoped to read aggregate counts and optionally rotated via an existing service identity. Do not serve this data from the public tools endpoint or reuse the operator cookie as a service secret.

- Grain: UTC date, tool slug, optional execution tier and search country. Allow filtering by bounded inclusive date range.
- Registry: tool ID, title, category, route, indexing eligibility and last review date.
- Search Console: impressions and clicks by canonical landing route. Report organic arrivals separately from Plausible. Link metrics only by route and day.
- Funnel: tool views, starts, completions, failures, full scan starts/completions, verified paid conversions and USD revenue. Deduplicate payments by verified purchase ID before aggregating. Use checkout source metadata where present and keep unattributed revenue separate.
- Operations: queue depth, oldest queued age, worker heartbeat age, scan duration p50/p95, provider success/error rates, cache hits, and estimated costs grouped by date and execution tier. Read from existing stores or provider telemetry. Never return individual URLs, report IDs, raw errors or prompts.
- Version the response. Include as-of timestamp, source, units, and freshness per metric. Return null for unavailable data and zero only for observed zero. The contract is documented; a service endpoint and Leo consumer are pending.

## Verification notes

- The six local pages can be exercised without production services.
- Remote preview requires `FREE_TOOLS_HTTP_ENABLED=1`, a trusted client-IP header and a staging PostgreSQL instance for hosted rate limits. Leave the flag unset on production. No schema migration was introduced.
- Current HTTP gaps: hosted security/rate-limit verification is still pending. The implementation now includes bounded raster previews/dimensions, manifest-declared favicon inspection, canonical destination status, and a shared PostgreSQL admission path, but these have not passed hosted staging verification. Rendered conversion/accessibility evidence remains unavailable in the HTTP-only checker set. The sitemap tool checks at most 500 entries and does not follow nested indexes.
- Cost: local computation adds no tool-run server usage. HTTP cost is unmeasured and depends on requests, duration and PostgreSQL rate-limit traffic. No new provider spend is configured.

### Verification on 1 December 2026

- Preview: https://rb004-r32w0eec4-monetenmeyer-8586s-projects.vercel.app/tools
- Runtime revision: `1e51c724ab8bccae9269e16f61ab87a353b0547d`, based on production main `a2a9caf78a9d970b32d5d7a5a6764df17ef43271`. Earlier uncommitted scanner, admin and hero-image changes were excluded.
- Production build and TypeScript passed. Full regression suite passed 179/179 once the six loopback fixtures could bind. Twelve new tests cover registry, local generation, URL admission, parsing, XML DTD rejection, in-flight deduplication and cache response labels.
- Hosted response checks: directory, JSON formatter, checklist and sitemap returned HTTP 200. Preview returned `X-Robots-Tag: noindex`. Directory and checked tool pages use production canonicals. The unimplemented speed route returned HTTP 404. 
- Local Chrome: directory live search, JSON formatting and error output, clipboard copy, download filename, checklist persistence/reset, and 390px mobile overflow check passed. Screenshots: free-tools-desktop.png and free-tools-mobile.png in the session visualization directory.
- Six local routes in the sitemap: website-launch-checklist, robots-txt-generator, meta-tag-generator, schema-markup-generator, llms-txt-generator and json-formatter. No tool-result pages are generated.
- Remaining release work: validate remote egress and global admission against staging infrastructure; finish HTTP feature gaps; implement scoped speed/link/SSL/accessibility tools; verify consent, full scan and payment attribution end to end; connect authenticated Search Console and Leo feeds. No production deployment or real payment was triggered.


## Continuation readiness report

- New HTTP implementation: original HTML destination resolution, a bounded broken-link sample, canonical destination status, robots syntax hints, bounded same-origin sitemap URL checks, HTTP redirect chain and loop detection, raster image dimensions and preview, headings repeated-text evidence, HTML landing-page action and form signals, GEO about/contact evidence, and HTTPS certificate evidence. These routes are disabled until staging verifies transport and limits.
- Image delivery: only validated raster formats (PNG, JPEG, WebP, GIF) can be shown as returned image data, at most 128 KB per fetch and 4 MP per preview. SVG is reported without an inline preview. Favicon manifest parsing, rendered landing checks, robots group presentation by group, and larger asset preview support remain incomplete.
- Speed is a scoped single PageSpeed call per device choice, with no full scan jobs. The hard limit is one provider start per five minutes and 20 fresh runs per rolling day. Google API results are interpreted as lab and optional URL-level field data. Reference: https://developers.google.com/speed/docs/insights/v5/reference/pagespeedapi/runpagespeed
- Verified Vercel environment assignments: DATABASE_URL, RATE_LIMIT_SALT, PAGESPEED_API_KEY and the Stripe secret, price and webhook settings are production-only. None are configured for this preview branch. Keep HTTP and speed disabled in hosted preview until staging counterparts exist. No production secret or infrastructure was reused.
- Costs: no new subscriptions or unit cost assumption. Local computation produces no requests for generating the result. A fresh HTTP check has at most 60 shared transport attempts, 4 robots origins, an 11-second deadline and bounded payloads. Hosted billing and provider latency require measurement. The speed path consumes up to one provider request per fresh admitted run.
- Leo contract remains available above. Search Console/Leo credentials, authenticated collector and verified tool aggregate rollups remain pending.

### Continuation verification on 1 December 2026

- Hosted preview for e9a77cd: https://rb004-o7bj6lrri-monetenmeyer-8586s-projects.vercel.app/tools
- Vercel build READY. Hub, Meta Tag Generator and sitemap returned HTTP 200 with preview noindex. The hub and generator use production canonicals. The sitemap lists exactly six tool landing pages. SEO and Speed routes returned 404 while remote execution is disabled.
- Full regression suite: 186/186 passed, including controlled transport, parser, cache, PageSpeed parsing and verified purchase telemetry tests. TypeScript passed.
- The Meta Tag Generator was run locally in Chrome at 1440px and 390px. Keyboard submission, metadata generation and decoded local image preview passed without horizontal overflow. Screenshots: free-tools-meta-desktop.png and free-tools-meta-mobile.png in the session visualization directory.
- This hosted smoke check covers published HTML and gates. It does not verify remote execution, the Linux axe-core worker, the full scan handoff with an actual scan, a Stripe test purchase or production deployment.

## Incremental release handoff

The implementation remains staged in two groups. Release 1 is assembled independently from the live main baseline, taking only the hub, local tools, SEO metadata, links and existing scan attribution. Release 2 remains on this branch with remote flags off. See [the staging and release runbook](free-tools-staging-release.md) for dashboard setup, production-only configuration inventory, PR #8 reuse decisions, and the remaining staging and conversion checks.

## Continuation update — 1 December 2026

- Release 2's bounded HTTP tools now inspect icons referenced by a site's linked Web App Manifest. Manifest JSON is limited to 64 KB; at most two manifest icon references are inspected, with the overall image sample capped at four. Redirect, robots, DNS pinning and response-size controls use the existing safe fetch path.
- Verification after that change: full suite **187/187 passed**, TypeScript passed, and the production build passed. Read-only local runs against the owned `readyforreal.dev` host returned HTTP 200, `index, follow`, a self-canonical URL, title/description/Open Graph tags, a complete heading outline, no missing image alt attributes, and a sitemap declaration in `robots.txt`. The TLS checker reported a trusted Let's Encrypt chain, TLS 1.3, the observed expiry date, and an HTTP-to-HTTPS redirect. These validate the checker implementations against one live owned host; they are not hosted staging validation.
- Release 1 PR #11 is merged. Production deployment is READY on Vercel at commit `69c23c156f3c2ab725615e4ee089b735eaee00f8`. The hub and all six tools return server-rendered, indexable HTML with canonical URLs and structured data. The production sitemap lists all six tool routes and `/tools`; `robots.txt` allows public crawlers and disallows `/api/`, `/admin`, and `/r/`. The public hub exposes six browser-only tools; unfinished remote tools are not listed.
- The exact indexable tool URLs are `/tools`, `/tools/website-launch-checklist`, `/tools/robots-txt-generator`, `/tools/meta-tag-generator`, `/tools/schema-markup-generator`, `/tools/llms-txt-generator`, and `/tools/json-formatter` (all under `https://readyforreal.dev`). The home page is also indexable. Release 1 did not change production price, Stripe, scan worker, report storage, or scan scoring.
- A controlled production scan of owned `readyforreal.dev` completed with HTTP 200 and score 83. It reproduced the existing AI review failure: `contentReview` was incomplete, `paidAvailable=false`, and `checkoutAvailable=false`. No checkout was started and no payment was made. This is separate from Release 1 and remains a genuine sales blocker for that report.
- Analytics verification: the Clarity script is present on the live page. Tool view/start/complete/fail and tool-to-scan conversion events call the existing Plausible adapter, and the attribution path is stored for the checkout request and Stripe session metadata (unless DNT/GPC suppresses it). However, Production has no `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`, so `PlausibleScript` is omitted and custom Plausible event calls are no-ops. Manual action if the existing Plausible property is intended: add `NEXT_PUBLIC_PLAUSIBLE_DOMAIN=readyforreal.dev` to the Production environment and redeploy; no Plausible credentials are required by the app. This setting was not changed.
- AI root cause: the model prompt did not state the validator's enum values or string length limits; a single malformed finding caused all findings in the array to be rejected. PR #12 (`codex/ai-review-reliability`) adds OpenAI/Gemini structured outputs, exact prompt/schema alignment, sanitized diagnostics, one bounded repair call, and regression tests. A follow-up test now confirms that if that repair call times out, valid findings from the original response are retained while the review remains incomplete. It remains a draft and is not deployed; production $12 availability has therefore not been verified post-fix.
- PR #12's Vercel preview is READY at `https://rb004-ltfl2knus-monetenmeyer-8586s-projects.vercel.app/tools`; it returns HTTP 200, `noindex, follow`, a production canonical, and six tools. This validates the build and preview indexing boundary only, not a hosted AI scan.
- After the repair-timeout regression, the full suite reports **190 passed, 6 blocked**. Five transport tests cannot bind a loopback listener (`listen EPERM 127.0.0.1`); one existing loopback fixture times out. The 19 focused AI, provider-output, and report tests passed; TypeScript check and production build passed.
- Release 2 remains disabled pending staging. Existing Vercel configuration has no preview database, PageSpeed test key, Stripe test-mode values, or separate worker credentials. The runbook gives the exact settings. Manual action needed: use the existing PostgreSQL provider to create a database and restricted user with no production data, at no added charge; scope its `DATABASE_URL`, a new `RATE_LIMIT_SALT`, and a small `FREE_DAILY_BUDGET_USD` to Preview. If the provider cannot isolate this at no added charge, stop and decide whether to approve an isolated resource. Use a PageSpeed-restricted test key for Preview; use a Stripe sandbox key/price/webhook and controlled recipient for conversion tests. Do not copy production credentials. Leave `FREE_TOOLS_HTTP_ENABLED` and `FREE_TOOLS_SPEED_ENABLED` unset until these staging values and the security fixtures are verified.
- Hosted validation, actual costs, distributed limits, Linux worker network isolation/axe-core execution, test-mode purchase/webhook replay, Search Console data and Leo aggregate feed remain unverified. No new service or paid subscription was provisioned.
