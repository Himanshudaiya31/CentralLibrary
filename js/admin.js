/* ==========================================================================
   PIET Central Library — Admin Panel Module
   Handles Holiday Management (Add/Edit/Delete), Book Acceptance (Approve/Reject
   requests & accept returned books), and Catalog Additions.
   All changes persist to localStorage and sync with the User Portal.
   ========================================================================== */

const Admin = (() => {
  let requestFilter = 'all';
  let borrowFilter = 'all';

  /* ------------------------------------------------------------------
     Initialize Admin Dashboard
     ------------------------------------------------------------------ */
  function init() {
    refreshAll();
    populateDepartments();
    bindHolidayForm();
    bindTimeSlotForm();
    bindRequestFilters();
    bindBorrowFilters();
    bindAddBookForm();

    // Live sync across tabs & when returning to Admin tab
    window.addEventListener('storage', (e) => {
      if ([
        'piet_borrow_requests',
        'piet_borrowed',
        'piet_book_requests',
        'piet_books',
        'piet_holidays',
        'piet_time_slots'
      ].includes(e.key)) {
        refreshAll();
        if (e.key === 'piet_borrow_requests' || e.key === 'piet_borrowed') {
          Main.showToast('🔄 Live update: new book activity from patron portal!', 'info');
        }
      }
    });

    window.addEventListener('focus', refreshAll);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) refreshAll();
    });
    setInterval(refreshAll, 60000);
  }

  function refreshAll() {
    if (LibraryData.purgeExpiredHistory) LibraryData.purgeExpiredHistory();
    renderStats();
    renderBorrowRequests();
    renderActiveLoans();
    renderBookRequests();
    renderTimeSlots();
    renderHolidays();
  }

  /* ------------------------------------------------------------------
     Render Admin Overview Statistics
     ------------------------------------------------------------------ */
  function renderStats() {
    const container = document.getElementById('admin-stats');
    if (!container) return;

    const books = LibraryData.getBooks ? LibraryData.getBooks() : LibraryData.books;
    const analytics = LibraryData.getLoanAnalytics();
    const borrowReqs = JSON.parse(localStorage.getItem('piet_borrow_requests') || '[]');
    const pendingBorrows = borrowReqs.filter(r => r.status === 'pending').length;
    const holidays = LibraryData.getHolidays ? LibraryData.getHolidays() : LibraryData.holidays;

    container.innerHTML = `
      <div class="stat-card">
        <div class="stat-number">${books.length}</div>
        <div class="stat-label">Catalog Titles</div>
      </div>
      <div class="stat-card">
        <div class="stat-number" style="color:var(--primary-dark)">${analytics.totalLoans}</div>
        <div class="stat-label">Active Loans (${analytics.uniqueStudents} students)</div>
      </div>
      <div class="stat-card">
        <div class="stat-number" style="color:${analytics.lateStudents > 0 ? 'var(--danger)' : 'var(--success)'}">${analytics.lateStudents}</div>
        <div class="stat-label">Late Students</div>
      </div>
      <div class="stat-card">
        <div class="stat-number" style="color:${analytics.totalFine > 0 ? 'var(--danger)' : 'var(--success)'}">₹${analytics.totalFine}</div>
        <div class="stat-label">Pending Fines</div>
      </div>
      <div class="stat-card">
        <div class="stat-number" style="color:${pendingBorrows > 0 ? 'var(--warning)' : 'var(--success)'}">${pendingBorrows}</div>
        <div class="stat-label">Pending Borrow Requests</div>
      </div>
      <div class="stat-card">
        <div class="stat-number">${holidays.length}</div>
        <div class="stat-label">Scheduled Holidays</div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------
     1. Book Borrow Requests (from "Request a Book" button on user site)
     ------------------------------------------------------------------ */
  function renderBorrowRequests() {
    const container = document.getElementById('admin-borrow-requests-container');
    if (!container) return;

    let reqs = JSON.parse(localStorage.getItem('piet_borrow_requests') || '[]');
    if (borrowFilter !== 'all') reqs = reqs.filter(r => r.status === borrowFilter);

    if (reqs.length === 0) {
      container.innerHTML = `
        <div class="no-results" style="padding:var(--space-lg)">
          <p class="text-muted">No ${borrowFilter === 'all' ? '' : borrowFilter} borrow requests.</p>
        </div>`;
      return;
    }

    const rows = reqs.map(req => {
      let badgeClass = 'badge-warning';
      if (req.status === 'confirmed') badgeClass = 'badge-success';
      if (req.status === 'rejected')  badgeClass = 'badge-danger';

      const isPending = req.status === 'pending';
      const reqDate = new Date(req.requestedAt).toLocaleString('en-IN', {
        day: 'numeric', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit'
      });

      return `
        <tr>
          <td>
            <strong>${Search.escapeHtml(req.bookTitle)}</strong><br>
            <small class="text-muted">${Search.escapeHtml(req.bookAuthor || '')}</small>
          </td>
          <td>
            <strong>${Search.escapeHtml(req.userName)}</strong><br>
            <small class="text-muted">${Search.escapeHtml(req.userId)} (${req.userRole})</small>
          </td>
          <td>
            <span class="badge badge-primary">${formatDate(req.pickupDate)}</span><br>
            <small>${Search.escapeHtml(req.pickupSlot)}</small>
          </td>
          <td><small class="text-muted">${reqDate}</small></td>
          <td>${req.note ? `<small>${Search.escapeHtml(req.note)}</small>` : '—'}</td>
          <td><span class="badge ${badgeClass}">${req.status.toUpperCase()}</span></td>
          <td>
            <div class="flex gap-xs" style="flex-wrap:wrap">
              ${isPending ? `
                <button class="btn btn-sm btn-teal" onclick="Admin.updateBorrowStatus('${req.id}', 'confirmed')">✓ Confirm</button>
                <button class="btn btn-sm btn-danger" onclick="Admin.updateBorrowStatus('${req.id}', 'rejected')">✕ Reject</button>
              ` : `
                <small class="text-muted">⏳ ${LibraryData.formatRemainingTime(req.resolvedAt)}</small>
              `}
            </div>
          </td>
        </tr>`;
    }).join('');

    container.innerHTML = `
      <div class="table-responsive">
        <table class="data-table" aria-label="Book borrow requests">
          <thead>
            <tr>
              <th>Book</th>
              <th>Requested By</th>
              <th>Pickup Date & Slot</th>
              <th>Requested At</th>
              <th>Note</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
  }

  function updateBorrowStatus(reqId, newStatus) {
    const reqs = JSON.parse(localStorage.getItem('piet_borrow_requests') || '[]');
    const req = reqs.find(r => r.id === reqId);
    if (!req) return;

    const prevStatus = req.status;

    // When Admin confirms (accepts), issue it to Active Loans & update stock
    if (newStatus === 'confirmed' && prevStatus !== 'confirmed') {
      const books = LibraryData.getBooks ? [...LibraryData.getBooks()] : [...LibraryData.books];
      const book = books.find(b => b.id === req.bookId);
      if (book && book.type !== 'ebook' && book.available > 0) {
        book.available = Math.max(0, book.available - 1);
        if (book.available === 0) book.status = 'checked-out';
        if (LibraryData.saveBooks) LibraryData.saveBooks(books);
      }

      const borrowed = JSON.parse(localStorage.getItem('piet_borrowed') || '[]');
      const alreadyIssued = borrowed.some(b => b.requestId === req.id);
      if (!alreadyIssued) {
        const rules = LibraryData.borrowingRules;
        const loanDays = req.userRole === 'faculty' ? rules.loanDaysFaculty : rules.loanDaysStudent;
        const borrowDate = req.pickupDate || new Date().toISOString().split('T')[0];
        const dueDateObj = new Date(borrowDate + 'T00:00:00');
        dueDateObj.setDate(dueDateObj.getDate() + loanDays);

        borrowed.unshift({
          bookId: req.bookId,
          bookTitle: req.bookTitle,
          bookAuthor: req.bookAuthor || (book ? book.author : ''),
          userId: req.userId,
          userName: req.userName,
          userRole: req.userRole || 'student',
          borrowDate,
          borrowTime: req.pickupSlot,
          dueDate: dueDateObj.toISOString().split('T')[0],
          renewals: 0,
          requestId: req.id,
          liveRecord: true
        });
        localStorage.setItem('piet_borrowed', JSON.stringify(borrowed));
      }
    }

    // Keep resolved status for 32 hours, then auto-delete
    req.status = newStatus;
    req.resolvedAt = new Date().toISOString();
    localStorage.setItem('piet_borrow_requests', JSON.stringify(reqs));

    const msgs = {
      confirmed: `Accepted "${req.bookTitle}" for ${req.userName} (issued to Active Loans; history auto-deletes in 32h).`,
      rejected: `Rejected borrow request by ${req.userName} for "${req.bookTitle}" (history auto-deletes in 32h).`
    };
    Main.showToast(msgs[newStatus] || 'Status updated.', newStatus === 'rejected' ? 'warning' : 'success');
    refreshAll();
  }

  function bindBorrowFilters() {
    const btns = document.querySelectorAll('#borrow-filter-btns button');
    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        btns.forEach(b => { b.classList.remove('btn-primary'); b.classList.add('btn-outline'); });
        btn.classList.remove('btn-outline');
        btn.classList.add('btn-primary');
        borrowFilter = btn.dataset.filter;
        renderBorrowRequests();
      });
    });
  }

  /* ------------------------------------------------------------------
     1. Book Acceptance / Acquisition Requests
     ------------------------------------------------------------------ */
  function renderBookRequests() {
    const container = document.getElementById('admin-requests-container');
    if (!container) return;

    let requests = LibraryData.getBookRequests ? LibraryData.getBookRequests() : [];
    if (requestFilter !== 'all') {
      requests = requests.filter(r => r.status === requestFilter);
    }

    if (requests.length === 0) {
      container.innerHTML = `
        <div class="no-results" style="padding:var(--space-lg)">
          <p class="text-muted">No ${requestFilter === 'all' ? '' : requestFilter} book requests found.</p>
        </div>`;
      return;
    }

    const rows = requests.map(req => {
      let badgeClass = 'badge-warning';
      if (req.status === 'approved') badgeClass = 'badge-success';
      if (req.status === 'rejected') badgeClass = 'badge-danger';

      const isPending = req.status === 'pending';

      return `
        <tr>
          <td>
            <strong>${Search.escapeHtml(req.title)}</strong><br>
            <small class="text-muted">Author: ${Search.escapeHtml(req.author || 'N/A')}</small>
          </td>
          <td>
            <strong>${Search.escapeHtml(req.userName)}</strong><br>
            <small class="text-muted">${Search.escapeHtml(req.userId)} (${req.userRole})</small>
          </td>
          <td style="max-width:240px">${Search.escapeHtml(req.reason || '—')}</td>
          <td>${formatDate(req.requestDate)}</td>
          <td><span class="badge ${badgeClass}">${req.status.toUpperCase()}</span></td>
          <td>
            <div class="flex gap-xs" style="flex-wrap:wrap">
              ${isPending ? `
                <button class="btn btn-sm btn-teal" onclick="Admin.updateRequestStatus('${req.id}', 'approved')" title="Approve request">
                  ✓ Accept
                </button>
                <button class="btn btn-sm btn-danger" onclick="Admin.updateRequestStatus('${req.id}', 'rejected')" title="Reject request">
                  ✕ Reject
                </button>
              ` : `
                <small class="text-muted">⏳ ${LibraryData.formatRemainingTime(req.resolvedAt)}</small>
              `}
            </div>
          </td>
        </tr>`;
    }).join('');

    container.innerHTML = `
      <div class="table-responsive">
        <table class="data-table" aria-label="Book acquisition requests">
          <thead>
            <tr>
              <th>Book Details</th>
              <th>Requested By</th>
              <th>Purpose / Reason</th>
              <th>Date</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
  }

  function updateRequestStatus(reqId, newStatus) {
    const requests = LibraryData.getBookRequests ? LibraryData.getBookRequests() : [];
    const req = requests.find(r => r.id === reqId);
    if (!req) return;

    // Keep resolved status for 32 hours, then auto-delete
    req.status = newStatus;
    req.resolvedAt = new Date().toISOString();
    LibraryData.saveBookRequests(requests);

    const msgMap = {
      approved: `Accepted book request "${req.title}" (history auto-deletes in 32h).`,
      rejected: `Rejected book request "${req.title}" (history auto-deletes in 32h).`
    };
    Main.showToast(msgMap[newStatus] || 'Status updated.', newStatus === 'rejected' ? 'warning' : 'success');

    refreshAll();
  }

  function bindRequestFilters() {
    const btns = document.querySelectorAll('#request-filter-btns button');
    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        btns.forEach(b => {
          b.classList.remove('btn-primary');
          b.classList.add('btn-outline');
        });
        btn.classList.remove('btn-outline');
        btn.classList.add('btn-primary');
        requestFilter = btn.dataset.filter;
        renderBookRequests();
      });
    });
  }

  /* ------------------------------------------------------------------
     2. Circulation: Active Loans, Days Left, Late Fines & Returns
     ------------------------------------------------------------------ */
  function renderActiveLoans() {
    const container = document.getElementById('admin-loans-container');
    if (!container) return;

    const analytics = LibraryData.getLoanAnalytics();

    if (analytics.loans.length === 0) {
      container.innerHTML = `
        <div class="no-results" style="padding:var(--space-lg)">
          <p class="text-muted">All books have been returned. No active loans at the moment.</p>
        </div>`;
      return;
    }

    const summaryPills = analytics.bookSummaries.map(b => `
      <span class="badge badge-primary" style="font-size:0.78rem;padding:5px 10px">
        📖 ${Search.escapeHtml(b.bookTitle)}: <strong>${b.studentCount}</strong> student${b.studentCount === 1 ? '' : 's'} borrowed (${b.available}/${b.copies} left)
      </span>
    `).join('');

    const lateBanner = analytics.lateLoans.length > 0
      ? `<div style="padding:var(--space-sm) var(--space-md);background:var(--danger-light);border:1px solid #fecaca;border-radius:var(--radius-md);margin-bottom:var(--space-md);font-size:var(--text-sm);color:#991b1b">
           ⚠️ <strong>${analytics.lateStudents} Late Student${analytics.lateStudents === 1 ? '' : 's'}</strong> (${analytics.lateLoans.length} overdue book${analytics.lateLoans.length === 1 ? '' : 's'}) · Total Fine Due: <strong>₹${analytics.totalFine}</strong> (₹${analytics.finePerDay}/day)
         </div>`
      : '';

    const rows = analytics.loans.map(loan => {
      let daysBadge = '';
      if (loan.isLate) {
        daysBadge = `<span class="badge badge-danger">🔴 ${loan.lateDays} day${loan.lateDays === 1 ? '' : 's'} late</span>`;
      } else if (loan.isDueToday) {
        daysBadge = `<span class="badge badge-warning">🟡 Due today</span>`;
      } else {
        daysBadge = `<span class="badge badge-success">🟢 ${loan.daysLeft} day${loan.daysLeft === 1 ? '' : 's'} left</span>`;
      }

      const fineCell = loan.isLate
        ? `<span class="badge badge-danger">₹${loan.fine}</span>`
        : `<span class="text-muted">₹0</span>`;

      return `
        <tr class="${loan.isLate ? 'highlight-today' : ''}">
          <td>
            <strong>${Search.escapeHtml(loan.bookTitle)}</strong><br>
            <small class="text-muted">ID: ${Search.escapeHtml(loan.bookId)} · 👥 ${loan.borrowersForBook} student${loan.borrowersForBook === 1 ? '' : 's'} borrowed</small>
          </td>
          <td>
            <strong>${Search.escapeHtml(loan.patronName)}</strong><br>
            <small class="text-muted">${Search.escapeHtml(loan.userId)}${loan.patronRole ? ` (${Search.escapeHtml(loan.patronRole)})` : ''}</small>
          </td>
          <td>
            ${formatDate(loan.borrowDate)}
            ${loan.borrowTime ? `<br><small class="text-muted">${Search.escapeHtml(loan.borrowTime)}</small>` : ''}
          </td>
          <td>${formatDate(loan.dueDate)}</td>
          <td>${daysBadge}</td>
          <td>${fineCell}</td>
          <td>
            <button class="btn btn-sm btn-primary" onclick="Admin.acceptBookReturn(${loan.index})">
              ✓ Accept Return
            </button>
          </td>
        </tr>`;
    }).join('');

    container.innerHTML = `
      <div class="flex gap-xs mb-md" style="flex-wrap:wrap">${summaryPills}</div>
      ${lateBanner}
      <div class="table-responsive">
        <table class="data-table" aria-label="Active loans">
          <thead>
            <tr>
              <th>Book &amp; Borrow Count</th>
              <th>Student / Patron</th>
              <th>Borrowed</th>
              <th>Due Date</th>
              <th>Days Left / Late</th>
              <th>Fine (₹${analytics.finePerDay}/day)</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>`;
  }

  function acceptBookReturn(loanIndex) {
    const borrowed = JSON.parse(localStorage.getItem('piet_borrowed') || '[]');
    if (loanIndex < 0 || loanIndex >= borrowed.length) return;

    const returnedLoan = borrowed.splice(loanIndex, 1)[0];
    localStorage.setItem('piet_borrowed', JSON.stringify(borrowed));

    // Increment available copies in catalog
    const books = LibraryData.getBooks ? LibraryData.getBooks() : [...LibraryData.books];
    const book = books.find(b => b.id === returnedLoan.bookId);
    if (book && book.type !== 'ebook') {
      book.available = Math.min(book.copies, (book.available || 0) + 1);
      if (book.available > 0) book.status = 'available';
      LibraryData.saveBooks(books);
    }

    Main.showToast(`Accepted return for "${book ? book.title : (returnedLoan.bookTitle || returnedLoan.bookId)}". Inventory updated.`, 'success');
    refreshAll();
  }

  /* ------------------------------------------------------------------
     3. Holiday Closures Management (Add, Edit, Delete)
     ------------------------------------------------------------------ */
  function renderHolidays() {
    const container = document.getElementById('admin-holidays-list');
    if (!container) return;

    const holidays = LibraryData.getHolidays ? LibraryData.getHolidays() : [];
    // Sort chronologically
    holidays.sort((a, b) => new Date(a.date) - new Date(b.date));

    if (holidays.length === 0) {
      container.innerHTML = '<p class="text-muted">No holidays scheduled.</p>';
      return;
    }

    container.innerHTML = holidays.map((h, index) => `
      <div class="flex justify-between items-center" style="padding:var(--space-sm) 0;border-bottom:1px solid var(--border);gap:var(--space-sm)">
        <div>
          <strong>${Search.escapeHtml(h.name)}</strong><br>
          <span class="badge badge-warning" style="margin-top:2px">${formatDate(h.date)}</span>
        </div>
        <div class="flex gap-xs">
          <button class="btn btn-sm btn-outline" onclick="Admin.editHoliday(${index})" title="Edit Holiday">
            ✏️ Edit
          </button>
          <button class="btn btn-sm btn-danger" onclick="Admin.deleteHoliday(${index})" title="Delete Holiday">
            🗑️
          </button>
        </div>
      </div>
    `).join('');
  }

  function bindHolidayForm() {
    const form = document.getElementById('holiday-form');
    const cancelBtn = document.getElementById('holiday-cancel-btn');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const dateVal = document.getElementById('holiday-date').value;
      const nameVal = document.getElementById('holiday-name').value.trim();
      const editIdx = parseInt(document.getElementById('holiday-edit-index').value, 10);

      if (!dateVal || !nameVal) {
        return Main.showToast('Please provide both date and holiday name.', 'error');
      }

      const holidays = LibraryData.getHolidays ? LibraryData.getHolidays() : [];
      holidays.sort((a, b) => new Date(a.date) - new Date(b.date));

      if (editIdx >= 0 && editIdx < holidays.length) {
        holidays[editIdx] = { date: dateVal, name: nameVal };
        Main.showToast(`Updated holiday: ${nameVal}`, 'success');
      } else {
        holidays.push({ date: dateVal, name: nameVal });
        Main.showToast(`Added holiday: ${nameVal}`, 'success');
      }

      holidays.sort((a, b) => new Date(a.date) - new Date(b.date));
      LibraryData.saveHolidays(holidays);
      resetHolidayForm();
      renderStats();
      renderHolidays();
    });

    if (cancelBtn) {
      cancelBtn.addEventListener('click', resetHolidayForm);
    }
  }

  function editHoliday(index) {
    const holidays = LibraryData.getHolidays ? LibraryData.getHolidays() : [];
    holidays.sort((a, b) => new Date(a.date) - new Date(b.date));
    const h = holidays[index];
    if (!h) return;

    document.getElementById('holiday-date').value = h.date;
    document.getElementById('holiday-name').value = h.name;
    document.getElementById('holiday-edit-index').value = index;
    document.getElementById('holiday-submit-btn').textContent = '💾 Save Changes';
    document.getElementById('holiday-cancel-btn').style.display = 'inline-flex';
  }

  function deleteHoliday(index) {
    const holidays = LibraryData.getHolidays ? LibraryData.getHolidays() : [];
    holidays.sort((a, b) => new Date(a.date) - new Date(b.date));
    const removed = holidays.splice(index, 1)[0];
    LibraryData.saveHolidays(holidays);

    Main.showToast(`Removed holiday: ${removed ? removed.name : ''}`, 'warning');
    resetHolidayForm();
    renderStats();
    renderHolidays();
  }

  function resetHolidayForm() {
    document.getElementById('holiday-form')?.reset();
    document.getElementById('holiday-edit-index').value = '-1';
    const submitBtn = document.getElementById('holiday-submit-btn');
    if (submitBtn) submitBtn.textContent = '➕ Add Holiday';
    const cancelBtn = document.getElementById('holiday-cancel-btn');
    if (cancelBtn) cancelBtn.style.display = 'none';
  }

  /* ------------------------------------------------------------------
     4. Add New Book to Catalog
     ------------------------------------------------------------------ */
  function populateDepartments() {
    const select = document.getElementById('new-book-dept');
    if (!select) return;
    LibraryData.departments.forEach(dept => {
      const opt = document.createElement('option');
      opt.value = dept;
      opt.textContent = dept;
      select.appendChild(opt);
    });
  }

  function bindAddBookForm() {
    const form = document.getElementById('admin-add-book-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('new-book-title').value.trim();
      const author = document.getElementById('new-book-author').value.trim();
      const isbn = document.getElementById('new-book-isbn').value.trim() || '978-0000000000';
      const department = document.getElementById('new-book-dept').value;
      const copies = parseInt(document.getElementById('new-book-copies').value, 10) || 1;
      const shelf = document.getElementById('new-book-shelf').value.trim() || 'A1-01';

      if (!title || !author) {
        return Main.showToast('Book title and author are required.', 'error');
      }

      const deptCodeMap = {
        'Computer Science & Engineering': 'cse',
        'AI & Data Science': 'aids',
        'Internet of Things': 'iot',
        'Electronics & Communication': 'ece',
        'Electrical Engineering': 'ee',
        'Mechanical Engineering': 'me',
        'Civil Engineering': 'ce',
        'Basic Sciences & Humanities': 'bsh'
      };
      const deptCode = deptCodeMap[department] || 'cse';

      const books = LibraryData.getBooks ? LibraryData.getBooks() : [...LibraryData.books];
      const newBook = {
        id: deptCode.toUpperCase() + Math.floor(100 + Math.random() * 900),
        title,
        author,
        isbn,
        year: new Date().getFullYear(),
        department,
        deptCode,
        type: 'book',
        shelf,
        copies,
        available: copies,
        status: 'available',
        description: `Added to PIET Central Library catalog for ${department}.`
      };

      books.unshift(newBook);
      LibraryData.saveBooks(books);

      Main.showToast(`Added "${title}" (${copies} copies) to catalog!`, 'success');
      form.reset();
      renderStats();
    });
  }

  /* ------------------------------------------------------------------
     4. Pickup Time Slots Management (Add / Delete / Reset)
     ------------------------------------------------------------------ */
  function renderTimeSlots() {
    const container = document.getElementById('admin-timeslots-list');
    if (!container) return;

    const slots = LibraryData.getTimeSlots ? LibraryData.getTimeSlots() : [];
    if (slots.length === 0) {
      container.innerHTML = '<p class="text-muted">No pickup time slots configured. Add a slot above or click Reset Defaults.</p>';
      return;
    }

    container.innerHTML = `
      <div class="flex gap-sm" style="flex-wrap:wrap">
        ${slots.map((slot, index) => `
          <div class="flex items-center gap-xs" style="padding:6px 12px;background:#e0f2fe;border:1px solid var(--border);border-radius:var(--radius-full)">
            <span style="font-size:var(--text-sm);font-weight:600;color:var(--primary-dark)">🕒 ${Search.escapeHtml(slot)}</span>
            <button type="button" class="btn btn-sm btn-danger" style="padding:2px 8px;font-size:0.75rem;border-radius:var(--radius-full)"
                    onclick="Admin.deleteTimeSlot(${index})" title="Remove time slot">✕</button>
          </div>
        `).join('')}
      </div>
    `;
  }

  function bindTimeSlotForm() {
    const form = document.getElementById('timeslot-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('new-time-slot');
      const val = input ? input.value.trim() : '';
      if (!val) return Main.showToast('Please enter a pickup time slot.', 'error');

      const slots = LibraryData.getTimeSlots ? [...LibraryData.getTimeSlots()] : [];
      if (slots.includes(val)) {
        return Main.showToast('This time slot already exists.', 'warning');
      }
      slots.push(val);
      LibraryData.saveTimeSlots(slots);
      input.value = '';
      Main.showToast(`Added pickup time slot: ${val}`, 'success');
      renderTimeSlots();
    });
  }

  function deleteTimeSlot(index) {
    const slots = LibraryData.getTimeSlots ? [...LibraryData.getTimeSlots()] : [];
    if (index < 0 || index >= slots.length) return;
    const removed = slots.splice(index, 1)[0];
    LibraryData.saveTimeSlots(slots);
    Main.showToast(`Removed time slot: ${removed}`, 'warning');
    renderTimeSlots();
  }

  function resetTimeSlots() {
    const defaults = [...(LibraryData.defaultTimeSlots || [])];
    LibraryData.saveTimeSlots(defaults);
    Main.showToast('Pickup time slots reset to defaults.', 'success');
    renderTimeSlots();
  }

  /* ------------------------------------------------------------------
     Date formatter helper
     ------------------------------------------------------------------ */
  function formatDate(dateStr) {
    if (!dateStr) return '—';
    const normalized = /^\d{4}-\d{2}-\d{2}$/.test(dateStr) ? `${dateStr}T00:00:00` : dateStr;
    return new Date(normalized).toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric'
    });
  }

  return {
    init,
    updateBorrowStatus,
    updateRequestStatus,
    acceptBookReturn,
    editHoliday,
    deleteHoliday,
    deleteTimeSlot,
    resetTimeSlots
  };
})();

window.Admin = Admin;
