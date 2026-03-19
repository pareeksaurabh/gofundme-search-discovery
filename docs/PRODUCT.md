# Product Overview: GoFundMe Search & Discovery — Next Generation

## Vision

Transform GoFundMe's search from a basic keyword-matching utility into an intelligent, personalized discovery engine that connects donors with campaigns they care about — making giving as intuitive as shopping on Amazon or browsing on Airbnb.

## Why Now

1. **AI search is mainstream** — 34% of consumers use LLMs daily; Gartner predicts 25% drop in traditional search by end of 2026. Donors expect conversational, intent-based discovery.
2. **Competitors are moving** — Kickstarter has 7 sort options and deep filtering. DonorsChoose has Algolia-powered saved searches. Indiegogo just rebuilt on Gamefound tech.
3. **GoFundMe's closest competitor (GiveSendGo) literally tells users to search Google** — the bar is low in personal fundraising, but rising fast everywhere else.
4. **The AI Coach creates a flywheel** — The Smart Fundraising Coach (March 2026) helps organizers create better campaigns. Better campaigns need better discovery to reach donors.
5. **150M+ donors, minimal personalization** — the data asset exists but is unused for search.

## Product Principles

1. **Search-first, not CTA-first** — Make finding campaigns as prominent as creating them
2. **Progressive disclosure** — Clean and simple by default; powerful when needed
3. **Trust is a feature** — Verification badges, donor counts, recency signals, and fund utilization should be visible in every search result
4. **Mobile-native** — Design for the phone first; enhance for desktop
5. **Zero dead ends** — Every search, even with zero results, should lead somewhere useful
6. **Speed is UX** — Sub-200ms search responses; instant feedback on every interaction

## Current State Assessment

### What Works
- Algolia-powered backend delivers fast keyword search
- Typo tolerance handles common misspellings
- InstantSearch provides real-time results as user types
- Campaign cards show progress bars and verification badges
- Crisis Hub surfaces verified relief funds effectively
- Category browsing on Discover page is organized

### What's Broken
- Search icon is hidden — no hero search on homepage
- No natural language / semantic understanding
- Only 2 sort options (Popularity, Date) — Kickstarter has 7
- No amount range, date range, or trending filters
- Zero personalization for donors
- No map-based geographic discovery
- No "similar campaigns" or collaborative recommendations
- Mobile app search UX is poorly reviewed
- No saved searches or alerts
- No urgency signals (deadline, matching funds) in results

## Target Users

### Primary: The Motivated Donor
- Has money to give, knows roughly what cause they care about
- Needs to find the right campaign quickly and trust it
- Currently relies on social media links; rarely uses GoFundMe search

### Secondary: The Browsing Donor
- Has money to give but no specific campaign in mind
- Wants to explore, be inspired, discover campaigns
- Currently underserved — Discover page is basic; no personalization

### Tertiary: The Campaign Organizer
- Created a campaign; wants to know if donors can find it
- Needs discoverability tips and search analytics
- Currently has no visibility into how their campaign appears in search

## Competitive Positioning

```
                    FILTER GRANULARITY
                          ^
                          |
           DonorsChoose   |   Kickstarter
              (6.9)       |     (7.3)
                          |
    GlobalGiving          |
       (6.0)              |
                          |
  ----GoFundMe (5.2)------+-------------------> DISCOVERY INTELLIGENCE
                          |
       JustGiving         |     Patreon (5.3)
         (4.0)            |
                          |
      GiveSendGo          |
        (2.2)             |
                          |
```

**GoFundMe's opportunity:** Leap from the center to the upper-right quadrant — combining Kickstarter-level filtering with Patreon-level personalization.

## Key Features (Phase 1 — MVP Prototype)

### 1. Hero Search Bar
- Full-width, prominent search on homepage
- Placeholder: "Search by name, cause, or location..."
- Persistent in header on all pages

### 2. Smart Autocomplete
- Trending queries (with flame icon)
- Category suggestions (with category icon)
- Campaign title matches (with thumbnail)
- Location suggestions (with pin icon)
- Recent searches (for returning users)

### 3. Rich Search Results
- Campaign cards: image, title, organizer, progress bar, amount/goal, location, badges
- Verification badge prominently displayed
- Donor count + recency ("Last donation 3 min ago")
- Urgency tags: "Close to goal!", "Trending", "New"
- Clean grid layout, not cluttered

### 4. Powerful Filters (Progressive Disclosure)
- **Always visible:** Category, Location, Sort By
- **Expandable:** Amount Range, Verified Only, Close to Goal, Date Range
- Active filters shown as removable chips
- Filter counts update dynamically

### 5. Sort Options
- Relevance (default)
- Trending
- Newest
- Most Funded
- Close to Goal
- Near Me

### 6. Zero-Result Recovery
- Broadened suggestions
- Related categories
- Alert subscription CTA
- Campaign creation CTA

### 7. Mobile-First Responsive
- Bottom sheet filter drawer on mobile
- Touch-optimized result cards
- Swipeable category pills
- Skeleton loading states

## Success Criteria

The prototype is successful if:
1. A user can find a relevant campaign within 3 interactions (search → filter → click)
2. Search results load in <200ms
3. Zero-result rate is <10% for common queries
4. Filter and sort options are discoverable without instruction
5. Mobile experience is equivalent to desktop (not a degraded version)
6. Trust signals are visible without clicking into campaigns

## What This Is NOT

- This is NOT a complete GoFundMe rebuild — only search & discovery
- This is NOT a backend/API project — we use Algolia's hosted search with mock data
- This is NOT a production deployment — it's a high-fidelity interactive prototype
- This does NOT include payment/donation flows
- This does NOT include user authentication or personalization engine (Phase 2)

## Open Questions

1. Should "Verified Only" be the default filter state? (Trust vs. discoverability tradeoff)
2. Should the map view be Phase 1 or Phase 2?
3. How aggressive should typo tolerance be? (False positives vs. missed results)
4. Should organizers be able to boost/promote campaigns in search? (Monetization question)

---

*Owner: Principal PM, Search & Discovery*
*Last updated: March 19, 2026*
