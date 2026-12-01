/* ==========================================================================
   PIET Central Library — Book-a-Book Request Module
   Users pick a book, choose a pickup date and time, and submit a borrow
   request that the Admin can review and approve.
   ========================================================================== */

const Booking = (() => {

  // Time slots are now managed by admin — read from localStorage via LibraryData
  function getTimeSlots() {
    return LibraryData.getTimeSlots();
  }

  /* ------------------------------------------------------------------
     Open the Book-a-Book modal
     ------------------------------------------------------------------ */
  function openModal(preselectedBookId) {
    if (Auth.isGuest()) {
      if (window.Main) Main.showToast('Please log in to request a book.', 'warning');
      return;
    }

    // Remove old modal if exists
    document.getElementById('booking-modal')?.remove();

    const modal = createModalElement();
    document.body.appendChild(modal);
    populateForm(preselectedBookId);
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  /* ------------------------------------------------------------------
     Create the modal DOM
     ------------------------------------------------------------------ */
  function createModalElement() {
    const overlay = document.createElement('div');
    overlay.id = 'booking-modal';
    overlay.className = 'modal-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-label', 'Request to Borrow a Book');

    overlay.innerHTML = `
      <div class="modal" style="max-width:520px">
        <div class="modal-header">
          <h3>📚 Request to Borrow a Book</h3>
          <button class="modal-close" aria-label="Close" id="booking-modal-close">✕</button>
        </div>
        <div class="modal-body">
          <p class="text-muted" style="font-size:var(--text-sm);margin-bottom:var(--space-md)">
            Select a book and choose your preferred pickup date & time slot.
            The library admin will confirm your borrow request.
          </p>
          <form id="booking-form">
            <div class="form-group">
              <label for="booking-book">Select Book *</label>
              <select class="form-control" id="booking-book" required>
                <option value="">— Choose a book —</option>
              </select>
            </div>
            <div class="flex gap-sm" style="flex-wrap:wrap">
              <div class="form-group" style="flex:1;min-width:150px">
                <label for="booking-date">Pickup Date *</label>
                <input type="date" class="form-control" id="booking-date" required>
              </div>
              <div class="form-group" style="flex:2;min-width:200px">
                <label for="booking-slot">Pickup Time Slot *</label>
                <select class="form-control" id="booking-slot" required>
                  <option value="">— Choose a time —</option>
                </select>
              </div>
            </div>
            <div class="form-group">
              <label for="booking-note">Note (optional)</label>
              <input type="text" class="form-control" id="booking-note" placeholder="e.g. Need for exam preparation">
            </div>
            <div id="booking-conflict" class="form-error"></div>
            <div id="booking-success" style="display:none;padding:var(--space-md);background:#d1fae5;color:#065f46;border-radius:var(--radius-md);margin-top:var(--space-md);text-align:center">
              <strong>✅ Borrow request submitted!</strong>
              <p id="booking-success-text" style="margin:var(--space-xs) 0 0;font-size:var(--text-sm)"></p>
            </div>
          </form>
        </div>
        <div class="modal-footer" id="booking-footer">
          <button type="button" class="btn btn-outline" id="booking-cancel-btn">Cancel</button>
          <button type="button" class="btn btn-primary" id="booking-submit-btn">📚 Submit Borrow Request</button>
        </div>
      </div>
    `;

    overlay.querySelector('#booking-modal-close').addEventListener('click', closeModal);
    overlay.querySelector('#booking-cancel-btn').addEventListener('click', closeModal);
    overlay.querySelector('#booking-submit-btn').addEventListener('click', handleSubmit);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal();
    });

    return overlay;
  }

  /* ------------------------------------------------------------------
     Populate form dropdowns
     ------------------------------------------------------------------ */
  function populateForm(preselectedBookId) {
    // Books dropdown — only physical available books
    const bookSelect = document.getElementById('booking-book');
    if (bookSelect) {
      bookSelect.innerHTML = '<option value="">— Choose a book —</option>';
      const books = LibraryData.getBooks ? LibraryData.getBooks() : LibraryData.books;
      books
        .filter(b => b.type !== 'ebook')
        .forEach(book => {
          const opt = document.createElement('option');
          opt.value = book.id;
          const availText = book.available > 0 ? `✓ ${book.available} available` : '✗ Checked Out';
          opt.textContent = `${book.title} — ${book.author} [${availText}]`;
          if (book.available <= 0) opt.disabled = true;
          if (book.id === preselectedBookId && book.available > 0) opt.selected = true;
          bookSelect.appendChild(opt);
        });
    }

    // Time slots (dynamically loaded from admin-managed localStorage)
    const slotSelect = document.getElementById('booking-slot');
    if (slotSelect) {
      const slots = getTimeSlots();
      if (slots.length === 0) {
        slotSelect.innerHTML = '<option value="">No pickup slots configured by Admin</option>';
      } else {
        slotSelect.innerHTML = '<option value="">— Choose a time —</option>';
        slots.forEach(slot => {
          const opt = document.createElement('option');
          opt.value = slot;
          opt.textContent = slot;
          slotSelect.appendChild(opt);
        });
      }
    }

    // Date: today onwards
    const dateInput = document.getElementById('booking-date');
    if (dateInput) {
      dateInput.min = new Date().toISOString().split('T')[0];
      dateInput.value = new Date().toISOString().split('T')[0];
    }

    // Reset state
    const conflictEl = document.getElementById('booking-conflict');
    if (conflictEl) conflictEl.classList.remove('visible');
    const successEl = document.getElementById('booking-success');
    if (successEl) successEl.style.display = 'none';
  }

  /* ------------------------------------------------------------------
     Handle form submission
     ------------------------------------------------------------------ */
  function handleSubmit() {
    const bookId = document.getElementById('booking-book')?.value;
    const date = document.getElementById('booking-date')?.value;
    const slot = document.getElementById('booking-slot')?.value;
    const note = document.getElementById('booking-note')?.value?.trim() || '';
    const conflictEl = document.getElementById('booking-conflict');
    const user = Auth.getCurrentUser();

    // Validation
    if (!bookId || !date || !slot) {
      if (conflictEl) {
        conflictEl.textContent = '⚠️ Please select a book, date, and time slot.';
        conflictEl.classList.add('visible');
      }
      return;
    }

    if (conflictEl) conflictEl.classList.remove('visible');

    const books = LibraryData.getBooks ? LibraryData.getBooks() : LibraryData.books;
    const book = books.find(b => b.id === bookId);

    // Save borrow request to localStorage (admin reads this live)
    const borrowRequests = JSON.parse(localStorage.getItem('piet_borrow_requests') || '[]');
    const duplicate = borrowRequests.find(
      r => r.userId === (user ? user.id : 'PATRON') && r.bookId === bookId && r.status === 'pending'
    );
    if (duplicate) {
      if (conflictEl) {
        conflictEl.textContent = '⚠️ You already have a pending borrow request for this book.';
        conflictEl.classList.add('visible');
      }
      return;
    }

    const newRequest = {
      id: 'BRW-' + Date.now().toString().slice(-6),
      bookId,
      bookTitle: book ? book.title : bookId,
      bookAuthor: book ? book.author : '',
      userId: user ? user.id : 'PATRON',
      userName: user ? user.name : 'Library Patron',
      userRole: user ? user.role : 'student',
      userDepartment: user ? (user.department || '') : '',
      pickupDate: date,
      pickupSlot: slot,
      note,
      requestedAt: new Date().toISOString(),
      status: 'pending' // pending | confirmed | rejected
    };

    borrowRequests.unshift(newRequest);
    localStorage.setItem('piet_borrow_requests', JSON.stringify(borrowRequests));

    // Show success
    const successEl = document.getElementById('booking-success');
    const successText = document.getElementById('booking-success-text');
    if (successEl && successText) {
      const formattedDate = new Date(date + 'T00:00:00').toLocaleDateString('en-IN', {
        weekday: 'long', day: 'numeric', month: 'short', year: 'numeric'
      });
      successText.textContent = `"${book ? book.title : bookId}" requested by ${newRequest.userName} for pickup on ${formattedDate} at ${slot}.`;
      successEl.style.display = 'block';
    }

    document.getElementById('booking-footer').style.display = 'none';

    if (window.Main) Main.showToast('Borrow request submitted! Admin will see it live.', 'success');
    if (window.Account && typeof Account.init === 'function') Account.init();

    setTimeout(closeModal, 3000);
  }

  /* ------------------------------------------------------------------
     Close the modal
     ------------------------------------------------------------------ */
  function closeModal() {
    const modal = document.getElementById('booking-modal');
    if (modal) {
      modal.classList.remove('active');
      document.body.style.overflow = '';
      const footer = document.getElementById('booking-footer');
      if (footer) footer.style.display = 'flex';
    }
  }

  /* Public API */
  return { openModal, closeModal };
})();

window.Booking = Booking;
