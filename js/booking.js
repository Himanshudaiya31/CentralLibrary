/* ==========================================================================
   PIET Central Library — Study Room Booking Module
   Opens a booking modal, checks conflicts, and stores bookings.
   ========================================================================== */

const Booking = (() => {

  /* ------------------------------------------------------------------
     Open the booking modal
     ------------------------------------------------------------------ */
  function openModal() {
    if (Auth.isGuest()) {
      if (window.Main) Main.showToast('Please log in to book a study room.', 'warning');
      return;
    }

    let modal = document.getElementById('booking-modal');
    if (!modal) {
      modal = createModalElement();
      document.body.appendChild(modal);
    }

    populateForm();
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  /* ------------------------------------------------------------------
     Create the booking modal DOM element
     ------------------------------------------------------------------ */
  function createModalElement() {
    const overlay = document.createElement('div');
    overlay.id = 'booking-modal';
    overlay.className = 'modal-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-label', 'Book a Study Room');

    overlay.innerHTML = `
      <div class="modal">
        <div class="modal-header">
          <h3>📅 Book a Study Room</h3>
          <button class="modal-close" aria-label="Close" id="booking-modal-close">✕</button>
        </div>
        <div class="modal-body">
          <form id="booking-form">
            <div class="form-group">
              <label for="booking-room">Select Room</label>
              <select class="form-control" id="booking-room" required>
                <option value="">— Choose a room —</option>
              </select>
            </div>
            <div class="form-group">
              <label for="booking-date">Date</label>
              <input type="date" class="form-control" id="booking-date" required>
            </div>
            <div class="form-group">
              <label for="booking-slot">Time Slot</label>
              <select class="form-control" id="booking-slot" required>
                <option value="">— Choose a time slot —</option>
              </select>
            </div>
            <div id="booking-conflict" class="form-error"></div>
            <div id="booking-success" style="display:none;padding:var(--space-md);background:var(--success-light);color:var(--success);border-radius:var(--radius-md);margin-top:var(--space-md);text-align:center">
              <strong>✅ Room booked successfully!</strong>
              <p style="margin:var(--space-xs) 0 0;font-size:var(--text-sm)">Check your Account page for details.</p>
            </div>
          </form>
        </div>
        <div class="modal-footer" id="booking-footer">
          <button type="button" class="btn btn-outline" id="booking-cancel-btn">Cancel</button>
          <button type="submit" class="btn btn-primary" id="booking-submit-btn">Book Room</button>
        </div>
      </div>
    `;

    /* Event listeners */
    overlay.querySelector('#booking-modal-close').addEventListener('click', closeModal);
    overlay.querySelector('#booking-cancel-btn').addEventListener('click', closeModal);
    overlay.querySelector('#booking-submit-btn').addEventListener('click', handleSubmit);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal();
    });

    /* Check conflicts on change */
    overlay.querySelector('#booking-room').addEventListener('change', checkConflict);
    overlay.querySelector('#booking-date').addEventListener('change', checkConflict);
    overlay.querySelector('#booking-slot').addEventListener('change', checkConflict);

    return overlay;
  }

  /* ------------------------------------------------------------------
     Populate form dropdowns
     ------------------------------------------------------------------ */
  function populateForm() {
    /* Rooms */
    const roomSelect = document.getElementById('booking-room');
    if (roomSelect) {
      roomSelect.innerHTML = '<option value="">— Choose a room —</option>';
      LibraryData.studyRooms.forEach(room => {
        const opt = document.createElement('option');
        opt.value = room.id;
        opt.textContent = `${room.name} (${room.floor}, ${room.capacity} seats)`;
        roomSelect.appendChild(opt);
      });
    }

    /* Time slots */
    const slotSelect = document.getElementById('booking-slot');
    if (slotSelect) {
      slotSelect.innerHTML = '<option value="">— Choose a time slot —</option>';
      LibraryData.timeSlots.forEach(slot => {
        const opt = document.createElement('option');
        opt.value = slot;
        opt.textContent = slot;
        slotSelect.appendChild(opt);
      });
    }

    /* Set min date to today */
    const dateInput = document.getElementById('booking-date');
    if (dateInput) {
      dateInput.min = new Date().toISOString().split('T')[0];
      dateInput.value = new Date().toISOString().split('T')[0];
    }

    /* Reset state */
    document.getElementById('booking-conflict')?.classList.remove('visible');
    const successEl = document.getElementById('booking-success');
    if (successEl) successEl.style.display = 'none';
  }

  /* ------------------------------------------------------------------
     Check for booking conflicts
     ------------------------------------------------------------------ */
  function checkConflict() {
    const room = document.getElementById('booking-room')?.value;
    const date = document.getElementById('booking-date')?.value;
    const slot = document.getElementById('booking-slot')?.value;
    const conflictEl = document.getElementById('booking-conflict');

    if (!room || !date || !slot || !conflictEl) return;

    const bookings = JSON.parse(localStorage.getItem('piet_bookings') || '[]');
    const hasConflict = bookings.some(
      b => b.roomId === room && b.date === date && b.timeSlot === slot
    );

    if (hasConflict) {
      conflictEl.textContent = '⚠️ This room is already booked for the selected date and time. Please choose a different slot.';
      conflictEl.classList.add('visible');
      document.getElementById('booking-submit-btn').disabled = true;
    } else {
      conflictEl.classList.remove('visible');
      document.getElementById('booking-submit-btn').disabled = false;
    }
  }

  /* ------------------------------------------------------------------
     Handle form submission
     ------------------------------------------------------------------ */
  function handleSubmit(e) {
    e.preventDefault();

    const room = document.getElementById('booking-room')?.value;
    const date = document.getElementById('booking-date')?.value;
    const slot = document.getElementById('booking-slot')?.value;

    if (!room || !date || !slot) {
      const conflictEl = document.getElementById('booking-conflict');
      if (conflictEl) {
        conflictEl.textContent = 'Please fill in all fields.';
        conflictEl.classList.add('visible');
      }
      return;
    }

    /* Check conflict again */
    const bookings = JSON.parse(localStorage.getItem('piet_bookings') || '[]');
    if (bookings.some(b => b.roomId === room && b.date === date && b.timeSlot === slot)) {
      return;
    }

    const user = Auth.getCurrentUser();
    bookings.push({
      roomId: room,
      userId: user.id,
      date,
      timeSlot: slot,
      confirmed: true,
      bookedAt: new Date().toISOString()
    });

    localStorage.setItem('piet_bookings', JSON.stringify(bookings));

    /* Show success */
    const successEl = document.getElementById('booking-success');
    if (successEl) {
      const roomData = LibraryData.studyRooms.find(r => r.id === room);
      successEl.querySelector('p').textContent =
        `${roomData?.name} on ${new Date(date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })} at ${slot}`;
      successEl.style.display = 'block';
    }

    document.getElementById('booking-footer').style.display = 'none';

    if (window.Main) Main.showToast('Study room booked successfully!', 'success');

    setTimeout(closeModal, 3000);
  }

  /* ------------------------------------------------------------------
     Close the booking modal
     ------------------------------------------------------------------ */
  function closeModal() {
    const modal = document.getElementById('booking-modal');
    if (modal) {
      modal.classList.remove('active');
      document.body.style.overflow = '';
      /* Reset footer visibility */
      const footer = document.getElementById('booking-footer');
      if (footer) footer.style.display = 'flex';
    }
  }

  /* Public API */
  return { openModal, closeModal };
})();

window.Booking = Booking;
