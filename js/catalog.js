/* ==========================================================================
   PIET Central Library — Catalog Page Module
   Renders the full catalog grid/list, pagination, detail modal, borrow/reserve.
   ========================================================================== */

const Catalog = (() => {
  /* State */
  let currentView = 'grid';      // 'grid' | 'list'
  let currentPage = 1;
  const PAGE_SIZE = 9;
  let filteredBooks = [];

  /* ------------------------------------------------------------------
     Initialize the catalog page (called from catalog.html)
     ------------------------------------------------------------------ */
  function init() {
    filteredBooks = [...(LibraryData.getBooks ? LibraryData.getBooks() : LibraryData.books)];

    /* Populate department filter dropdown */
    const deptSelect = document.getElementById('filter-dept');
    if (deptSelect) {
      LibraryData.departments.forEach(dept => {
        const opt = document.createElement('option');
        opt.value = dept;
        opt.textContent = dept;
        deptSelect.appendChild(opt);
      });
    }

    /* Bind filter/search events */
    bindEvent('catalog-search-input', 'input', applyFilters);
    bindEvent('filter-dept', 'change', applyFilters);
    bindEvent('filter-availability', 'change', applyFilters);
    bindEvent('filter-sort', 'change', applyFilters);
    bindEvent('filter-type', 'change', applyFilters);

    /* View toggle buttons */
    bindEvent('view-grid-btn', 'click', () => setView('grid'));
    bindEvent('view-list-btn', 'click', () => setView('list'));

    /* Close modal */
    bindEvent('book-detail-modal', 'click', (e) => {
      if (e.target.classList.contains('modal-overlay')) closeBookDetail();
    });
    bindEvent('book-detail-close', 'click', closeBookDetail);

    /* Initial render */
    applyFilters();

    /* Live sync across tabs when admin adds books, approves loans, or accepts returns */
    window.addEventListener('storage', (e) => {
      if (e.key === 'piet_books' || e.key === 'piet_borrowed') {
        applyFilters();
      }
    });
  }

  /* ------------------------------------------------------------------
     Apply all current filters and re-render
     ------------------------------------------------------------------ */
  function applyFilters() {
    const query = getVal('catalog-search-input');
    const filters = {
      type: getVal('filter-type'),
      department: getVal('filter-dept'),
      availability: getVal('filter-availability'),
      sortBy: getVal('filter-sort')
    };

    filteredBooks = Search.searchBooks(query, filters);
    currentPage = 1;
    render();
  }

  /* ------------------------------------------------------------------
     Render the book list (grid or list view) + pagination
     ------------------------------------------------------------------ */
  function render() {
    const container = document.getElementById('catalog-results');
    const countEl = document.getElementById('catalog-count');
    if (!container) return;

    /* Pagination calculation */
    const totalPages = Math.max(1, Math.ceil(filteredBooks.length / PAGE_SIZE));
    if (currentPage > totalPages) currentPage = totalPages;
    const start = (currentPage - 1) * PAGE_SIZE;
    const pageBooks = filteredBooks.slice(start, start + PAGE_SIZE);

    if (countEl) {
      countEl.textContent = `${filteredBooks.length} item${filteredBooks.length !== 1 ? 's' : ''} found`;
    }

    /* Empty state */
    if (filteredBooks.length === 0) {
      container.innerHTML = `
        <div class="no-results">
          <div class="no-results-icon">📭</div>
          <h3>No results found</h3>
          <p class="text-muted">Try adjusting your search or filters.</p>
        </div>`;
      renderPagination(0);
      return;
    }

    const query = getVal('catalog-search-input');

    if (currentView === 'grid') {
      container.className = 'card-grid';
      container.innerHTML = pageBooks.map(book => renderBookCard(book, query)).join('');
    } else {
      container.className = '';
      container.innerHTML = `<div class="card">${pageBooks.map(book => renderBookListItem(book, query)).join('')}</div>`;
    }

    /* Bind card click handlers */
    container.querySelectorAll('[data-book-id]').forEach(el => {
      el.addEventListener('click', () => openBookDetail(el.dataset.bookId));
    });

    renderPagination(totalPages);
  }

  /* ------------------------------------------------------------------
     Render a single book as a grid card
     ------------------------------------------------------------------ */
  function renderBookCard(book, query) {
    const statusBadge = book.type === 'ebook'
      ? '<span class="book-status-badge badge-ebook">E-Book</span>'
      : book.available > 0
        ? '<span class="book-status-badge badge-available">Available</span>'
        : '<span class="book-status-badge badge-checked-out">Checked Out</span>';

    return `
      <div class="card book-card" data-book-id="${book.id}" role="button" tabindex="0"
           aria-label="View details for ${Search.escapeHtml(book.title)}">
        <div class="book-cover dept-${book.deptCode}">
          ${statusBadge}
          <div class="book-cover-title">${Search.escapeHtml(book.title)}</div>
        </div>
        <div class="card-body">
          <h4>${query ? Search.highlightMatch(book.title, query) : Search.escapeHtml(book.title)}</h4>
          <p class="book-author">${query ? Search.highlightMatch(book.author, query) : Search.escapeHtml(book.author)}</p>
          <span class="book-dept">${Search.escapeHtml(book.department)}</span>
        </div>
      </div>`;
  }

  /* ------------------------------------------------------------------
     Render a single book as a list row
     ------------------------------------------------------------------ */
  function renderBookListItem(book, query) {
    const statusClass = book.type === 'ebook' ? 'badge-ebook' : book.available > 0 ? 'badge-available' : 'badge-checked-out';
    const statusText = book.type === 'ebook' ? 'E-Book' : book.available > 0 ? 'Available' : 'Checked Out';

    return `
      <div class="book-list-item" data-book-id="${book.id}" role="button" tabindex="0"
           aria-label="View details for ${Search.escapeHtml(book.title)}">
        <div class="book-list-cover dept-${book.deptCode}">📖</div>
        <div class="book-list-info">
          <h4>${query ? Search.highlightMatch(book.title, query) : Search.escapeHtml(book.title)}</h4>
          <p>${query ? Search.highlightMatch(book.author, query) : Search.escapeHtml(book.author)} · ${book.year}</p>
          <p>${book.department} · Shelf: ${book.shelf}</p>
        </div>
        <div class="book-list-actions">
          <span class="badge ${statusClass}">${statusText}</span>
        </div>
      </div>`;
  }

  /* ------------------------------------------------------------------
     Render pagination controls
     ------------------------------------------------------------------ */
  function renderPagination(totalPages) {
    const container = document.getElementById('catalog-pagination');
    if (!container) return;

    if (totalPages <= 1) {
      container.innerHTML = '';
      return;
    }

    let html = `<button ${currentPage === 1 ? 'disabled' : ''} onclick="Catalog.goToPage(${currentPage - 1})" aria-label="Previous page">‹</button>`;

    for (let i = 1; i <= totalPages; i++) {
      if (totalPages > 7 && i > 2 && i < totalPages - 1 && Math.abs(i - currentPage) > 1) {
        if (i === 3 || i === totalPages - 2) html += `<button disabled>…</button>`;
        continue;
      }
      html += `<button class="${i === currentPage ? 'active' : ''}" onclick="Catalog.goToPage(${i})">${i}</button>`;
    }

    html += `<button ${currentPage === totalPages ? 'disabled' : ''} onclick="Catalog.goToPage(${currentPage + 1})" aria-label="Next page">›</button>`;

    container.innerHTML = html;
  }

  /* ------------------------------------------------------------------
     Navigate to a specific page
     ------------------------------------------------------------------ */
  function goToPage(page) {
    currentPage = page;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ------------------------------------------------------------------
     Toggle between grid and list view
     ------------------------------------------------------------------ */
  function setView(view) {
    currentView = view;
    document.getElementById('view-grid-btn')?.classList.toggle('active', view === 'grid');
    document.getElementById('view-list-btn')?.classList.toggle('active', view === 'list');
    render();
  }

  /* ------------------------------------------------------------------
     Open the book detail modal
     ------------------------------------------------------------------ */
  function openBookDetail(bookId) {
    const books = LibraryData.getBooks ? LibraryData.getBooks() : LibraryData.books;
    const book = books.find(b => b.id === bookId);
    if (!book) return;

    const modal = document.getElementById('book-detail-modal');
    const body = document.getElementById('book-detail-body');
    if (!modal || !body) return;

    const isEbook = book.type === 'ebook';
    const isAvailable = book.available > 0;
    const isGuest = Auth.isGuest();
    const isAdmin = Auth.isAdmin();

    let actions = '';
    if (isGuest) {
      actions = '<p class="text-muted" style="font-size:var(--text-sm)">Log in to borrow or reserve books.</p>';
    } else if (isAdmin) {
      actions = '<a href="admin.html" class="btn btn-gold">🛡️ Manage Loans & Inventory in Admin Panel</a>';
    } else if (isEbook) {
      actions = '<button class="btn btn-teal" onclick="Catalog.readOnline(\'' + book.id + '\')">📖 Read Online</button>';
    } else if (isAvailable) {
      actions = `
        <button class="btn btn-primary" onclick="Catalog.borrowBook('${book.id}')">📚 Borrow This Book</button>
        <button class="btn btn-gold" onclick="Catalog.closeBookDetail(); Booking.openModal('${book.id}')">📅 Request Pickup Date & Time</button>
      `;
    } else {
      actions = '<button class="btn btn-gold" onclick="Catalog.reserveBook(\'' + book.id + '\')">🔔 Reserve (Waitlist)</button>';
    }

    body.innerHTML = `
      <div class="book-cover dept-${book.deptCode}" style="height:140px;border-radius:var(--radius-md);margin-bottom:var(--space-lg)">
        <div class="book-cover-title" style="font-size:var(--text-lg)">${Search.escapeHtml(book.title)}</div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(200px, 1fr));gap:var(--space-sm);margin-bottom:var(--space-md)">
        <div><strong>Author:</strong><br>${Search.escapeHtml(book.author)}</div>
        <div><strong>ISBN:</strong><br>${book.isbn}</div>
        <div><strong>Year:</strong><br>${book.year}</div>
        <div><strong>Department:</strong><br>${book.department}</div>
        <div><strong>Shelf Location:</strong><br>${book.shelf}</div>
        <div><strong>Status:</strong><br>${isEbook ? 'E-Book (Always Available)' : isAvailable ? book.available + ' of ' + book.copies + ' available' : 'All copies checked out'}</div>
      </div>
      <p style="font-size:var(--text-sm);color:var(--text-light);margin-bottom:var(--space-lg)">${Search.escapeHtml(book.description)}</p>
      <div class="flex gap-sm flex-wrap">${actions}</div>
    `;

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  /* ------------------------------------------------------------------
     Close the book detail modal
     ------------------------------------------------------------------ */
  function closeBookDetail() {
    const modal = document.getElementById('book-detail-modal');
    if (modal) {
      modal.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  /* ------------------------------------------------------------------
     Borrow a book — add to borrowed list in localStorage & persist inventory
     ------------------------------------------------------------------ */
  function borrowBook(bookId) {
    const user = Auth.getCurrentUser();
    if (!user || user.role === 'guest') return showToast('Please log in to borrow books.', 'error');

    const books = LibraryData.getBooks ? [...LibraryData.getBooks()] : [...LibraryData.books];
    const book = books.find(b => b.id === bookId);
    if (!book || book.available <= 0) {
      return showToast('Sorry, no copies of this book are currently available.', 'warning');
    }

    const borrowed = JSON.parse(localStorage.getItem('piet_borrowed') || '[]');
    const rules = LibraryData.borrowingRules;
    const limit = user.role === 'faculty' ? rules.facultyLimit : rules.studentLimit;
    const userBorrowed = borrowed.filter(b => b.userId === user.id);

    if (userBorrowed.length >= limit) {
      return showToast(`You have reached the borrowing limit of ${limit} books.`, 'warning');
    }

    if (userBorrowed.some(b => b.bookId === bookId)) {
      return showToast('You already have this book borrowed.', 'warning');
    }

    const now = new Date();
    const loanDays = user.role === 'faculty' ? rules.loanDaysFaculty : rules.loanDaysStudent;
    const dueDate = new Date(now);
    dueDate.setDate(dueDate.getDate() + loanDays);

    borrowed.unshift({
      bookId,
      bookTitle: book.title,
      bookAuthor: book.author,
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      borrowDate: now.toISOString().split('T')[0],
      borrowTime: now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
      dueDate: dueDate.toISOString().split('T')[0],
      renewals: 0,
      liveRecord: true
    });

    localStorage.setItem('piet_borrowed', JSON.stringify(borrowed));

    /* Update availability and persist to localStorage */
    book.available = Math.max(0, book.available - 1);
    if (book.available === 0) book.status = 'checked-out';
    if (LibraryData.saveBooks) LibraryData.saveBooks(books);

    closeBookDetail();
    showToast(`"${book.title}" borrowed by ${user.name}! Due: ${dueDate.toLocaleDateString('en-IN')}`, 'success');
    applyFilters();
  }

  /* ------------------------------------------------------------------
     Reserve a book that is currently checked out
     ------------------------------------------------------------------ */
  function reserveBook(bookId) {
    const user = Auth.getCurrentUser();
    if (!user || user.role === 'guest') return showToast('Please log in to reserve books.', 'error');

    const books = LibraryData.getBooks ? LibraryData.getBooks() : LibraryData.books;
    const book = books.find(b => b.id === bookId);
    if (!book) return;

    const reservations = JSON.parse(localStorage.getItem('piet_reservations') || '[]');

    if (reservations.some(r => r.bookId === bookId && r.userId === user.id)) {
      return showToast('You already have a reservation for this book.', 'warning');
    }

    reservations.unshift({
      bookId,
      bookTitle: book.title,
      userId: user.id,
      userName: user.name,
      reserveDate: new Date().toISOString().split('T')[0],
      liveRecord: true
    });

    localStorage.setItem('piet_reservations', JSON.stringify(reservations));

    closeBookDetail();
    showToast(`You have been added to the waitlist for "${book.title}".`, 'success');
  }

  /* ------------------------------------------------------------------
     Read online (e-book) — just show a toast since there's no real link
     ------------------------------------------------------------------ */
  function readOnline(bookId) {
    const books = LibraryData.getBooks ? LibraryData.getBooks() : LibraryData.books;
    const book = books.find(b => b.id === bookId);
    closeBookDetail();
    showToast(`Opening "${book ? book.title : bookId}" in the e-reader... (placeholder)`, 'success');
  }

  /* ------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------ */
  function getVal(id) {
    const el = document.getElementById(id);
    return el ? el.value : '';
  }

  function bindEvent(id, event, handler) {
    const el = document.getElementById(id);
    if (el) el.addEventListener(event, handler);
  }

  function showToast(message, type) {
    if (window.Main && Main.showToast) {
      Main.showToast(message, type);
    } else {
      alert(message);
    }
  }

  /* Public API */
  return {
    init,
    goToPage,
    borrowBook,
    reserveBook,
    readOnline,
    openBookDetail,
    closeBookDetail
  };
})();

window.Catalog = Catalog;
