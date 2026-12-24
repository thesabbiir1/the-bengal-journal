THE BENGAL JOURNAL 2.0 — UPDATE PACKAGE

What's improved:
- 12 Bangladesh news publishers configured, with fallback feed URLs for several sources.
- Per-publisher feed status and graceful failure handling.
- Bangladesh-time same-day filtering, headline deduplication and cross-source attribution.
- Top 10 + up to 10 additional stories; never fills the list with old or invented news.
- Improved responsive newspaper typography, featured lead story and source/time/original links.
- Refreshes every 10 minutes.
- No fabricated summary text: uses RSS description when present and explicitly says when publisher RSS has no description.
- Ranking is editorial heuristic, NOT verified Most Read data.

Important limitations:
RSS endpoints can change or block automated requests; the live status panel reports which feeds work. RSS summaries are not full AI-generated summaries. AI summarisation requires a server-side API key and may incur cost. Respect publishers' RSS terms; link readers to original articles rather than republishing full text.

Deploy update:
Upload this updated project folder as a new Vercel deployment, or replace the files in the connected Git repository and redeploy. Keep the previous deployment so you can roll back if needed. Test the new deployment's homepage and /api/news endpoint before treating it as final.
