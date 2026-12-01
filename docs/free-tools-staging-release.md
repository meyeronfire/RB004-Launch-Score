# Free Tools release and staging runbook

## Release boundary

Release 1 is the hub and six browser-only tools, tool attribution and the existing full-scan CTA. It contains no scoped remote API, transport changes, worker changes, Stripe changes or database migration. Release 2 stays on `codex/free-tools-growth-preview` and requires hosted verification before public enablement. Do not merge either release into production until approved.

## Current staging inventory

Vercel `rb004` has no custom environment slots and no custom environments. The growth branch has no dedicated preview variables. DATABASE_URL, RATE_LIMIT_SALT, PAGESPEED_API_KEY and the Stripe secret, price and webhook variables are assigned to Production only. The connected Supabase projects belong to other products. No dedicated staging PostgreSQL resource or connected Stripe sandbox was identified. The local host has no Docker, PostgreSQL CLI or Stripe CLI available. Nothing was provisioned or copied.

## Configure an isolated Preview

1. **Database.** On the existing PostgreSQL provider, select a dedicated staging database or create an empty database with a distinct login on the existing server if the provider supports that at no additional cost. The staging login must have no access to the production database or data. Apply all SQL files in `db/migrations/` in order to the empty database. Use the migration connection for migration and a staging-only runtime connection for the app and worker. If the provider requires a paid resource for isolation, get approval before ordering it.
2. **Vercel.** Open `rb004 → Settings → Environment Variables → Add`. Select **Preview** and scope each variable to `codex/free-tools-growth-preview` or to a dedicated child branch for staging. Keep Deployment Protection enabled. Set `NEXT_PUBLIC_SITE_URL` to the stable HTTPS preview branch alias for Stripe returns. Set `DATABASE_URL` to the isolated runtime DSN, `RATE_LIMIT_SALT` to a new stable random secret and `FREE_DAILY_BUDGET_USD` to a small explicit staging budget. Vercel uses its trusted forwarded IP. Do not add a custom proxy header for Vercel. Configure `ADMIN_SECRET` with a separate value only if the protected admin page is needed.
3. **PageSpeed.** In an approved test Google Cloud project, go to **APIs & Services → Library → PageSpeed Insights API → Enable**. Under **Credentials → Create credentials → API key**, restrict the key to PageSpeed Insights. Set a small consumer quota under **Quotas & System Limits**, where editable. Store the key as preview-only `PAGESPEED_API_KEY`. The app caps fresh speed checks at 20 per rolling day, one start every five minutes. Leave `FREE_TOOLS_SPEED_ENABLED` unset until the safeguarded HTTP preview is ready for test.
4. **Stripe.** In Stripe open **Sandboxes** and select or create an isolated sandbox. In its product catalog create a one-time USD 12.00 price. In sandbox API keys copy the test secret into `STRIPE_SECRET_KEY` and store the test price ID as `STRIPE_PRICE_ID`. For webhook delivery use a staging-only destination for `checkout.session.completed` and `charge.refunded` at `/api/stripe/webhook`. Store the staging destination signing secret as `STRIPE_WEBHOOK_SECRET`. An authenticated Vercel preview may block Stripe delivery. Preserve preview protection and use a local isolated staging instance with Stripe CLI webhook forwarding if the protected URL cannot be used. The Stripe CLI signing secret belongs only to that replay environment. Inspect the event delivery log before marking the flow verified.
5. **Worker and report delivery.** Use a separate Linux worker process or container on existing authorized infrastructure. Set `NODE_ENV=production`, staging `DATABASE_URL` and `SCAN_WORKER_ID`. Validate non-root execution, Chromium sandboxing and the private network namespace on that host. Give the app and worker the same new staging `REPORT_TOKEN_ENCRYPTION_KEY` (32 bytes, base64), staging `RESEND_API_KEY` and `RESEND_FROM_EMAIL` restricted to controlled test recipients. For a real purchasable report the staged model review also needs a staging-only `OPENAI_API_KEY` and optional `LLM_BASE_URL`, `LLM_MODEL_FREE` and `LLM_MODEL_PAID` settings. Never use live payment data, send to production users, or point the staging worker at the live queue.
6. **Enable for testing.** On the protected staging branch set `FREE_TOOLS_HTTP_ENABLED=1`; set `FREE_TOOLS_SPEED_ENABLED=1` only with the staging provider quota. Trigger a preview redeploy. Confirm the preview header is `noindex`, and the production domain still serves the known previous revision. Keep incomplete tools out of the index and sitemap.

Official interfaces: [Vercel environment variables](https://vercel.com/docs/environment-variables), [Stripe testing](https://docs.stripe.com/testing), [PageSpeed Insights API](https://developers.google.com/speed/docs/insights/v5/get-started).

## Verification and release

- Stage a controlled public fixture with plain HTML, duplicate metadata, bounded redirects, sitemap, raster image, missing link, forbidden response and slow response. Use fixture-controlled DNS for rebinding tests and staging-only blocked endpoints for private/metadata address tests. Confirm the worker network boundary independently. Test across separate function instances against the staging database, with concurrency and daily allowance checks.
- Record fresh versus cached timings, egress, provider quota usage and actual incremental billable duration. Browser-only tools add no backend calls to generate results. Existing scan and Stripe costs are unchanged by Release 1. Release 2 has no measured cost estimate yet.
- Submit a new controlled scan via a tool CTA. Complete the Stripe sandbox checkout with Stripe test data, see the verified event persist the purchase and check the report unlock and email claim. Replay the same signed event and verify one purchase and one conversion. Verify input URLs and email remain out of analytics. Test that analytics errors cannot cause scan or payment failure.
- After release approval, deploy only the Release 1 PR. Check the public hub, six tool routes, production canonicals, robots and sitemap, then smoke-test a full scan on an owned site. Confirm the $12 unlock can open without completing a live payment. If the pre-existing flow or indexing regresses, restore the prior Vercel production deployment. Release 1 has no schema rollback.

## Draft scanner PR #8 review

PR #8 is open and draft at `33380e36` and GitHub reports merge conflicts with main. Its Linux worker CI and Vercel preview checks passed. The worker CI uses an internal Docker network, a disposable PostgreSQL instance, a real non-root production entrypoint, and an intentionally failing DNS fixture. It does not show a successful external render or a Stripe checkout.

| Component | Reuse after isolation checks | Remaining verification |
|---|---|---|
| axe-core | Pinned engine, CDP isolated world, bounded violation samples and manual-review status | Scoped worker queue, controlled rendered fixture, selector redaction and manual coverage checks |
| Nu HTML | Pinned and verified JAR, subprocess timeout, memory/output bounds, scrubbed environment and limited issue mapping | Validate server HTML on the staging worker and retain network isolation |
| Broken links | Status semantics, priority and deduplication, side-effect path exclusions, bounded probes | Integrate the narrow policy in the existing scoped HTTP checker and verify redirects/limits |
| Worker isolation | Non-root image, namespace startup checks, sandbox and restricted seccomp recipe | Validate host capabilities and successful rendering on an isolated queue before adoption |
| Provenance and evidence | Versioned engine findings, timestamps, redacted affected URLs, stable fingerprints and per-engine coverage | Add backwards-compatible report fields and run scoring/deduplication regressions before changing the full scanner |

[PR #8](https://github.com/meyeronfire/RB004-Launch-Score/pull/8) · [Worker CI run](https://github.com/meyeronfire/RB004-Launch-Score/actions/runs/45800537196/job/139842289421)


## Release 1 acceptance results

- Draft PR: https://github.com/meyeronfire/RB004-Launch-Score/pull/11. Verified preview of runtime commit d7bb4a9: https://rb004-gxmf3ckei-monetenmeyer-8586s-projects.vercel.app/tools
- Hosted Preview: hub and generator returned 200 with production canonicals and noindex. The sitemap listed all six local tools. The unfinished SEO Checker and remote tool API returned 404.
- A local production-mode build served the hub and six tools with index, follow and self-canonicals. Desktop and mobile Chrome exercised the CTA, scan request payload and per-scan attribution against a fixture.
- Full regression suite passed 171/171 before the new purchase replay assertion. The final targeted payment and tool suites passed 23/23, and final TypeScript passed. A final repeat of all tests with loopback permission could not start because automatic approval review reached its usage limit.
- The current live app completed an actual full scan of readyforreal.dev/tools and scored 80/100. The report marked its content review incomplete and did not offer paid checkout. The live smoke therefore verifies the existing scan pipeline, while the actual checkout and verified conversion still require a sandbox. No real payment was initiated.
- Checkout fixtures verified the configured USD 12 price, originating-tool Stripe metadata, sanitized attribution and one purchase on replay. The remaining production commercial issue is to establish why the live model review failed to provide a purchasable plan.
