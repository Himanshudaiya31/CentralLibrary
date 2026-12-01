/* ==========================================================================
   PIET Central Library — Main Module
   Common initialization: header, footer, navigation, toasts, library status,
   hero search, quick-access cards, timings, contact, citation generator,
   and floor plan.
   ========================================================================== */

const Main = (() => {

  /* ------------------------------------------------------------------
     Initialize common elements on every page (call from DOMContentLoaded)
     ------------------------------------------------------------------ */
  function init() {
    Auth.initSampleBorrowedData();
    renderHeader();
    renderFooter();
    initHamburgerMenu();
    initHeaderSearch();
    createToastContainer();
  }

  /* ------------------------------------------------------------------
     Render the sticky header with navigation
     ------------------------------------------------------------------ */
  function renderHeader() {
    const header = document.getElementById('site-header');
    if (!header) return;

    const user = Auth.getCurrentUser();
    const isGuest = Auth.isGuest();
    const isAdmin = Auth.isAdmin();
    const statusInfo = getLibraryStatus();
    const currentPage = getCurrentPageName();

    const navLinks = [
      { href: 'index.html',   label: 'Home',        id: 'index' },
      { href: 'catalog.html', label: 'Catalog',      id: 'catalog' },
      { href: '#e-resources', label: 'E-Resources',   id: 'e-resources' },
      { href: '#hours',       label: 'Hours',         id: 'hours' },
      { href: '#contact',     label: 'Contact',       id: 'contact' }
    ];

    if (!isGuest) {
      navLinks.push({ href: 'account.html', label: 'My Account', id: 'account' });
    }
    if (isAdmin) {
      navLinks.push({ href: 'admin.html', label: '🛠️ Admin', id: 'admin' });
    }

    const navHtml = navLinks.map(link => {
      const isActive = link.id === currentPage ? 'active' : '';
      const href = link.href.startsWith('#') && currentPage !== 'index'
        ? 'index.html' + link.href : link.href;
      return `<a href="${href}" class="${isActive}">${link.label}</a>`;
    }).join('');

    const userInitial = user ? user.name.charAt(0).toUpperCase() : '?';

    header.innerHTML = `
      <div class="header-main">
        <div class="header-logo">
          <a href="index.html" aria-label="PIET Central Library Home">
            <div class="logo-monogram">
              <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRWFd2VyyJKy5mLwyPygCW4X-0bZ1E_cBeBLq3E2naqDbXhMZfeDEmi2Dk&s=10" alt="PIET Central Library Logo">
            </div>
            <div class="header-title">
              <span class="lib-name">PIET Central Library</span>
              <span class="tagline">NAAC A Grade Accredited | Affiliated to RTU</span>
            </div>
          </a>
        </div>

        <nav class="nav-links" aria-label="Main navigation">
          ${navHtml}
        </nav>

        <div class="header-search" role="search" ${currentPage === 'admin' ? 'style="display:none"' : ''}>
          <span class="header-search-icon" aria-hidden="true">🔍</span>
          <input type="text" id="header-search-input" placeholder="Quick search..."
                 aria-label="Search the library catalog">
        </div>

        <div class="lib-status ${statusInfo.isOpen ? 'open' : 'closed'}" aria-live="polite">
          <span class="status-dot"></span>
          ${statusInfo.isOpen ? 'Open Now' : 'Closed'}
        </div>

        ${!isAdmin && currentPage !== 'admin' ? `
        <button class="btn btn-sm btn-gold" onclick="Booking.openModal()" style="white-space:nowrap">
          📚 Request a Book
        </button>` : ''}

        <div class="header-right" style="flex-shrink:0">
          <div class="header-user">
            <div class="user-avatar" aria-hidden="true">${userInitial}</div>
            <div class="flex flex-col" style="line-height:1.2">
              <span class="user-name-text">${user ? Search.escapeHtml(user.name) : 'Guest'}</span>
              ${isAdmin ? '<span class="badge badge-warning" style="font-size:0.65rem;padding:1px 6px;margin-top:2px">ADMIN</span>' : ''}
            </div>
          </div>
          <button class="btn btn-sm btn-danger" onclick="Auth.logout()" aria-label="Log out" style="flex-shrink:0;white-space:nowrap">
            🚪 Logout
          </button>
        </div>

        <button class="hamburger-btn" id="hamburger-btn" aria-label="Toggle menu" aria-expanded="false">
          <span></span><span></span><span></span>
        </button>
      </div>

      <nav class="mobile-nav" id="mobile-nav" aria-label="Mobile navigation">
        ${navLinks.map(l => {
          const href = l.href.startsWith('#') && currentPage !== 'index'
            ? 'index.html' + l.href : l.href;
          return `<a href="${href}">${l.label}</a>`;
        }).join('')}
        ${!isAdmin ? `<a href="#" onclick="Booking.openModal();return false;">📚 Request a Book</a>` : ''}
        <a href="#" onclick="Auth.logout();return false;">🚪 Logout (${user ? user.name : 'Guest'})</a>
      </nav>
    `;
  }

  /* ------------------------------------------------------------------
     Render the footer
     ------------------------------------------------------------------ */
  function renderFooter() {
    const footer = document.getElementById('site-footer');
    if (!footer) return;

    footer.innerHTML = `
      <div class="footer-grid">
        <div class="footer-col">
          <h4>PIET Central Library</h4>
          <p>Poornima Institute of Engineering & Technology</p>
          <p>ISI-2, RIICO Institutional Area, Sitapura, Jaipur, Rajasthan 302022</p>
          <p>📞 +91-141-XXXXXXX</p>
          <p>✉️ library@poornima.org</p>
        </div>
        <div class="footer-col">
          <h4>Quick Links</h4>
          <a href="index.html">Home</a>
          <a href="catalog.html">Catalog</a>
          <a href="account.html">My Account</a>
          <a href="https://www.poornimainstitute.edu.in/" target="_blank" rel="noopener">Official PIET Website ↗</a>
        </div>
        <div class="footer-col">
          <h4>Policies</h4>
          <a href="#" onclick="Main.openPolicyModal('privacy');return false">Privacy Policy</a>
          <a href="#" onclick="Main.openPolicyModal('borrowing');return false">Borrowing Policy</a>
          <a href="#" onclick="Main.openPolicyModal('acceptable');return false">Acceptable Use Policy</a>
          <a href="#" onclick="Main.openFloorPlan();return false">🗺️ Library Floor Map</a>
        </div>
        <div class="footer-col">
          <h4>Connect</h4>
          <div class="footer-social">
            <a href="#" aria-label="Facebook">📘</a>
            <a href="#" aria-label="Twitter">🐦</a>
            <a href="#" aria-label="Instagram">📷</a>
            <a href="#" aria-label="LinkedIn">💼</a>
            <a href="#" aria-label="YouTube">▶️</a>
          </div>
        </div>
      </div>
      <div class="footer-bottom">
        <p>© ${new Date().getFullYear()} Poornima Institute of Engineering & Technology, Jaipur. All rights reserved.</p>
        <p>Developed for PIET Central Library | <a href="https://www.poornimainstitute.edu.in/" target="_blank" rel="noopener">www.poornimainstitute.edu.in</a></p>
      </div>
    `;
  }

  /* ------------------------------------------------------------------
     Hamburger menu toggle
     ------------------------------------------------------------------ */
  function initHamburgerMenu() {
    const btn = document.getElementById('hamburger-btn');
    const nav = document.getElementById('mobile-nav');
    if (!btn || !nav) return;

    btn.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('open');
      btn.classList.toggle('active', isOpen);
      btn.setAttribute('aria-expanded', isOpen);
    });

    /* Close on link click */
    nav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        nav.classList.remove('open');
        btn.classList.remove('active');
        btn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ------------------------------------------------------------------
     Header search — redirect to catalog page with query
     ------------------------------------------------------------------ */
  function initHeaderSearch() {
    const input = document.getElementById('header-search-input');
    if (!input) return;

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && input.value.trim()) {
        window.location.href = `catalog.html?q=${encodeURIComponent(input.value.trim())}`;
      }
    });
  }

  /* ------------------------------------------------------------------
     Get current library open/closed status based on the day and time
     ------------------------------------------------------------------ */
  function getLibraryStatus() {
    const now = new Date();
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const today = dayNames[now.getDay()];
    const hours = LibraryData.hours.find(h => h.day === today);

    if (!hours || !hours.isOpen) return { isOpen: false, text: 'Closed today' };

    /* Check if current time is within open hours */
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const openMinutes = parseTime(hours.open);
    const closeMinutes = parseTime(hours.close);

    const isOpen = currentMinutes >= openMinutes && currentMinutes < closeMinutes;
    return {
      isOpen,
      text: isOpen ? `Open until ${hours.close}` : `Closed · Opens ${hours.open}`
    };
  }

  function parseTime(timeStr) {
    const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);
    if (!match) return 0;
    let h = parseInt(match[1]);
    const m = parseInt(match[2]);
    const period = match[3].toUpperCase();
    if (period === 'PM' && h !== 12) h += 12;
    if (period === 'AM' && h === 12) h = 0;
    return h * 60 + m;
  }

  /* ------------------------------------------------------------------
     Get current page name from URL
     ------------------------------------------------------------------ */
  function getCurrentPageName() {
    const path = window.location.pathname;
    if (path.includes('admin')) return 'admin';
    if (path.includes('catalog')) return 'catalog';
    if (path.includes('account')) return 'account';
    if (path.includes('login')) return 'login';
    return 'index';
  }

  /* ------------------------------------------------------------------
     Render hero search section (index.html only)
     ------------------------------------------------------------------ */
  function renderHeroSearch() {
    const container = document.getElementById('hero-search-container');
    if (!container) return;

    const tabs = ['All', 'Books', 'Journals', 'E-Books', 'Research Papers', 'Databases'];
    const tabValues = ['all', 'book', 'journal', 'ebook', 'paper', 'database'];

    container.innerHTML = `
      <div class="hero-search" style="position:relative">
        <div class="search-tabs" role="tablist" aria-label="Search categories">
          ${tabs.map((t, i) => `
            <button class="search-tab ${i === 0 ? 'active' : ''}" role="tab"
                    data-type="${tabValues[i]}" aria-selected="${i === 0}">${t}</button>
          `).join('')}
        </div>
        <div class="search-input-row">
          <input type="text" id="hero-search-input" placeholder="Search by title, author, ISBN, or keyword..."
                 aria-label="Search the library catalog" autocomplete="off">
          <button class="btn btn-gold" id="hero-search-btn">🔍 Search</button>
        </div>
        <div class="search-results-dropdown" id="hero-search-results"></div>
      </div>
    `;

    /* Bind tab clicks */
    container.querySelectorAll('.search-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        container.querySelectorAll('.search-tab').forEach(t => {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');
        doHeroSearch();
      });
    });

    /* Bind input */
    const input = document.getElementById('hero-search-input');
    const resultsDropdown = document.getElementById('hero-search-results');

    input.addEventListener('input', doHeroSearch);

    /* Search button */
    document.getElementById('hero-search-btn').addEventListener('click', () => {
      const q = input.value.trim();
      if (q) window.location.href = `catalog.html?q=${encodeURIComponent(q)}`;
    });

    /* Enter key */
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const q = input.value.trim();
        if (q) window.location.href = `catalog.html?q=${encodeURIComponent(q)}`;
      }
    });

    /* Close dropdown on click outside */
    document.addEventListener('click', (e) => {
      if (!container.contains(e.target)) {
        resultsDropdown.classList.remove('active');
      }
    });
  }

  /* ------------------------------------------------------------------
     Perform hero search and show live results dropdown
     ------------------------------------------------------------------ */
  function doHeroSearch() {
    const input = document.getElementById('hero-search-input');
    const dropdown = document.getElementById('hero-search-results');
    const activeTab = document.querySelector('.search-tab.active');

    const query = input?.value.trim() || '';
    const type = activeTab?.dataset.type || 'all';

    if (query.length < 2) {
      dropdown.classList.remove('active');
      return;
    }

    const results = Search.searchBooks(query, { type }).slice(0, 6);

    if (results.length === 0) {
      dropdown.innerHTML = `
        <div class="no-results">
          <div class="no-results-icon">🔍</div>
          <p>No matching items found for "<strong>${Search.escapeHtml(query)}</strong>"</p>
        </div>`;
    } else {
      dropdown.innerHTML = results.map(book => `
        <div class="search-result-item" onclick="window.location.href='catalog.html?q=${encodeURIComponent(book.title)}'">
          <div class="result-title">${Search.highlightMatch(book.title, query)}</div>
          <div class="result-meta">
            ${Search.highlightMatch(book.author, query)} · ${book.year} · ${book.department}
            ${book.type === 'ebook' ? ' · 📱 E-Book' : ''}
          </div>
        </div>
      `).join('');
    }

    dropdown.classList.add('active');
  }

  /* ------------------------------------------------------------------
     Render Quick-Access Cards section (index.html)
     ------------------------------------------------------------------ */
  function renderQuickAccess() {
    const container = document.getElementById('quick-access');
    if (!container) return;

    container.innerHTML = `
      <div class="card-grid">
        <div class="card quick-card" onclick="document.getElementById('e-resources')?.scrollIntoView({behavior:'smooth'})">
          <div class="card-emoji">📡</div>
          <h4>Digital Databases</h4>
          <p>Access IEEE, Springer, NPTEL, DELNET, J-GATE and more research databases.</p>
        </div>
        <div class="card quick-card" onclick="Main.openCitationGenerator()">
          <div class="card-emoji">📝</div>
          <h4>Citation Help</h4>
          <p>Generate APA, MLA, or IEEE citations for your research papers.</p>
        </div>
        <div class="card quick-card" onclick="Main.showToast('Printing: ₹2/page B&W, ₹10/page color. Ground floor help desk.','success')">
          <div class="card-emoji">🖨️</div>
          <h4>Printing & Scanning</h4>
          <p>Print, scan, and photocopy services at the ground floor help desk.</p>
        </div>
        <div class="card quick-card" onclick="Chat.toggleChat()">
          <div class="card-emoji">💬</div>
          <h4>Ask a Librarian</h4>
          <p>Quick answers about hours, borrowing, fines, and library services.</p>
        </div>
      </div>
    `;
  }

  /* ------------------------------------------------------------------
     Render E-Resources / Digital Databases section (index.html)
     ------------------------------------------------------------------ */
  function renderEResources() {
    const container = document.getElementById('e-resources-grid');
    if (!container) return;

    container.innerHTML = LibraryData.databases.map(db => `
      <a href="${db.url}" target="_blank" rel="noopener" class="card quick-card"
         style="text-decoration:none" aria-label="Open ${db.name}">
        <div class="card-emoji">${db.icon}</div>
        <h4>${Search.escapeHtml(db.name)}</h4>
        <p>${Search.escapeHtml(db.desc)}</p>
      </a>
    `).join('');
  }

  /* ------------------------------------------------------------------
     Render Library Hours table with today highlighted (index.html)
     ------------------------------------------------------------------ */
  function renderHours() {
    const container = document.getElementById('hours-table');
    if (!container) return;

    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const today = dayNames[new Date().getDay()];

    let rows = LibraryData.hours.map(h => {
      const isToday = h.day === today;
      return `<tr class="${isToday ? 'highlight-today' : ''}">
        <td>${h.day} ${isToday ? '<span class="badge badge-teal">Today</span>' : ''}</td>
        <td>${h.isOpen ? h.open : 'Closed'}</td>
        <td>${h.isOpen ? h.close : '—'}</td>
      </tr>`;
    }).join('');

    container.innerHTML = `
      <table class="data-table" aria-label="Library opening hours">
        <thead><tr><th>Day</th><th>Opening</th><th>Closing</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    `;

    /* Render holidays dynamically */
    const holidayContainer = document.getElementById('holidays-list');
    if (holidayContainer) {
      const holidays = LibraryData.getHolidays ? LibraryData.getHolidays() : LibraryData.holidays;
      if (holidays.length === 0) {
        holidayContainer.innerHTML = '<p class="text-muted">No upcoming holidays scheduled.</p>';
      } else {
        holidayContainer.innerHTML = holidays.map(h =>
          `<div class="flex justify-between items-center" style="padding:var(--space-sm) 0;border-bottom:1px solid var(--border)">
            <span><strong>${Search.escapeHtml(h.name)}</strong></span>
            <span class="badge badge-warning">${new Date(h.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
          </div>`
        ).join('');
      }
    }
  }

  /* ------------------------------------------------------------------
     Render Staff Contact Directory (index.html)
     ------------------------------------------------------------------ */
  function renderStaffDirectory() {
    const container = document.getElementById('staff-directory');
    if (!container) return;

    container.innerHTML = LibraryData.staff.map(s => `
      <div class="card" style="padding:var(--space-lg)">
        <div class="flex items-center gap-md">
          <div class="user-avatar" style="width:48px;height:48px;font-size:var(--text-lg);background:linear-gradient(135deg, #0284c7 0%, #0369a1 100%);color:#ffffff;box-shadow:0 4px 10px rgba(2, 132, 199, 0.25);flex-shrink:0">
            ${s.name.charAt(0)}
          </div>
          <div>
            <h4 style="margin:0">${Search.escapeHtml(s.name)}</h4>
            <p class="text-muted" style="margin:0;font-size:var(--text-sm)">${s.title}</p>
            <p style="margin:var(--space-xs) 0 0;font-size:var(--text-sm)">
              ✉️ ${Search.escapeHtml(s.email)}<br>📞 ${s.phone}
            </p>
          </div>
        </div>
      </div>
    `).join('');
  }

  /* ------------------------------------------------------------------
     Render Feedback / Ask a Librarian Form (index.html)
     ------------------------------------------------------------------ */
  function renderFeedbackForm() {
    const container = document.getElementById('feedback-form-container');
    if (!container) return;

    container.innerHTML = `
      <form id="feedback-form" novalidate>
        <div class="form-group">
          <label for="fb-name">Your Name *</label>
          <input type="text" class="form-control" id="fb-name" required aria-required="true">
          <div class="form-error" id="fb-name-error">Please enter your name.</div>
        </div>
        <div class="form-group">
          <label for="fb-email">Email *</label>
          <input type="email" class="form-control" id="fb-email" required aria-required="true">
          <div class="form-error" id="fb-email-error">Please enter a valid email address.</div>
        </div>
        <div class="form-group">
          <label for="fb-category">Category</label>
          <select class="form-control" id="fb-category">
            <option>General Inquiry</option>
            <option>Book Suggestion</option>
            <option>Complaint</option>
            <option>Feedback</option>
            <option>Technical Issue</option>
          </select>
        </div>
        <div class="form-group">
          <label for="fb-message">Message *</label>
          <textarea class="form-control" id="fb-message" rows="4" required aria-required="true"></textarea>
          <div class="form-error" id="fb-message-error">Please enter your message.</div>
        </div>
        <button type="submit" class="btn btn-primary btn-block">📨 Submit</button>
      </form>
    `;

    document.getElementById('feedback-form').addEventListener('submit', (e) => {
      e.preventDefault();
      let valid = true;

      ['fb-name', 'fb-email', 'fb-message'].forEach(id => {
        const input = document.getElementById(id);
        const error = document.getElementById(id + '-error');
        if (!input.value.trim() || (id === 'fb-email' && !input.value.includes('@'))) {
          input.classList.add('error');
          error.classList.add('visible');
          valid = false;
        } else {
          input.classList.remove('error');
          error.classList.remove('visible');
        }
      });

      if (valid) {
        showToast('Thank you! Your message has been submitted. We\'ll get back to you soon.', 'success');
        e.target.reset();
      }
    });
  }

  /* ------------------------------------------------------------------
     Citation Generator modal
     ------------------------------------------------------------------ */
  function openCitationGenerator() {
    openGenericModal('Citation Generator', `
      <form id="citation-form">
        <div class="form-group">
          <label for="cite-style">Citation Style</label>
          <select class="form-control" id="cite-style">
            <option value="apa">APA 7th Edition</option>
            <option value="mla">MLA 9th Edition</option>
            <option value="ieee">IEEE</option>
          </select>
        </div>
        <div class="form-group">
          <label for="cite-author">Author(s)</label>
          <input type="text" class="form-control" id="cite-author" placeholder="e.g. Sharma, R. K.">
        </div>
        <div class="form-group">
          <label for="cite-title">Title</label>
          <input type="text" class="form-control" id="cite-title" placeholder="e.g. Introduction to Algorithms">
        </div>
        <div class="form-group">
          <label for="cite-year">Year</label>
          <input type="text" class="form-control" id="cite-year" placeholder="e.g. 2023">
        </div>
        <div class="form-group">
          <label for="cite-publisher">Publisher / Journal</label>
          <input type="text" class="form-control" id="cite-publisher" placeholder="e.g. MIT Press">
        </div>
        <button type="button" class="btn btn-primary btn-block" onclick="Main.generateCitation()">Generate Citation</button>
      </form>
      <div class="citation-output" id="citation-output">Your citation will appear here...</div>
    `);
  }

  function generateCitation() {
    const style = document.getElementById('cite-style')?.value;
    const author = document.getElementById('cite-author')?.value.trim() || 'Author, A.';
    const title = document.getElementById('cite-title')?.value.trim() || 'Untitled';
    const year = document.getElementById('cite-year')?.value.trim() || 'n.d.';
    const publisher = document.getElementById('cite-publisher')?.value.trim() || 'Publisher';

    let citation = '';
    switch (style) {
      case 'apa':
        citation = `${author} (${year}). ${title}. ${publisher}.`;
        break;
      case 'mla':
        citation = `${author}. ${title}. ${publisher}, ${year}.`;
        break;
      case 'ieee':
        citation = `${author}, "${title}," ${publisher}, ${year}.`;
        break;
    }

    const output = document.getElementById('citation-output');
    if (output) output.textContent = citation;
  }

  /* ------------------------------------------------------------------
     Floor plan modal
     ------------------------------------------------------------------ */
  function openFloorPlan() {
    openGenericModal('🗺️ Library Floor Plan', `
      <p class="text-muted mb-md">Ground Floor — PIET Central Library</p>
      <div class="floor-plan">
        <div class="floor-room highlight">📚<br>Main<br>Reading Hall</div>
        <div class="floor-room">🖥️<br>Digital<br>Section</div>
        <div class="floor-room">📰<br>Periodicals<br>Section</div>
        <div class="floor-room">📖<br>Reference<br>Section</div>
        <div class="floor-room highlight">🚪<br>Entrance &<br>Circulation</div>
        <div class="floor-room">🖨️<br>Printing &<br>Scanning</div>
        <div class="floor-room">📂<br>Book<br>Stacks A–C</div>
        <div class="floor-room">📂<br>Book<br>Stacks D–E</div>
        <div class="floor-room">🪑<br>Study<br>Rooms</div>
      </div>
      <p class="text-muted mt-md" style="font-size:var(--text-xs)">This is a simplified placeholder floor plan. Replace with the actual library layout.</p>
    `);
  }

  /* ------------------------------------------------------------------
     Policy modal
     ------------------------------------------------------------------ */
  function openPolicyModal(type) {
    const policies = {
      privacy: {
        title: 'Privacy Policy',
        content: `<p>PIET Central Library is committed to protecting the privacy of its patrons.</p>
          <ul style="list-style:disc;padding-left:var(--space-lg);margin:var(--space-md) 0">
            <li>Personal information is collected only for library services.</li>
            <li>Borrowing records are kept confidential.</li>
            <li>Data is not shared with third parties.</li>
            <li>Users may request deletion of their data upon leaving the institute.</li>
          </ul>
          <p class="text-muted">Last updated: November 2026. This is a placeholder policy.</p>`
      },
      borrowing: {
        title: 'Borrowing Policy',
        content: `<ul style="list-style:disc;padding-left:var(--space-lg);margin:var(--space-md) 0">
            <li>Students: Up to 3 books for 14 days.</li>
            <li>Faculty: Up to 8 books for 30 days.</li>
            <li>Renewals: Maximum 2 times per book (if not reserved).</li>
            <li>Overdue fine: ₹2 per day per book.</li>
            <li>Lost books: Replacement cost + ₹100 processing fee.</li>
            <li>Reference books cannot be borrowed overnight.</li>
          </ul>`
      },
      acceptable: {
        title: 'Acceptable Use Policy',
        content: `<ul style="list-style:disc;padding-left:var(--space-lg);margin:var(--space-md) 0">
            <li>Maintain silence in the reading hall.</li>
            <li>No food or beverages inside the library.</li>
            <li>Handle library materials with care.</li>
            <li>Digital resources are for academic use only.</li>
            <li>Personal bags must be left at the counter.</li>
            <li>ID cards must be presented at entry.</li>
          </ul>`
      }
    };

    const policy = policies[type];
    if (!policy) return;
    openGenericModal(policy.title, policy.content);
  }

  /* ------------------------------------------------------------------
     Generic modal helper
     ------------------------------------------------------------------ */
  function openGenericModal(title, bodyHtml) {
    /* Remove any existing generic modal */
    document.getElementById('generic-modal')?.remove();

    const overlay = document.createElement('div');
    overlay.id = 'generic-modal';
    overlay.className = 'modal-overlay active';
    overlay.innerHTML = `
      <div class="modal">
        <div class="modal-header">
          <h3>${title}</h3>
          <button class="modal-close" aria-label="Close">✕</button>
        </div>
        <div class="modal-body">${bodyHtml}</div>
      </div>
    `;

    overlay.querySelector('.modal-close').addEventListener('click', () => {
      overlay.classList.remove('active');
      document.body.style.overflow = '';
      setTimeout(() => overlay.remove(), 300);
    });

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        overlay.classList.remove('active');
        document.body.style.overflow = '';
        setTimeout(() => overlay.remove(), 300);
      }
    });

    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';
  }

  /* ------------------------------------------------------------------
     Toast notification system
     ------------------------------------------------------------------ */
  function createToastContainer() {
    if (document.getElementById('toast-container')) return;
    const container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    container.setAttribute('aria-live', 'polite');
    document.body.appendChild(container);
  }

  function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const icons = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <span>${icons[type] || 'ℹ️'}</span>
      <span>${message}</span>
      <span class="toast-close" onclick="this.parentElement.remove()">✕</span>
    `;

    container.appendChild(toast);

    /* Auto-dismiss after 5 seconds */
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100px)';
      setTimeout(() => toast.remove(), 300);
    }, 5000);
  }

  /* ------------------------------------------------------------------
     Initialize index.html specific sections
     ------------------------------------------------------------------ */
  function initHomePage() {
    renderHeroSearch();
    renderQuickAccess();
    renderEResources();
    renderHours();
    renderStaffDirectory();
    renderFeedbackForm();
  }

  /* Public API */
  return {
    init,
    initHomePage,
    showToast,
    openFloorPlan,
    openPolicyModal,
    openCitationGenerator,
    generateCitation
  };
})();

window.Main = Main;
