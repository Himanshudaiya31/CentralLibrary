# PIET Central Library — Web Portal

Official responsive web portal for the **PIET Central Library** at **Poornima Institute of Engineering & Technology (PIET), Jaipur, Rajasthan**.

- **Accreditation:** NAAC 'A' Grade Accredited | Affiliated to Rajasthan Technical University (RTU)
- **Technology Stack:** Pure Vanilla HTML5, Modern CSS3 (Light Blue Theme), and Vanilla JavaScript (ES6+).
- **Architecture:** 100% Client-Side. Zero build tools, zero frameworks, zero external libraries, zero backend installation required.
- **Data Persistence:** All sessions, borrowed books, renewals, waitlists, and room bookings persist in browser `localStorage`.

---

## 🚀 How to Run the Website

Simply double-click or open **`login.html`** in any modern web browser:
```
[D:\projectforwebd\login.html](https://centrallibrary.vercel.app/)
```

Or open in Chrome, Edge, Firefox, or Safari. It runs immediately on any device, whether downloaded from Google Drive or copied to a USB drive.

---

## 🔑 Demo Credentials

| Role | Student ID / Username | Password | Notes |
| :--- | :--- | :--- | :--- |
| **Student 1 (Default)** | `22EPIT001` | `pass123` | Rahul Sharma (CSE, Sem 6) — active loans & overdue fines |
| **Student 2** | `22EPIT042` | `pass123` | Priya Meena (AI & DS, Sem 4) |
| **Faculty 1** | `FAC001` | `faculty123` | Dr. Anil Gupta (CSE) — 8-book limit & 30-day loan period |
| **Faculty 2** | `FAC002` | `faculty123` | Prof. Sunita Rathore (ECE) |
| **Guest Access** | *Click "Continue as guest"* | — | Read-only browsing access |

---

## 📂 Project Structure

```
d:\projectforwebd\
│
├── login.html             # Login card, authentication & guest access
├── index.html             # Homepage: Hero search, E-resources, Hours, Team & Feedback
├── catalog.html           # 32+ departmental books, filter toolbar, card/list views & modal dialogs
├── account.html           # User dashboard: Borrowed items, renewals, waitlist & fines
├── README.md              # Project documentation
│
├── css/
│   ├── base.css           # Light Blue variables, reset, typography & containers
│   ├── layout.css         # Sticky navigation, responsive layouts, hero & footer
│   └── components.css     # Buttons, cards, modals, search, chat widget & tables
│
└── js/
    ├── data.js            # 32 departmental books, demo users, timings & canned replies
    ├── auth.js            # Authentication, sessions & page protection (localStorage)
    ├── search.js          # Search, multi-criteria filtering & keyword highlighter
    ├── catalog.js         # Catalog rendering, pagination & borrow/reserve actions
    ├── account.js         # Account statistics, renewals & fines calculation
    ├── booking.js         # Study room booking & live conflict checker
    ├── chat.js            # Librarian virtual assistant auto-reply widget
    └── main.js            # Header/footer initialization & interactive dialogs
```

---

## 🎨 Design & Theme

- **Palette:** Modern Light Blue & Sky Blue theme (`--bg: #f0f7ff`, `--primary: #0284c7`, `--header-bg: #0c4a6e`).
- **Responsive:** Fluid Grid/Flexbox layouts with mobile drawer navigation.
- **Accessibility:** Semantic HTML5, ARIA labels, skip link, and focus outlines.
