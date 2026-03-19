# Product Requirements Document: Search & Discovery Experience
## GoFundMe Search & Discovery — Next Generation

**Author:** Principal Product Manager, Search & Discovery
**Date:** March 19, 2026
**Version:** 1.0
**Status:** Draft
**Stakeholders:** Product, Engineering, Design, QE, Data Science, Trust & Safety

---

## 1. Problem Statement

GoFundMe serves 150M+ donors and millions of active fundraising campaigns, yet its search and discovery experience remains fundamentally a keyword-matching system wrapped in a modest magnifying glass icon. In a world where Amazon Rufus handles conversational queries for 250M+ users and Airbnb's ML-powered map search drives record bookings, GoFundMe's search is a **functional but uninspired utility** rather than a compelling discovery engine.

**The core problem:** Donors who want to give cannot efficiently find campaigns that match their intent, interests, location, or values. The platform's design philosophy prioritizes fundraiser creation ("Start a GoFundMe") over donor discovery, leaving a massive engagement and conversion gap.

**Key metrics at risk:**
- Donor conversion rate from search → donation
- Repeat donor engagement
- Campaign discoverability for organizers
- Platform GMV (Gross Merchandise Value / total donations)
- Donor retention and lifetime value

---

## 2. Customer Pain Points

### 2.1 Donor Pain Points

| # | Pain Point | Severity | Evidence |
|---|-----------|----------|----------|
| P1 | **Search is hidden behind an icon** — donors must know to look for the magnifying glass; no hero search on homepage | High | Homepage prioritizes "Start a GoFundMe" CTA; search icon is compact and secondary |
| P2 | **No natural language understanding** — queries like "help a family near me who lost their home in a fire" return keyword-matched noise | Critical | Algolia keyword matching only; no semantic/NLP layer |
| P3 | **Minimal filtering** — no amount range, date range, trending, or verified-only filters | High | Only category, location, close-to-goal, and nonprofit toggles available |
| P4 | **No personalization** — all donors see identical results regardless of giving history | Critical | No behavioral signals, no "recommended for you," no collaborative filtering |
| P5 | **No urgency signals in results** — campaigns ending soon or with matching funds aren't surfaced | Medium | No deadline or matching-fund indicators in search results |
| P6 | **Poor mobile search UX** — app reviews cite navigation difficulties and discoverability issues | High | App Store reviews: "poorly designed," "trouble finding how to perform basic actions" |
| P7 | **No geographic/map-based discovery** — donors can't visually explore campaigns near them | Medium | IP-based geolocation only; no map view |
| P8 | **No "similar campaigns" or cross-campaign discovery** — no "donors who gave to X also gave to Y" | Medium | Zero collaborative filtering or recommendation engine on donor side |
| P9 | **Limited trust signals in search results** — verification badge exists but no impact metrics, fund utilization rates, or trust scores | Medium | Only organizer verification badge; no Charity Navigator-style ratings |
| P10 | **No saved searches or alerts** — donors can't subscribe to causes and get notified of new matching campaigns | Low | No equivalent of DonorsChoose "Giving Pages" |

### 2.2 Fundraiser/Organizer Pain Points

| # | Pain Point | Severity | Evidence |
|---|-----------|----------|----------|
| O1 | **Low organic discoverability** — campaigns rely almost entirely on social sharing; near-zero platform-driven discovery | Critical | GoFundMe's model is social-sharing first; search/browse traffic is minimal |
| O2 | **No SEO-like optimization guidance** — organizers don't know how to make campaigns searchable | Medium | No equivalent of Kickstarter's tag system or search optimization tips |
| O3 | **Progress bar anxiety** — organizers hide progress until 20% funded, reducing discoverability of new campaigns | Low | GoFundMe recommends hiding progress bar early; creates catch-22 for search ranking |

---

## 3. Current Competitor Benchmarking

### 3.1 Scoring Matrix (1-10 scale)

| Capability | GoFundMe | Kickstarter | DonorsChoose | GlobalGiving | GiveSendGo | JustGiving | Patreon |
|-----------|----------|-------------|--------------|--------------|------------|------------|---------|
| Search prominence | 6 | 9 | 9 | 8 | 3 | 5 | 8 |
| Autocomplete/suggestions | 7 | 7 | 7 | 5 | 1 | 3 | 7 |
| Filter granularity | 5 | 9 | 10 | 7 | 2 | 4 | 3 |
| Sort options | 4 | 9 | 5 | 7 | 1 | 3 | 2 |
| Result card richness | 7 | 9 | 8 | 6 | 4 | 5 | 4 |
| Curated discovery | 7 | 9 | 8 | 9 | 3 | 6 | 8 |
| Personalization | 3 | 5 | 6 | 3 | 1 | 2 | 8 |
| Trust signals | 6 | 7 | 8 | 9 | 4 | 6 | 3 |
| Mobile experience | 5 | 7 | 6 | 5 | 3 | 5 | 7 |
| AI/NLP capabilities | 2 | 2 | 2 | 1 | 0 | 1 | 3 |
| **Overall** | **5.2** | **7.3** | **6.9** | **6.0** | **2.2** | **4.0** | **5.3** |

### 3.2 Key Competitive Gaps

**Gap 1: Kickstarter's Advanced Search superiority**
- 7 sort options (Magic, Popularity, Newest, End Date, Most Funded, Most Backed, Near Me)
- Amount pledged filters in 5 tiers
- Percent-raised filtering
- "Projects We Love" curation with algorithmic "Magic" sort
- Deep tag system enabling niche discovery

**Gap 2: DonorsChoose's domain-specific filtering**
- Algolia-powered (same tech as GoFundMe) but far more filters: equity focus, budget tiers, grade level, supply type, school type
- "Giving Pages" — saved search subscriptions that auto-update with new matching projects
- Map-based geographic exploration
- Matching fund indicators prominent in results

**Gap 3: GlobalGiving's trust architecture**
- Site Visit Verification — staff physically verify organizations
- 27 thematic categories with project counts
- "Closest to Goal," "Staff Favorites," "Most Effective" sort options
- Impact metrics embedded in search results

**Gap 4: Patreon's personalization**
- Algorithm-first discovery (no manual filtering needed)
- Interest-graph-based "For You" recommendations
- Cross-creator discovery via Collabs and Quips
- Session-to-session behavioral learning

**Gap 5: Best-in-class search (Amazon, Airbnb) vs. all crowdfunding**
- Conversational AI search (Amazon Rufus)
- Map-based ML-ranked discovery (Airbnb)
- Real-time context-aware ranking (Uber Eats)
- Interest-graph algorithmic feeds (TikTok)
- Community-driven AI answers (Reddit)

---

## 4. Business Opportunity

### 4.1 Revenue Impact Model

| Metric | Current State | Projected with Enhanced Search | Impact |
|--------|--------------|-------------------------------|--------|
| Search → Donation conversion | ~2-3% (est.) | 4-5% (based on Algolia case studies) | +67-100% conversion |
| Organic campaign discovery | <5% of donations | 15-20% (Kickstarter benchmark: 60%) | +200-300% organic discovery |
| Repeat donor rate | Low (most donors are one-time via social links) | +15-25% improvement | Increased LTV |
| Platform engagement (15% increase already achieved with Algolia) | Baseline | +30% with advanced features | Doubled engagement gains |
| Estimated incremental GMV | — | $500M-$1B annually | Based on 150M donor base |

### 4.2 Strategic Value

1. **Reduced dependence on social sharing**: Currently ~95% of donations come via shared links. Search-driven discovery creates a platform-native flywheel.
2. **Competitive moat**: GiveSendGo (closest personal fundraising competitor) has virtually no search. A world-class search experience widens GoFundMe's lead.
3. **AI coach synergy**: The new Smart Fundraising Coach (March 2026) helps organizers create better campaigns. Better campaigns + better search = compounding improvements.
4. **Trust amplification**: Surfacing verified campaigns and trust signals in search reduces fraud concerns — GoFundMe's #1 reputation challenge.
5. **Data asset**: Search query data reveals donor intent patterns, enabling future monetization (promoted campaigns, corporate matching, cause sponsorship).

---

## 5. Detailed Customer Journeys

### 5.1 Journey 1: Cause-Motivated Donor (Happy Path)

**Persona:** Sarah, 34, wants to help wildfire victims in her region.

```
1. Sarah lands on gofundme.com homepage
2. She sees a prominent search bar with placeholder text: "Search by name, cause, or location..."
3. She types: "wildfire relief Los Angeles"
4. AUTOSUGGEST: As she types "wild", suggestions appear:
   - "wildfire relief" (trending)
   - "wildfire victims California"
   - "wildfire recovery fund"
5. She selects "wildfire relief" suggestion
6. RESULTS PAGE loads instantly (<200ms):
   - Hero banner: "LA Wildfire Relief — Verified Funds" (crisis hub callout)
   - Filter bar: Category | Location | Verified | Close to Goal | Amount Range | Sort By
   - Results grid: Campaign cards with:
     * Thumbnail, title, organizer name
     * Verification badge (green checkmark)
     * Progress bar: "$45,230 raised of $50,000" (90%)
     * Location: "Los Angeles, CA — 12 miles from you"
     * Urgency tag: "Close to goal!"
     * Donor count: "1,247 donors"
     * Recency: "Last donation 2 minutes ago"
7. She applies filter: "Verified only" + "Close to goal"
8. Results narrow to 15 high-confidence campaigns
9. She clicks a campaign → reads the story → donates $50
10. POST-DONATION: "Donors who supported this also gave to..." recommendation appears
11. She discovers and donates to a second campaign
12. She saves a search alert: "Notify me of new wildfire relief campaigns near LA"
```

### 5.2 Journey 2: Name-Based Search (Happy Path)

**Persona:** Mike, 28, received a shared link from a friend but lost it. Remembers the organizer's name.

```
1. Mike opens GoFundMe on his phone
2. He taps the prominent search bar
3. Types: "Emily Chen"
4. AUTOSUGGEST shows:
   - "Emily Chen — Medical Fund for Baby Lily" (San Diego, CA)
   - "Emily Chen — Community Garden Project" (Portland, OR)
   - "Emily's Chen Family Emergency Fund"
5. He recognizes the first one and taps it
6. Campaign page loads → he donates
```

### 5.3 Journey 3: Browse-First Donor (Happy Path)

**Persona:** Lisa, 45, has $200 to donate but no specific campaign in mind.

```
1. Lisa visits gofundme.com
2. She sees "Discover" section below the hero search:
   - Trending Now (carousel)
   - Near You (map preview with campaign pins)
   - Close to Goal (urgency-driven)
   - Categories: Medical | Memorial | Education | Animals | Disaster Relief...
3. She clicks "Near You" → map view opens
4. She zooms to her neighborhood → sees 8 campaign pins
5. She clicks a pin → campaign card preview appears
6. She clicks through → reads story → donates $100
7. "Similar campaigns" sidebar shows 3 related campaigns
8. She donates $50 each to two more
```

### 5.4 Journey 4: Misspelled / Vague Query (Unhappy → Recovered Path)

**Persona:** David, 60, not tech-savvy, looking for a specific campaign.

```
1. David types: "jonh's canser fund"
2. TYPO TOLERANCE: System corrects to "John's cancer fund"
3. DISAMBIGUATION: Multiple matches shown:
   - "John Miller's Cancer Treatment Fund" (Houston, TX)
   - "John's Fight Against Cancer" (Miami, FL)
   - "Johnny's Cancer Journey" (Chicago, IL)
4. David doesn't see the right one
5. He adds location: "jonh's canser fund detroit"
6. System finds: "John Patterson — Cancer Treatment Fund" (Detroit, MI)
7. David clicks → recognizes the campaign → donates
```

### 5.5 Journey 5: Zero Results (Unhappy Path)

**Persona:** Anna, 22, searches for a niche cause.

```
1. Anna types: "rare disease Ehlers-Danlos support group funding"
2. ZERO RESULTS scenario
3. RECOVERY UX:
   a. "No exact matches found. Here's what we suggest:"
   b. Broadened results: "Showing campaigns for 'Ehlers-Danlos'" (3 results)
   c. Related categories: "You might also try: Medical | Rare Disease | Chronic Illness"
   d. Create alert: "Get notified when matching campaigns are created"
   e. Start a campaign: "Don't see what you're looking for? Start a fundraiser for this cause"
4. Anna finds a related campaign and donates
```

### 5.6 Journey 6: Fraudulent Campaign in Results (Unhappy Path)

**Persona:** Tom, 50, concerned about scams.

```
1. Tom searches: "house fire family help"
2. Results show mix of verified and unverified campaigns
3. Tom notices a campaign with:
   - No verification badge
   - Stock photo thumbnail
   - Vague story with no specific details
   - 0 donors despite being "2 weeks old"
4. TRUST SIGNALS help Tom:
   - Verified campaigns are marked with green badge + "Identity Verified"
   - Unverified campaigns show "Not yet verified" in muted text
   - Sort/filter by "Verified only" is available
   - Campaign cards show donor count and recency ("Last donation X ago")
5. Tom filters to "Verified only" → donates to a legitimate campaign with confidence
```

### 5.7 Journey 7: Mobile Search with Poor Connectivity (Unhappy Path)

**Persona:** Priya, 26, on a bus with spotty 3G.

```
1. Priya opens GoFundMe app
2. She types a search query
3. SLOW CONNECTION: Results take 5+ seconds
4. EXPECTED BEHAVIOR:
   a. Skeleton loading states (animated placeholders) appear immediately
   b. Search input remains responsive (debounced requests, not per-keystroke)
   c. Cached results from previous session shown if available
   d. Progressive loading: first 6 results load, then more on scroll
   e. Offline fallback: "You're offline. Here are recently viewed campaigns"
5. Results eventually load → Priya can browse and donate
```

### 5.8 Journey 8: Returning Donor with History (Happy Path)

**Persona:** Carlos, 38, has donated 10+ times on GoFundMe.

```
1. Carlos opens GoFundMe
2. PERSONALIZED HOMEPAGE:
   - "Welcome back, Carlos"
   - "Campaigns you might care about" (based on past giving: medical, veteran causes)
   - "Updates from campaigns you supported" (3 campaigns with new updates)
   - "Trending in causes you follow" (Medical, Veterans)
3. Carlos clicks into search
4. PERSONALIZED SUGGESTIONS:
   - Recent searches: "veteran housing", "medical bills"
   - Recommended: Based on giving history
5. He searches "veteran" → results prioritize campaigns similar to his past donations
6. He donates → reinforces his interest graph for future sessions
```

### 5.9 Journey 9: Organizer Checking Campaign Discoverability (Happy Path)

**Persona:** Maya, 30, created a campaign and wants to know if people can find it.

```
1. Maya searches for her own campaign title
2. Her campaign appears in results (if published and not private)
3. She sees how her campaign card looks:
   - Thumbnail quality check
   - Title truncation check
   - Progress bar accuracy
   - Verification status
4. She realizes her title is generic ("Help Our Family")
5. DISCOVERABILITY TIPS (future feature):
   - "Tip: Add specific details to your title to help donors find you"
   - "Campaigns with location in the title get 30% more views"
6. Maya edits her campaign title → better searchability
```

### 5.10 Journey 10: Category Deep Dive (Happy Path)

**Persona:** School teacher wanting to explore education campaigns for inspiration.

```
1. Clicks "Education" category from Discover page
2. Category landing page shows:
   - Category hero: "Education Campaigns — $X raised this month"
   - Subcategories: Tuition, School Supplies, Study Abroad, Special Education
   - Featured/trending education campaigns
   - Filter bar with education-specific filters
3. Browses subcategory → finds inspiration → starts their own campaign
```

---

## 6. Feature Requirements

### 6.1 Phase 1: Foundation (MVP — This Prototype)

| ID | Feature | Priority | Description |
|----|---------|----------|-------------|
| F1 | Prominent search bar | P0 | Full-width search bar on homepage with placeholder text and search icon |
| F2 | Autocomplete/autosuggest | P0 | Real-time suggestions as user types: campaign titles, categories, locations, trending queries |
| F3 | Typo tolerance | P0 | Handle misspellings gracefully using Algolia's built-in typo tolerance |
| F4 | Rich result cards | P0 | Campaign image, title, organizer, progress bar, amount raised/goal, location, verification badge, donor count |
| F5 | Filter bar | P0 | Category, Location, Verified, Close to Goal, Amount Range |
| F6 | Sort options | P0 | Relevance, Trending, Newest, Most Funded, Close to Goal, Near Me |
| F7 | Zero-result recovery | P0 | Broadened suggestions, related categories, create alert CTA |
| F8 | Responsive/mobile-first | P0 | Full functionality on mobile with optimized filter UX |
| F9 | Skeleton loading states | P1 | Animated placeholders during search execution |
| F10 | Trending/featured section | P1 | Homepage carousel of trending campaigns |

### 6.2 Phase 2: Intelligence

| ID | Feature | Priority |
|----|---------|----------|
| F11 | Personalized results | P1 |
| F12 | "Similar campaigns" recommendations | P1 |
| F13 | Map-based discovery | P1 |
| F14 | Saved searches & alerts | P2 |
| F15 | Search analytics dashboard (organizer) | P2 |

### 6.3 Phase 3: AI-Powered

| ID | Feature | Priority |
|----|---------|----------|
| F16 | Conversational/NLP search | P2 |
| F17 | AI-generated campaign summaries in results | P2 |
| F18 | Interest-graph "For You" feed | P3 |
| F19 | Voice search | P3 |
| F20 | Cross-campaign collaborative filtering | P3 |

---

## 7. Success Metrics

| Metric | Current Baseline | Target (6 months) | Target (12 months) |
|--------|-----------------|-------------------|---------------------|
| Search → Donation conversion rate | ~2-3% | 4% | 5%+ |
| Avg. search-to-click time | Unknown | <10 seconds | <7 seconds |
| Zero-result rate | Unknown (est. 15-20%) | <10% | <5% |
| Filter usage rate | Low (est. <10% of searches) | 25% | 40% |
| Repeat donor rate (search-originated) | Minimal | 10% | 20% |
| Mobile search completion rate | Unknown | 70% | 80% |
| Search engagement (clicks per search) | ~1.0 | 1.5 | 2.0 |
| Organic discovery as % of donations | <5% | 10% | 20% |

---

## 8. Technical Requirements

### 8.1 Tech Stack (Matching GoFundMe's Current Stack)

- **Search Engine:** Algolia InstantSearch
- **Frontend:** HTML5, CSS3, JavaScript (vanilla or lightweight framework)
- **Algolia Features Used:**
  - InstantSearch.js widgets
  - Query Suggestions
  - Typo tolerance (built-in)
  - Faceted filtering
  - Geo-search (for location-based)
  - Analytics (for tracking search behavior)
- **Responsive Design:** Mobile-first CSS with flexbox/grid
- **Performance Target:** <200ms search response, <3s initial page load

### 8.2 Data Model (Algolia Index Schema)

```json
{
  "objectID": "campaign_123",
  "title": "Help John Fight Cancer",
  "organizer": "Jane Smith",
  "description": "John was diagnosed with stage 3 colon cancer...",
  "category": "Medical",
  "subcategory": "Cancer Treatment",
  "location": {
    "city": "Los Angeles",
    "state": "California",
    "country": "US"
  },
  "_geoloc": { "lat": 34.0522, "lng": -118.2437 },
  "amountRaised": 45230,
  "goalAmount": 50000,
  "percentFunded": 90,
  "donorCount": 1247,
  "isVerified": true,
  "isNonprofit": false,
  "createdAt": 1710806400,
  "lastDonationAt": 1710892800,
  "imageUrl": "https://...",
  "tags": ["cancer", "medical", "treatment", "family"],
  "trending": true,
  "urgency": "close_to_goal"
}
```

### 8.3 Non-Functional Requirements

- **Accessibility:** WCAG 2.1 AA compliance
- **Performance:** Lighthouse score >90 on mobile
- **Browser Support:** Chrome, Safari, Firefox, Edge (latest 2 versions)
- **Offline:** Graceful degradation with cached results
- **Security:** No PII in search index; sanitized inputs; CSP headers

---

## 9. Risks and Mitigations

| Risk | Probability | Impact | Mitigation |
|------|------------|--------|------------|
| Algolia costs increase with query volume | Medium | Medium | Implement debouncing, query caching, request batching |
| Fraud campaigns surface in search | High | High | Verified filter default ON; trust signals prominent; report button |
| Personalization creates filter bubbles | Medium | Low | Diversity injection in recommendations; explicit category browsing |
| Mobile performance on low-end devices | Medium | Medium | Progressive enhancement; lazy loading; lightweight JS |
| Search relevance disagreements | High | Medium | A/B testing framework; analytics-driven tuning |

---

## 10. Timeline

| Phase | Duration | Deliverables |
|-------|----------|-------------|
| Phase 1: MVP Prototype | 2 weeks | Working search with autocomplete, filters, rich results, mobile responsive |
| Phase 1: QE Validation | 1 week | All test cases passing; performance benchmarks met |
| Phase 2: Intelligence | 6 weeks | Personalization, map view, saved searches |
| Phase 3: AI-Powered | 12 weeks | Conversational search, recommendations, interest graph |

---

*Document maintained by: Principal PM, Search & Discovery*
*Next review: April 2, 2026*
