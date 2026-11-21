# PIET Central Library — Web Portal

Official responsive web portal for the **PIET Central Library** at **Poornima Institute of Engineering & Technology (PIET), Jaipur, Rajasthan**.

Built using **pure vanilla HTML5, modern CSS3, and JavaScript** (no external frameworks, libraries, or build tools). Works immediately by opening `login.html` directly in any web browser.

---

## 🚀 Quick Start

1. Simply double-click or open **`login.html`** in any modern web browser (Chrome, Firefox, Edge, Safari).
2. Sign in with any of the demo accounts below or click **"Continue as guest"**.
3. Explore the catalog, search books, renew loans, request books, book study rooms, and ask the librarian!

---

## 🔑 Demo Credentials

| Role | ID / Roll No | Password | Description |
|---|---|---|---|
| **Student (Demo 1)** | `22EPIT001` | `pass123` | Rahul Sharma (CSE, Sem 6) - has active loans & overdue fines |
| **Student (Demo 2)** | `22EPIT042` | `pass123` | Priya Meena (AI & DS, Sem 4) |
| **Faculty** | `FAC001` | `faculty123` | Dr. Anil Gupta (CSE) |
| **Guest** | *None* | *None* | Click "Continue as guest" on `login.html` |

---

## 🎨 Branding & Customization

### Changing Brand Colors
All colors are centralized as CSS custom properties in **`css/base.css`**:
```css
:root {
  /* Replace these with the exact PIET brand colors */
  --primary:       #1B2A49;   /* Main Navy brand color */
  --primary-light: #2c4270;   /* Secondary navy */
  --bg:            #FAF7F0;   /* Warm off-white */
  --accent-gold:   #C9A24D;   /* Gold accent */
  --accent-teal:   #2A9D8F;   /* Teal accent */
  --text:          #1f2937;   /* Body text */
  ...
}
```

### Adding the Official Logo
To replace the monogram logo with the official PIET logo image:
1. Place your PNG/SVG logo at `img/logo.png`.
2. In `login.html` and in `js/main.js` (inside `renderHeader()`), replace:
   ```html
   <div class="logo-monogram" aria-label="PIET Logo">PIET</div>
   ```
   with:
   ```html
   <img src="img/logo.png" alt="PIET Central Library Logo" style="height: 48px; width: auto;">
   ```

---

## 📁 File Structure

```text
d:/projectforwebd/
│
├── login.html              # Entry point / authentication page
├── index.html              # Library home page (hero, search, e-resources, hours, contact)
├── catalog.html            # Complete book catalog (grid/list view, filter, detail modal)
├── account.html            # Patron account (borrowed books, renew, reservations, fines)
├── README.md               # Documentation & testing guide
│
├── css/
│   ├── base.css            # Color variables, CSS reset, typography, utilities
│   ├── layout.css          # Sticky header, hamburger menu, hero, grids, footer
│   └── components.css      # Buttons, cards, modals, search dropdowns, tables, chat, toasts
│
└── js/
    ├── data.js             # Sample book catalog (32 books across 8 depts), users, rooms, FAQs
    ├── auth.js             # Login validation, session handling, route protection
    ├── search.js           # Multi-criteria search, live filters, text highlight helper
    ├── catalog.js          # Catalog pagination, grid/list view toggle, borrow/reserve modals
    ├── account.js          # Borrowed loans, fine calculation, renewals, book requests
    ├── booking.js          # Study room booking modal with conflict prevention
    ├── chat.js             # Interactive floating librarian chat widget with automated replies
    └── main.js             # Sticky header/footer rendering, hero search, citation tool, floor map
```

---

## ✨ Features Included

1. **Authentication & Session Protection**:
   - Validation on `login.html`, demo student & faculty accounts, guest browsing.
   - Protected routes automatically redirect unauthorized visits to `login.html`.
2. **Prominent Hero Search**:
   - Filter tabs: All, Books, Journals, E-Books, Research Papers, Databases.
   - Live dropdown results with matched term highlighting and no-results empty states.
3. **Comprehensive Catalog (32+ Books)**:
   - 8 Engineering Departments: CSE, AI&DS, IoT, ECE, EE, ME, Civil, and BSH.
   - Grid and List view toggle, instant filters (department, type, status, sorting), and pagination.
   - Interactive book modal with "Borrow", "Reserve" (waitlist), and "Read Online" actions.
4. **Patron Account Management**:
   - Real-time loan tracking, overdue warnings, dynamic fine calculation (₹2/day), limit checks on renewals, waitlist cancellation, and acquisition suggestion forms.
5. **Interactive Study Room Booking**:
   - Slot reservation system with conflict detection stored directly in `localStorage`.
6. **Librarian Chat Widget**:
   - Floating chat widget that recognizes keywords (*hours, fines, wifi, print, rooms, ieee*) and provides instant answers.
7. **Research & Quick Access**:
   - Direct links to IEEE Xplore, Springer, NPTEL, DELNET, J-Gate, NDL.
   - Citation helper (APA, MLA, IEEE).
   - Interactive modal floor plan map & official policy dialogs.
