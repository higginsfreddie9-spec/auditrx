# AuditRx AI

Upload a medical bill and insurance EOB → find overcharges → generate a
dispute letter. Built with Next.js 14 (App Router), TypeScript, and Tailwind
CSS.

## Getting started

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`.

## Project structure

```
app/
  layout.tsx              Root layout: fonts, global SEO metadata, Organization/WebSite JSON-LD
  page.tsx                Landing page (Hero, AuditTool, HowItWorks, FAQ)
  sitemap.ts               Dynamic sitemap incl. every /resources/[slug]
  robots.ts                robots.txt
  api/checkout/route.ts    Stripe Checkout session creation (falls back to demo mode)
  resources/
    page.tsx               Resource hub index (indexable guide listing)
    [slug]/page.tsx         Programmatic article pages with Article + FAQPage JSON-LD

components/
  Hero.tsx                 Conversion hero with the "redlined ledger" signature visual
  AuditTool.tsx             Client-side orchestrator: upload → mock processing → results
  FileDropzone.tsx          Drag-and-drop uploader (PDF/PNG/JPG/WEBP)
  DiscrepancyDashboard.tsx  Line-item discrepancy output
  DisputeLetterPreview.tsx  Blurred/locked letter preview + unlock CTA
  PaymentModal.tsx          $49 Stripe Checkout modal
  HowItWorks.tsx, TrustStrip.tsx, ResourcesTeaser.tsx, HomeFAQ.tsx, Header.tsx, Footer.tsx

lib/
  types.ts                 Shared AuditResult / Discrepancy types
  mock-audit.ts             Mock multimodal audit engine + dispute letter builder
  blog-data.ts               SEO resource hub content (title, FAQs, sections) per article
```

## Wiring up the real AI pipeline

`lib/mock-audit.ts` currently simulates the Gemini extraction/cross-check
step so the full UX is demoable with zero API keys. To go live:

1. Create `app/api/audit/route.ts` (server route) that accepts the uploaded
   bill + EOB files (base64 or `FormData`).
2. Call the Gemini API (or Claude/GPT-4 Vision) with both files attached and
   a structured-output prompt requesting `{ cptCode, description,
   billedAmount, allowedAmount, patientResponsibility, denialReason }` per
   line item from each document. See the prompt sketch at the top of
   `lib/mock-audit.ts`.
3. Cross-reference the two extracted line-item sets server-side and return
   an `AuditResult`-shaped JSON payload.
4. In `components/AuditTool.tsx`, replace the `runMockAudit(...)` call with
   a `fetch("/api/audit", { method: "POST", body: formData })` call.

Keep the document-processing call server-side — never call a paid LLM API
with an API key from the browser.

## Wiring up real payments

1. `npm install stripe`
2. Set `STRIPE_SECRET_KEY` (and `NEXT_PUBLIC_SITE_URL`) in your environment.
   `app/api/checkout/route.ts` already creates a $49 Checkout Session once
   the key is present — until then it returns `{ demo: true }` so the full
   unlock flow is still clickable in development.
3. For production, verify the payment server-side via a Stripe webhook
   (`checkout.session.completed`) before unlocking the letter, rather than
   trusting the client-side `onSuccess` callback alone.

## SEO architecture

- Every article in `lib/blog-data.ts` renders a static, indexable page at
  `/resources/[slug]` with unique `<title>`/meta description, `Article`
  JSON-LD, `FAQPage` JSON-LD (from the same `faqs` array rendered on-page,
  so schema always matches visible content), and `BreadcrumbList` JSON-LD.
- `app/sitemap.ts` and `app/robots.ts` are generated dynamically from the
  same content source — adding a new post to `BLOG_POSTS` automatically
  adds it to the sitemap.
- The homepage targets "how to dispute a medical bill" directly in its
  `<title>`/H1/meta description and carries its own `FAQPage` JSON-LD
  (`components/HomeFAQ.tsx`).

To add a new guide: append an entry to `BLOG_POSTS` in `lib/blog-data.ts`
with a unique `slug`; the hub index, sitemap, and article page all pick it
up automatically via `generateStaticParams`.
