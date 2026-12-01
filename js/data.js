/* ==========================================================================
   PIET Central Library — Sample Data
   All placeholder data lives here. Replace with real data or an API later.
   ========================================================================== */

const LibraryData = {

  /* ======================================================================
     Demo user accounts
     ====================================================================== */
  users: [
    {
      id: '22EPIT001',
      name: 'Rahul Sharma',
      email: 'rahul.sharma@poornima.org',
      password: 'pass123',
      role: 'student',
      department: 'Computer Science & Engineering',
      semester: 6
    },
    {
      id: 'ADMIN001',
      name: 'Central Library Admin',
      email: 'admin@poornima.org',
      password: 'admin123',
      role: 'admin',
      department: 'Central Library Administration',
      semester: null
    },
    {
      id: '22EPIT042',
      name: 'Priya Meena',
      email: 'priya.meena@poornima.org',
      password: 'pass123',
      role: 'student',
      department: 'AI & Data Science',
      semester: 4
    },
    {
      id: 'FAC001',
      name: 'Dr. Anil Gupta',
      email: 'anil.gupta@poornima.org',
      password: 'faculty123',
      role: 'faculty',
      department: 'Computer Science & Engineering',
      semester: null
    },
    {
      id: 'FAC002',
      name: 'Prof. Sunita Rathore',
      email: 'sunita.rathore@poornima.org',
      password: 'faculty123',
      role: 'faculty',
      department: 'Electronics & Communication',
      semester: null
    }
  ],

  /* ======================================================================
     Departments
     ====================================================================== */
  departments: [
    'Computer Science & Engineering',
    'AI & Data Science',
    'Internet of Things',
    'Electronics & Communication',
    'Electrical Engineering',
    'Mechanical Engineering',
    'Civil Engineering',
    'Basic Sciences & Humanities'
  ],

  /* ======================================================================
     Book catalog — 32 sample items (4 per department)
     ====================================================================== */
  books: [
    // --- Computer Science & Engineering ---
    {
      id: 'CSE001',
      title: 'Introduction to Algorithms',
      author: 'Thomas H. Cormen et al.',
      isbn: '978-0262033848',
      year: 2009,
      department: 'Computer Science & Engineering',
      deptCode: 'cse',
      type: 'book',
      shelf: 'A1-03',
      copies: 5,
      available: 3,
      status: 'available',
      description: 'Comprehensive introduction to algorithms covering searching, sorting, graph algorithms, dynamic programming, and more.'
    },
    {
      id: 'CSE002',
      title: 'Operating System Concepts',
      author: 'Abraham Silberschatz',
      isbn: '978-1119800361',
      year: 2021,
      department: 'Computer Science & Engineering',
      deptCode: 'cse',
      type: 'book',
      shelf: 'A1-05',
      copies: 4,
      available: 0,
      status: 'checked-out',
      description: 'Covers fundamental OS concepts: process management, memory, storage, security, and distributed systems.'
    },
    {
      id: 'CSE003',
      title: 'Database System Concepts',
      author: 'Abraham Silberschatz, Henry Korth',
      isbn: '978-0078022159',
      year: 2019,
      department: 'Computer Science & Engineering',
      deptCode: 'cse',
      type: 'book',
      shelf: 'A1-07',
      copies: 3,
      available: 2,
      status: 'available',
      description: 'Comprehensive coverage of relational databases, SQL, transaction management, data warehousing and NoSQL.'
    },
    {
      id: 'CSE004',
      title: 'Computer Networks: A Top-Down Approach',
      author: 'James Kurose, Keith Ross',
      isbn: '978-0133594140',
      year: 2016,
      department: 'Computer Science & Engineering',
      deptCode: 'cse',
      type: 'ebook',
      shelf: 'Digital',
      copies: 999,
      available: 999,
      status: 'available',
      description: 'Modern approach to networking with coverage of HTTP, DNS, TCP/IP, and network security.'
    },

    // --- AI & Data Science ---
    {
      id: 'AIDS001',
      title: 'Deep Learning',
      author: 'Ian Goodfellow, Yoshua Bengio',
      isbn: '978-0262035613',
      year: 2016,
      department: 'AI & Data Science',
      deptCode: 'aids',
      type: 'book',
      shelf: 'B2-01',
      copies: 4,
      available: 2,
      status: 'available',
      description: 'Covers mathematical foundations and research of deep learning including CNNs, RNNs, and generative models.'
    },
    {
      id: 'AIDS002',
      title: 'Pattern Recognition and Machine Learning',
      author: 'Christopher Bishop',
      isbn: '978-0387310732',
      year: 2006,
      department: 'AI & Data Science',
      deptCode: 'aids',
      type: 'book',
      shelf: 'B2-02',
      copies: 3,
      available: 0,
      status: 'checked-out',
      description: 'Technical introduction covering probability, Bayesian inference, neural networks, and kernel methods.'
    },
    {
      id: 'AIDS003',
      title: 'Hands-On Machine Learning with Scikit-Learn and TensorFlow',
      author: 'Aurélien Géron',
      isbn: '978-1492032649',
      year: 2022,
      department: 'AI & Data Science',
      deptCode: 'aids',
      type: 'book',
      shelf: 'B2-04',
      copies: 5,
      available: 4,
      status: 'available',
      description: 'Practical guide to building ML systems with real-world examples using Python libraries.'
    },
    {
      id: 'AIDS004',
      title: 'Artificial Intelligence: A Modern Approach',
      author: 'Stuart Russell, Peter Norvig',
      isbn: '978-0134610993',
      year: 2020,
      department: 'AI & Data Science',
      deptCode: 'aids',
      type: 'ebook',
      shelf: 'Digital',
      copies: 999,
      available: 999,
      status: 'available',
      description: 'Definitive textbook on AI covering search, logic, planning, ML, NLP, and robotics.'
    },

    // --- Internet of Things ---
    {
      id: 'IOT001',
      title: 'Internet of Things: Principles and Paradigms',
      author: 'Rajkumar Buyya, Amir Dastjerdi',
      isbn: '978-0128053959',
      year: 2016,
      department: 'Internet of Things',
      deptCode: 'iot',
      type: 'book',
      shelf: 'B3-01',
      copies: 3,
      available: 2,
      status: 'available',
      description: 'Covers IoT architecture, protocols, middleware, and applications in smart cities and healthcare.'
    },
    {
      id: 'IOT002',
      title: 'Embedded Systems with ARM Cortex-M Microcontrollers',
      author: 'Yifeng Zhu',
      isbn: '978-0982692639',
      year: 2017,
      department: 'Internet of Things',
      deptCode: 'iot',
      type: 'book',
      shelf: 'B3-03',
      copies: 3,
      available: 1,
      status: 'available',
      description: 'Assembly and C programming on ARM Cortex-M processors for embedded IoT applications.'
    },
    {
      id: 'IOT003',
      title: 'MQTT Essentials – IoT Messaging Protocol',
      author: 'Hillar, Gaston C.',
      isbn: '978-1787287815',
      year: 2017,
      department: 'Internet of Things',
      deptCode: 'iot',
      type: 'ebook',
      shelf: 'Digital',
      copies: 999,
      available: 999,
      status: 'available',
      description: 'Guide to MQTT protocol used in IoT for lightweight publish/subscribe messaging.'
    },
    {
      id: 'IOT004',
      title: 'Designing the Internet of Things',
      author: 'Adrian McEwen, Hakim Cassimally',
      isbn: '978-1118430620',
      year: 2013,
      department: 'Internet of Things',
      deptCode: 'iot',
      type: 'book',
      shelf: 'B3-05',
      copies: 2,
      available: 0,
      status: 'checked-out',
      description: 'Practical guide to designing and prototyping IoT products using Arduino and Raspberry Pi.'
    },

    // --- Electronics & Communication ---
    {
      id: 'ECE001',
      title: 'Electronic Devices and Circuit Theory',
      author: 'Robert Boylestad, Louis Nashelsky',
      isbn: '978-0132622264',
      year: 2012,
      department: 'Electronics & Communication',
      deptCode: 'ece',
      type: 'book',
      shelf: 'C1-01',
      copies: 6,
      available: 4,
      status: 'available',
      description: 'Standard textbook on semiconductor physics, diodes, transistors, amplifiers, and circuit design.'
    },
    {
      id: 'ECE002',
      title: 'Digital Communications',
      author: 'John Proakis, Masoud Salehi',
      isbn: '978-0072957167',
      year: 2007,
      department: 'Electronics & Communication',
      deptCode: 'ece',
      type: 'book',
      shelf: 'C1-04',
      copies: 3,
      available: 1,
      status: 'available',
      description: 'Theory and practice of digital communication systems, modulation, and coding.'
    },
    {
      id: 'ECE003',
      title: 'Signals and Systems',
      author: 'Alan Oppenheim, Alan Willsky',
      isbn: '978-0138147570',
      year: 1996,
      department: 'Electronics & Communication',
      deptCode: 'ece',
      type: 'book',
      shelf: 'C1-06',
      copies: 4,
      available: 3,
      status: 'available',
      description: 'Covers continuous and discrete-time signals, Fourier and Laplace transforms, and LTI systems.'
    },
    {
      id: 'ECE004',
      title: 'VLSI Design: A Practical Guide',
      author: 'K. Eshraghian, D. Weste',
      isbn: '978-0321547996',
      year: 2010,
      department: 'Electronics & Communication',
      deptCode: 'ece',
      type: 'ebook',
      shelf: 'Digital',
      copies: 999,
      available: 999,
      status: 'available',
      description: 'CMOS VLSI design methodologies, layout techniques, and verification flows.'
    },

    // --- Electrical Engineering ---
    {
      id: 'EE001',
      title: 'Power System Engineering',
      author: 'D.P. Kothari, I.J. Nagrath',
      isbn: '978-0070647916',
      year: 2008,
      department: 'Electrical Engineering',
      deptCode: 'ee',
      type: 'book',
      shelf: 'C2-01',
      copies: 5,
      available: 3,
      status: 'available',
      description: 'Covers power generation, transmission, distribution, stability analysis, and protection systems.'
    },
    {
      id: 'EE002',
      title: 'Electric Machinery Fundamentals',
      author: 'Stephen Chapman',
      isbn: '978-0073529547',
      year: 2011,
      department: 'Electrical Engineering',
      deptCode: 'ee',
      type: 'book',
      shelf: 'C2-04',
      copies: 4,
      available: 2,
      status: 'available',
      description: 'Transformers, synchronous machines, induction motors, and DC machines.'
    },
    {
      id: 'EE003',
      title: 'Control Systems Engineering',
      author: 'Norman Nise',
      isbn: '978-1118170519',
      year: 2015,
      department: 'Electrical Engineering',
      deptCode: 'ee',
      type: 'book',
      shelf: 'C2-06',
      copies: 3,
      available: 0,
      status: 'checked-out',
      description: 'Feedback control systems, root locus, Bode plots, state-space, and digital control.'
    },
    {
      id: 'EE004',
      title: 'Renewable Energy Systems',
      author: 'Henrik Lund',
      isbn: '978-0124104136',
      year: 2014,
      department: 'Electrical Engineering',
      deptCode: 'ee',
      type: 'ebook',
      shelf: 'Digital',
      copies: 999,
      available: 999,
      status: 'available',
      description: 'Smart energy systems, solar PV, wind power, and grid integration strategies.'
    },

    // --- Mechanical Engineering ---
    {
      id: 'ME001',
      title: 'Engineering Mechanics: Statics & Dynamics',
      author: 'R.C. Hibbeler',
      isbn: '978-0133915426',
      year: 2016,
      department: 'Mechanical Engineering',
      deptCode: 'me',
      type: 'book',
      shelf: 'D1-01',
      copies: 6,
      available: 5,
      status: 'available',
      description: 'Statics and dynamics of rigid bodies, free-body diagrams, friction, and vibrations.'
    },
    {
      id: 'ME002',
      title: 'Thermodynamics: An Engineering Approach',
      author: 'Yunus Çengel, Michael Boles',
      isbn: '978-0073398174',
      year: 2014,
      department: 'Mechanical Engineering',
      deptCode: 'me',
      type: 'book',
      shelf: 'D1-04',
      copies: 5,
      available: 3,
      status: 'available',
      description: 'Laws of thermodynamics, entropy, gas power cycles, and refrigeration systems.'
    },
    {
      id: 'ME003',
      title: 'Machine Design by Khurmi',
      author: 'R.S. Khurmi, J.K. Gupta',
      isbn: '978-8121925372',
      year: 2005,
      department: 'Mechanical Engineering',
      deptCode: 'me',
      type: 'book',
      shelf: 'D1-07',
      copies: 4,
      available: 0,
      status: 'checked-out',
      description: 'Design of shafts, gears, bearings, springs, clutches, and brakes for mechanical systems.'
    },
    {
      id: 'ME004',
      title: 'Introduction to Finite Element Method',
      author: 'J.N. Reddy',
      isbn: '978-0072466850',
      year: 2005,
      department: 'Mechanical Engineering',
      deptCode: 'me',
      type: 'ebook',
      shelf: 'Digital',
      copies: 999,
      available: 999,
      status: 'available',
      description: 'Finite element formulations for structural, thermal, and fluid problems.'
    },

    // --- Civil Engineering ---
    {
      id: 'CE001',
      title: 'Reinforced Concrete Design',
      author: 'S. Pillai, D. Menon',
      isbn: '978-0070141100',
      year: 2009,
      department: 'Civil Engineering',
      deptCode: 'ce',
      type: 'book',
      shelf: 'D2-01',
      copies: 4,
      available: 3,
      status: 'available',
      description: 'IS 456 code-based design of beams, slabs, columns, footings, and retaining walls.'
    },
    {
      id: 'CE002',
      title: 'Soil Mechanics and Foundation Engineering',
      author: 'K.R. Arora',
      isbn: '978-8180141249',
      year: 2004,
      department: 'Civil Engineering',
      deptCode: 'ce',
      type: 'book',
      shelf: 'D2-04',
      copies: 3,
      available: 2,
      status: 'available',
      description: 'Soil classification, permeability, shear strength, earth pressure, and pile foundations.'
    },
    {
      id: 'CE003',
      title: 'Surveying: Theory and Practice',
      author: 'James Anderson, Edward Mikhail',
      isbn: '978-0070159143',
      year: 1998,
      department: 'Civil Engineering',
      deptCode: 'ce',
      type: 'book',
      shelf: 'D2-06',
      copies: 3,
      available: 1,
      status: 'available',
      description: 'Principles of land surveying, levelling, triangulation, and GPS techniques.'
    },
    {
      id: 'CE004',
      title: 'Environmental Engineering',
      author: 'Howard Peavy, Donald Rowe',
      isbn: '978-0070491342',
      year: 1985,
      department: 'Civil Engineering',
      deptCode: 'ce',
      type: 'ebook',
      shelf: 'Digital',
      copies: 999,
      available: 999,
      status: 'available',
      description: 'Water treatment, wastewater engineering, air pollution control, and solid waste management.'
    },

    // --- Basic Sciences & Humanities ---
    {
      id: 'BSH001',
      title: 'Engineering Mathematics',
      author: 'B.S. Grewal',
      isbn: '978-8174091956',
      year: 2017,
      department: 'Basic Sciences & Humanities',
      deptCode: 'bsh',
      type: 'book',
      shelf: 'E1-01',
      copies: 10,
      available: 7,
      status: 'available',
      description: 'Covers calculus, differential equations, linear algebra, Fourier series, and complex analysis.'
    },
    {
      id: 'BSH002',
      title: 'Engineering Physics',
      author: 'S.L. Gupta, Sanjeev Kumar',
      isbn: '978-8177001549',
      year: 2010,
      department: 'Basic Sciences & Humanities',
      deptCode: 'bsh',
      type: 'book',
      shelf: 'E1-04',
      copies: 8,
      available: 5,
      status: 'available',
      description: 'Optics, quantum mechanics, solid-state physics, laser physics, and nanotechnology.'
    },
    {
      id: 'BSH003',
      title: 'Technical Communication: Principles and Practice',
      author: 'Meenakshi Raman',
      isbn: '978-0199456468',
      year: 2016,
      department: 'Basic Sciences & Humanities',
      deptCode: 'bsh',
      type: 'book',
      shelf: 'E1-07',
      copies: 5,
      available: 4,
      status: 'available',
      description: 'Report writing, presentation skills, business correspondence, and group discussion.'
    },
    {
      id: 'BSH004',
      title: 'Engineering Chemistry',
      author: 'Jain & Jain',
      isbn: '978-8177582031',
      year: 2015,
      department: 'Basic Sciences & Humanities',
      deptCode: 'bsh',
      type: 'ebook',
      shelf: 'Digital',
      copies: 999,
      available: 999,
      status: 'available',
      description: 'Polymers, corrosion, water chemistry, fuels, lubricants, and nanomaterials.'
    }
  ],

  /* ======================================================================
     Study Rooms
     ====================================================================== */
  studyRooms: [
    { id: 'SR1', name: 'Study Room A', capacity: 4, floor: 'Ground Floor' },
    { id: 'SR2', name: 'Study Room B', capacity: 6, floor: 'Ground Floor' },
    { id: 'SR3', name: 'Discussion Room 1', capacity: 8, floor: 'First Floor' },
    { id: 'SR4', name: 'Discussion Room 2', capacity: 8, floor: 'First Floor' },
    { id: 'SR5', name: 'Seminar Room', capacity: 20, floor: 'Second Floor' }
  ],

  /* Time slots for study room booking */
  timeSlots: [
    '09:00 – 10:30',
    '10:30 – 12:00',
    '12:00 – 13:30',
    '14:00 – 15:30',
    '15:30 – 17:00',
    '17:00 – 18:30'
  ],

  /* ======================================================================
     Library Hours
     ====================================================================== */
  hours: [
    { day: 'Monday',    open: '08:00 AM', close: '09:00 PM', isOpen: true },
    { day: 'Tuesday',   open: '08:00 AM', close: '09:00 PM', isOpen: true },
    { day: 'Wednesday', open: '08:00 AM', close: '09:00 PM', isOpen: true },
    { day: 'Thursday',  open: '08:00 AM', close: '09:00 PM', isOpen: true },
    { day: 'Friday',    open: '08:00 AM', close: '09:00 PM', isOpen: true },
    { day: 'Saturday',  open: '09:00 AM', close: '05:00 PM', isOpen: true },
    { day: 'Sunday',    open: '10:00 AM', close: '04:00 PM', isOpen: true }
  ],

  /* ======================================================================
     Holiday closures (sample list)
     ====================================================================== */
  holidays: [
    { date: '2026-01-26', name: 'Republic Day' },
    { date: '2026-03-14', name: 'Holi' },
    { date: '2026-08-15', name: 'Independence Day' },
    { date: '2026-10-02', name: 'Gandhi Jayanti' },
    { date: '2026-10-20', name: 'Dussehra' },
    { date: '2026-11-09', name: 'Diwali' },
    { date: '2026-12-25', name: 'Christmas Day' }
  ],

  /* ======================================================================
     Staff directory (placeholder names)
     ====================================================================== */
  staff: [
    { name: 'Dr. Ravi Shankar Sharma', title: 'Chief Librarian',           email: 'librarian@poornima.org',      phone: '+91-141-XXXXXXX' },
    { name: 'Ms. Kavita Joshi',         title: 'Assistant Librarian',       email: 'kavita.joshi@poornima.org',   phone: '+91-141-XXXXXXX' },
    { name: 'Mr. Deepak Verma',         title: 'Library Technical Officer', email: 'deepak.verma@poornima.org',   phone: '+91-141-XXXXXXX' },
    { name: 'Ms. Neha Agrawal',         title: 'Digital Resources Head',    email: 'neha.agrawal@poornima.org',   phone: '+91-141-XXXXXXX' }
  ],

  /* ======================================================================
     Digital databases (external resource links)
     ====================================================================== */
  databases: [
    { name: 'IEEE Xplore',   url: 'https://ieeexplore.ieee.org/',        icon: '📡', desc: 'Journals, conferences & standards in engineering and technology.' },
    { name: 'Springer Link', url: 'https://link.springer.com/',           icon: '📚', desc: 'e-Books, journals, and reference works across STEM disciplines.' },
    { name: 'NPTEL',         url: 'https://nptel.ac.in/',                 icon: '🎓', desc: 'Free online courses and lectures by IITs and IISc.' },
    { name: 'DELNET',        url: 'https://delnet.in/',                   icon: '🔗', desc: 'Library network for inter-library loan and resource sharing.' },
    { name: 'J-GATE',        url: 'https://jgate.informindia.co.in/',     icon: '🔍', desc: 'e-Journal gateway providing access to millions of journal articles.' },
    { name: 'NDL India',     url: 'https://ndl.iitkgp.ac.in/',           icon: '🏛️', desc: 'National Digital Library — open access academic content.' },
    { name: 'Google Scholar',url: 'https://scholar.google.com/',          icon: '🔎', desc: 'Broadly search scholarly literature across disciplines.' },
    { name: 'SWAYAM',        url: 'https://swayam.gov.in/',              icon: '💡', desc: 'Free online courses by Government of India — UGC credit-linked.' }
  ],

  /* ======================================================================
     Borrowing rules
     ====================================================================== */
  borrowingRules: {
    studentLimit: 3,
    facultyLimit: 8,
    loanDaysStudent: 14,
    loanDaysFaculty: 30,
    maxRenewals: 2,
    finePerDay: 2       /* ₹2 per day overdue */
  },

  /* ======================================================================
     Canned chat replies (for the librarian chat widget)
     ====================================================================== */
  chatReplies: {
    'hello':       'Hello! 👋 Welcome to PIET Central Library. How can I help you today?',
    'hi':          'Hi there! How can I assist you with the library?',
    'hours':       'The library is open Mon–Fri 8 AM – 9 PM, Sat 9 AM – 5 PM, and Sun 10 AM – 4 PM.',
    'timing':      'The library is open Mon–Fri 8 AM – 9 PM, Sat 9 AM – 5 PM, and Sun 10 AM – 4 PM.',
    'borrow':      'Students can borrow up to 3 books for 14 days. Faculty can borrow up to 8 books for 30 days. You can use the "📚 Request a Book" button in the top bar or borrow from the Catalog.',
    'book':        'Click "📚 Request a Book" in the top bar or visit the Catalog to borrow or schedule a pickup for any available book.',
    'renew':       'You can renew a book up to 2 times from your Account page, as long as it isn\'t reserved by someone else.',
    'fine':        'The overdue fine is ₹2 per day per book. Please return books on time to avoid fines.',
    'wifi':        'Free Wi-Fi is available throughout the library. Connect to "PIET-Library" and log in with your student ID.',
    'print':       'Printing and scanning services are available at the ground floor help desk. ₹2/page for B&W, ₹10/page for color.',
    'room':        'Use the "📚 Request a Book" button in the top navigation bar to schedule a book pickup date and time slot.',
    'contact':     'You can reach the librarian at librarian@poornima.org or call +91-141-XXXXXXX.',
    'database':    'We provide access to IEEE Xplore, Springer, NPTEL, DELNET, J-GATE, NDL India, and more. Check the E-Resources section.',
    'help':        'I can help with: library hours, borrowing rules, book requests, renewals, fines, Wi-Fi, printing, contacts, and databases. Just ask!',
    'default':     'I\'m a simple automated assistant. For detailed queries, please contact the librarian at librarian@poornima.org or visit the help desk.'
  },

  /* Dynamic helpers backed by localStorage */
  getHolidays: function() {
    try {
      const stored = localStorage.getItem('piet_holidays');
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return this.holidays;
  },

  saveHolidays: function(list) {
    localStorage.setItem('piet_holidays', JSON.stringify(list));
  },

  getBookRequests: function() {
    try {
      const stored = localStorage.getItem('piet_book_requests');
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return [];
  },

  saveBookRequests: function(reqs) {
    localStorage.setItem('piet_book_requests', JSON.stringify(reqs));
  },

  getBooks: function() {
    try {
      const stored = localStorage.getItem('piet_books');
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return this.books;
  },

  saveBooks: function(books) {
    localStorage.setItem('piet_books', JSON.stringify(books));
  },

  /* Default pickup time slots (admin can edit these) */
  defaultTimeSlots: [
    '09:00 AM – 10:00 AM',
    '10:00 AM – 11:00 AM',
    '11:00 AM – 12:00 PM',
    '12:00 PM – 01:00 PM',
    '02:00 PM – 03:00 PM',
    '03:00 PM – 04:00 PM',
    '04:00 PM – 05:00 PM',
    '05:00 PM – 06:00 PM'
  ],

  getTimeSlots: function() {
    try {
      const stored = localStorage.getItem('piet_time_slots');
      if (stored) return JSON.parse(stored);
    } catch (e) {}
    return this.defaultTimeSlots;
  },

  saveTimeSlots: function(slots) {
    localStorage.setItem('piet_time_slots', JSON.stringify(slots));
  },

  /* 32-hour retention window for accepted/rejected request history */
  HISTORY_RETENTION_MS: 32 * 60 * 60 * 1000,

  _filterActiveRequests: function(list) {
    const now = Date.now();
    const limit = this.HISTORY_RETENTION_MS;
    return list.filter(item => {
      if (!item || item.status === 'pending') return true;
      if (!item.resolvedAt) return false;
      const age = now - new Date(item.resolvedAt).getTime();
      return age >= 0 && age < limit;
    });
  },

  purgeExpiredHistory: function() {
    try {
      const borrowReqs = JSON.parse(localStorage.getItem('piet_borrow_requests') || '[]');
      const filteredBorrow = this._filterActiveRequests(borrowReqs);
      if (filteredBorrow.length !== borrowReqs.length) {
        localStorage.setItem('piet_borrow_requests', JSON.stringify(filteredBorrow));
      }
    } catch {}

    try {
      const bookReqs = this.getBookRequests();
      const filteredBooks = this._filterActiveRequests(bookReqs);
      if (filteredBooks.length !== bookReqs.length) {
        this.saveBookRequests(filteredBooks);
      }
    } catch {}
  },

  formatRemainingTime: function(resolvedAt) {
    if (!resolvedAt) return 'Auto-clears in 32h';
    const remaining = this.HISTORY_RETENTION_MS - (Date.now() - new Date(resolvedAt).getTime());
    if (remaining <= 60000) return 'Clearing soon';
    const totalMins = Math.floor(remaining / 60000);
    const hrs = Math.floor(totalMins / 60);
    const mins = totalMins % 60;
    return `Clears in ${hrs}h ${mins}m`;
  },

  /* Compute active loan metrics: borrowers per book, days left, late status & fines */
  getLoanAnalytics: function() {
    const borrowed = JSON.parse(localStorage.getItem('piet_borrowed') || '[]');
    const books = this.getBooks();
    const finePerDay = (this.borrowingRules && this.borrowingRules.finePerDay) || 2;

    const todayStr = new Date().toISOString().split('T')[0];
    const todayMs = new Date(`${todayStr}T00:00:00`).getTime();
    const dayMs = 24 * 60 * 60 * 1000;

    // Group borrowers by bookId
    const byBook = {};
    borrowed.forEach(item => {
      if (!byBook[item.bookId]) byBook[item.bookId] = [];
      const user = this.users.find(u => u.id === item.userId);
      byBook[item.bookId].push(item.userName || (user ? user.name : item.userId));
    });

    const enrichedLoans = borrowed.map((item, idx) => {
      const book = books.find(b => b.id === item.bookId);
      const user = this.users.find(u => u.id === item.userId);
      const patronName = item.userName || (user ? user.name : item.userId);
      const patronRole = item.userRole || (user ? user.role : '');
      const bookTitle = item.bookTitle || (book ? book.title : item.bookId);

      const dueNorm = /^\d{4}-\d{2}-\d{2}$/.test(item.dueDate) ? `${item.dueDate}T00:00:00` : item.dueDate;
      const dueMs = new Date(dueNorm).getTime();
      const diffDays = Math.round((dueMs - todayMs) / dayMs);

      const daysLeft = diffDays > 0 ? diffDays : 0;
      const lateDays = diffDays < 0 ? Math.abs(diffDays) : 0;
      const fine = lateDays * finePerDay;

      return {
        index: idx,
        ...item,
        bookTitle,
        patronName,
        patronRole,
        copies: book ? book.copies : 1,
        available: book ? book.available : 0,
        borrowersForBook: (byBook[item.bookId] || []).length,
        diffDays,
        daysLeft,
        lateDays,
        isLate: lateDays > 0,
        isDueToday: diffDays === 0,
        fine
      };
    });

    const bookSummaries = Object.keys(byBook).map(bookId => {
      const book = books.find(b => b.id === bookId);
      const sample = enrichedLoans.find(l => l.bookId === bookId);
      return {
        bookId,
        bookTitle: sample ? sample.bookTitle : bookId,
        studentCount: byBook[bookId].length,
        borrowers: byBook[bookId],
        copies: book ? book.copies : 1,
        available: book ? book.available : 0
      };
    });

    const lateLoans = enrichedLoans.filter(l => l.isLate);
    const totalFine = lateLoans.reduce((sum, l) => sum + l.fine, 0);
    const uniqueStudents = new Set(enrichedLoans.map(l => l.userId)).size;
    const lateStudents = new Set(lateLoans.map(l => l.userId)).size;

    return {
      loans: enrichedLoans,
      bookSummaries,
      lateLoans,
      totalLoans: enrichedLoans.length,
      uniqueStudents,
      lateStudents,
      totalFine,
      finePerDay
    };
  }
};

/* Make data globally available */
window.LibraryData = LibraryData;
