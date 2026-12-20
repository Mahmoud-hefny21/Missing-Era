# MISSING ERA performance review

20 December 2026 · Windows · Next.js 16.5.3 production Webpack build · local Chromium · Neon

## Homepage results

| Metric | Original | Optimized, same layout | Latest layout |
|---|---:|---:|---:|
| Mobile first-party transfer, bytes | 338,300 | 239,245 | 248,040 |
| Mobile / desktop requests | 24 / 28 | 19 / 19 | 19 / 19 |
| Mobile initial JS, gzip bytes | 208,200 | 160,798 | 162,151 |
| Contact initial JS, gzip bytes | 238,973 | 164,713 | 166,073 |
| All client chunks, analyzer gzip bytes | 384,225 | 342,466 | 344,170 |
| Warm HTML full response median, ms | 337 | 23 | 19 |
| Lighthouse performance | 100 | 100 | 100 |
| Lighthouse LCP, ms | 1,433 | 1,360 | 1,435 |
| Lighthouse first paint with content, ms | 911 | 1,060 | 1,060 |
| Lighthouse total blocking time, ms | 33.5 | 9 | 16 |
| Lighthouse CLS | 0.000029 | 0.000029 | 0 |
| Local interaction INP, ms | 24 | 24 | 32 |

The latest layout includes separate UI edits made during profiling. The middle column isolates the optimization work. Only the all-chunks analyzer value precedes the desktop grid gap correction and removal of profiling hooks. All other latest values are from the clean release build. The latest mobile home transfer was 26.7% smaller and its initial JS was 22.1% smaller than the original. Lighthouse LCP was effectively unchanged and first contentful paint was 149 ms later. The original LCP ranged from 1,361 to 2,166 ms. Three runs cannot establish a small timing improvement. An inline CSS trial increased transfer and had higher median blocking time. External stylesheets were retained.

## What changed

- DevTools Network found zero exact duplicate homepage URLs in both versions. Disabling automatic link prefetch eliminated four distinct speculative React Server Component requests on mobile and eight on desktop. A first navigation can now require a network round trip. No Strict Mode change.
- The hero uses a single preloaded, immutable 710 × 470 AVIF with intrinsic dimensions. It keeps the original detail and eight-second float using reduced-motion-aware CSS. Mobile transfer went from 18,183 bytes WebP to 16,681 bytes AVIF. The 322,769-byte source PNG was already optimized at delivery, so it is excluded from savings. The responsive logo went from 6,661 to 2,816 bytes. Cloudinary images use lazy Next Image delivery with automatic format and quality and capped widths.
- Local variable Geist Latin through next/font reduced initial font transfer from 70,065 to 29,580 bytes. Extended characters can fetch the full font. Removed unused form dependencies and the motion runtime. Contact validation loads on demand. About and Projects each added 5,945 gzip JS bytes versus baseline while their overall transfers fell. No Three.js runtime was required.
- React memoization, per-process promise sharing and a 300-second Next data cache cover public projections. Admin writes expire the corresponding tags after commit. Database scope separates QA and live content. Five warm homepage requests previously ran 15 SQL reads. The optimized run with the same layout had zero warm reads. Build-time priming and different Neon wake states make the first request unsuitable for comparison.
- Admin reads remain authorized and private. Search is debounced and paginated with deterministic ordering. Email events are batched per page. Meeting notifications reuse the saved record. Pending guards prevent repeated form submissions and the inquiry request ID remains unique.

## Database and private dashboard

In an isolated Neon schema with 100 added inquiries, the decoded inquiries document shrank from 465,303 to 115,993 bytes (75.1%). Ten records appeared with working next-page and search controls. Cache-Control remained private and no-store. Two warm navigation samples went from 583 / 571 ms to 1,005 / 677 ms. This is a payload improvement only. Investigate query round trips, service grouping and deep offset costs with production-scale traces.

Migration 202612190002_admin_paging adds indexes for ordered inquiries and activity history. On temporary representative tables, EXPLAIN ANALYZE median execution for the first eleven of 30,000 inquiries changed from a 3.991 ms sort to a 0.036 ms index scan. Email history on 100,000 activity records changed from a 4.983 ms sequential scan to a 0.059 ms bitmap scan. These exclude network time.

## Measurement scope

[Aggregate observations](performance-results.json) use before, final (same layout) current (instrumented latest layout) and release (clean build). Server arrays contain the route then six full-body durations in ms. Warm medians exclude the first sample. No real inquiry content is stored.

- Production server on localhost port 1516 during profiling and port 1515 for release. Chromium DevTools Protocol tracked first-party encoded transfer including headers in fresh dark contexts at 390 × 880 and 1440 × 880, DPR 1. The table uses the first mobile network capture. Each route was loaded to network idle plus 700 ms. JS totals use gzip of requested local scripts. Webpack Bundle Analyzer totals include lazy chunks.
- Lighthouse 13.9.1 mobile performance medians of three runs. Separate unthrottled web-vitals measurements used three theme toggles per mobile home visit across three visits. Latest local medians were LCP 128 ms, INP 32 ms and CLS 0.00036.
- The lab met the requested thresholds. Field p75 across real devices, CDN behavior, international font traffic and longer interactions still need deployed measurements. Monitor first paint, image-heavy catalogs, cold database starts and authenticated pagination before drawing broader conclusions.