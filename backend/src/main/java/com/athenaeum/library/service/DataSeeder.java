package com.athenaeum.library.service;

import com.athenaeum.library.model.*;
import com.athenaeum.library.repository.BookRepository;
import com.athenaeum.library.repository.BorrowRecordRepository;
import com.athenaeum.library.repository.UserAccountRepository;
import java.time.LocalDate;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserAccountRepository userRepo;
    private final BookRepository bookRepo;
    private final BorrowRecordRepository borrowRepo;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(
            UserAccountRepository userRepo,
            BookRepository bookRepo,
            BorrowRecordRepository borrowRepo,
            PasswordEncoder passwordEncoder) {
        this.userRepo = userRepo;
        this.bookRepo = bookRepo;
        this.borrowRepo = borrowRepo;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (userRepo.count() > 0 || bookRepo.count() > 0) {
            return;
        }

        UserAccount admin = createUser("Dr. Eleanor Vance", "admin@athenaeum.edu", "admin", "admin123",
                Role.ADMIN, AccountStatus.ACTIVE, "ADM-0001", "+1 (555) 201-1001", "Library Administration", "Central Archive Wing");
        UserAccount staff1 = createUser("Marcus Sterling", "staff@athenaeum.edu", "staff", "staff123",
                Role.STAFF, AccountStatus.ACTIVE, "STF-0002", "+1 (555) 201-1042", "Circulation Desk", "Main Reading Room");
        UserAccount staff2 = createUser("Clara Chen", "clara.staff@athenaeum.edu", "clara", "staff123",
                Role.STAFF, AccountStatus.ACTIVE, "STF-0003", "+1 (555) 201-1088", "Reference & Cataloguing", "North Mezzanine");
        UserAccount member1 = createUser("Arshil Patel", "user@athenaeum.edu", "user", "user123",
                Role.USER, AccountStatus.ACTIVE, "LIB-0004", "+1 (555) 390-2211", "Computer Science", "Maple Hall 204");
        UserAccount member2 = createUser("Sophia Laurent", "sophia@athenaeum.edu", "sophia", "user123",
                Role.USER, AccountStatus.ACTIVE, "LIB-0005", "+1 (555) 390-4450", "Literature & Arts", "Elm Residence 18");
        UserAccount member3 = createUser("Liam O'Connor", "liam@athenaeum.edu", "liam", "user123",
                Role.USER, AccountStatus.PENDING, "LIB-0006", "+1 (555) 390-9910", "Applied Physics", "Oak Dormitory 312");

        List<UserAccount> savedUsers = userRepo.saveAll(List.of(admin, staff1, staff2, member1, member2, member3));
        UserAccount staffRef = savedUsers.get(1);
        UserAccount u1 = savedUsers.get(3);
        UserAccount u2 = savedUsers.get(4);

        List<Book> books = List.of(
                createBook("978-0134685991", "Effective Java", "Joshua Bloch", "Computer Science", "Addison-Wesley", 2018, "CS-A12",
                        "Definitive guide to best practices, design patterns, and modern idioms in the Java programming language.", "emerald", 5, 4),
                createBook("978-0132350884", "Clean Code", "Robert C. Martin", "Computer Science", "Prentice Hall", 2008, "CS-A14",
                        "A handbook of agile software craftsmanship covering naming, functions, refactoring, and clean architecture.", "slate", 4, 3),
                createBook("978-0262046305", "Introduction to Algorithms", "Thomas H. Cormen", "Computer Science", "MIT Press", 2022, "CS-B03",
                        "Comprehensive textbook covering data structures, graph algorithms, dynamic programming, and complexity.", "indigo", 3, 2),
                createBook("978-0140449136", "The Count of Monte Cristo", "Alexandre Dumas", "Classic Literature", "Penguin Classics", 2003, "LIT-C01",
                        "An enduring tale of betrayal, imprisonment, resilience, and calculated justice across nineteenth-century Europe.", "burgundy", 4, 4),
                createBook("978-0141439518", "Pride and Prejudice", "Jane Austen", "Classic Literature", "Penguin Classics", 2002, "LIT-C08",
                        "A sharp, witty portrait of manners, society, and personal growth in Regency England.", "amber", 3, 2),
                createBook("978-0385490818", "The Design of Everyday Things", "Don Norman", "Design & UX", "Basic Books", 2013, "DES-D05",
                        "Foundational exploration of human-centered design, affordances, signifiers, and intuitive interfaces.", "terracotta", 4, 4),
                createBook("978-0596517748", "JavaScript: The Good Parts", "Douglas Crockford", "Web Development", "O'Reilly Media", 2008, "WEB-E02",
                        "Focused look at the elegant core features of JavaScript and functional browser programming.", "amber", 3, 3),
                createBook("978-1492056355", "Learning React", "Alex Banks & Eve Porcello", "Web Development", "O'Reilly Media", 2020, "WEB-E09",
                        "Modern patterns for building resilient single-page user interfaces with React hooks and state.", "emerald", 5, 5),
                createBook("978-0307277671", "Sapiens: A Brief History of Humankind", "Yuval Noah Harari", "History", "Harper", 2015, "HIS-F11",
                        "Sweeping synthesis of human evolution, cognitive revolutions, empires, and scientific progress.", "slate", 4, 3),
                createBook("978-0553380163", "A Brief History of Time", "Stephen Hawking", "Science", "Bantam Books", 1998, "SCI-G04",
                        "Accessible journey through cosmology, black holes, spacetime curvature, and the origins of the universe.", "indigo", 3, 3),
                createBook("978-0062316097", "The Alchemist", "Paulo Coelho", "Fiction", "HarperOne", 2014, "FIC-H01",
                        "Philosophical fable about following one's personal legend across deserts and unexpected encounters.", "terracotta", 6, 6),
                createBook("978-0691167503", "Linear Algebra Done Right", "Sheldon Axler", "Mathematics", "Springer", 2015, "MAT-J07",
                        "Clean, determinant-free development of vector spaces, linear maps, and spectral theorems.", "burgundy", 2, 2)
        );
        List<Book> savedBooks = bookRepo.saveAll(books);

        // Seed realistic borrowing records: active issued, overdue, returned, and pending request
        BorrowRecord activeLoan = new BorrowRecord();
        activeLoan.setBook(savedBooks.get(0)); // Effective Java
        activeLoan.setUser(u1);
        activeLoan.setProcessedBy(staffRef);
        activeLoan.setStatus(BorrowStatus.ISSUED);
        activeLoan.setBorrowDate(LocalDate.now().minusDays(4));
        activeLoan.setDueDate(LocalDate.now().plusDays(10));
        activeLoan.setNotes("Semester reference copy");

        BorrowRecord overdueLoan = new BorrowRecord();
        overdueLoan.setBook(savedBooks.get(2)); // Intro to Algorithms
        overdueLoan.setUser(u1);
        overdueLoan.setProcessedBy(staffRef);
        overdueLoan.setStatus(BorrowStatus.ISSUED);
        overdueLoan.setBorrowDate(LocalDate.now().minusDays(20));
        overdueLoan.setDueDate(LocalDate.now().minusDays(6));
        overdueLoan.setNotes("Reminder sent via member portal");

        BorrowRecord overdueLoan2 = new BorrowRecord();
        overdueLoan2.setBook(savedBooks.get(4)); // Pride and Prejudice
        overdueLoan2.setUser(u2);
        overdueLoan2.setProcessedBy(staffRef);
        overdueLoan2.setStatus(BorrowStatus.ISSUED);
        overdueLoan2.setBorrowDate(LocalDate.now().minusDays(18));
        overdueLoan2.setDueDate(LocalDate.now().minusDays(4));
        overdueLoan2.setNotes("Literature seminar reading");

        BorrowRecord returnedLoan = new BorrowRecord();
        returnedLoan.setBook(savedBooks.get(1)); // Clean Code
        returnedLoan.setUser(u1);
        returnedLoan.setProcessedBy(staffRef);
        returnedLoan.setStatus(BorrowStatus.RETURNED);
        returnedLoan.setBorrowDate(LocalDate.now().minusDays(25));
        returnedLoan.setDueDate(LocalDate.now().minusDays(11));
        returnedLoan.setReturnDate(LocalDate.now().minusDays(12));
        returnedLoan.setFineAmount(0.0);
        returnedLoan.setNotes("Returned in excellent condition");

        BorrowRecord returnedLateLoan = new BorrowRecord();
        returnedLateLoan.setBook(savedBooks.get(8)); // Sapiens
        returnedLateLoan.setUser(u2);
        returnedLateLoan.setProcessedBy(staffRef);
        returnedLateLoan.setStatus(BorrowStatus.RETURNED);
        returnedLateLoan.setBorrowDate(LocalDate.now().minusDays(30));
        returnedLateLoan.setDueDate(LocalDate.now().minusDays(16));
        returnedLateLoan.setReturnDate(LocalDate.now().minusDays(14));
        returnedLateLoan.setFineAmount(3.00);
        returnedLateLoan.setNotes("2-day late fee settled");

        BorrowRecord pendingRequest = new BorrowRecord();
        pendingRequest.setBook(savedBooks.get(5)); // Design of Everyday Things
        pendingRequest.setUser(u2);
        pendingRequest.setStatus(BorrowStatus.REQUESTED);
        pendingRequest.setBorrowDate(LocalDate.now());
        pendingRequest.setDueDate(LocalDate.now().plusDays(14));
        pendingRequest.setNotes("Requested for UX coursework");

        borrowRepo.saveAll(List.of(
                activeLoan, overdueLoan, overdueLoan2, returnedLoan, returnedLateLoan, pendingRequest
        ));
    }

    private UserAccount createUser(String fullName, String email, String username, String rawPassword,
                                   Role role, AccountStatus status, String memberCode, String phone,
                                   String department, String address) {
        UserAccount u = new UserAccount();
        u.setFullName(fullName);
        u.setEmail(email);
        u.setUsername(username);
        u.setPasswordHash(passwordEncoder.encode(rawPassword));
        u.setRole(role);
        u.setStatus(status);
        u.setMemberCode(memberCode);
        u.setPhone(phone);
        u.setDepartment(department);
        u.setAddress(address);
        return u;
    }

    private Book createBook(String isbn, String title, String author, String category, String publisher,
                            int year, String shelf, String desc, String tone, int total, int available) {
        Book b = new Book();
        b.setIsbn(isbn);
        b.setTitle(title);
        b.setAuthor(author);
        b.setCategory(category);
        b.setPublisher(publisher);
        b.setPublicationYear(year);
        b.setShelfLocation(shelf);
        b.setDescription(desc);
        b.setCoverTone(tone);
        b.setTotalCopies(total);
        b.setAvailableCopies(available);
        return b;
    }
}
