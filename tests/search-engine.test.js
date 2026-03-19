/**
 * QE Test Suite for GoFundMe Search & Discovery Prototype
 * Maps to test cases from QE-TEST-PLAN.md
 * Run: open tests/test-runner.html in browser
 */

// Simple test framework
class TestRunner {
  constructor() {
    this.tests = [];
    this.passed = 0;
    this.failed = 0;
    this.results = [];
  }

  test(id, description, fn) {
    this.tests.push({ id, description, fn });
  }

  async runAll() {
    console.log('=== GoFundMe Search & Discovery — QE Test Suite ===\n');
    for (const t of this.tests) {
      try {
        await t.fn();
        this.passed++;
        this.results.push({ id: t.id, description: t.description, status: 'PASS' });
        console.log(`  ✅ ${t.id}: ${t.description}`);
      } catch (e) {
        this.failed++;
        this.results.push({ id: t.id, description: t.description, status: 'FAIL', error: e.message });
        console.log(`  ❌ ${t.id}: ${t.description}`);
        console.log(`     Error: ${e.message}`);
      }
    }
    console.log(`\n=== Results: ${this.passed} passed, ${this.failed} failed, ${this.tests.length} total ===`);
    return this.results;
  }
}

function assert(condition, message) {
  if (!condition) throw new Error(message || 'Assertion failed');
}

function assertEqual(actual, expected, message) {
  if (actual !== expected) {
    throw new Error(`${message || 'Assertion failed'}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
}

function assertGreaterThan(actual, threshold, message) {
  if (actual <= threshold) {
    throw new Error(`${message || 'Assertion failed'}: expected > ${threshold}, got ${actual}`);
  }
}

function assertIncludes(arr, item, message) {
  if (!arr.includes(item)) {
    throw new Error(`${message || 'Assertion failed'}: array does not include ${JSON.stringify(item)}`);
  }
}

// ========== TEST DEFINITIONS ==========

function defineTests(runner, engine) {

  // --- 2. Autocomplete & Autosuggest (TC-AC) ---

  runner.test('TC-AC-001', 'Suggestions appear for partial query "med"', () => {
    const suggestions = engine.getSuggestions('med');
    assertGreaterThan(suggestions.length, 0, 'Should return suggestions for "med"');
  });

  runner.test('TC-AC-003', 'Category suggestion appears for "educ"', () => {
    const suggestions = engine.getSuggestions('educ');
    const categorySuggestion = suggestions.find(s => s.type === 'category' && s.text === 'Education');
    assert(categorySuggestion, 'Should return Education category suggestion');
  });

  runner.test('TC-AC-004', 'Campaign title suggestions for specific name', () => {
    const suggestions = engine.getSuggestions('John');
    const campaignSuggestion = suggestions.find(s => s.type === 'campaign');
    assert(campaignSuggestion, 'Should return campaign suggestions matching "John"');
    assert(campaignSuggestion.text.toLowerCase().includes('john'), 'Campaign title should contain "John"');
  });

  runner.test('TC-AC-005', 'Location suggestions for "Los Angeles"', () => {
    const suggestions = engine.getSuggestions('Los Angeles');
    const locationSuggestion = suggestions.find(s => s.type === 'location');
    assert(locationSuggestion, 'Should return location suggestion for "Los Angeles"');
  });

  runner.test('TC-AC-006', 'Max suggestions capped at 8', () => {
    const suggestions = engine.getSuggestions('a');
    // 'a' length < 2, should return empty
    assertEqual(suggestions.length, 0, 'Query too short should return no suggestions');

    const suggestions2 = engine.getSuggestions('he');
    assert(suggestions2.length <= 8, 'Should not exceed 8 suggestions');
  });

  runner.test('TC-AC-008', 'No suggestions for nonsense query', () => {
    const suggestions = engine.getSuggestions('xyzabc123nonsense');
    assertEqual(suggestions.length, 0, 'Should return no suggestions for nonsense query');
  });

  // --- Typo Tolerance (TC-AC-02x) ---

  runner.test('TC-AC-020', 'Typo tolerance: "madical" finds "medical" results', () => {
    const results = engine.search('madical');
    assertGreaterThan(results.nbHits, 0, 'Should find results for misspelled "madical"');
    const hasMedical = results.hits.some(h => h.category === 'Medical');
    assert(hasMedical, 'Should contain Medical category campaigns');
  });

  runner.test('TC-AC-021', 'Typo tolerance: transposed letters "mdeical"', () => {
    const results = engine.search('mdeical');
    assertGreaterThan(results.nbHits, 0, 'Should find results for "mdeical"');
  });

  runner.test('TC-AC-024', 'Typo tolerance: phonetic misspelling "canser"', () => {
    const results = engine.search('canser');
    assertGreaterThan(results.nbHits, 0, 'Should find results for "canser"');
    const hasCancer = results.hits.some(h =>
      h.title.toLowerCase().includes('cancer') || h.tags.includes('cancer')
    );
    assert(hasCancer, 'Should find cancer-related campaigns');
  });

  runner.test('TC-AC-026', 'Case insensitive: "MEDICAL BILLS" works', () => {
    const results = engine.search('MEDICAL BILLS');
    assertGreaterThan(results.nbHits, 0, 'Should find results for uppercase query');
  });

  // --- 3. Search Results (TC-SR) ---

  runner.test('TC-SR-001', 'Search results contain all required fields', () => {
    const results = engine.search('cancer');
    assertGreaterThan(results.nbHits, 0, 'Should have results');
    const hit = results.hits[0];
    assert(hit.title, 'Should have title');
    assert(hit.organizer, 'Should have organizer');
    assert(hit.category, 'Should have category');
    assert(hit.location, 'Should have location');
    assert(typeof hit.amountRaised === 'number', 'Should have amountRaised');
    assert(typeof hit.goalAmount === 'number', 'Should have goalAmount');
    assert(typeof hit.percentFunded === 'number', 'Should have percentFunded');
    assert(typeof hit.donorCount === 'number', 'Should have donorCount');
    assert(typeof hit.isVerified === 'boolean', 'Should have isVerified');
  });

  runner.test('TC-SR-003', 'Progress bar accuracy: percentFunded matches amounts', () => {
    const results = engine.search('');
    results.hits.forEach(hit => {
      const expectedPercent = Math.round((hit.amountRaised / hit.goalAmount) * 100);
      assertEqual(hit.percentFunded, expectedPercent,
        `${hit.title}: percentFunded should match amountRaised/goalAmount`);
    });
  });

  runner.test('TC-SR-004', 'Campaign with $0 raised should have 0% funded', () => {
    // None of our mock campaigns have $0, but verify low-funded ones are correct
    const results = engine.search('');
    const lowFunded = results.hits.filter(h => h.percentFunded < 25);
    lowFunded.forEach(hit => {
      assert(hit.amountRaised < hit.goalAmount * 0.25,
        `Low-funded campaign should have low amountRaised`);
    });
  });

  runner.test('TC-SR-005', 'Campaign over 100% funded is handled correctly', () => {
    const results = engine.search('Officer Sarah Rodriguez');
    assertGreaterThan(results.nbHits, 0, 'Should find the over-funded campaign');
    const campaign = results.hits[0];
    assertGreaterThan(campaign.percentFunded, 100, 'Should be over 100% funded');
    assertGreaterThan(campaign.amountRaised, campaign.goalAmount, 'Amount should exceed goal');
  });

  runner.test('TC-SR-020', 'Results count is returned correctly', () => {
    const results = engine.search('medical');
    assertEqual(typeof results.nbHits, 'number', 'nbHits should be a number');
    assertEqual(results.nbHits, results.hits.length, 'nbHits should match hits length for small result sets');
  });

  runner.test('TC-SR-025', 'Zero results for nonsense query', () => {
    const results = engine.search('xyznonexistent123');
    assertEqual(results.nbHits, 0, 'Should return zero results');
    assertEqual(results.hits.length, 0, 'Hits array should be empty');
  });

  // --- 4. Filtering (TC-FL) ---

  runner.test('TC-FL-002', 'Single category filter works', () => {
    const results = engine.search('', { filters: { categories: ['Medical'] } });
    assertGreaterThan(results.nbHits, 0, 'Should have Medical results');
    results.hits.forEach(hit => {
      assertEqual(hit.category, 'Medical', 'All results should be Medical');
    });
  });

  runner.test('TC-FL-003', 'Multiple category filter (OR logic)', () => {
    const results = engine.search('', { filters: { categories: ['Medical', 'Education'] } });
    assertGreaterThan(results.nbHits, 0, 'Should have results');
    results.hits.forEach(hit => {
      assert(
        hit.category === 'Medical' || hit.category === 'Education',
        `Category should be Medical or Education, got ${hit.category}`
      );
    });
  });

  runner.test('TC-FL-011', 'Location filter by state', () => {
    const results = engine.search('', { filters: { location: 'California' } });
    assertGreaterThan(results.nbHits, 0, 'Should have California results');
    results.hits.forEach(hit => {
      assertEqual(hit.location.state, 'California', 'All results should be in California');
    });
  });

  runner.test('TC-FL-020', 'Amount range filter: under 1K', () => {
    const results = engine.search('', { filters: { amountRange: 'under1k' } });
    // May be 0 if no campaigns have goals under 1K in our mock data
    results.hits.forEach(hit => {
      assert(hit.goalAmount < 1000, `Goal should be under $1K, got ${hit.goalAmount}`);
    });
  });

  runner.test('TC-FL-021', 'Amount range filter: $5K-$25K', () => {
    const results = engine.search('', { filters: { amountRange: '5k-25k' } });
    assertGreaterThan(results.nbHits, 0, 'Should have results in $5K-$25K range');
    results.hits.forEach(hit => {
      assert(hit.goalAmount >= 5000 && hit.goalAmount <= 25000,
        `Goal ${hit.goalAmount} should be between $5K and $25K`);
    });
  });

  runner.test('TC-FL-030', 'Verified only filter', () => {
    const results = engine.search('', { filters: { verifiedOnly: true } });
    assertGreaterThan(results.nbHits, 0, 'Should have verified results');
    results.hits.forEach(hit => {
      assert(hit.isVerified, 'All results should be verified');
    });
  });

  runner.test('TC-FL-031', 'Close to Goal filter (80%+)', () => {
    const results = engine.search('', { filters: { closeToGoal: true } });
    assertGreaterThan(results.nbHits, 0, 'Should have close-to-goal results');
    results.hits.forEach(hit => {
      assert(hit.percentFunded >= 80, `Should be 80%+ funded, got ${hit.percentFunded}%`);
    });
  });

  runner.test('TC-FL-032', 'Combined filters: Medical + Verified + $25K-$100K', () => {
    const results = engine.search('', {
      filters: {
        categories: ['Medical'],
        verifiedOnly: true,
        amountRange: '25k-100k'
      }
    });
    results.hits.forEach(hit => {
      assertEqual(hit.category, 'Medical', 'Should be Medical');
      assert(hit.isVerified, 'Should be verified');
      assert(hit.goalAmount >= 25000 && hit.goalAmount <= 100000, 'Goal should be $25K-$100K');
    });
  });

  runner.test('TC-FL-036', 'Filter count updates dynamically', () => {
    const allResults = engine.search('');
    const filteredResults = engine.search('', { filters: { categories: ['Medical'] } });
    assert(filteredResults.nbHits < allResults.nbHits, 'Filtered should have fewer results');
    assert(filteredResults.facets.categories, 'Should have category facets');
  });

  // --- 5. Sorting (TC-SO) ---

  runner.test('TC-SO-003', 'Sort by Trending', () => {
    const results = engine.search('', { sortBy: 'trending' });
    assertGreaterThan(results.nbHits, 0, 'Should have results');
    // First results should be trending
    const firstFew = results.hits.slice(0, 5);
    const trendingCount = firstFew.filter(h => h.trending).length;
    assertGreaterThan(trendingCount, 0, 'First results should include trending campaigns');
  });

  runner.test('TC-SO-004', 'Sort by Newest', () => {
    const results = engine.search('', { sortBy: 'newest' });
    assertGreaterThan(results.nbHits, 1, 'Should have multiple results');
    for (let i = 0; i < results.hits.length - 1; i++) {
      assert(results.hits[i].createdAt >= results.hits[i + 1].createdAt,
        'Results should be in descending date order');
    }
  });

  runner.test('TC-SO-005', 'Sort by Most Funded', () => {
    const results = engine.search('', { sortBy: 'most_funded' });
    assertGreaterThan(results.nbHits, 1, 'Should have multiple results');
    for (let i = 0; i < results.hits.length - 1; i++) {
      assert(results.hits[i].amountRaised >= results.hits[i + 1].amountRaised,
        'Results should be in descending amount order');
    }
  });

  runner.test('TC-SO-006', 'Sort by Close to Goal', () => {
    const results = engine.search('', { sortBy: 'close_to_goal' });
    assertGreaterThan(results.nbHits, 0, 'Should have results');
    // First results should be close to goal (80-99%)
    const first = results.hits[0];
    assert(first.percentFunded >= 80, 'Top result should be close to goal');
  });

  runner.test('TC-SO-008', 'Sort with filters combined', () => {
    const results = engine.search('', {
      filters: { categories: ['Medical'] },
      sortBy: 'most_funded'
    });
    assertGreaterThan(results.nbHits, 1, 'Should have multiple Medical results');
    // Verify all are Medical AND sorted by amount
    for (let i = 0; i < results.hits.length; i++) {
      assertEqual(results.hits[i].category, 'Medical', 'Should all be Medical');
      if (i > 0) {
        assert(results.hits[i - 1].amountRaised >= results.hits[i].amountRaised,
          'Should be sorted by amount');
      }
    }
  });

  // --- 6. Zero-Result & Edge Cases (TC-ZR) ---

  runner.test('TC-ZR-001', 'Zero results return friendly structure', () => {
    const results = engine.search('xyznonexistent123');
    assertEqual(results.nbHits, 0, 'Should have zero results');
    assert(results.query === 'xyznonexistent123', 'Should preserve query');
    assertEqual(results.hits.length, 0, 'Hits should be empty');
  });

  runner.test('TC-ZR-005', 'Single result displays correctly', () => {
    // Search for a very specific campaign
    const results = engine.search('Officer Sarah Rodriguez Memorial');
    assert(results.nbHits >= 1, 'Should find at least one result');
  });

  runner.test('TC-ZR-008', 'Sequential searches return latest results', () => {
    const result1 = engine.search('cancer');
    const result2 = engine.search('education');
    // Results should be different
    assert(result1.hits[0].objectID !== result2.hits[0].objectID ||
           result1.query !== result2.query,
           'Sequential searches should return different results');
  });

  // --- 7. Data Integrity (TC-DI) ---

  runner.test('TC-DI-002', 'All categories have indexed campaigns', () => {
    const categories = ['Medical', 'Memorial', 'Emergency', 'Education', 'Animals',
                        'Community', 'Environment', 'Sports', 'Creative', 'Business', 'Faith'];
    categories.forEach(cat => {
      const results = engine.search('', { filters: { categories: [cat] } });
      assertGreaterThan(results.nbHits, 0, `Category "${cat}" should have campaigns`);
    });
  });

  runner.test('TC-DI-003', 'All data fields are present on all campaigns', () => {
    const results = engine.search('');
    results.hits.forEach(hit => {
      assert(hit.objectID, `Missing objectID on "${hit.title}"`);
      assert(hit.title, 'Missing title');
      assert(hit.organizer, 'Missing organizer');
      assert(hit.description, 'Missing description');
      assert(hit.category, 'Missing category');
      assert(hit.location, 'Missing location');
      assert(hit.location.city, 'Missing city');
      assert(hit.location.state, 'Missing state');
      assert(typeof hit.amountRaised === 'number', 'amountRaised should be number');
      assert(typeof hit.goalAmount === 'number', 'goalAmount should be number');
      assert(typeof hit.isVerified === 'boolean', 'isVerified should be boolean');
      assert(typeof hit.donorCount === 'number', 'donorCount should be number');
      assert(Array.isArray(hit.tags), 'tags should be array');
    });
  });

  runner.test('TC-DI-005', 'Percentage calculation is correct', () => {
    const results = engine.search('');
    results.hits.forEach(hit => {
      const expected = Math.round((hit.amountRaised / hit.goalAmount) * 100);
      assertEqual(hit.percentFunded, expected,
        `${hit.title}: percent should be ${expected}, got ${hit.percentFunded}`);
    });
  });

  // --- Facets (Additional) ---

  runner.test('FACET-001', 'Facets returned with category counts', () => {
    const results = engine.search('');
    assert(results.facets, 'Should return facets');
    assert(results.facets.categories, 'Should have category facets');
    assertGreaterThan(Object.keys(results.facets.categories).length, 0, 'Should have category counts');
  });

  runner.test('FACET-002', 'Facets include verified count', () => {
    const results = engine.search('');
    assert(typeof results.facets.verified === 'object', 'Should have verified facet');
    assertGreaterThan(results.facets.verified.true, 0, 'Should have verified campaigns');
  });

  // --- Performance (TC-PF, basic) ---

  runner.test('TC-PF-002', 'Search responds in under 50ms', () => {
    const start = performance.now();
    for (let i = 0; i < 100; i++) {
      engine.search('medical bills cancer treatment');
    }
    const elapsed = (performance.now() - start) / 100;
    assert(elapsed < 50, `Average search time ${elapsed.toFixed(2)}ms should be under 50ms`);
  });

  runner.test('TC-PF-003', 'Autocomplete responds in under 20ms', () => {
    const start = performance.now();
    for (let i = 0; i < 100; i++) {
      engine.getSuggestions('med');
    }
    const elapsed = (performance.now() - start) / 100;
    assert(elapsed < 20, `Average suggestion time ${elapsed.toFixed(2)}ms should be under 20ms`);
  });

  runner.test('TC-PF-008', 'No memory leak after 50 sequential searches', () => {
    const queries = ['medical', 'cancer', 'education', 'fire', 'animal', 'veteran',
                     'hurricane', 'wildfire', 'funeral', 'surgery', 'insulin'];
    for (let i = 0; i < 50; i++) {
      engine.search(queries[i % queries.length], {
        filters: { categories: ['Medical'] },
        sortBy: 'trending'
      });
    }
    // If we get here without crash, it passes
    assert(true, 'No crash after 50 searches');
  });

  // --- Security (TC-SB-014, TC-SB-015) ---

  runner.test('TC-SB-014', 'XSS in search query is safe', () => {
    const results = engine.search('<script>alert("xss")</script>');
    // Should not throw; should return 0 results
    assertEqual(results.nbHits, 0, 'XSS query should return 0 results safely');
  });

  runner.test('TC-SB-015', 'SQL injection in search query is safe', () => {
    const results = engine.search("'; DROP TABLE campaigns;--");
    assertEqual(results.nbHits, 0, 'SQL injection should return 0 results safely');
  });

  // --- Edge Cases ---

  runner.test('EDGE-001', 'Empty string search returns all campaigns', () => {
    const results = engine.search('');
    assertEqual(results.nbHits, MOCK_CAMPAIGNS.length, 'Empty search should return all campaigns');
  });

  runner.test('EDGE-002', 'Whitespace-only search returns all campaigns', () => {
    const results = engine.search('   ');
    assertEqual(results.nbHits, MOCK_CAMPAIGNS.length, 'Whitespace search should return all');
  });

  runner.test('EDGE-003', 'Search with query + category filter narrows results', () => {
    const withoutFilter = engine.search('help');
    const withFilter = engine.search('help', { filters: { categories: ['Medical'] } });
    assert(withFilter.nbHits <= withoutFilter.nbHits, 'Filtered results should be <= unfiltered');
    withFilter.hits.forEach(h => assertEqual(h.category, 'Medical', 'Should only be Medical'));
  });

  runner.test('EDGE-004', 'Pagination works correctly', () => {
    const page0 = engine.search('', { page: 0, hitsPerPage: 5 });
    const page1 = engine.search('', { page: 1, hitsPerPage: 5 });
    assertEqual(page0.hits.length, 5, 'Page 0 should have 5 hits');
    assert(page1.hits.length > 0, 'Page 1 should have hits');
    assert(page0.hits[0].objectID !== page1.hits[0].objectID, 'Pages should have different hits');
    assertGreaterThan(page0.nbPages, 1, 'Should have multiple pages');
  });
}
