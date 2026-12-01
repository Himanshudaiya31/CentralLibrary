/* ==========================================================================
   PIET Central Library — Authentication Module
   Handles login, logout, session management, and page protection.
   Session is stored in localStorage under key 'piet_session'.
   ========================================================================== */

const Auth = (() => {
  const SESSION_KEY = 'piet_session';

  /* ------------------------------------------------------------------
     Get the current session object (or null if not logged in)
     ------------------------------------------------------------------ */
  function getSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  /* ------------------------------------------------------------------
     Check whether the user is logged in (student/faculty/guest)
     ------------------------------------------------------------------ */
  function isLoggedIn() {
    return getSession() !== null;
  }

  /* ------------------------------------------------------------------
     Check whether the current user is a guest
     ------------------------------------------------------------------ */
  function isGuest() {
    const session = getSession();
    return session ? session.role === 'guest' : false;
  }

  /* ------------------------------------------------------------------
     Check whether the current user is an administrator
     ------------------------------------------------------------------ */
  function isAdmin() {
    const session = getSession();
    return session ? session.role === 'admin' : false;
  }

  /* ------------------------------------------------------------------
     Get the current user data from LibraryData.users (or guest stub)
     ------------------------------------------------------------------ */
  function getCurrentUser() {
    const session = getSession();
    if (!session) return null;
    if (session.role === 'guest') {
      return { id: 'GUEST', name: 'Guest', role: 'guest', department: '', email: '' };
    }
    const cached = sessionStorage.getItem('piet_cached_user');
    if (cached) {
      try { return JSON.parse(cached); } catch {}
    }
    return LibraryData.users.find(u => u.id === session.userId) || {
      id: session.userId,
      name: session.name,
      role: session.role
    };
  }

  /* ------------------------------------------------------------------
     Attempt login with an ID/email and password.
     Authenticates against LibraryData.users and stores session in localStorage.
     Identity determines role ('admin', 'faculty', 'student').
     ------------------------------------------------------------------ */
  function login(identifier, password) {
    if (!identifier || !password) {
      return { success: false, message: 'Please enter both ID/email and password.' };
    }

    const id = identifier.trim();
    const pass = password.trim();

    const user = LibraryData.users.find(
      u => (u.id.toLowerCase() === id.toLowerCase() ||
            u.email.toLowerCase() === id.toLowerCase()) &&
           u.password === pass
    );

    if (!user) {
      return { success: false, message: 'Invalid credentials. Please check your ID / email and password.' };
    }

    // Create session
    const session = {
      userId: user.id,
      name: user.name,
      role: user.role,
      loginTime: new Date().toISOString()
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));

    return { success: true, user };
  }

  /* ------------------------------------------------------------------
     Continue as guest — creates a limited guest session
     ------------------------------------------------------------------ */
  function loginAsGuest() {
    const session = {
      userId: 'GUEST',
      name: 'Guest',
      role: 'guest',
      loginTime: new Date().toISOString()
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }

  /* ------------------------------------------------------------------
     Log out — clear session and redirect to login page
     ------------------------------------------------------------------ */
  function logout() {
    localStorage.removeItem(SESSION_KEY);
    window.location.href = 'login.html';
  }

  /* ------------------------------------------------------------------
     Protect a page — redirect to login.html if not logged in.
     Call this at the top of every protected page's script.
     ------------------------------------------------------------------ */
  function requireAuth() {
    if (!isLoggedIn()) {
      window.location.href = 'login.html';
      return false;
    }
    return true;
  }

  /* ------------------------------------------------------------------
     Protect an admin page — require admin role.
     Redirects to admin login if not logged in or not admin.
     ------------------------------------------------------------------ */
  function requireAdmin() {
    if (!isLoggedIn()) {
      window.location.href = 'login.html';
      return false;
    }
    if (!isAdmin()) {
      alert('Access Denied: Administrator credentials required.');
      window.location.href = 'index.html';
      return false;
    }
    return true;
  }

  /* ------------------------------------------------------------------
     Initialize clean live data stores in localStorage (no random dummy bookings).
     ------------------------------------------------------------------ */
  function initSampleBorrowedData() {
    // One-time cleanup of previously seeded random/sample bookings & loans
    if (!localStorage.getItem('piet_live_clean_v1')) {
      try {
        const existingBorrowed = JSON.parse(localStorage.getItem('piet_borrowed') || '[]');
        const liveBorrowed = existingBorrowed.filter(item => item.liveRecord === true);
        localStorage.setItem('piet_borrowed', JSON.stringify(liveBorrowed));
      } catch {
        localStorage.setItem('piet_borrowed', JSON.stringify([]));
      }

      try {
        const existingReqs = JSON.parse(localStorage.getItem('piet_book_requests') || '[]');
        const liveReqs = existingReqs.filter(r => !['REQ-101', 'REQ-102', 'REQ-103'].includes(r.id));
        localStorage.setItem('piet_book_requests', JSON.stringify(liveReqs));
      } catch {
        localStorage.setItem('piet_book_requests', JSON.stringify([]));
      }

      try {
        const existingRes = JSON.parse(localStorage.getItem('piet_reservations') || '[]');
        const liveRes = existingRes.filter(r => r.liveRecord === true);
        localStorage.setItem('piet_reservations', JSON.stringify(liveRes));
      } catch {
        localStorage.setItem('piet_reservations', JSON.stringify([]));
      }

      localStorage.removeItem('piet_bookings');
      localStorage.setItem('piet_live_clean_v1', '1');
    }

    if (!localStorage.getItem('piet_borrowed')) {
      localStorage.setItem('piet_borrowed', JSON.stringify([]));
    }

    if (!localStorage.getItem('piet_reservations')) {
      localStorage.setItem('piet_reservations', JSON.stringify([]));
    }

    if (!localStorage.getItem('piet_borrow_requests')) {
      localStorage.setItem('piet_borrow_requests', JSON.stringify([]));
    }

    if (!localStorage.getItem('piet_book_requests')) {
      localStorage.setItem('piet_book_requests', JSON.stringify([]));
    }

    if (!localStorage.getItem('piet_holidays')) {
      localStorage.setItem('piet_holidays', JSON.stringify(LibraryData.holidays));
    }

    if (!localStorage.getItem('piet_books')) {
      localStorage.setItem('piet_books', JSON.stringify(LibraryData.books));
    }

    if (!localStorage.getItem('piet_time_slots') && LibraryData.defaultTimeSlots) {
      localStorage.setItem('piet_time_slots', JSON.stringify(LibraryData.defaultTimeSlots));
    }

    if (LibraryData.purgeExpiredHistory) {
      LibraryData.purgeExpiredHistory();
    }
  }

  /* Date helpers */
  function _daysAgo(n) {
    const d = new Date();
    d.setDate(d.getDate() - n);
    return d.toISOString().split('T')[0];
  }

  function _daysFromNow(n) {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return d.toISOString().split('T')[0];
  }

  /* Public API */
  return {
    getSession,
    isLoggedIn,
    isGuest,
    isAdmin,
    getCurrentUser,
    login,
    loginAsGuest,
    logout,
    requireAuth,
    requireAdmin,
    initSampleBorrowedData
  };
})();

window.Auth = Auth;
