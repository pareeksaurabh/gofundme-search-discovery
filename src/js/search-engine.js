/**
 * Client-side search engine mimicking Algolia InstantSearch behavior.
 * This simulates the Algolia API that GoFundMe uses in production,
 * providing: full-text search, typo tolerance, faceted filtering,
 * sorting, and autocomplete suggestions.
 */
class SearchEngine {
  constructor(campaigns) {
    this.campaigns = campaigns;
    this.index = this._buildIndex(campaigns);
  }

  /**
   * Build an inverted index for fast text search
   */
  _buildIndex(campaigns) {
    const index = {};
    campaigns.forEach(campaign => {
      const fields = [
        campaign.title,
        campaign.organizer,
        campaign.description,
        campaign.category,
        campaign.subcategory,
        campaign.location.city,
        campaign.location.state,
        ...(campaign.tags || [])
      ];
      const text = fields.join(' ').toLowerCase();
      const words = text.split(/\s+/).filter(w => w.length > 1);
      words.forEach(word => {
        if (!index[word]) index[word] = new Set();
        index[word].add(campaign.objectID);
      });
    });
    return index;
  }

  /**
   * Generate edit-distance-1 variations for typo tolerance
   */
  _getTypoVariations(word) {
    if (word.length < 3) return [word];
    const variations = [word];
    const alphabet = 'abcdefghijklmnopqrstuvwxyz';

    // Deletions
    for (let i = 0; i < word.length; i++) {
      variations.push(word.slice(0, i) + word.slice(i + 1));
    }
    // Substitutions
    for (let i = 0; i < word.length; i++) {
      for (const c of alphabet) {
        if (c !== word[i]) {
          variations.push(word.slice(0, i) + c + word.slice(i + 1));
        }
      }
    }
    // Transpositions
    for (let i = 0; i < word.length - 1; i++) {
      variations.push(
        word.slice(0, i) + word[i + 1] + word[i] + word.slice(i + 2)
      );
    }
    return variations;
  }

  /**
   * Search campaigns with full-text matching and typo tolerance
   */
  search(query, options = {}) {
    const {
      filters = {},
      sortBy = 'relevance',
      page = 0,
      hitsPerPage = 12
    } = options;

    let results;

    if (!query || query.trim() === '') {
      results = this.campaigns.map(c => ({ ...c, _score: 1 }));
    } else {
      const queryWords = query.toLowerCase().trim().split(/\s+/).filter(w => w.length > 0);
      const scoreMap = {};

      queryWords.forEach(queryWord => {
        // Exact and prefix matches
        Object.keys(this.index).forEach(indexWord => {
          let score = 0;
          if (indexWord === queryWord) {
            score = 10; // Exact match
          } else if (indexWord.startsWith(queryWord)) {
            score = 7; // Prefix match
          } else if (queryWord.length >= 3 && indexWord.includes(queryWord)) {
            score = 4; // Contains match
          }

          if (score > 0) {
            this.index[indexWord].forEach(id => {
              scoreMap[id] = (scoreMap[id] || 0) + score;
            });
          }
        });

        // Typo tolerance — only if no exact/prefix matches found for this word
        const hasDirectMatch = Object.keys(this.index).some(
          w => w === queryWord || w.startsWith(queryWord)
        );
        if (!hasDirectMatch && queryWord.length >= 3) {
          const variations = this._getTypoVariations(queryWord);
          variations.forEach(variant => {
            if (this.index[variant]) {
              this.index[variant].forEach(id => {
                scoreMap[id] = (scoreMap[id] || 0) + 3; // Typo match (lower score)
              });
            }
          });
        }
      });

      // Boost scores for title matches and trending
      results = Object.entries(scoreMap).map(([id, score]) => {
        const campaign = this.campaigns.find(c => c.objectID === id);
        let boostedScore = score;

        // Title match boost
        const titleLower = campaign.title.toLowerCase();
        const queryLower = query.toLowerCase();
        if (titleLower.includes(queryLower)) boostedScore *= 2;

        // Trending boost
        if (campaign.trending) boostedScore *= 1.3;

        // Verified boost
        if (campaign.isVerified) boostedScore *= 1.1;

        // Recency boost (campaigns with recent donations)
        const hoursSinceLastDonation = (Date.now() - campaign.lastDonationAt) / 3600000;
        if (hoursSinceLastDonation < 1) boostedScore *= 1.5;
        else if (hoursSinceLastDonation < 24) boostedScore *= 1.2;

        return { ...campaign, _score: boostedScore };
      });
    }

    // Apply filters
    results = this._applyFilters(results, filters);

    // Apply sorting
    results = this._applySort(results, sortBy);

    // Calculate facet counts AFTER text search but BEFORE pagination
    const facets = this._calculateFacets(results);

    // Pagination
    const totalHits = results.length;
    const totalPages = Math.ceil(totalHits / hitsPerPage);
    const paginatedResults = results.slice(page * hitsPerPage, (page + 1) * hitsPerPage);

    return {
      hits: paginatedResults,
      nbHits: totalHits,
      page,
      nbPages: totalPages,
      hitsPerPage,
      facets,
      query
    };
  }

  /**
   * Get autocomplete suggestions based on partial query
   */
  getSuggestions(query) {
    if (!query || query.trim().length < 2) return [];

    const q = query.toLowerCase().trim();
    const suggestions = [];
    const seen = new Set();

    // Campaign title matches
    this.campaigns.forEach(campaign => {
      if (campaign.title.toLowerCase().includes(q) && !seen.has(campaign.title)) {
        suggestions.push({
          type: 'campaign',
          text: campaign.title,
          category: campaign.category,
          imageUrl: campaign.imageUrl,
          objectID: campaign.objectID,
          amountRaised: campaign.amountRaised,
          isVerified: campaign.isVerified
        });
        seen.add(campaign.title);
      }
    });

    // Category matches
    CATEGORIES.forEach(cat => {
      if (cat.name.toLowerCase().includes(q) && !seen.has(cat.name)) {
        suggestions.push({
          type: 'category',
          text: cat.name,
          icon: cat.icon,
          count: cat.count
        });
        seen.add(cat.name);
      }
    });

    // Location matches
    const locations = new Set();
    this.campaigns.forEach(c => {
      const loc = `${c.location.city}, ${c.location.state}`;
      if (loc.toLowerCase().includes(q) && !locations.has(loc)) {
        locations.add(loc);
        suggestions.push({
          type: 'location',
          text: loc
        });
      }
    });

    // Tag matches
    const tagCounts = {};
    this.campaigns.forEach(c => {
      (c.tags || []).forEach(tag => {
        if (tag.toLowerCase().includes(q)) {
          tagCounts[tag] = (tagCounts[tag] || 0) + 1;
        }
      });
    });
    Object.entries(tagCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .forEach(([tag, count]) => {
        if (!seen.has(tag)) {
          suggestions.push({ type: 'tag', text: tag, count });
          seen.add(tag);
        }
      });

    return suggestions.slice(0, 8);
  }

  _applyFilters(results, filters) {
    return results.filter(campaign => {
      // Category filter (OR logic within)
      if (filters.categories && filters.categories.length > 0) {
        if (!filters.categories.includes(campaign.category)) return false;
      }

      // Location filter
      if (filters.location) {
        const loc = `${campaign.location.city}, ${campaign.location.state}`.toLowerCase();
        if (!loc.includes(filters.location.toLowerCase())) return false;
      }

      // Verified only
      if (filters.verifiedOnly && !campaign.isVerified) return false;

      // Close to goal (80%+)
      if (filters.closeToGoal && campaign.percentFunded < 80) return false;

      // Amount range
      if (filters.amountRange) {
        const goal = campaign.goalAmount;
        switch (filters.amountRange) {
          case 'under1k': if (goal >= 1000) return false; break;
          case '1k-5k': if (goal < 1000 || goal > 5000) return false; break;
          case '5k-25k': if (goal < 5000 || goal > 25000) return false; break;
          case '25k-100k': if (goal < 25000 || goal > 100000) return false; break;
          case '100k+': if (goal < 100000) return false; break;
        }
      }

      return true;
    });
  }

  _applySort(results, sortBy) {
    switch (sortBy) {
      case 'relevance':
        return results.sort((a, b) => (b._score || 0) - (a._score || 0));
      case 'trending':
        return results.sort((a, b) => {
          if (a.trending !== b.trending) return b.trending ? 1 : -1;
          return b.donorCount - a.donorCount;
        });
      case 'newest':
        return results.sort((a, b) => b.createdAt - a.createdAt);
      case 'most_funded':
        return results.sort((a, b) => b.amountRaised - a.amountRaised);
      case 'close_to_goal':
        return results.sort((a, b) => {
          // Prioritize campaigns between 80-99% funded
          const aClose = a.percentFunded >= 80 && a.percentFunded < 100;
          const bClose = b.percentFunded >= 80 && b.percentFunded < 100;
          if (aClose !== bClose) return bClose ? 1 : -1;
          return b.percentFunded - a.percentFunded;
        });
      default:
        return results;
    }
  }

  _calculateFacets(results) {
    const facets = {
      categories: {},
      states: {},
      verified: { true: 0, false: 0 },
      amountRanges: { 'under1k': 0, '1k-5k': 0, '5k-25k': 0, '25k-100k': 0, '100k+': 0 }
    };

    results.forEach(c => {
      facets.categories[c.category] = (facets.categories[c.category] || 0) + 1;
      facets.states[c.location.state] = (facets.states[c.location.state] || 0) + 1;
      facets.verified[c.isVerified] += 1;

      const goal = c.goalAmount;
      if (goal < 1000) facets.amountRanges['under1k']++;
      else if (goal <= 5000) facets.amountRanges['1k-5k']++;
      else if (goal <= 25000) facets.amountRanges['5k-25k']++;
      else if (goal <= 100000) facets.amountRanges['25k-100k']++;
      else facets.amountRanges['100k+']++;
    });

    return facets;
  }
}
