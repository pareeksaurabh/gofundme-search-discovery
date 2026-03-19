# QE Test Plan: GoFundMe Search & Discovery Prototype
## Comprehensive Test Cases for Sr. QE Engineer

**Author:** Sr. QE Engineer, Search & Discovery
**Date:** March 19, 2026
**Version:** 1.0
**Test Environment:** Chrome 124+, Safari 17+, Firefox 123+, Edge 124+; iOS Safari, Android Chrome
**Test Data:** Algolia index with mock campaign data (50+ campaigns across all categories)

---

## 1. Search Bar & Input (TC-SB)

### 1.1 Visibility & Placement

| ID | Test Case | Steps | Expected Result | Priority |
|----|-----------|-------|----------------|----------|
| TC-SB-001 | Search bar visible on homepage | Load homepage | Full-width search bar visible above fold with placeholder text | P0 |
| TC-SB-002 | Search bar visible on results page | Navigate to search results | Search bar persists in header with current query populated | P0 |
| TC-SB-003 | Placeholder text displayed | Load page without interacting | "Search by name, cause, or location..." visible in search bar | P0 |
| TC-SB-004 | Search bar focus state | Click/tap search bar | Bar expands/highlights; cursor appears; placeholder fades | P1 |
| TC-SB-005 | Search bar on mobile | Load on 375px viewport | Search bar is full-width, prominent, easy to tap | P0 |

### 1.2 Query Input

| ID | Test Case | Steps | Expected Result | Priority |
|----|-----------|-------|----------------|----------|
| TC-SB-010 | Basic text input | Type "medical bills" | Text appears in search bar; search triggers | P0 |
| TC-SB-011 | Query with special characters | Type "john's cancer fund" | Apostrophe handled; results returned normally | P0 |
| TC-SB-012 | Very long query | Type 200+ characters | Input truncated or handled gracefully; no UI break | P1 |
| TC-SB-013 | Empty query submission | Press Enter with empty bar | No search executed; or show trending/featured campaigns | P0 |
| TC-SB-014 | XSS attempt | Type `<script>alert('xss')</script>` | Input sanitized; no script execution; treated as text query | P0 |
| TC-SB-015 | SQL injection attempt | Type `'; DROP TABLE campaigns;--` | Input sanitized; treated as text query; no errors | P0 |
| TC-SB-016 | Unicode/emoji input | Type "help 🙏 family" | Handled gracefully; emoji stripped or included in query | P1 |
| TC-SB-017 | Clear search input | Type query, then click X button | Input cleared; results reset or return to default state | P0 |
| TC-SB-018 | Paste long text | Paste 1000-character text | Input handled; no crash; truncated or processed | P1 |
| TC-SB-019 | Keyboard navigation | Tab to search bar → type → Enter | Focus, input, and submission all work via keyboard | P0 |

---

## 2. Autocomplete & Autosuggest (TC-AC)

### 2.1 Suggestion Display

| ID | Test Case | Steps | Expected Result | Priority |
|----|-----------|-------|----------------|----------|
| TC-AC-001 | Suggestions appear on typing | Type "med" | Dropdown appears with matching suggestions within 300ms | P0 |
| TC-AC-002 | Trending suggestions shown | Focus search bar (empty) | Trending/popular searches shown in dropdown | P1 |
| TC-AC-003 | Category suggestions | Type "educ" | "Education" category suggestion appears with category icon | P0 |
| TC-AC-004 | Campaign title suggestions | Type specific campaign name | Matching campaign titles appear with thumbnail preview | P0 |
| TC-AC-005 | Location suggestions | Type "Los Angeles" | Location-based suggestion appears with pin icon | P1 |
| TC-AC-006 | Max suggestions count | Type a broad term like "help" | Maximum 8-10 suggestions displayed; not overwhelming | P0 |
| TC-AC-007 | Suggestion highlighting | Type "can" | Matching portion "can" highlighted/bolded in suggestions like "Cancer Treatment" | P1 |
| TC-AC-008 | No suggestions available | Type "xyzabc123nonsense" | "No suggestions" message or dropdown hidden gracefully | P0 |

### 2.2 Suggestion Interaction

| ID | Test Case | Steps | Expected Result | Priority |
|----|-----------|-------|----------------|----------|
| TC-AC-010 | Click suggestion | Type "med" → click "Medical" suggestion | Search executes with selected suggestion; results load | P0 |
| TC-AC-011 | Keyboard selection | Type "med" → arrow down → Enter | Selected suggestion used for search | P0 |
| TC-AC-012 | Dismiss suggestions | Type "med" → click outside dropdown | Dropdown closes; query text remains | P0 |
| TC-AC-013 | Escape key dismissal | Type "med" → press Escape | Dropdown closes; focus remains on search bar | P1 |
| TC-AC-014 | Rapid typing | Type "medical bills" quickly | Suggestions debounced; no flickering; final suggestions match full query | P0 |
| TC-AC-015 | Delete text in search bar | Type "medical" → backspace to "med" | Suggestions update to match shorter query | P0 |

### 2.3 Typo Tolerance

| ID | Test Case | Steps | Expected Result | Priority |
|----|-----------|-------|----------------|----------|
| TC-AC-020 | Single character typo | Search "madical" | Results for "medical" returned; "Did you mean: medical?" shown | P0 |
| TC-AC-021 | Transposed letters | Search "mdeical" | Results for "medical" returned | P0 |
| TC-AC-022 | Missing letter | Search "medcal" | Results for "medical" returned | P0 |
| TC-AC-023 | Extra letter | Search "medicall" | Results for "medical" returned | P1 |
| TC-AC-024 | Phonetic misspelling | Search "canser" | Results for "cancer" returned | P0 |
| TC-AC-025 | Multiple typos | Search "madcal bils" | Results for "medical bills" returned or close match | P1 |
| TC-AC-026 | All caps input | Search "MEDICAL BILLS" | Case-insensitive; normal results returned | P0 |

---

## 3. Search Results (TC-SR)

### 3.1 Result Card Display

| ID | Test Case | Steps | Expected Result | Priority |
|----|-----------|-------|----------------|----------|
| TC-SR-001 | Card displays all required fields | Execute any search with results | Each card shows: image, title, organizer, progress bar, amount raised, goal, location, badge | P0 |
| TC-SR-002 | Verification badge displayed | Search returns verified campaigns | Green verification badge visible on verified campaign cards | P0 |
| TC-SR-003 | Progress bar accuracy | Campaign at 75% funded | Progress bar filled to 75%; amount/goal text matches | P0 |
| TC-SR-004 | Progress bar at 0% | New campaign with $0 raised | Progress bar empty but visible; "$0 raised of $X goal" shown | P0 |
| TC-SR-005 | Progress bar over 100% | Campaign exceeded goal | Progress bar full (100%); amount shows actual exceeded amount | P0 |
| TC-SR-006 | Campaign image loading | Search results load | Images load progressively; placeholder shown while loading | P0 |
| TC-SR-007 | Missing/broken campaign image | Campaign has no image | Placeholder/default image displayed; no broken image icon | P0 |
| TC-SR-008 | Long title truncation | Campaign with 100+ char title | Title truncated with ellipsis; full title on hover/tooltip | P1 |
| TC-SR-009 | Long organizer name | Organizer name 50+ chars | Name truncated gracefully | P1 |
| TC-SR-010 | Category label display | Any search result | Category tag/label visible on each card | P0 |
| TC-SR-011 | Donor count display | Campaign with donors | "X donors" shown on card | P1 |
| TC-SR-012 | Urgency tag — Close to Goal | Campaign at 90%+ funded | "Close to goal!" tag visible | P1 |
| TC-SR-013 | Urgency tag — Trending | Trending campaign | "Trending" tag visible with appropriate icon | P1 |
| TC-SR-014 | Location display | Campaign with location data | City, State displayed on card | P0 |

### 3.2 Results Layout & Loading

| ID | Test Case | Steps | Expected Result | Priority |
|----|-----------|-------|----------------|----------|
| TC-SR-020 | Results count displayed | Execute search | "X results found" or "Showing X of Y results" visible | P0 |
| TC-SR-021 | Grid layout on desktop | Search on 1440px viewport | Results in 3-column grid | P0 |
| TC-SR-022 | Grid layout on tablet | Search on 768px viewport | Results in 2-column grid | P0 |
| TC-SR-023 | List layout on mobile | Search on 375px viewport | Results in single-column list | P0 |
| TC-SR-024 | Skeleton loading | Execute search | Skeleton placeholders appear before results load | P1 |
| TC-SR-025 | Empty state | Search with no results | Friendly empty state with suggestions (not a blank page) | P0 |
| TC-SR-026 | Large result set pagination | Search with 100+ results | Pagination or infinite scroll works correctly | P0 |
| TC-SR-027 | Infinite scroll loading | Scroll to bottom of results | Next batch of results loads seamlessly | P1 |
| TC-SR-028 | Result card click | Click on a campaign card | Campaign detail modal or page opens | P0 |
| TC-SR-029 | Result card hover state | Hover over card on desktop | Visual feedback (shadow, border, scale) | P1 |

---

## 4. Filtering (TC-FL)

### 4.1 Category Filter

| ID | Test Case | Steps | Expected Result | Priority |
|----|-----------|-------|----------------|----------|
| TC-FL-001 | Category filter display | Open filters | All categories listed: Medical, Memorial, Emergency, Education, Animals, etc. | P0 |
| TC-FL-002 | Single category selection | Select "Medical" | Results filtered to Medical campaigns only; filter chip appears | P0 |
| TC-FL-003 | Multiple category selection | Select "Medical" + "Education" | Results include both categories (OR logic) | P0 |
| TC-FL-004 | Category deselection | Select then deselect "Medical" | Filter removed; results return to unfiltered state | P0 |
| TC-FL-005 | Category result count | View category options | Each category shows count of matching results | P1 |
| TC-FL-006 | Empty category | Select category with 0 results | "No campaigns in this category" message or category disabled | P1 |

### 4.2 Location Filter

| ID | Test Case | Steps | Expected Result | Priority |
|----|-----------|-------|----------------|----------|
| TC-FL-010 | Location filter input | Type location in filter | Location suggestions appear | P0 |
| TC-FL-011 | Filter by state | Select "California" | Only California campaigns shown | P0 |
| TC-FL-012 | Filter by city | Select "Los Angeles, CA" | Only LA-area campaigns shown | P0 |
| TC-FL-013 | Clear location filter | Remove location filter | All locations shown again | P0 |
| TC-FL-014 | "Near Me" toggle | Toggle "Near Me" on | Results sorted/filtered by proximity (uses browser geolocation or IP) | P1 |

### 4.3 Amount Range Filter

| ID | Test Case | Steps | Expected Result | Priority |
|----|-----------|-------|----------------|----------|
| TC-FL-020 | Amount range display | Open amount filter | Predefined ranges shown: Under $1K, $1K-$5K, $5K-$25K, $25K-$100K, $100K+ | P0 |
| TC-FL-021 | Select amount range | Select "$1K-$5K" | Only campaigns with goals in that range shown | P0 |
| TC-FL-022 | Multiple ranges | Select "$1K-$5K" + "$5K-$25K" | Campaigns in either range shown | P1 |

### 4.4 Other Filters

| ID | Test Case | Steps | Expected Result | Priority |
|----|-----------|-------|----------------|----------|
| TC-FL-030 | Verified only toggle | Enable "Verified" toggle | Only verified campaigns shown | P0 |
| TC-FL-031 | Close to Goal toggle | Enable "Close to Goal" | Only campaigns at 80%+ funding shown | P0 |
| TC-FL-032 | Combined filters | Category "Medical" + Verified + "$5K-$25K" | Results match ALL filter criteria (AND logic across facets) | P0 |
| TC-FL-033 | Filter chips display | Apply 3 filters | 3 filter chips visible with X to remove | P0 |
| TC-FL-034 | "Clear all filters" button | Apply multiple filters → click "Clear all" | All filters removed; results reset | P0 |
| TC-FL-035 | Filter state preserved on sort change | Apply filters → change sort | Filters remain active; sort order changes | P0 |
| TC-FL-036 | Filter count update | Apply filter | Result count updates dynamically | P0 |

### 4.5 Mobile Filters

| ID | Test Case | Steps | Expected Result | Priority |
|----|-----------|-------|----------------|----------|
| TC-FL-040 | Filter button on mobile | View results on mobile | "Filters" button visible; not all filters shown inline | P0 |
| TC-FL-041 | Filter drawer/sheet opens | Tap "Filters" on mobile | Bottom sheet or full-screen filter panel opens | P0 |
| TC-FL-042 | Apply filters on mobile | Select filters → tap "Apply" or "Show X results" | Drawer closes; results filtered; count shown on button | P0 |
| TC-FL-043 | Scroll within filter drawer | Many filter options | Filter drawer is scrollable independently | P0 |

---

## 5. Sorting (TC-SO)

| ID | Test Case | Steps | Expected Result | Priority |
|----|-----------|-------|----------------|----------|
| TC-SO-001 | Sort dropdown display | Click sort control | Options shown: Relevance, Trending, Newest, Most Funded, Close to Goal, Near Me | P0 |
| TC-SO-002 | Default sort is Relevance | Execute search without changing sort | Results ordered by relevance (text match + engagement) | P0 |
| TC-SO-003 | Sort by Trending | Select "Trending" | Results reorder; trending campaigns appear first | P0 |
| TC-SO-004 | Sort by Newest | Select "Newest" | Most recently created campaigns appear first | P0 |
| TC-SO-005 | Sort by Most Funded | Select "Most Funded" | Campaigns with highest amount raised appear first | P0 |
| TC-SO-006 | Sort by Close to Goal | Select "Close to Goal" | Campaigns nearest to 100% funding appear first | P0 |
| TC-SO-007 | Sort persists with new query | Sort by "Newest" → new search query | Sort preference maintained for new results | P1 |
| TC-SO-008 | Sort with filters | Apply category filter + sort by "Most Funded" | Filtered results sorted correctly | P0 |
| TC-SO-009 | Active sort indicator | Select any sort option | Selected option visually highlighted/indicated | P1 |

---

## 6. Zero-Result & Edge Cases (TC-ZR)

| ID | Test Case | Steps | Expected Result | Priority |
|----|-----------|-------|----------------|----------|
| TC-ZR-001 | Zero results — friendly message | Search "xyznonexistent123" | "No campaigns found" with friendly messaging | P0 |
| TC-ZR-002 | Zero results — broadened suggestions | Search with no exact matches | "Try searching for:" with broadened terms | P0 |
| TC-ZR-003 | Zero results — category suggestions | Search with no results | "Browse by category:" with clickable category links | P1 |
| TC-ZR-004 | Zero results — create campaign CTA | No results found | "Start a fundraiser for this cause" link/button | P1 |
| TC-ZR-005 | Single result | Search that matches exactly one campaign | One result displayed properly; no layout issues | P0 |
| TC-ZR-006 | Network error during search | Simulate network failure | Error message displayed; retry option available | P0 |
| TC-ZR-007 | Algolia service timeout | Simulate slow API response | Loading state shown; timeout message after 10s | P1 |
| TC-ZR-008 | Rapid sequential searches | Type, search, type different, search quickly | No race conditions; latest query's results displayed | P0 |

---

## 7. Responsive & Cross-Browser (TC-RX)

### 7.1 Breakpoints

| ID | Test Case | Steps | Expected Result | Priority |
|----|-----------|-------|----------------|----------|
| TC-RX-001 | Desktop (1440px) | Resize to 1440px | 3-column grid; sidebar filters; full header | P0 |
| TC-RX-002 | Laptop (1024px) | Resize to 1024px | 3 or 2-column grid; filters may collapse | P0 |
| TC-RX-003 | Tablet (768px) | Resize to 768px | 2-column grid; filter button (not sidebar) | P0 |
| TC-RX-004 | Mobile (375px) | Resize to 375px | Single column; filter button; compact cards | P0 |
| TC-RX-005 | Small mobile (320px) | Resize to 320px | No horizontal scroll; all content visible | P1 |
| TC-RX-006 | Large desktop (1920px) | Resize to 1920px | Content properly contained; not stretched | P1 |

### 7.2 Cross-Browser

| ID | Test Case | Steps | Expected Result | Priority |
|----|-----------|-------|----------------|----------|
| TC-RX-010 | Chrome (latest) | Full test suite | All tests pass | P0 |
| TC-RX-011 | Safari (latest) | Core test suite | All P0 tests pass | P0 |
| TC-RX-012 | Firefox (latest) | Core test suite | All P0 tests pass | P0 |
| TC-RX-013 | Edge (latest) | Core test suite | All P0 tests pass | P1 |
| TC-RX-014 | iOS Safari | Core mobile tests | All mobile tests pass | P0 |
| TC-RX-015 | Android Chrome | Core mobile tests | All mobile tests pass | P0 |

---

## 8. Accessibility (TC-AX)

| ID | Test Case | Steps | Expected Result | Priority |
|----|-----------|-------|----------------|----------|
| TC-AX-001 | Keyboard-only navigation | Tab through all interactive elements | All elements reachable and operable via keyboard | P0 |
| TC-AX-002 | Screen reader — search bar | Navigate to search with screen reader | "Search campaigns" or equivalent label announced | P0 |
| TC-AX-003 | Screen reader — results | Navigate results with screen reader | Campaign title, amount, category announced per card | P0 |
| TC-AX-004 | Screen reader — autocomplete | Open autocomplete with screen reader | Suggestions announced; selection communicates | P0 |
| TC-AX-005 | Color contrast | Audit all text | WCAG 2.1 AA contrast ratios met (4.5:1 body, 3:1 large text) | P0 |
| TC-AX-006 | Focus indicators | Tab through elements | Visible focus ring on all interactive elements | P0 |
| TC-AX-007 | ARIA roles on autocomplete | Inspect autocomplete dropdown | `role="listbox"`, `role="option"`, `aria-expanded`, `aria-activedescendant` present | P1 |
| TC-AX-008 | Skip to results link | Tab from top of page | "Skip to search results" link available | P1 |
| TC-AX-009 | Reduced motion | Enable prefers-reduced-motion | Animations disabled or simplified | P1 |
| TC-AX-010 | Zoom to 200% | Browser zoom to 200% | No content overlap or horizontal scroll | P0 |

---

## 9. Performance (TC-PF)

| ID | Test Case | Steps | Expected Result | Priority |
|----|-----------|-------|----------------|----------|
| TC-PF-001 | Initial page load | Load homepage on 4G | First Contentful Paint < 1.5s; LCP < 2.5s | P0 |
| TC-PF-002 | Search response time | Execute search query | Results displayed in < 300ms from query submission | P0 |
| TC-PF-003 | Autocomplete response | Type single character | Suggestions appear within 200ms | P0 |
| TC-PF-004 | Filter application speed | Apply a filter | Results update within 300ms | P0 |
| TC-PF-005 | Sort change speed | Change sort order | Results reorder within 300ms | P0 |
| TC-PF-006 | Lighthouse mobile score | Run Lighthouse on mobile | Performance score > 90 | P0 |
| TC-PF-007 | Lighthouse desktop score | Run Lighthouse on desktop | Performance score > 95 | P1 |
| TC-PF-008 | Memory usage | Execute 50 sequential searches | No memory leaks; tab memory < 100MB | P1 |
| TC-PF-009 | Image lazy loading | Scroll through 50+ results | Images below fold load only when scrolling near them | P1 |
| TC-PF-010 | Bundle size | Inspect network tab | Total JS < 200KB gzipped; total CSS < 50KB gzipped | P1 |

---

## 10. Discovery Features (TC-DS)

| ID | Test Case | Steps | Expected Result | Priority |
|----|-----------|-------|----------------|----------|
| TC-DS-001 | Trending section on homepage | Load homepage | "Trending Campaigns" section visible with carousel | P1 |
| TC-DS-002 | Category browsing | Click category on homepage or results page | Category-specific results load | P0 |
| TC-DS-003 | Category pills/tags | View results page | Horizontal scrollable category pills above results | P1 |
| TC-DS-004 | Featured/hero campaign | Load homepage | Featured campaign prominently displayed | P1 |

---

## 11. Integration & Data Integrity (TC-DI)

| ID | Test Case | Steps | Expected Result | Priority |
|----|-----------|-------|----------------|----------|
| TC-DI-001 | Algolia index connection | Load search page | Connection established; no console errors | P0 |
| TC-DI-002 | All mock data indexed | Search for each category | Results from all categories retrievable | P0 |
| TC-DI-003 | Data field completeness | Inspect result cards | All indexed fields (title, amount, goal, location, etc.) render correctly | P0 |
| TC-DI-004 | Currency formatting | View amount raised/goal | Properly formatted with $ sign and commas (e.g., "$45,230") | P0 |
| TC-DI-005 | Percentage calculation | Campaign 45230/50000 | Shows "90% funded" or equivalent | P0 |
| TC-DI-006 | Date formatting | Campaign creation date shown | Human-readable format (e.g., "Created 3 days ago") | P1 |

---

## Test Execution Summary

| Priority | Count | Description |
|----------|-------|-------------|
| P0 | 78 | Must pass before any release; critical functionality |
| P1 | 42 | Should pass; important for quality but not blocking |
| P2 | 0 | Nice to have for this phase |
| **Total** | **120** | |

### Test Execution Order
1. **Smoke tests:** TC-SB-001, TC-SB-010, TC-AC-001, TC-SR-001, TC-FL-002, TC-SO-002, TC-DI-001
2. **Core search flow:** All TC-SB, TC-AC, TC-SR
3. **Filtering & sorting:** All TC-FL, TC-SO
4. **Edge cases:** All TC-ZR
5. **Responsive & cross-browser:** All TC-RX
6. **Accessibility:** All TC-AX
7. **Performance:** All TC-PF
8. **Discovery:** All TC-DS
9. **Data integrity:** All TC-DI

### Defect Severity Definitions
- **S1 (Blocker):** Search doesn't work; page crashes; data corruption
- **S2 (Critical):** Core feature broken (filters don't work, results don't load)
- **S3 (Major):** Feature works but with significant UX issue (layout broken on mobile)
- **S4 (Minor):** Cosmetic or minor usability issue (alignment, color, hover state)

---

*Maintained by: Sr. QE Engineer, Search & Discovery*
*Test framework: Manual + automated (Playwright/Cypress recommended for regression)*
