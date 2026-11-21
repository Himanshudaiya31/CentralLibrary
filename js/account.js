/* ==========================================================================
   PIET Central Library — Account Module
   Displays borrowed books, renewals, reservations, fines.
   ========================================================================== */

const Account = (() => {

  /* ------------------------------------------------------------------
     Initialize account page
     ------------------------------------------------------------------ */
  function init() {
    const user = Auth.getCurrentUser();
    if (!user) return;

    renderStats(user);
    renderBorrowedBooks(user);
    renderReservations(user);
    renderBorrowingRules();
    bindRequestForm();
  }

  /* ------------------------------------------------------------------
     Render account statistics cards
     ------------------------------------------------------------------ */
  function renderStats(user) {
    const borrowed = getBorrowedByUser(user.id);
    const reservations = getReservationsByUser(user.id);
    const overdue = borrowed.filter(b => isOverdue(b.dueDate));
    const totalFine = overdue.reduce((sum, b) => sum + calculateFine(b.dueDate), 0);

    const container = document.getElementById('account-stats');
    if (!container) return;

    container.innerHTML = `
      <div class="stat-card">
        <div class="stat-number">${borrowed.length}</div>
        <div class="stat-label">Books Borrowed</div>
      </div>
      <div class="stat-card">
        <div class="stat-number" style="color:var(--danger)">${overdue.length}</div>
        <div class="stat-label">Overdue</div>
      </div>
      <div class="stat-card">
        <div class="stat-number">${reservations.length}</div>
        <div class="stat-label">Reservations</div>
      </div>
      <div class="stat-card">
        <div class="stat-number ${totalFine > 0 ? 'overdue-indicator' : ''}" style="color:${totalFine > 0 ? 'var(--danger)' : 'var(--success)'}">₹${totalFine}</div>
        <div class="stat-label">Outstanding Fines</div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------
     Render currently borrowed books table
     ------------------------------------------------------------------ */
  function renderBorrowedBooks(user) {
    const container = document.getElementById('borrowed-books');
    if (!container) return;

    const borrowed = getBorrowedByUser(user.id);

    if (borrowed.length === 0) {
      container.innerHTML = `
        <div class="no-results" style="padding:var(--space-xl)">
          <div class="no-results-icon">📚</div>
          <h4>No books currently borrowed</h4>
          <p class="text-muted">Visit the <a href="catalog.html">Catalog</a> to browse and borrow books.</p>
        </div>`;
      return;
    }

    const rules = LibraryData.borrowingRules;

    let rows = borrowed.map(item => {
      const book = LibraryData.books.find(b => b.id === item.bookId);
      if (!book) return '';
      const overdue = isOverdue(item.dueDate);
      const fine = calculateFine(item.dueDate);
      const canRenew = item.renewals < rules.maxRenewals;

      return `
        <tr class="${overdue ? 'highlight-today' : ''}">
          <td>
            <strong>${Search.escapeHtml(book.title)}</strong><br>
            <small class="text-muted">${Search.escapeHtml(book.author)}</small>
          </td>
          <td>${formatDate(item.borrowDate)}</td>
          <td>
            ${formatDate(item.dueDate)}
            ${overdue ? '<br><span class="badge badge-danger">Overdue</span>' : ''}
          </td>
          <td>${overdue ? '<span class="text-danger">₹' + fine + '</span>' : '—'}</td>
          <td>${item.renewals} / ${rules.maxRenewals}</td>
          <td>
            <button class="btn btn-sm ${canRenew ? 'btn-teal' : 'btn-outline'}"
                    ${canRenew ? '' : 'disabled'}
                    onclick="Account.renewBook('${item.bookId}')">
              ${canRenew ? '🔄 Renew' : 'Max Renewed'}
            </button>
          </td>
        </tr>`;
    }).join('');

    container.innerHTML = `
      <div class="table-responsive">
        <table class="data-table" aria-label="Borrowed books">
          <thead>
            <tr>
              <th>Book</th>
              <th>Borrowed</th>
              <th>Due Date</th>
              <th>Fine</th>
              <th>Renewals</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
  }

  /* ------------------------------------------------------------------
     Render reservations list
     ------------------------------------------------------------------ */
  function renderReservations(user) {
    const container = document.getElementById('reservations-list');
    if (!container) return;

    const reservations = getReservationsByUser(user.id);

    if (reservations.length === 0) {
      container.innerHTML = `
        <div class="no-results" style="padding:var(--space-lg)">
          <p class="text-muted">No active reservations.</p>
        </div>`;
      return;
    }

    const items = reservations.map(r => {
      const book = LibraryData.books.find(b => b.id === r.bookId);
      if (!book) return '';
      return `
        <div class="book-list-item">
          <div class="book-list-cover dept-${book.deptCode}">📖</div>
          <div class="book-list-info">
            <h4>${Search.escapeHtml(book.title)}</h4>
            <p>${Search.escapeHtml(book.author)}</p>
            <p class="text-muted">Reserved on: ${formatDate(r.reserveDate)}</p>
          </div>
          <div class="book-list-actions">
            <button class="btn btn-sm btn-danger" onclick="Account.cancelReservation('${r.bookId}')">✕ Cancel</button>
          </div>
        </div>`;
    }).join('');

    container.innerHTML = `<div class="card">${items}</div>`;
  }

  /* ------------------------------------------------------------------
     Render borrowing rules section
     ------------------------------------------------------------------ */
  function renderBorrowingRules() {
    const container = document.getElementById('borrowing-rules');
    if (!container) return;

    const rules = LibraryData.borrowingRules;
    container.innerHTML = `
      <div class="table-responsive">
        <table class="data-table" aria-label="Borrowing rules">
          <thead>
            <tr><th>Rule</th><th>Students</th><th>Faculty</th></tr>
          </thead>
          <tbody>
            <tr><td>Maximum books</td><td>${rules.studentLimit}</td><td>${rules.facultyLimit}</td></tr>
            <tr><td>Loan period</td><td>${rules.loanDaysStudent} days</td><td>${rules.loanDaysFaculty} days</td></tr>
            <tr><td>Renewals allowed</td><td colspan="2">${rules.maxRenewals} times per book</td></tr>
            <tr><td>Overdue fine</td><td colspan="2">₹${rules.finePerDay} per day per book</td></tr>
          </tbody>
        </table>
      </div>`;
  }

  /* ------------------------------------------------------------------
     Renew a borrowed book (extend due date)
     ------------------------------------------------------------------ */
  function renewBook(bookId) {
    const user = Auth.getCurrentUser();
    if (!user) return;

    const borrowed = JSON.parse(localStorage.getItem('piet_borrowed') || '[]');
    const rules = LibraryData.borrowingRules;
    const item = borrowed.find(b => b.bookId === bookId && b.userId === user.id);

    if (!item) return showToast('Book not found in your borrowed list.', 'error');
    if (item.renewals >= rules.maxRenewals) return showToast('Maximum renewals reached for this book.', 'warning');

    /* Extend due date from today */
    const loanDays = user.role === 'faculty' ? rules.loanDaysFaculty : rules.loanDaysStudent;
    const newDue = new Date();
    newDue.setDate(newDue.getDate() + loanDays);
    item.dueDate = newDue.toISOString().split('T')[0];
    item.renewals++;

    localStorage.setItem('piet_borrowed', JSON.stringify(borrowed));
    showToast(`Book renewed! New due date: ${newDue.toLocaleDateString('en-IN')}`, 'success');
    init(); // Re-render
  }

  /* ------------------------------------------------------------------
     Cancel a reservation
     ------------------------------------------------------------------ */
  function cancelReservation(bookId) {
    const user = Auth.getCurrentUser();
    if (!user) return;

    let reservations = JSON.parse(localStorage.getItem('piet_reservations') || '[]');
    reservations = reservations.filter(r => !(r.bookId === bookId && r.userId === user.id));
    localStorage.setItem('piet_reservations', JSON.stringify(reservations));

    showToast('Reservation cancelled.', 'success');
    init(); // Re-render
  }

  /* ------------------------------------------------------------------
     Bind the borrowing request form
     ------------------------------------------------------------------ */
  function bindRequestForm() {
    const form = document.getElementById('borrow-request-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('req-title')?.value.trim();
      const author = document.getElementById('req-author')?.value.trim();
      const reason = document.getElementById('req-reason')?.value.trim();

      if (!title) return showToast('Please enter the book title.', 'error');

      showToast(`Request submitted for "${title}" by ${author || 'N/A'}. The librarian will review your request.`, 'success');
      form.reset();
    });
  }

  /* ------------------------------------------------------------------
     Helper functions
     ------------------------------------------------------------------ */
  function getBorrowedByUser(userId) {
    const all = JSON.parse(localStorage.getItem('piet_borrowed') || '[]');
    return all.filter(b => b.userId === userId);
  }

  function getReservationsByUser(userId) {
    const all = JSON.parse(localStorage.getItem('piet_reservations') || '[]');
    return all.filter(r => r.userId === userId);
  }

  function isOverdue(dueDateStr) {
    return new Date(dueDateStr) < new Date(new Date().toISOString().split('T')[0]);
  }

  function calculateFine(dueDateStr) {
    const due = new Date(dueDateStr);
    const today = new Date(new Date().toISOString().split('T')[0]);
    if (today <= due) return 0;
    const diffDays = Math.ceil((today - due) / (1000 * 60 * 60 * 24));
    return diffDays * LibraryData.borrowingRules.finePerDay;
  }

  function formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric'
    });
  }

  function showToast(msg, type) {
    if (window.Main && Main.showToast) Main.showToast(msg, type);
    else alert(msg);
  }

  /* Public API */
  return { init, renewBook, cancelReservation };
})();

window.Account = Account;
