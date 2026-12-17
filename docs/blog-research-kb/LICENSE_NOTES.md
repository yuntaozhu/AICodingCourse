# Blog Research KB — License & Access Notes

## Caching policy

| Access | Action |
|--------|--------|
| `oa` | Full text may be cached under `sources/` (arXiv, institutional OA, public essays). |
| `metadata` | Store bibliography + card summary only. Do **not** mirror paywalled publisher PDFs. |

## Source classes

- **arXiv / SSRN public drafts**: typically redistributable as submitted versions; keep original URL in BIBLIOGRAPHY.
- **Institutional reports** (Pew, CJR, EPRS, Arcep, Reuters Institute pages, Ink & Switch): cache HTML/PDF only when the site serves them publicly without login.
- **Nature / Science Advances / OBHDP / IJPP**: prefer OA versions; otherwise metadata-only cards with DOI.
- **Industry blogs** (Ahrefs, SE Ranking, Seer, Adobe, Cloudflare): HTML snapshot when public; no scraping behind login.

## Attribution

Every `cards/*.md` must cite the original URL/DOI. Synthesis pages cite card IDs, not orphan claims.
