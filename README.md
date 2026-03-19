# GoFundMe Search & Discovery — Next Gen Prototype

A high-fidelity interactive prototype reimagining GoFundMe's search and discovery experience, benchmarked against Kickstarter, DonorsChoose, GlobalGiving, and best-in-class search experiences (Amazon, Airbnb, TikTok).

## What's Inside

### Documentation (`docs/`)
- **PRD.md** — Full product requirements: problem statement, pain points, competitor benchmarking, customer journeys, feature specs
- **PRODUCT.md** — Product overview: vision, principles, competitive positioning, feature summary
- **QE-TEST-PLAN.md** — 120 test cases across 11 categories (search, autocomplete, filters, sorting, accessibility, performance, etc.)

### Prototype (`src/`)
Built with GoFundMe's actual tech stack philosophy (Algolia-compatible search):
- **Prominent hero search bar** — not hidden behind an icon
- **Smart autocomplete** — trending suggestions, campaign matches, category/location/tag suggestions with type-ahead
- **Typo tolerance** — handles misspellings ("madical" → "medical", "canser" → "cancer")
- **Rich result cards** — campaign image, title, organizer, progress bar, amount/goal, location, verification badge, donor count, recency
- **6 sort options** — Relevance, Trending, Newest, Most Funded, Close to Goal
- **Powerful filters** — Category, Verified, Close to Goal, Amount Range with active filter chips
- **Zero-result recovery** — suggestions, category browse, create campaign CTA
- **Mobile-first responsive** — bottom sheet filter drawer, single-column cards, touch-optimized
- **Skeleton loading states** — animated placeholders during search
- **32 realistic mock campaigns** across 11 categories
- **Accessibility** — ARIA roles, keyboard navigation, skip links, focus management

### Tests (`tests/`)
- **47 automated tests** covering search, autocomplete, typo tolerance, filtering, sorting, pagination, security, performance, and data integrity
- **All 47 tests passing**

## Quick Start

```bash
# Serve locally
cd src && python3 -m http.server 8080
# Open http://localhost:8080

# Run tests
cd tests && python3 -m http.server 8081
# Open http://localhost:8081/test-runner.html
```

## Key Findings from Competitive Benchmark

| Platform | Search Score (1-10) |
|----------|-------------------|
| Kickstarter | 7.3 |
| DonorsChoose | 6.9 |
| GlobalGiving | 6.0 |
| Patreon | 5.3 |
| **GoFundMe (current)** | **5.2** |
| JustGiving | 4.0 |
| GiveSendGo | 2.2 |

### Top Gaps Identified
1. No natural language / semantic search
2. Only 2 sort options (vs Kickstarter's 7)
3. Zero donor personalization
4. No map-based geographic discovery
5. Search hidden behind icon (no hero search)

## Tech Stack
- Vanilla HTML5, CSS3, JavaScript (no framework dependencies)
- Custom search engine mimicking Algolia InstantSearch behavior
- Mobile-first responsive CSS with flexbox/grid
- WCAG 2.1 AA accessible
