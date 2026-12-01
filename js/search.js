/* ==========================================================================
   PIET Central Library — Search Module
   Provides search/filter functions for the book catalog, plus text
   highlighting for matched terms.
   ========================================================================== */

const Search = (() => {

  /* ------------------------------------------------------------------
     Search books by query string with optional filters.
     query:   free-text search string
     filters: { type, department, availability, sortBy }
     Returns an array of matching book objects.
     ------------------------------------------------------------------ */
  function searchBooks(query, filters = {}) {
    let results = [...(LibraryData.getBooks ? LibraryData.getBooks() : LibraryData.books)];
    const q = (query || '').trim().toLowerCase();

    /* 1. Text search — match title, author, ISBN, description */
    if (q) {
      results = results.filter(book => {
        return (
          book.title.toLowerCase().includes(q) ||
          book.author.toLowerCase().includes(q) ||
          book.isbn.toLowerCase().includes(q) ||
          book.description.toLowerCase().includes(q) ||
          book.department.toLowerCase().includes(q)
        );
      });
    }

    /* 2. Filter by type tab (all, book, journal, ebook, paper, database) */
    if (filters.type && filters.type !== 'all') {
      results = results.filter(book => book.type === filters.type);
    }

    /* 3. Filter by department */
    if (filters.department && filters.department !== 'all') {
      results = results.filter(book => book.department === filters.department);
    }

    /* 4. Filter by availability */
    if (filters.availability === 'available') {
      results = results.filter(book => book.available > 0);
    } else if (filters.availability === 'checked-out') {
      results = results.filter(book => book.available === 0);
    }

    /* 5. Sort */
    switch (filters.sortBy) {
      case 'title':
        results.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'author':
        results.sort((a, b) => a.author.localeCompare(b.author));
        break;
      case 'year':
        results.sort((a, b) => b.year - a.year);
        break;
      case 'year-asc':
        results.sort((a, b) => a.year - b.year);
        break;
      default:
        /* Relevance: exact title match first, then partial */
        if (q) {
          results.sort((a, b) => {
            const aTitle = a.title.toLowerCase().startsWith(q) ? 0 : 1;
            const bTitle = b.title.toLowerCase().startsWith(q) ? 0 : 1;
            return aTitle - bTitle;
          });
        }
        break;
    }

    return results;
  }

  /* ------------------------------------------------------------------
     Highlight matching text within a string.
     Returns HTML with <mark class="search-highlight"> around matches.
     ------------------------------------------------------------------ */
  function highlightMatch(text, query) {
    if (!query || !text) return escapeHtml(text);
    const q = query.trim();
    if (!q) return escapeHtml(text);

    const escaped = escapeHtml(text);
    const regex = new RegExp(`(${escapeRegex(q)})`, 'gi');
    return escaped.replace(regex, '<mark class="search-highlight">$1</mark>');
  }

  /* ------------------------------------------------------------------
     Utility: escape HTML special characters
     ------------------------------------------------------------------ */
  function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  /* ------------------------------------------------------------------
     Utility: escape regex special characters
     ------------------------------------------------------------------ */
  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  /* Public API */
  return {
    searchBooks,
    highlightMatch,
    escapeHtml
  };
})();

window.Search = Search;
