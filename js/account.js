/* ==========================================================================
   PIET Central Library — Account Module
   Displays borrowed books, renewals, reservations, fines.
   Stores all data in localStorage.
   ========================================================================== */

const Account = (() => {
  let boundEvents = false;

  /* ------------------------------------------------------------------
     Initialize account page
     ------------------------------------------------------------------ */
  function init() {
    const user = Auth.getCurrentUser();
    if (!user) return;

    renderUserHeader(user);

    const patronSections = document.getElementById('patron-account-sections');
    const adminPanel = document.getElementById('admin-account-panel');

    if (user.role === 'admin') {
      if (patronSections) patronSections.style.display = 'none';
      if (adminPanel) {
        adminPanel.style.display = 'block';
        renderAdminAccountCard(user);
      }
      if (!boundEvents) {
        boundEvents = true;
        window.addEventListener('storage', (e) => {
          if (['piet_borrowed', 'piet_borrow_requests', 'piet_books'].includes(e.key)) {
            const current = Auth.getCurrentUser();
            if (current && current.role === 'admin') renderAdminAccountCard(current);
          }
        });
      }
      return;
    }

    if (patronSections) patronSections.style.display = 'block';
    if (adminPanel) adminPanel.style.display = 'none';

    renderStats(user);
    renderBorrowedBooks(user);
    renderBorrowRequests(user);
    renderReservations(user);
    renderBorrowingRules();

    if (!boundEvents) {
      boundEvents = true;
      bindRequestForm();
      window.addEventListener('storage', (e) => {
        if (['piet_borrowed', 'piet_borrow_requests', 'piet_reservations', 'piet_books'].includes(e.key)) {
          const current = Auth.getCurrentUser();
          if (current && current.role !== 'admin') {
            renderStats(current);
            renderBorrowedBooks(current);
            renderBorrowRequests(current);
            renderReservations(current);
          }
        }
      });
      setInterval(() => {
        const current = Auth.getCurrentUser();
        if (current && current.role !== 'admin') {
          renderBorrowRequests(current);
        }
      }, 60000);
    }
  }

  /* ------------------------------------------------------------------
     Render Admin Account overview: live borrow counts, days left, late fines
     ------------------------------------------------------------------ */
  function renderAdminAccountCard(user) {
    const container = document.getElementById('admin-account-panel');
    if (!container) return;

    const books = LibraryData.getBooks ? LibraryData.getBooks() : LibraryData.books;
    const analytics = LibraryData.getLoanAnalytics();
    const borrowReqs = JSON.parse(localStorage.getItem('piet_borrow_requests') || '[]');
    const pendingBorrows = borrowReqs.filter(r => r.status === 'pending').length;

    const loanRows = analytics.loans.length === 0
      ? '<p class="text-muted">No books currently borrowed by students.</p>'
      : `
        <div class="table-responsive">
          <table class="data-table" aria-label="Student borrowing status and fines">
            <thead>
              <tr>
                <th>Book &amp; Borrow Count</th>
                <th>Student / Patron</th>
                <th>Due Date</th>
                <th>Days Left / Late</th>
                <th>Fine (₹${analytics.finePerDay}/day)</th>
              </tr>
            </thead>
            <tbody>
              ${analytics.loans.map(loan => {
                const daysHtml = loan.isLate
                  ? `<span class="badge badge-danger">🔴 ${loan.lateDays} day${loan.lateDays === 1 ? '' : 's'} late</span>`
                  : loan.isDueToday
                    ? `<span class="badge badge-warning">🟡 Due today</span>`
                    : `<span class="badge badge-success">🟢 ${loan.daysLeft} day${loan.daysLeft === 1 ? '' : 's'} left</span>`;
                const fineHtml = loan.isLate
                  ? `<span class="badge badge-danger">₹${loan.fine}</span>`
                  : `<span class="text-muted">₹0</span>`;
                return `
                  <tr class="${loan.isLate ? 'highlight-today' : ''}">
                    <td>
                      <strong>${Search.escapeHtml(loan.bookTitle)}</strong><br>
                      <small class="text-muted">👥 ${loan.borrowersForBook} student${loan.borrowersForBook === 1 ? '' : 's'} borrowed · ${loan.available}/${loan.copies} available</small>
                    </td>
                    <td>
                      <strong>${Search.escapeHtml(loan.patronName)}</strong><br>
                      <small class="text-muted">${Search.escapeHtml(loan.userId)}${loan.patronRole ? ` (${Search.escapeHtml(loan.patronRole)})` : ''}</small>
                    </td>
                    <td>${formatDate(loan.dueDate)}</td>
                    <td>${daysHtml}</td>
                    <td>${fineHtml}</td>
                  </tr>`;
              }).join('')}
            </tbody>
          </table>
        </div>`;

    const lateListHtml = analytics.lateLoans.length === 0
      ? '<p class="text-muted">✅ No late students right now — all borrowed books are within the due date.</p>'
      : analytics.lateLoans.map(l => `
          <div class="flex justify-between items-center" style="padding:var(--space-sm) 0;border-bottom:1px solid var(--border);gap:var(--space-sm);flex-wrap:wrap">
            <div>
              <strong>${Search.escapeHtml(l.patronName)}</strong> <small class="text-muted">(${Search.escapeHtml(l.userId)})</small><br>
              <small class="text-muted">Book: ${Search.escapeHtml(l.bookTitle)} · Due ${formatDate(l.dueDate)}</small>
            </div>
            <div class="flex gap-xs items-center">
              <span class="badge badge-danger">${l.lateDays} day${l.lateDays === 1 ? '' : 's'} late</span>
              <span class="badge badge-danger">Fine: ₹${l.fine}</span>
            </div>
          </div>
        `).join('');

    container.innerHTML = `
      <div class="account-stats">
        <div class="stat-card">
          <div class="stat-number" style="color:var(--primary-dark)">${analytics.uniqueStudents}</div>
          <div class="stat-label">Students Borrowing (${analytics.totalLoans} books)</div>
        </div>
        <div class="stat-card">
          <div class="stat-number" style="color:${analytics.lateStudents > 0 ? 'var(--danger)' : 'var(--success)'}">${analytics.lateStudents}</div>
          <div class="stat-label">Late Students</div>
        </div>
        <div class="stat-card">
          <div class="stat-number" style="color:${analytics.totalFine > 0 ? 'var(--danger)' : 'var(--success)'}">₹${analytics.totalFine}</div>
          <div class="stat-label">Total Fines Due</div>
        </div>
        <div class="stat-card">
          <div class="stat-number" style="color:${pendingBorrows > 0 ? 'var(--warning)' : 'var(--success)'}">${pendingBorrows}</div>
          <div class="stat-label">Pending Requests (${books.length} titles)</div>
        </div>
      </div>

      <section class="card mb-xl">
        <div class="card-header flex justify-between items-center" style="flex-wrap:wrap;gap:var(--space-sm)">
          <span>📊 Student Book Borrows, Days Left &amp; Fines</span>
          <a href="admin.html" class="btn btn-sm btn-primary">🛠️ Manage Returns in Admin Panel</a>
        </div>
        <div class="card-body">${loanRows}</div>
      </section>

      <section class="card mb-xl">
        <div class="card-header flex justify-between items-center">
          <span>⚠️ Late Students &amp; Fines (₹${analytics.finePerDay}/day)</span>
          <span class="badge ${analytics.lateStudents > 0 ? 'badge-danger' : 'badge-success'}">${analytics.lateStudents} Late</span>
        </div>
        <div class="card-body">${lateListHtml}</div>
      </section>

      <section class="card">
        <div class="card-header flex justify-between items-center">
          <span>🛡️ Administrator Profile</span>
          <span class="badge badge-warning">ADMIN</span>
        </div>
        <div class="card-body">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:var(--space-md);margin-bottom:var(--space-lg)">
            <div><strong>Name:</strong><br>${Search.escapeHtml(user.name)}</div>
            <div><strong>Admin ID:</strong><br>${Search.escapeHtml(user.id)}</div>
            <div><strong>Email:</strong><br>${Search.escapeHtml(user.email || 'admin@poornima.org')}</div>
            <div><strong>Department:</strong><br>${Search.escapeHtml(user.department || 'Central Library Administration')}</div>
          </div>
          <div class="flex gap-sm" style="flex-wrap:wrap">
            <a href="admin.html" class="btn btn-primary">🛠️ Open Admin Management Panel</a>
            <button type="button" class="btn btn-danger" onclick="Auth.logout()">🚪 Logout</button>
          </div>
        </div>
      </section>
    `;
  }

  /* ------------------------------------------------------------------
     Render user identity badge & subtitle in My Account page
     ------------------------------------------------------------------ */
  function renderUserHeader(user) {
    const badgeEl = document.getElementById('account-role-badge');
    const subtitleEl = document.getElementById('account-user-subtitle');
    const adminLink = document.getElementById('account-admin-link');

    if (badgeEl) {
      if (user.role === 'admin') {
        badgeEl.className = 'badge badge-warning';
        badgeEl.textContent = '🛡️ ADMIN ACCOUNT';
      } else if (user.role === 'faculty') {
        badgeEl.className = 'badge badge-primary';
        badgeEl.textContent = '👩‍🏫 FACULTY ACCOUNT';
      } else {
        badgeEl.className = 'badge badge-primary';
        badgeEl.textContent = '👤 STUDENT ACCOUNT';
      }
    }

    if (subtitleEl) {
      const dept = user.department ? ` · ${user.department}` : '';
      subtitleEl.textContent = `${user.name} (${user.id})${dept}`;
    }

    if (adminLink) {
      adminLink.style.display = user.role === 'admin' ? 'inline-flex' : 'none';
    }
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
    const books = LibraryData.getBooks ? LibraryData.getBooks() : LibraryData.books;

    let rows = borrowed.map(item => {
      const book = books.find(b => b.id === item.bookId);
      const title = item.bookTitle || (book ? book.title : item.bookId);
      const author = item.bookAuthor || (book ? book.author : '');
      const shelf = book ? book.shelf : 'Main';
      const overdue = isOverdue(item.dueDate);
      const fine = calculateFine(item.dueDate);
      const canRenew = item.renewals < rules.maxRenewals;

      return `
        <tr class="${overdue ? 'highlight-today' : ''}">
          <td>
            <strong>${Search.escapeHtml(title)}</strong><br>
            <small class="text-muted">${Search.escapeHtml(author)} · Shelf: ${shelf}</small>
          </td>
          <td>
            ${formatDate(item.borrowDate)}
            ${item.borrowTime ? `<br><small class="text-muted">${Search.escapeHtml(item.borrowTime)}</small>` : ''}
          </td>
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
     Render user's scheduled book pickup / borrow requests
     ------------------------------------------------------------------ */
  function renderBorrowRequests(user) {
    const container = document.getElementById('my-borrow-requests');
    if (!container) return;

    if (LibraryData.purgeExpiredHistory) LibraryData.purgeExpiredHistory();
    const allReqs = JSON.parse(localStorage.getItem('piet_borrow_requests') || '[]');
    const myReqs = allReqs.filter(r => r.userId === user.id);

    if (myReqs.length === 0) {
      container.innerHTML = `
        <div class="no-results" style="padding:var(--space-lg)">
          <p class="text-muted">No book pickup requests in history. Click <strong>Request a Book</strong> above to schedule one.</p>
        </div>`;
      return;
    }

    const rows = myReqs.map(req => {
      let badgeClass = 'badge-warning';
      if (req.status === 'confirmed') badgeClass = 'badge-success';
      if (req.status === 'rejected') badgeClass = 'badge-danger';

      const timerHtml = req.status !== 'pending' && LibraryData.formatRemainingTime
        ? `<br><small class="text-muted">⏳ ${LibraryData.formatRemainingTime(req.resolvedAt)}</small>`
        : '';

      return `
        <tr>
          <td>
            <strong>${Search.escapeHtml(req.bookTitle)}</strong><br>
            <small class="text-muted">${Search.escapeHtml(req.bookAuthor || '')}</small>
          </td>
          <td>
            <span class="badge badge-primary">${formatDate(req.pickupDate)}</span><br>
            <small>${Search.escapeHtml(req.pickupSlot)}</small>
          </td>
          <td>${req.note ? `<small>${Search.escapeHtml(req.note)}</small>` : '—'}</td>
          <td>
            <span class="badge ${badgeClass}">${req.status.toUpperCase()}</span>
            ${timerHtml}
          </td>
        </tr>`;
    }).join('');

    container.innerHTML = `
      <div class="table-responsive">
        <table class="data-table" aria-label="My book pickup requests">
          <thead>
            <tr>
              <th>Book</th>
              <th>Pickup Date & Time Slot</th>
              <th>Note</th>
              <th>Status</th>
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

    const books = LibraryData.getBooks ? LibraryData.getBooks() : LibraryData.books;
    const items = reservations.map(r => {
      const book = books.find(b => b.id === r.bookId);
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
      const user = Auth.getCurrentUser();
      const title = document.getElementById('req-title')?.value.trim();
      const author = document.getElementById('req-author')?.value.trim();
      const reason = document.getElementById('req-reason')?.value.trim();

      if (!title) return showToast('Please enter the book title.', 'error');

      const requests = JSON.parse(localStorage.getItem('piet_book_requests') || '[]');
      const newRequest = {
        id: 'REQ-' + Date.now().toString().slice(-4),
        userId: user ? user.id : 'PATRON',
        userName: user ? user.name : 'Library Patron',
        userRole: user ? user.role : 'student',
        department: user ? (user.department || '') : '',
        title: title,
        author: author || 'N/A',
        reason: reason || 'Academic Study Reference',
        requestDate: new Date().toISOString().split('T')[0],
        status: 'pending'
      };

      requests.unshift(newRequest);
      localStorage.setItem('piet_book_requests', JSON.stringify(requests));

      showToast(`Request submitted for "${title}". The library administrator will review your request.`, 'success');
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
    if (!dateStr) return '—';
    const normalized = /^\d{4}-\d{2}-\d{2}$/.test(dateStr) ? `${dateStr}T00:00:00` : dateStr;
    return new Date(normalized).toLocaleDateString('en-IN', {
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
