/**
 * GoFundMe Search & Discovery — Next Gen Prototype
 * Main application controller
 */
document.addEventListener('DOMContentLoaded', () => {
  const engine = new SearchEngine(MOCK_CAMPAIGNS);

  // DOM elements
  const searchInput = document.getElementById('search-input');
  const searchClear = document.getElementById('search-clear');
  const searchForm = document.getElementById('search-form');
  const autocompleteDropdown = document.getElementById('autocomplete-dropdown');
  const resultsGrid = document.getElementById('results-grid');
  const resultsCount = document.getElementById('results-count');
  const sortSelect = document.getElementById('sort-select');
  const categoryPills = document.getElementById('category-pills');
  const activeFiltersContainer = document.getElementById('active-filters');
  const zeroResults = document.getElementById('zero-results');
  const mobileFilterToggle = document.getElementById('mobile-filter-toggle');
  const mobileFilterDrawer = document.getElementById('mobile-filter-drawer');
  const mobileFilterOverlay = document.getElementById('mobile-filter-overlay');
  const mobileFilterClose = document.getElementById('mobile-filter-close');
  const btnApplyFilters = document.getElementById('btn-apply-filters');
  const btnResetFilters = document.getElementById('btn-reset-filters');
  const filterCountBadge = document.getElementById('filter-count-badge');

  // State
  let currentQuery = '';
  let currentSort = 'relevance';
  let currentFilters = {
    categories: [],
    verifiedOnly: false,
    closeToGoal: false,
    amountRange: null
  };
  let autocompleteIndex = -1;
  let debounceTimer = null;

  // ========== SEARCH ==========

  function executeSearch() {
    showSkeletonLoading();

    // Simulate network latency for realism
    setTimeout(() => {
      const results = engine.search(currentQuery, {
        filters: currentFilters,
        sortBy: currentSort
      });
      renderResults(results);
    }, 150);
  }

  function showSkeletonLoading() {
    const skeletons = Array(6).fill(0).map(() => `
      <div class="skeleton-card">
        <div class="skeleton-image"></div>
        <div class="skeleton-body">
          <div class="skeleton-line medium"></div>
          <div class="skeleton-line short"></div>
          <div class="skeleton-bar"></div>
          <div class="skeleton-line short"></div>
        </div>
      </div>
    `).join('');
    resultsGrid.innerHTML = skeletons;
    zeroResults.style.display = 'none';
  }

  function renderResults(results) {
    // Update count
    resultsCount.innerHTML = results.nbHits > 0
      ? `<strong>${results.nbHits}</strong> campaign${results.nbHits !== 1 ? 's' : ''} found`
      : '';

    // Zero results
    if (results.nbHits === 0) {
      resultsGrid.innerHTML = '';
      zeroResults.style.display = 'block';
      document.getElementById('zero-query').textContent = currentQuery || 'your search';
      return;
    }

    zeroResults.style.display = 'none';
    resultsGrid.innerHTML = results.hits.map(campaign => renderCampaignCard(campaign)).join('');

    // Update facet counts on filter buttons
    updateFacetCounts(results.facets);
  }

  function renderCampaignCard(c) {
    const percentFunded = Math.min(c.percentFunded, 100);
    const isOverGoal = c.percentFunded > 100;
    const categoryClass = c.category.toLowerCase();
    const timeAgo = getTimeAgo(c.lastDonationAt);
    const createdAgo = getTimeAgo(c.createdAt);
    const isNew = (Date.now() - c.createdAt) < 7 * 86400000;

    const categoryIcons = {
      'Medical': '🏥', 'Memorial': '🕯️', 'Emergency': '🚨',
      'Education': '🎓', 'Animals': '🐾', 'Community': '🏘️',
      'Environment': '🌍', 'Sports': '⚽', 'Creative': '🎨',
      'Business': '💼', 'Faith': '⛪'
    };

    let badges = '';
    if (c.isVerified) {
      badges += `<span class="badge badge-verified">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
        Verified
      </span>`;
    }
    if (c.trending) {
      badges += `<span class="badge badge-trending">
        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
        Trending
      </span>`;
    }
    if (c.percentFunded >= 80 && c.percentFunded < 100) {
      badges += `<span class="badge badge-close-to-goal">Close to goal</span>`;
    }
    if (isNew) {
      badges += `<span class="badge badge-new">New</span>`;
    }
    if (c.isNonprofit) {
      badges += `<span class="badge badge-nonprofit">Nonprofit</span>`;
    }

    return `
      <article class="campaign-card" role="article" aria-label="${escapeHtml(c.title)}" tabindex="0">
        <div class="card-image ${categoryClass}">
          <div class="card-image-placeholder">${categoryIcons[c.category] || '💚'}</div>
          <div class="card-badges">${badges}</div>
          <div class="card-category">${c.category}</div>
        </div>
        <div class="card-body">
          <h3 class="card-title">${escapeHtml(c.title)}</h3>
          <div class="card-organizer">by <span>${escapeHtml(c.organizer)}</span></div>
          <div class="card-progress">
            <div class="progress-bar-track">
              <div class="progress-bar-fill ${isOverGoal ? 'over-goal' : ''}" style="width: ${percentFunded}%"></div>
            </div>
          </div>
          <div class="card-stats">
            <div class="card-raised">
              ${formatCurrency(c.amountRaised)} <span class="goal">of ${formatCurrency(c.goalAmount)}</span>
            </div>
          </div>
          <div class="card-meta">
            <span class="card-meta-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              ${c.donorCount.toLocaleString()} donors
            </span>
            <span class="card-meta-item card-location">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
              ${escapeHtml(c.location.city)}, ${escapeHtml(c.location.state)}
            </span>
            <span class="card-meta-item" title="Last donation ${timeAgo}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              ${timeAgo}
            </span>
          </div>
        </div>
      </article>
    `;
  }

  // ========== AUTOCOMPLETE ==========

  function showAutocomplete() {
    const query = searchInput.value.trim();

    if (query.length < 2) {
      // Show trending searches
      renderTrendingSuggestions();
      return;
    }

    const suggestions = engine.getSuggestions(query);
    if (suggestions.length === 0) {
      autocompleteDropdown.classList.remove('open');
      return;
    }

    let html = '';

    // Group by type
    const campaigns = suggestions.filter(s => s.type === 'campaign');
    const categories = suggestions.filter(s => s.type === 'category');
    const locations = suggestions.filter(s => s.type === 'location');
    const tags = suggestions.filter(s => s.type === 'tag');

    if (categories.length > 0) {
      html += `<div class="autocomplete-section-label">Categories</div>`;
      categories.forEach((s, i) => {
        html += renderSuggestionItem(s, query, `cat-${i}`);
      });
    }

    if (campaigns.length > 0) {
      html += `<div class="autocomplete-section-label">Campaigns</div>`;
      campaigns.forEach((s, i) => {
        html += renderSuggestionItem(s, query, `camp-${i}`);
      });
    }

    if (locations.length > 0) {
      html += `<div class="autocomplete-section-label">Locations</div>`;
      locations.forEach((s, i) => {
        html += renderSuggestionItem(s, query, `loc-${i}`);
      });
    }

    if (tags.length > 0) {
      html += `<div class="autocomplete-section-label">Related</div>`;
      tags.forEach((s, i) => {
        html += renderSuggestionItem(s, query, `tag-${i}`);
      });
    }

    autocompleteDropdown.innerHTML = html;
    autocompleteDropdown.classList.add('open');
    autocompleteIndex = -1;

    // Attach click handlers
    autocompleteDropdown.querySelectorAll('.autocomplete-item').forEach(item => {
      item.addEventListener('click', () => {
        const text = item.dataset.text;
        const type = item.dataset.type;
        searchInput.value = text;
        currentQuery = text;
        autocompleteDropdown.classList.remove('open');

        if (type === 'category') {
          currentFilters.categories = [text];
          currentQuery = '';
          searchInput.value = '';
          updateCategoryPills();
        }

        executeSearch();
        updateActiveFilters();
      });
    });
  }

  function renderSuggestionItem(suggestion, query, id) {
    const highlighted = highlightMatch(suggestion.text, query);
    let iconClass = suggestion.type;
    let iconContent = '';
    let secondary = '';
    let verifiedBadge = '';

    switch (suggestion.type) {
      case 'trending':
        iconContent = `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>`;
        secondary = 'Trending';
        break;
      case 'campaign':
        iconContent = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`;
        secondary = suggestion.category;
        if (suggestion.isVerified) {
          verifiedBadge = `<svg class="badge-verified-small" viewBox="0 0 24 24" fill="var(--color-verified)"><path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`;
        }
        break;
      case 'category':
        iconContent = suggestion.icon || '📁';
        secondary = `${suggestion.count} campaigns`;
        break;
      case 'location':
        iconContent = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`;
        secondary = 'Location';
        break;
      case 'tag':
        iconContent = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>`;
        secondary = `${suggestion.count} campaigns`;
        break;
    }

    return `
      <div class="autocomplete-item" role="option" id="ac-${id}" data-text="${escapeHtml(suggestion.text)}" data-type="${suggestion.type}">
        <div class="autocomplete-item-icon ${iconClass}">${iconContent}</div>
        <div class="autocomplete-item-text">
          <div class="primary">${highlighted}</div>
          <div class="secondary">${secondary}</div>
        </div>
        ${verifiedBadge}
      </div>
    `;
  }

  function renderTrendingSuggestions() {
    if (searchInput.value.trim().length > 0) return;

    let html = `<div class="autocomplete-section-label">Trending Searches</div>`;
    TRENDING_SEARCHES.forEach((s, i) => {
      html += `
        <div class="autocomplete-item" role="option" id="ac-trend-${i}" data-text="${escapeHtml(s.text)}" data-type="trending">
          <div class="autocomplete-item-icon trending">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
          </div>
          <div class="autocomplete-item-text">
            <div class="primary">${escapeHtml(s.text)}</div>
            <div class="secondary">Trending</div>
          </div>
        </div>
      `;
    });

    autocompleteDropdown.innerHTML = html;
    autocompleteDropdown.classList.add('open');
    autocompleteIndex = -1;

    autocompleteDropdown.querySelectorAll('.autocomplete-item').forEach(item => {
      item.addEventListener('click', () => {
        searchInput.value = item.dataset.text;
        currentQuery = item.dataset.text;
        autocompleteDropdown.classList.remove('open');
        executeSearch();
      });
    });
  }

  // ========== FILTERS ==========

  function updateCategoryPills() {
    const pills = categoryPills.querySelectorAll('.category-pill');
    pills.forEach(pill => {
      const cat = pill.dataset.category;
      if (cat === 'all') {
        pill.classList.toggle('active', currentFilters.categories.length === 0);
      } else {
        pill.classList.toggle('active', currentFilters.categories.includes(cat));
      }
    });
  }

  function updateActiveFilters() {
    const chips = [];

    currentFilters.categories.forEach(cat => {
      chips.push({ label: cat, type: 'category', value: cat });
    });
    if (currentFilters.verifiedOnly) {
      chips.push({ label: 'Verified Only', type: 'verified' });
    }
    if (currentFilters.closeToGoal) {
      chips.push({ label: 'Close to Goal', type: 'closeToGoal' });
    }
    if (currentFilters.amountRange) {
      const labels = {
        'under1k': 'Under $1K',
        '1k-5k': '$1K - $5K',
        '5k-25k': '$5K - $25K',
        '25k-100k': '$25K - $100K',
        '100k+': '$100K+'
      };
      chips.push({ label: labels[currentFilters.amountRange], type: 'amountRange' });
    }

    if (chips.length === 0) {
      activeFiltersContainer.innerHTML = '';
      activeFiltersContainer.style.display = 'none';
      filterCountBadge.style.display = 'none';
      return;
    }

    filterCountBadge.textContent = chips.length;
    filterCountBadge.style.display = 'inline-flex';

    let html = chips.map(chip => `
      <span class="filter-chip">
        ${escapeHtml(chip.label)}
        <button data-type="${chip.type}" data-value="${chip.value || ''}" aria-label="Remove ${escapeHtml(chip.label)} filter">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </span>
    `).join('');

    html += `<button class="clear-all-btn" id="clear-all-filters">Clear all</button>`;
    activeFiltersContainer.innerHTML = html;
    activeFiltersContainer.style.display = 'flex';

    // Chip remove handlers
    activeFiltersContainer.querySelectorAll('.filter-chip button').forEach(btn => {
      btn.addEventListener('click', () => {
        const type = btn.dataset.type;
        const value = btn.dataset.value;
        if (type === 'category') {
          currentFilters.categories = currentFilters.categories.filter(c => c !== value);
        } else if (type === 'verified') {
          currentFilters.verifiedOnly = false;
        } else if (type === 'closeToGoal') {
          currentFilters.closeToGoal = false;
        } else if (type === 'amountRange') {
          currentFilters.amountRange = null;
        }
        updateCategoryPills();
        updateFilterButtons();
        updateActiveFilters();
        executeSearch();
      });
    });

    // Clear all
    const clearAll = document.getElementById('clear-all-filters');
    if (clearAll) {
      clearAll.addEventListener('click', clearAllFilters);
    }
  }

  function clearAllFilters() {
    currentFilters = { categories: [], verifiedOnly: false, closeToGoal: false, amountRange: null };
    updateCategoryPills();
    updateFilterButtons();
    updateActiveFilters();
    executeSearch();
  }

  function updateFilterButtons() {
    document.getElementById('filter-verified').classList.toggle('active', currentFilters.verifiedOnly);
    document.getElementById('filter-close-goal').classList.toggle('active', currentFilters.closeToGoal);

    // Amount range buttons
    document.querySelectorAll('.amount-filter-item').forEach(item => {
      const cb = item.querySelector('input');
      if (cb) cb.checked = currentFilters.amountRange === cb.value;
    });

    // Mobile filter checkboxes sync
    syncMobileFilters();
  }

  function updateFacetCounts(facets) {
    // Update category pill counts
    categoryPills.querySelectorAll('.category-pill .pill-count').forEach(el => {
      const cat = el.closest('.category-pill').dataset.category;
      if (cat === 'all') return;
      el.textContent = facets.categories[cat] || 0;
    });
  }

  // ========== MOBILE FILTERS ==========

  function openMobileFilters() {
    mobileFilterOverlay.classList.add('open');
    mobileFilterDrawer.classList.add('open');
    document.body.style.overflow = 'hidden';
    syncMobileFilters();
  }

  function closeMobileFilters() {
    mobileFilterOverlay.classList.remove('open');
    mobileFilterDrawer.classList.remove('open');
    document.body.style.overflow = '';
  }

  function syncMobileFilters() {
    // Sync category checkboxes
    mobileFilterDrawer.querySelectorAll('.mobile-category-cb').forEach(cb => {
      cb.checked = currentFilters.categories.includes(cb.value);
    });
    const mobileVerified = mobileFilterDrawer.querySelector('#mobile-filter-verified');
    if (mobileVerified) mobileVerified.checked = currentFilters.verifiedOnly;
    const mobileCloseGoal = mobileFilterDrawer.querySelector('#mobile-filter-close-goal');
    if (mobileCloseGoal) mobileCloseGoal.checked = currentFilters.closeToGoal;
  }

  function applyMobileFilters() {
    currentFilters.categories = [];
    mobileFilterDrawer.querySelectorAll('.mobile-category-cb:checked').forEach(cb => {
      currentFilters.categories.push(cb.value);
    });
    const mobileVerified = mobileFilterDrawer.querySelector('#mobile-filter-verified');
    currentFilters.verifiedOnly = mobileVerified ? mobileVerified.checked : false;
    const mobileCloseGoal = mobileFilterDrawer.querySelector('#mobile-filter-close-goal');
    currentFilters.closeToGoal = mobileCloseGoal ? mobileCloseGoal.checked : false;

    const selectedAmount = mobileFilterDrawer.querySelector('input[name="mobile-amount"]:checked');
    currentFilters.amountRange = selectedAmount ? selectedAmount.value : null;

    updateCategoryPills();
    updateFilterButtons();
    updateActiveFilters();
    executeSearch();
    closeMobileFilters();
  }

  // ========== EVENT LISTENERS ==========

  // Search input
  searchInput.addEventListener('input', () => {
    const val = searchInput.value;
    searchClear.classList.toggle('visible', val.length > 0);

    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      showAutocomplete();
    }, 150);
  });

  searchInput.addEventListener('focus', () => {
    showAutocomplete();
  });

  // Close autocomplete on outside click
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-container')) {
      autocompleteDropdown.classList.remove('open');
    }
    // Close filter dropdowns
    if (!e.target.closest('.filter-btn-wrapper')) {
      document.querySelectorAll('.filter-dropdown').forEach(d => d.classList.remove('open'));
    }
  });

  // Keyboard navigation for autocomplete
  searchInput.addEventListener('keydown', (e) => {
    const items = autocompleteDropdown.querySelectorAll('.autocomplete-item');
    if (!autocompleteDropdown.classList.contains('open') || items.length === 0) {
      if (e.key === 'Enter') {
        e.preventDefault();
        currentQuery = searchInput.value;
        autocompleteDropdown.classList.remove('open');
        executeSearch();
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      autocompleteIndex = Math.min(autocompleteIndex + 1, items.length - 1);
      updateAutocompleteHighlight(items);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      autocompleteIndex = Math.max(autocompleteIndex - 1, -1);
      updateAutocompleteHighlight(items);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (autocompleteIndex >= 0 && items[autocompleteIndex]) {
        items[autocompleteIndex].click();
      } else {
        currentQuery = searchInput.value;
        autocompleteDropdown.classList.remove('open');
        executeSearch();
      }
    } else if (e.key === 'Escape') {
      autocompleteDropdown.classList.remove('open');
      autocompleteIndex = -1;
    }
  });

  function updateAutocompleteHighlight(items) {
    items.forEach((item, i) => {
      item.classList.toggle('active', i === autocompleteIndex);
    });
    if (autocompleteIndex >= 0 && items[autocompleteIndex]) {
      searchInput.setAttribute('aria-activedescendant', items[autocompleteIndex].id);
    } else {
      searchInput.removeAttribute('aria-activedescendant');
    }
  }

  // Clear button
  searchClear.addEventListener('click', () => {
    searchInput.value = '';
    currentQuery = '';
    searchClear.classList.remove('visible');
    searchInput.focus();
    executeSearch();
  });

  // Form submit
  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    currentQuery = searchInput.value;
    autocompleteDropdown.classList.remove('open');
    executeSearch();
  });

  // Sort
  sortSelect.addEventListener('change', () => {
    currentSort = sortSelect.value;
    executeSearch();
  });

  // Category pills
  categoryPills.addEventListener('click', (e) => {
    const pill = e.target.closest('.category-pill');
    if (!pill) return;

    const cat = pill.dataset.category;
    if (cat === 'all') {
      currentFilters.categories = [];
    } else {
      const idx = currentFilters.categories.indexOf(cat);
      if (idx >= 0) {
        currentFilters.categories.splice(idx, 1);
      } else {
        currentFilters.categories.push(cat);
      }
    }

    updateCategoryPills();
    updateActiveFilters();
    executeSearch();
  });

  // Desktop filter buttons
  document.getElementById('filter-verified').addEventListener('click', () => {
    currentFilters.verifiedOnly = !currentFilters.verifiedOnly;
    updateFilterButtons();
    updateActiveFilters();
    executeSearch();
  });

  document.getElementById('filter-close-goal').addEventListener('click', () => {
    currentFilters.closeToGoal = !currentFilters.closeToGoal;
    updateFilterButtons();
    updateActiveFilters();
    executeSearch();
  });

  // Amount filter dropdown
  const amountFilterBtn = document.getElementById('filter-amount');
  const amountDropdown = document.getElementById('amount-dropdown');

  amountFilterBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    amountDropdown.classList.toggle('open');
  });

  amountDropdown.querySelectorAll('input[type="checkbox"]').forEach(cb => {
    cb.addEventListener('change', () => {
      // Only one amount range at a time
      if (cb.checked) {
        currentFilters.amountRange = cb.value;
        amountDropdown.querySelectorAll('input[type="checkbox"]').forEach(other => {
          if (other !== cb) other.checked = false;
        });
      } else {
        currentFilters.amountRange = null;
      }
      updateActiveFilters();
      executeSearch();
    });
  });

  // Mobile filters
  mobileFilterToggle.addEventListener('click', openMobileFilters);
  mobileFilterOverlay.addEventListener('click', closeMobileFilters);
  mobileFilterClose.addEventListener('click', closeMobileFilters);
  btnApplyFilters.addEventListener('click', applyMobileFilters);
  btnResetFilters.addEventListener('click', () => {
    currentFilters = { categories: [], verifiedOnly: false, closeToGoal: false, amountRange: null };
    syncMobileFilters();
    mobileFilterDrawer.querySelectorAll('input[name="mobile-amount"]').forEach(r => r.checked = false);
    updateCategoryPills();
    updateFilterButtons();
    updateActiveFilters();
    executeSearch();
    closeMobileFilters();
  });

  // Trending tags on hero
  document.querySelectorAll('.trending-tag').forEach(tag => {
    tag.addEventListener('click', (e) => {
      e.preventDefault();
      const query = tag.dataset.query;
      searchInput.value = query;
      currentQuery = query;
      searchClear.classList.add('visible');
      executeSearch();
      // Scroll to results
      document.querySelector('.main').scrollIntoView({ behavior: 'smooth' });
    });
  });

  // Zero-result suggestion chips
  document.getElementById('zero-results').addEventListener('click', (e) => {
    const chip = e.target.closest('.suggestion-chip');
    if (chip) {
      searchInput.value = chip.dataset.query;
      currentQuery = chip.dataset.query;
      searchClear.classList.add('visible');
      executeSearch();
      document.querySelector('.main').scrollIntoView({ behavior: 'smooth' });
    }
  });

  // ========== UTILITIES ==========

  function formatCurrency(amount) {
    return '$' + amount.toLocaleString('en-US');
  }

  function getTimeAgo(timestamp) {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 60) return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `${days}d ago`;
    return `${Math.floor(days / 30)}mo ago`;
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  }

  function highlightMatch(text, query) {
    if (!query) return escapeHtml(text);
    const escaped = escapeHtml(text);
    const queryEscaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${queryEscaped})`, 'gi');
    return escaped.replace(regex, '<mark>$1</mark>');
  }

  // ========== INITIALIZATION ==========
  executeSearch(); // Load all campaigns on initial page load
  updateActiveFilters();
});
