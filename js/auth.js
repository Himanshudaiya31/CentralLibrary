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
     Get the current user data from LibraryData.users (or guest stub)
     ------------------------------------------------------------------ */
  function getCurrentUser() {
    const session = getSession();
    if (!session) return null;
    if (session.role === 'guest') {
      return { id: 'GUEST', name: 'Guest', role: 'guest', department: '', email: '' };
    }
    return LibraryData.users.find(u => u.id === session.userId) || null;
  }

  /* ------------------------------------------------------------------
     Attempt login with an ID/email and password.
     Returns { success: true, user } or { success: false, message }.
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
      return { success: false, message: 'Invalid credentials. Please check your Student ID / email and password.' };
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
     Initialize sample borrowed books in localStorage if not present.
     This seeds demo data so the Account page has content immediately.
     ------------------------------------------------------------------ */
  function initSampleBorrowedData() {
    if (!localStorage.getItem('piet_borrowed')) {
      const today = new Date();
      const sampleBorrowed = [
        {
          bookId: 'CSE001',
          userId: '22EPIT001',
          borrowDate: _daysAgo(10),
          dueDate: _daysFromNow(4),
          renewals: 0
        },
        {
          bookId: 'AIDS001',
          userId: '22EPIT001',
          borrowDate: _daysAgo(20),
          dueDate: _daysAgo(6),    /* overdue! */
          renewals: 1
        },
        {
          bookId: 'BSH001',
          userId: '22EPIT042',
          borrowDate: _daysAgo(5),
          dueDate: _daysFromNow(9),
          renewals: 0
        }
      ];
      localStorage.setItem('piet_borrowed', JSON.stringify(sampleBorrowed));
    }

    if (!localStorage.getItem('piet_reservations')) {
      const sampleReservations = [
        { bookId: 'CSE002', userId: '22EPIT001', reserveDate: _daysAgo(3) }
      ];
      localStorage.setItem('piet_reservations', JSON.stringify(sampleReservations));
    }

    if (!localStorage.getItem('piet_bookings')) {
      localStorage.setItem('piet_bookings', JSON.stringify([]));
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
    getCurrentUser,
    login,
    loginAsGuest,
    logout,
    requireAuth,
    initSampleBorrowedData
  };
})();

window.Auth = Auth;
