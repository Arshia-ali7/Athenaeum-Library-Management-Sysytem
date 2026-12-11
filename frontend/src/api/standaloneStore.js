// Local-persisted parity engine so the React + Bootstrap app works 100% live on Vercel
// even before a remote Java Spring Boot server URL is attached.

const STORAGE_KEY = 'athenaeum_lms_store_v1';
const DAILY_FINE = 1.5;

function isoDateOffset(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function createInitialData() {
  const users = [
    {
      id: 1,
      fullName: 'Dr. Eleanor Vance',
      email: 'admin@athenaeum.edu',
      username: 'admin',
      password: 'admin123',
      role: 'ADMIN',
      status: 'ACTIVE',
      memberCode: 'ADM-0001',
      phone: '+1 (555) 201-1001',
      department: 'Library Administration',
      address: 'Central Archive Wing',
    },
    {
      id: 2,
      fullName: 'Marcus Sterling',
      email: 'staff@athenaeum.edu',
      username: 'staff',
      password: 'staff123',
      role: 'STAFF',
      status: 'ACTIVE',
      memberCode: 'STF-0002',
      phone: '+1 (555) 201-1042',
      department: 'Circulation Desk',
      address: 'Main Reading Room',
    },
    {
      id: 3,
      fullName: 'Clara Chen',
      email: 'clara.staff@athenaeum.edu',
      username: 'clara',
      password: 'staff123',
      role: 'STAFF',
      status: 'ACTIVE',
      memberCode: 'STF-0003',
      phone: '+1 (555) 201-1088',
      department: 'Reference & Cataloguing',
      address: 'North Mezzanine',
    },
    {
      id: 4,
      fullName: 'Arshil Patel',
      email: 'user@athenaeum.edu',
      username: 'user',
      password: 'user123',
      role: 'USER',
      status: 'ACTIVE',
      memberCode: 'LIB-0004',
      phone: '+1 (555) 390-2211',
      department: 'Computer Science',
      address: 'Maple Hall 204',
    },
    {
      id: 5,
      fullName: 'Sophia Laurent',
      email: 'sophia@athenaeum.edu',
      username: 'sophia',
      password: 'user123',
      role: 'USER',
      status: 'ACTIVE',
      memberCode: 'LIB-0005',
      phone: '+1 (555) 390-4450',
      department: 'Literature & Arts',
      address: 'Elm Residence 18',
    },
    {
      id: 6,
      fullName: "Liam O'Connor",
      email: 'liam@athenaeum.edu',
      username: 'liam',
      password: 'user123',
      role: 'USER',
      status: 'PENDING',
      memberCode: 'LIB-0006',
      phone: '+1 (555) 390-9910',
      department: 'Applied Physics',
      address: 'Oak Dormitory 312',
    },
  ];

  const books = [
    {
      id: 1,
      isbn: '978-0134685991',
      title: 'Effective Java',
      author: 'Joshua Bloch',
      category: 'Computer Science',
      publisher: 'Addison-Wesley',
      publicationYear: 2018,
      shelfLocation: 'CS-A12',
      description: 'Definitive guide to best practices, design patterns, and modern idioms in the Java programming language.',
      coverTone: 'emerald',
      totalCopies: 5,
      availableCopies: 4,
    },
    {
      id: 2,
      isbn: '978-0132350884',
      title: 'Clean Code',
      author: 'Robert C. Martin',
      category: 'Computer Science',
      publisher: 'Prentice Hall',
      publicationYear: 2008,
      shelfLocation: 'CS-A14',
      description: 'A handbook of agile software craftsmanship covering naming, functions, refactoring, and clean architecture.',
      coverTone: 'slate',
      totalCopies: 4,
      availableCopies: 3,
    },
    {
      id: 3,
      isbn: '978-0262046305',
      title: 'Introduction to Algorithms',
      author: 'Thomas H. Cormen',
      category: 'Computer Science',
      publisher: 'MIT Press',
      publicationYear: 2022,
      shelfLocation: 'CS-B03',
      description: 'Comprehensive textbook covering data structures, graph algorithms, dynamic programming, and complexity.',
      coverTone: 'indigo',
      totalCopies: 3,
      availableCopies: 2,
    },
    {
      id: 4,
      isbn: '978-0140449136',
      title: 'The Count of Monte Cristo',
      author: 'Alexandre Dumas',
      category: 'Classic Literature',
      publisher: 'Penguin Classics',
      publicationYear: 2003,
      shelfLocation: 'LIT-C01',
      description: 'An enduring tale of betrayal, imprisonment, resilience, and calculated justice across nineteenth-century Europe.',
      coverTone: 'burgundy',
      totalCopies: 4,
      availableCopies: 4,
    },
    {
      id: 5,
      isbn: '978-0141439518',
      title: 'Pride and Prejudice',
      author: 'Jane Austen',
      category: 'Classic Literature',
      publisher: 'Penguin Classics',
      publicationYear: 2002,
      shelfLocation: 'LIT-C08',
      description: 'A sharp, witty portrait of manners, society, and personal growth in Regency England.',
      coverTone: 'amber',
      totalCopies: 3,
      availableCopies: 2,
    },
    {
      id: 6,
      isbn: '978-0385490818',
      title: 'The Design of Everyday Things',
      author: 'Don Norman',
      category: 'Design & UX',
      publisher: 'Basic Books',
      publicationYear: 2013,
      shelfLocation: 'DES-D05',
      description: 'Foundational exploration of human-centered design, affordances, signifiers, and intuitive interfaces.',
      coverTone: 'terracotta',
      totalCopies: 4,
      availableCopies: 4,
    },
    {
      id: 7,
      isbn: '978-0596517748',
      title: 'JavaScript: The Good Parts',
      author: 'Douglas Crockford',
      category: 'Web Development',
      publisher: "O'Reilly Media",
      publicationYear: 2008,
      shelfLocation: 'WEB-E02',
      description: 'Focused look at the elegant core features of JavaScript and functional browser programming.',
      coverTone: 'amber',
      totalCopies: 3,
      availableCopies: 3,
    },
    {
      id: 8,
      isbn: '978-1492056355',
      title: 'Learning React',
      author: 'Alex Banks & Eve Porcello',
      category: 'Web Development',
      publisher: "O'Reilly Media",
      publicationYear: 2020,
      shelfLocation: 'WEB-E09',
      description: 'Modern patterns for building resilient single-page user interfaces with React hooks and state.',
      coverTone: 'emerald',
      totalCopies: 5,
      availableCopies: 5,
    },
    {
      id: 9,
      isbn: '978-0307277671',
      title: 'Sapiens: A Brief History of Humankind',
      author: 'Yuval Noah Harari',
      category: 'History',
      publisher: 'Harper',
      publicationYear: 2015,
      shelfLocation: 'HIS-F11',
      description: 'Sweeping synthesis of human evolution, cognitive revolutions, empires, and scientific progress.',
      coverTone: 'slate',
      totalCopies: 4,
      availableCopies: 3,
    },
    {
      id: 10,
      isbn: '978-0553380163',
      title: 'A Brief History of Time',
      author: 'Stephen Hawking',
      category: 'Science',
      publisher: 'Bantam Books',
      publicationYear: 1998,
      shelfLocation: 'SCI-G04',
      description: 'Accessible journey through cosmology, black holes, spacetime curvature, and the origins of the universe.',
      coverTone: 'indigo',
      totalCopies: 3,
      availableCopies: 3,
    },
    {
      id: 11,
      isbn: '978-0062316097',
      title: 'The Alchemist',
      author: 'Paulo Coelho',
      category: 'Fiction',
      publisher: 'HarperOne',
      publicationYear: 2014,
      shelfLocation: 'FIC-H01',
      description: "Philosophical fable about following one's personal legend across deserts and unexpected encounters.",
      coverTone: 'terracotta',
      totalCopies: 6,
      availableCopies: 6,
    },
    {
      id: 12,
      isbn: '978-0691167503',
      title: 'Linear Algebra Done Right',
      author: 'Sheldon Axler',
      category: 'Mathematics',
      publisher: 'Springer',
      publicationYear: 2015,
      shelfLocation: 'MAT-J07',
      description: 'Clean, determinant-free development of vector spaces, linear maps, and spectral theorems.',
      coverTone: 'burgundy',
      totalCopies: 2,
      availableCopies: 2,
    },
  ];

  const records = [
    {
      id: 1,
      bookId: 1,
      userId: 4,
      processedById: 2,
      status: 'ISSUED',
      borrowDate: isoDateOffset(-4),
      dueDate: isoDateOffset(10),
      returnDate: null,
      fineAmount: 0,
      notes: 'Semester reference copy',
    },
    {
      id: 2,
      bookId: 3,
      userId: 4,
      processedById: 2,
      status: 'ISSUED',
      borrowDate: isoDateOffset(-20),
      dueDate: isoDateOffset(-6),
      returnDate: null,
      fineAmount: 0,
      notes: 'Reminder sent via member portal',
    },
    {
      id: 3,
      bookId: 5,
      userId: 5,
      processedById: 2,
      status: 'ISSUED',
      borrowDate: isoDateOffset(-18),
      dueDate: isoDateOffset(-4),
      returnDate: null,
      fineAmount: 0,
      notes: 'Literature seminar reading',
    },
    {
      id: 4,
      bookId: 2,
      userId: 4,
      processedById: 2,
      status: 'RETURNED',
      borrowDate: isoDateOffset(-25),
      dueDate: isoDateOffset(-11),
      returnDate: isoDateOffset(-12),
      fineAmount: 0,
      notes: 'Returned in excellent condition',
    },
    {
      id: 5,
      bookId: 9,
      userId: 5,
      processedById: 2,
      status: 'RETURNED',
      borrowDate: isoDateOffset(-30),
      dueDate: isoDateOffset(-16),
      returnDate: isoDateOffset(-14),
      fineAmount: 3.0,
      notes: '2-day late fee settled',
    },
    {
      id: 6,
      bookId: 6,
      userId: 5,
      processedById: null,
      status: 'REQUESTED',
      borrowDate: isoDateOffset(0),
      dueDate: isoDateOffset(14),
      returnDate: null,
      fineAmount: 0,
      notes: 'Requested for UX coursework',
    },
  ];

  return { users, books, records, nextIds: { user: 7, book: 13, record: 7 } };
}

function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage errors
  }
  const initial = createInitialData();
  saveStore(initial);
  return initial;
}

function saveStore(store) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

function sanitizeUser(u) {
  if (!u) return null;
  const { password, ...safe } = u;
  return safe;
}

function diffDays(fromIso, toIso) {
  const a = new Date(fromIso + 'T00:00:00');
  const b = new Date(toIso + 'T00:00:00');
  return Math.floor((b - a) / (1000 * 60 * 60 * 24));
}

function enrichRecord(rec, store) {
  const today = isoDateOffset(0);
  const book = store.books.find((b) => b.id === rec.bookId) || null;
  const user = sanitizeUser(store.users.find((u) => u.id === rec.userId));
  const processedBy = rec.processedById
    ? sanitizeUser(store.users.find((u) => u.id === rec.processedById))
    : null;

  let overdue = false;
  let overdueDays = 0;
  if (rec.status === 'ISSUED' && rec.dueDate && rec.dueDate < today) {
    overdue = true;
    overdueDays = diffDays(rec.dueDate, today);
  } else if (rec.status === 'RETURNED' && rec.dueDate && rec.returnDate && rec.returnDate > rec.dueDate) {
    overdueDays = diffDays(rec.dueDate, rec.returnDate);
  }

  return {
    ...rec,
    book,
    user,
    processedBy,
    overdue,
    overdueDays,
  };
}

function fail(message) {
  const err = new Error(message);
  throw err;
}

export const standaloneStore = {
  login({ identifier, password }) {
    const store = loadStore();
    const id = identifier.trim().toLowerCase();
    const user = store.users.find(
      (u) => u.username.toLowerCase() === id || u.email.toLowerCase() === id
    );
    if (!user || user.password !== password) {
      fail('Invalid username/email or password.');
    }
    if (user.status === 'SUSPENDED') {
      fail('Your account has been suspended. Contact an administrator.');
    }
    if (user.status === 'PENDING') {
      fail('Your registration is pending administrator approval.');
    }
    return { token: `standalone:${user.id}`, user: sanitizeUser(user) };
  },

  register(payload) {
    const store = loadStore();
    const username = payload.username.trim();
    const email = payload.email.trim().toLowerCase();
    if (store.users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
      fail('Username is already taken.');
    }
    if (store.users.some((u) => u.email.toLowerCase() === email)) {
      fail('Email is already registered.');
    }
    const id = store.nextIds.user++;
    const user = {
      id,
      fullName: payload.fullName.trim(),
      email,
      username,
      password: payload.password,
      role: 'USER',
      status: 'ACTIVE',
      memberCode: `LIB-${String(id).padStart(4, '0')}`,
      phone: payload.phone || '',
      department: payload.department || '',
      address: payload.address || '',
    };
    store.users.push(user);
    saveStore(store);
    return { token: `standalone:${user.id}`, user: sanitizeUser(user) };
  },

  me(userId) {
    const store = loadStore();
    const user = store.users.find((u) => u.id === userId);
    if (!user) fail('Session expired. Please sign in again.');
    return sanitizeUser(user);
  },

  updateProfile(userId, payload) {
    const store = loadStore();
    const user = store.users.find((u) => u.id === userId);
    if (!user) fail('Account not found.');
    const email = payload.email.trim().toLowerCase();
    if (store.users.some((u) => u.id !== userId && u.email.toLowerCase() === email)) {
      fail('Email is already used by another account.');
    }
    Object.assign(user, {
      fullName: payload.fullName.trim(),
      email,
      phone: payload.phone || '',
      department: payload.department || '',
      address: payload.address || '',
    });
    saveStore(store);
    return sanitizeUser(user);
  },

  listBooks({ q = '', category = '', availableOnly = false } = {}) {
    const store = loadStore();
    const query = q.trim().toLowerCase();
    const cat = category.trim().toLowerCase();
    return store.books
      .filter((b) => {
        const matchesQ =
          !query ||
          b.title.toLowerCase().includes(query) ||
          b.author.toLowerCase().includes(query) ||
          b.category.toLowerCase().includes(query) ||
          b.isbn.toLowerCase().includes(query);
        const matchesCat = !cat || b.category.toLowerCase() === cat;
        const matchesAvail = !availableOnly || b.availableCopies > 0;
        return matchesQ && matchesCat && matchesAvail;
      })
      .sort((a, b) => a.title.localeCompare(b.title));
  },

  listCategories() {
    const store = loadStore();
    return [...new Set(store.books.map((b) => b.category))].sort();
  },

  createBook(payload) {
    const store = loadStore();
    const isbn = payload.isbn.trim();
    if (store.books.some((b) => b.isbn.toLowerCase() === isbn.toLowerCase())) {
      fail(`A book with ISBN ${isbn} already exists.`);
    }
    const total = Number(payload.totalCopies) || 1;
    const avail =
      payload.availableCopies !== undefined && payload.availableCopies !== ''
        ? Math.min(Number(payload.availableCopies), total)
        : total;
    const book = {
      id: store.nextIds.book++,
      isbn,
      title: payload.title.trim(),
      author: payload.author.trim(),
      category: payload.category.trim(),
      publisher: payload.publisher || '',
      publicationYear: payload.publicationYear ? Number(payload.publicationYear) : null,
      shelfLocation: payload.shelfLocation || '',
      description: payload.description || '',
      coverTone: payload.coverTone || 'emerald',
      totalCopies: total,
      availableCopies: Math.max(0, avail),
    };
    store.books.push(book);
    saveStore(store);
    return book;
  },

  updateBook(id, payload) {
    const store = loadStore();
    const book = store.books.find((b) => b.id === Number(id));
    if (!book) fail('Book not found.');
    const isbn = payload.isbn.trim();
    if (store.books.some((b) => b.id !== Number(id) && b.isbn.toLowerCase() === isbn.toLowerCase())) {
      fail(`Another book already uses ISBN ${isbn}.`);
    }
    const activeIssued = store.records.filter(
      (r) => r.bookId === Number(id) && r.status === 'ISSUED'
    ).length;
    const total = Number(payload.totalCopies);
    if (total < activeIssued) {
      fail(`Total copies cannot be less than currently issued copies (${activeIssued}).`);
    }
    const maxAvail = total - activeIssued;
    const reqAvail =
      payload.availableCopies !== undefined && payload.availableCopies !== ''
        ? Number(payload.availableCopies)
        : maxAvail;
    Object.assign(book, {
      isbn,
      title: payload.title.trim(),
      author: payload.author.trim(),
      category: payload.category.trim(),
      publisher: payload.publisher || '',
      publicationYear: payload.publicationYear ? Number(payload.publicationYear) : null,
      shelfLocation: payload.shelfLocation || '',
      description: payload.description || '',
      coverTone: payload.coverTone || book.coverTone || 'emerald',
      totalCopies: total,
      availableCopies: Math.max(0, Math.min(reqAvail, maxAvail)),
    });
    saveStore(store);
    return book;
  },

  deleteBook(id) {
    const store = loadStore();
    const activeIssued = store.records.filter(
      (r) => r.bookId === Number(id) && r.status === 'ISSUED'
    ).length;
    if (activeIssued > 0) {
      fail(`Cannot remove book while ${activeIssued} copy(ies) are currently issued.`);
    }
    store.books = store.books.filter((b) => b.id !== Number(id));
    store.records = store.records.filter((r) => r.bookId !== Number(id));
    saveStore(store);
  },

  listAccounts(roleFilter, actorRole) {
    const store = loadStore();
    const effRole = actorRole === 'STAFF' ? 'USER' : roleFilter;
    return store.users
      .filter((u) => !effRole || u.role === effRole)
      .slice()
      .reverse()
      .map(sanitizeUser);
  },

  createAccount(payload) {
    const store = loadStore();
    const username = payload.username.trim();
    const email = payload.email.trim().toLowerCase();
    if (store.users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
      fail('Username is already taken.');
    }
    if (store.users.some((u) => u.email.toLowerCase() === email)) {
      fail('Email is already registered.');
    }
    const id = store.nextIds.user++;
    const role = payload.role || 'USER';
    const prefix = role === 'ADMIN' ? 'ADM' : role === 'STAFF' ? 'STF' : 'LIB';
    const user = {
      id,
      fullName: payload.fullName.trim(),
      email,
      username,
      password: payload.password,
      role,
      status: payload.status || 'ACTIVE',
      memberCode: `${prefix}-${String(id).padStart(4, '0')}`,
      phone: payload.phone || '',
      department: payload.department || '',
      address: payload.address || '',
    };
    store.users.push(user);
    saveStore(store);
    return sanitizeUser(user);
  },

  updateAccount(id, payload, actingUserId) {
    const store = loadStore();
    const user = store.users.find((u) => u.id === Number(id));
    if (!user) fail('Account not found.');
    const email = payload.email.trim().toLowerCase();
    if (store.users.some((u) => u.id !== Number(id) && u.email.toLowerCase() === email)) {
      fail('Email is already used by another account.');
    }
    if (Number(id) === actingUserId && payload.role && payload.role !== 'ADMIN') {
      fail('You cannot downgrade your own administrator role.');
    }
    if (Number(id) === actingUserId && payload.status && payload.status !== 'ACTIVE') {
      fail('You cannot suspend or deactivate your own account.');
    }
    Object.assign(user, {
      fullName: payload.fullName.trim(),
      email,
      role: payload.role || user.role,
      status: payload.status || user.status,
      phone: payload.phone || '',
      department: payload.department || '',
      address: payload.address || '',
    });
    if (payload.newPassword && payload.newPassword.trim()) {
      user.password = payload.newPassword;
    }
    saveStore(store);
    return sanitizeUser(user);
  },

  deleteAccount(id, actingUserId) {
    if (Number(id) === actingUserId) {
      fail('You cannot delete your own account.');
    }
    const store = loadStore();
    store.users = store.users.filter((u) => u.id !== Number(id));
    saveStore(store);
  },

  listBorrows(filter = 'ALL') {
    const store = loadStore();
    const today = isoDateOffset(0);
    return store.records
      .filter((r) => {
        if (!filter || filter === 'ALL') return true;
        if (filter === 'OVERDUE') return r.status === 'ISSUED' && r.dueDate < today;
        return r.status === filter.toUpperCase();
      })
      .slice()
      .reverse()
      .map((r) => enrichRecord(r, store));
  },

  listMyBorrows(userId) {
    const store = loadStore();
    return store.records
      .filter((r) => r.userId === userId)
      .slice()
      .reverse()
      .map((r) => enrichRecord(r, store));
  },

  borrowOrIssue(payload, actor) {
    const store = loadStore();
    const isStaffOrAdmin = actor.role === 'STAFF' || actor.role === 'ADMIN';
    const targetUserId = isStaffOrAdmin && payload.userId ? Number(payload.userId) : actor.id;
    const borrower = store.users.find((u) => u.id === targetUserId);
    if (!borrower) fail('Borrower account not found.');
    if (borrower.status !== 'ACTIVE') fail('Borrower account is not active.');

    const book = store.books.find((b) => b.id === Number(payload.bookId));
    if (!book) fail('Book not found.');

    const alreadyHolding = store.records.some(
      (r) =>
        r.userId === borrower.id &&
        r.bookId === book.id &&
        (r.status === 'REQUESTED' || r.status === 'ISSUED')
    );
    if (alreadyHolding) {
      fail('This user already has an active loan or pending request for this book.');
    }

    const asRequest = Boolean(payload.asRequest) && !isStaffOrAdmin;
    const days = payload.loanDays && payload.loanDays > 0 ? Number(payload.loanDays) : 14;
    if (book.availableCopies <= 0) {
      fail('No copies are currently available.');
    }

    const rec = {
      id: store.nextIds.record++,
      bookId: book.id,
      userId: borrower.id,
      processedById: isStaffOrAdmin ? actor.id : null,
      status: asRequest ? 'REQUESTED' : 'ISSUED',
      borrowDate: isoDateOffset(0),
      dueDate: isoDateOffset(days),
      returnDate: null,
      fineAmount: 0,
      notes: payload.notes || '',
    };

    if (!asRequest) {
      book.availableCopies -= 1;
    }

    store.records.push(rec);
    saveStore(store);
    return enrichRecord(rec, store);
  },

  approveRequest(recordId, actor, loanDays = 14) {
    const store = loadStore();
    const rec = store.records.find((r) => r.id === Number(recordId));
    if (!rec) fail('Borrow record not found.');
    if (rec.status !== 'REQUESTED') fail('Only pending requests can be issued.');
    const book = store.books.find((b) => b.id === rec.bookId);
    if (!book || book.availableCopies <= 0) fail('No copies available to issue.');

    book.availableCopies -= 1;
    rec.status = 'ISSUED';
    rec.borrowDate = isoDateOffset(0);
    rec.dueDate = isoDateOffset(loanDays || 14);
    rec.processedById = actor.id;
    saveStore(store);
    return enrichRecord(rec, store);
  },

  rejectRequest(recordId, actor, notes) {
    const store = loadStore();
    const rec = store.records.find((r) => r.id === Number(recordId));
    if (!rec) fail('Borrow record not found.');
    if (rec.status !== 'REQUESTED') fail('Only pending requests can be rejected.');
    rec.status = 'REJECTED';
    rec.processedById = actor.id;
    if (notes) rec.notes = notes;
    saveStore(store);
    return enrichRecord(rec, store);
  },

  returnBook(recordId, actor, notes) {
    const store = loadStore();
    const rec = store.records.find((r) => r.id === Number(recordId));
    if (!rec) fail('Borrow record not found.');
    if (rec.status !== 'ISSUED') fail('Only issued books can be returned.');
    const isStaffOrAdmin = actor.role === 'STAFF' || actor.role === 'ADMIN';
    if (!isStaffOrAdmin && rec.userId !== actor.id) {
      fail('You can only return your own borrowed books.');
    }

    const today = isoDateOffset(0);
    rec.status = 'RETURNED';
    rec.returnDate = today;
    if (isStaffOrAdmin) rec.processedById = actor.id;
    if (notes) rec.notes = notes;
    if (rec.dueDate && today > rec.dueDate) {
      const overdueDays = diffDays(rec.dueDate, today);
      rec.fineAmount = Math.round(overdueDays * DAILY_FINE * 100) / 100;
    } else {
      rec.fineAmount = 0;
    }

    const book = store.books.find((b) => b.id === rec.bookId);
    if (book) {
      book.availableCopies = Math.min(book.totalCopies, book.availableCopies + 1);
    }
    saveStore(store);
    return enrichRecord(rec, store);
  },

  getSummaryReport() {
    const store = loadStore();
    const today = isoDateOffset(0);
    const enriched = store.records.slice().reverse().map((r) => enrichRecord(r, store));
    const issuedRecords = enriched.filter((r) => r.status === 'ISSUED');
    const returnedRecords = enriched.filter((r) => r.status === 'RETURNED');
    const overdueRecords = issuedRecords.filter((r) => r.dueDate && r.dueDate < today);
    const pendingRequests = enriched.filter((r) => r.status === 'REQUESTED');

    const catMap = {};
    for (const b of store.books) {
      if (!catMap[b.category]) {
        catMap[b.category] = { category: b.category, titles: 0, totalCopies: 0, availableCopies: 0 };
      }
      catMap[b.category].titles += 1;
      catMap[b.category].totalCopies += b.totalCopies;
      catMap[b.category].availableCopies += b.availableCopies;
    }

    const collectedFines = returnedRecords.reduce((sum, r) => sum + (r.fineAmount || 0), 0);

    return {
      totalTitles: store.books.length,
      totalCopies: store.books.reduce((s, b) => s + b.totalCopies, 0),
      availableCopies: store.books.reduce((s, b) => s + b.availableCopies, 0),
      issuedCount: issuedRecords.length,
      returnedCount: returnedRecords.length,
      overdueCount: overdueRecords.length,
      pendingRequestsCount: pendingRequests.length,
      activeMembersCount: store.users.filter((u) => u.role === 'USER' && u.status === 'ACTIVE').length,
      staffCount: store.users.filter((u) => u.role === 'STAFF').length,
      collectedFines: Math.round(collectedFines * 100) / 100,
      categoryBreakdown: Object.values(catMap),
      issuedRecords,
      returnedRecords,
      overdueRecords,
    };
  },
};
